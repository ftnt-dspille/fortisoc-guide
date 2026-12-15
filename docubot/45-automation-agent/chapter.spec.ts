// Install an automation agent (45-automation-agent/10-agent-certificate-auth.md), the Basic Auth path and the install
// steps both auth types share, run live end to end:
//
//   fsg45-01  the Add New Agent form filled for Basic Auth (two pictures), then Create
//   fsg45-02  Agent Actions menu, Copy Encryption Key (toast), the installer download dialog; the installer is saved
//   fsg45-03  the installer run as root on a clean host: its key prompt and its last lines (two terminal pictures)
//   fsg45-04  the Agents list showing the new agent Remote Node Connected
//
// The Certificate Auth tab's own pictures (WebSSH generate, the certificate fields, the host-side openssl check) are
// not retaken here.
//
// Scratch: one agent record per run (tracked, deleted at teardown). The host is rolled back to its clean-os snapshot
// before each install (FSG_AGENT_HOST_RESET, run on agent-hypervisor), so the installer always meets a fresh OS.
// Steps share state (the agent, its key, the installer file): stopOnFailure.
//
// Run: make chapter T=<this repo> CH=45-automation-agent
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chapter, env, pollUntil, type StepCtx } from 'docubot';
import { fortisoc, fsocPages } from 'docubot/products/fortisoc';

const AGENT = 'basic-agent';
const SME = 'Default (Embedded)';
const WORK = path.join(os.tmpdir(), 'fsg45');
const INSTALLER = path.join(WORK, `${AGENT}-install.bin`);
const KEY_FILE = path.join(WORK, 'key');

/** The agent pages' own white-on-color chrome (status badges, teal buttons): low contrast by design. */
const AGENT_CHROME_SKIP = [
  /^Awaiting Remote Node Conn/i, /^Remote Node Connected$/i, /^Expiring on /i, /^\+ ?Add$/i, /^Create$/i,
  /^Cancel$/i, /^Link Team$/i, /^Download Installer$/i, /^Upload File$/i,
];

async function agentUuid(ctx: StepCtx): Promise<string | null> {
  const fsoc = await ctx.open(fortisoc, 'fsoc');
  const rows = await fsoc.api('GET', `/api/3/agents?name=${encodeURIComponent(AGENT)}`) as { 'hydra:member'?: Array<{ uuid?: string; name?: string }> };
  return (rows['hydra:member'] ?? []).find((a) => a.name === AGENT)?.uuid ?? null;
}

export default chapter('45-automation-agent', {
  devices: ['fsoc', 'agent-host', 'agent-hypervisor'],
  scratch: ['agents'],
  // The installer stamps every line with the time it ran: dates are not sensitive, and the reader sees them too.
  policy: { name: '45-automation-agent', redact: true, scrubSkip: ['date-or-time'] },
  stopOnFailure: true,
  stepTimeoutMs: 25 * 60_000,
  steps: {
    'fsg45-01-add-basic-agent': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      // A record left by an earlier run would make the name ambiguous: delete it through the scratch ledger path.
      const stale = await agentUuid(ctx);
      if (stale) await fsoc.api('DELETE', `/api/3/agents/${stale}`);
      await fsoc.ui.agents.openAgents();
      await fsoc.shot('fsg45-01-add-basic-agent-list', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Agents', highlight: [fsocPages.locateText(fsoc, 'Add')] });
      const form = await fsoc.ui.agents.fillAddAgentForm(
        { name: AGENT, authType: 'Basic Auth', router: SME },
        {
          onFilled: () => fsoc.shot('fsg45-01-add-basic-agent-form', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Basic Auth',
            highlight: [fsocPages.locateText(fsoc, 'Basic Auth'), fsocPages.locateText(fsoc, SME)] }),
          onFilledLower: () => fsoc.shot('fsg45-01-add-basic-agent-owners', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Bash Script',
            highlight: [fsocPages.locateText(fsoc, 'Create')] }),
        },
      );
      const created = await fsoc.ui.agents.createAgentFromForm(form);
      ctx.scratch.track({ kind: 'agents', id: created.uuid, label: AGENT });
    },

    'fsg45-02-installer': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      fs.mkdirSync(WORK, { recursive: true, mode: 0o700 });
      await fsoc.ui.agents.openAgents();
      await fsoc.ui.agents.openAgentActions(AGENT);
      await fsoc.shot('fsg45-02-installer-actions', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Copy Encryption Key',
        highlight: [fsocPages.locateText(fsoc, 'Copy Encryption Key')] });
      // The menu is still open: Copy Encryption Key closes it and leaves the toast.
      const key = await fsoc.ui.agents.copyEncryptionKey(AGENT);
      await fsoc.shot('fsg45-02-installer-key-copied', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Copied to clipboard',
        highlight: [fsocPages.locateText(fsoc, 'Copied to clipboard')] });
      fs.writeFileSync(KEY_FILE, key, { mode: 0o600 });
      await fsoc.ui.agents.closeCopiedToast();
      await fsoc.ui.agents.openDownloadInstaller(AGENT);
      await fsoc.shot('fsg45-02-installer-download', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Do not install connectors by default',
        highlight: [fsocPages.locateText(fsoc, 'Do not install connectors by default'), fsocPages.locateText(fsoc, 'Download Installer')] });
      await fsoc.ui.agents.cancelDownloadInstaller();
      await fsoc.ui.agents.downloadInstaller(AGENT, INSTALLER);
    },

    'fsg45-03-run-installer': {
      run: async (ctx) => {
        const reset = env.value('FSG_AGENT_HOST_RESET');
        if (!reset) throw new Error('set FSG_AGENT_HOST_RESET in docubot/labconfig.local.yaml (env:): the command that rolls the agent host back to a clean OS');
        if (!fs.existsSync(INSTALLER) || !fs.existsSync(KEY_FILE)) throw new Error('no installer or key from fsg45-02-installer: run it first');
        const key = fs.readFileSync(KEY_FILE, 'utf8');
        const hv = await ctx.ssh('agent-hypervisor');
        await hv.exec(`LC_ALL=C ${reset}`);
        // The rolled-back host answers SSH again within seconds.
        const host = await pollUntil('agent host back on SSH', async () => ctx.ssh('agent-host').catch(() => null), { timeoutMs: 120_000, intervalMs: 3_000 });
        await host.putFile(INSTALLER, `/root/${AGENT}-install.bin`, 0o700);
        const command = `sudo bash ./${AGENT}-install.bin`;
        const { output, code } = await host.execPty(command, [{ test: /Enter the shared encryption key \(cannot be empty\):\s*$/, send: key }], {
          cols: 120, rows: 40, idleTimeoutMs: 600_000, timeoutMs: 20 * 60_000,
        });
        const lines = output.replace(/\r/g, '').split('\n').filter((l) => l.trim());
        const promptAt = lines.findIndex((l) => l.includes('Enter the shared encryption key'));
        // The picture ends at the success line (plus the line after it): the installer may print service messages later.
        const doneAt = Math.max(0, lines.findIndex((l) => l.includes('Agent Deployed Successfully')));
        const hideKey: Array<[string | RegExp, string]> = [[key, '<encryption-key>']];
        await ctx.capture.terminal('fsg45-03-run-installer-key-prompt', lines.slice(0, promptAt + 2).join('\n'), {
          title: 'root@agent-host: ~', command, replace: hideKey, highlight: ['Enter the shared encryption key'],
          expect: 'Enter the shared encryption key',
        });
        await ctx.capture.terminal('fsg45-03-run-installer-done', lines.slice(Math.max(0, doneAt - 6), doneAt + 2).join('\n'), {
          title: 'root@agent-host: ~', replace: hideKey, highlight: ['Agent Deployed Successfully'],
          // The highlighted line OCRs less cleanly than plain text: match the words loosely.
          expect: /Deployed\s*Succ/i,
        });
        return { code, done: lines.some((l) => l.includes('Agent Deployed Successfully')) };
      },
      verify: (e: { code: number | null; done: boolean }) => (e.code === 0 && e.done ? [] : [`installer exited ${e.code}, deployed=${e.done}`]),
    },

    'fsg45-04-connected': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsoc.ui.agents.waitAgentStatus(AGENT, 'Remote Node Connected', 300_000);
      await fsoc.shot('fsg45-04-connected', { contrastSkip: AGENT_CHROME_SKIP, expect: 'Remote Node Connected',
        highlight: [fsocPages.locateText(fsoc, AGENT)] });
    },
  },
});
