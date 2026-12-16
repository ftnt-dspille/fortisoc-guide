// FortiAgent on top of the auto-response demo: the analyst asks FortiAgent what FortiSOC did, has it undo the response, then
// has it reset the demo. Each picture is a finished chat in the "FortiSOC Auto-Response" space (run over the engine API, the
// space holds only the FortiSOC and PSIRT servers), reopened by title and photographed whole; no new agent turn.
import { expect, test, shouldRunStep, OPERATOR_EMAIL_RE } from 'docubot';
import { FortiagentApp, withFortiagentApp } from 'docubot/agents';

const SPACE = 'FortiSOC Auto-Response';
const IDS = ['fsg86-07-fa-explain-undo', 'fsg86-08-fa-reset'];
const REFUSED = /\b(?:was|were|got|been) (?:denied|declined|cancell?ed|rejected)\b|\byou (?:denied|declined|cancell?ed)\b/i;
const log = (m: string) => console.log(`[fsg86 fortiagent ${new Date().toISOString().slice(11, 19)}] ${m}`);

test.describe.configure({ mode: 'serial' });

test('86-auto-response - fortiagent', async ({ capture }) => {
  test.skip(!IDS.some((id) => shouldRunStep(id)), 'no step selected');
  test.setTimeout(20 * 60_000);
  const shot = async (app: FortiagentApp, id: string) => {
    const refused = (await app.chatText()).match(REFUSED);
    if (refused) throw new Error(`${id}: the conversation shows a refused call ("${refused[0]}")`);
    await app.expandAllToolCalls();
    return app.withFullConversation((part) =>
      capture.shot(app.page, part ? `${id}-part${part}` : id, { scrubSkip: ['date-or-time'], maskText: [OPERATOR_EMAIL_RE] }));
  };
  await withFortiagentApp('fortisoar', 'prompt', async (app) => {
    await app.enterSpace(SPACE);
    await app.reloadWindow(); // the chats were renamed over the engine API; the window's list is stale until it reloads
    await app.enterSpace(SPACE);
    const step = async (id: string, title: string, proof: RegExp) => {
      if (!shouldRunStep(id)) return;
      await test.step(id, async () => {
        await app.openChat(title, { via: 'recents' }); await app.sidebar(false);
        expect(await app.openChatTitle()).toBe(title);
        expect(await app.chatText()).toMatch(proof);
        await shot(app, id);
      });
    };
    await step('fsg86-07-fa-explain-undo', 'Auto-response 1 - What happened, then undo it', /released by FortiEDR/i);
    await step('fsg86-08-fa-reset', 'Auto-response 2 - Reset the demo', /Reset Scenario/i);
  }, { launch: true, log });
});
