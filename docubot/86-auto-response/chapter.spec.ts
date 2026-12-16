// Automatic response with undo: the pictures of 86-auto-response, taken from live tenant state.
//
// Standing state the steps read (set up once, the way 10-setup.md describes, and kept): the FortiGate
// and FortiGate v2 configurations on the agent, the FortiEDR configuration, and the imported
// "FortiSOC Auto-Response Demo" collection. The steps change nothing in that state.
//
// Scratch: every demo alert a step generates is tracked and deleted at teardown. The responses they
// trigger are reversed inside the step (Undo Auto-Response, or the reset), each read back from the
// device, so the FortiGate ban list and the FortiEDR collectors end the run as they started. The PSIRT
// step DECLINES the upgrade after its picture: a picture run never reboots the FortiGate.
//
// The agent and configuration names are lab identities: they live in the gitignored
// labconfig.local.yaml (env: FSG_AR_AGENT, FSG_AR_FG_CONFIG, FSG_AR_EDR_CONFIG); the agent shows as
// agent-1 in every picture.
//
// Run: make chapter T=<this repo> CH=86-auto-response
import { chapter, type StepCtx } from 'docubot';
import { fortisoc, fortisoarPolicy, fsocPages } from 'docubot/products/fortisoc';
import type { FortisoarSession } from 'docubot/products/fortisoc';

const COLLECTION = 'FortiSOC Auto-Response Demo';
const GENERATE = 'Demo: Generate Sample Alert';
const UNDO = 'Undo Auto-Response';
const RESET = 'Demo: Reset Scenario';
const SOURCE = 'FortiSOC Auto-Response Demo';

/** The connector surfaces' own white-on-color badges and buttons: product chrome, low contrast by design. */
const CONNECTOR_CHROME_SKIP = [
  /^Installed \(Active\)$/i, /^Available$/i, /^Edit$/i, /^Export$/i, /^Uninstall$/i,
  /^Install Connector On Agent$/i, /^Add Configuration$/i, /^Health Check$/i,
];
/** The record view, prompt dialog and comments panel's accent controls (white on the app teal). */
const RECORD_CHROME_SKIP = [
  /^Actions$/i, /^Execute$/i, /^Cancel$/i, /^Options$/i, /^Send$/i,
  /^Workspace$/i, /^New Comment$/i, /^There are no comments\./i,
];

function identities(): { agent: string; fgConfig: string; edrConfig: string } {
  const agent = process.env.FSG_AR_AGENT;
  const fgConfig = process.env.FSG_AR_FG_CONFIG;
  const edrConfig = process.env.FSG_AR_EDR_CONFIG;
  if (!agent || !fgConfig || !edrConfig) {
    throw new Error('set FSG_AR_AGENT, FSG_AR_FG_CONFIG and FSG_AR_EDR_CONFIG in docubot/labconfig.local.yaml (env:)');
  }
  return { agent, fgConfig, edrConfig };
}

/** A picture with the header's scheduled-upgrade notice dismissed: every page load brings the notice back. */
async function snap(fsoc: FortisoarSession, id: string, opts: Parameters<FortisoarSession['shot']>[1] = {}): Promise<void> {
  await fsoc.ui.tasks.dismissAnnouncement();
  await fsoc.shot(id, opts);
}

async function open(ctx: StepCtx): Promise<FortisoarSession> {
  const fsoc = await ctx.open(fortisoc, 'fsoc');
  await fsoc.viewport(1600, 1000);
  await fsoc.reloadAppRoot();
  // The tenant can carry a scheduled-upgrade notice over the header: it is not part of any step.
  await fsoc.ui.tasks.dismissAnnouncement();
  ctx.shownAs(identities().agent, 'agent-1');
  return fsoc;
}

/** Run the generator from the alert list with one scenario; track and return the alert it made. */
async function generate(ctx: StepCtx, fsoc: FortisoarSession, scenario: string, nameRe: RegExp, search: string,
  onFilled?: () => Promise<unknown>): Promise<{ id: string; name: string }> {
  const before = await fsoc.findAlert(nameRe, { search });
  await fsocPages.openAlertList(fsoc);
  await fsoc.ui.recordActions.openExecuteMenu(GENERATE, { from: 'list', waitFor: GENERATE });
  await fsoc.ui.recordActions.runFromExecuteMenu(GENERATE, { from: 'list' });
  await fsoc.ui.recordActions.fillExecuteInputs(GENERATE, { scenario });
  if (onFilled) await onFilled();
  await fsoc.ui.recordActions.submitExecuteInputs(GENERATE, { scenario });
  // The newest alert of this name that was not there before the run.
  let made: { id: string; name: string } | null = null;
  for (let i = 0; i < 20 && !made; i++) {
    const hit = await fsoc.waitForAlert(nameRe, { attempts: 1, search });
    if (hit.id !== before?.id) made = hit;
  }
  if (!made) throw new Error(`the generator made no new alert matching ${nameRe}`);
  ctx.scratch.track({ kind: 'alerts', id: made.id, label: made.name });
  // A new alert shows "Please wait while Indicators are being extracted" until extraction ends: no picture before that.
  await fsoc.ui.modules.waitForIndicatorsExtracted(made.id);
  return made;
}

export default chapter('86-auto-response', {
  devices: ['fsoc'],
  stepTimeoutMs: 600_000,
  policy: fortisoarPolicy,
  scratch: ['alerts'],
  steps: {
    'fsg86-01-setup-connectors': async (ctx) => {
      const { agent, fgConfig, edrConfig } = identities();
      const fsoc = await open(ctx);
      const shots: Array<[string, string, string | null]> = [
        ['Fortinet FortiGate', 'fsg86-01-fortigate-config-on-agent', agent],
        ['Fortinet FortiGate v2', 'fsg86-02-fortigatev2-config-on-agent', agent],
        ['Fortinet FortiEDR', 'fsg86-03-fortiedr-config', null],
      ];
      for (const [label, id, target] of shots) {
        const config = target ? fgConfig : edrConfig;
        await fsoc.ui.contentHub.openConnector(label);
        await fsoc.ui.contentHub.openConnectorTab('Configurations');
        if (target) await fsoc.ui.contentHub.setConfigurationTarget('agent', target);
        if (!(await fsoc.ui.contentHub.selectConfig(config))) {
          throw new Error(`${label} does not list the ${config} configuration${target ? ' on the agent' : ''}`);
        }
        await fsoc.ui.tasks.dismissAnnouncement();
        const health = await fsoc.ui.contentHub.checkConnectorHealth(config);
        if (health.status !== 'Available') throw new Error(`${label} ${config}: health "${health.status}", not Available`);
        // An agent configuration's badge flips to Disconnected once the page re-checks without the agent (see
        // healthBadge): mask the badge on those two; the reading above is the proof.
        await fsoc.shot(id, { contrastSkip: CONNECTOR_CHROME_SKIP, ...(target ? { mask: [fsoc.ui.contentHub.healthBadge()] } : { expect: 'AVAILABLE' }) });
      }
      return 'three configurations Available; shots 3';
    },

    'fsg86-02-collection': async (ctx) => {
      const fsoc = await open(ctx);
      await fsocPages.findCollection(fsoc, 'Auto-Response', { open: /FortiSOC Auto-Response Demo/ });
      await snap(fsoc, 'fsg86-04-collection-playbooks', { expect: 'Undo Auto-Response' });
      return 'collection listed; shots 1';
    },

    'fsg86-03-respond-undo': async (ctx) => {
      const fsoc = await open(ctx);
      const alert = await generate(ctx, fsoc, 'Malicious IP', /^Malicious IP: outbound connections to /, 'Malicious IP', () =>
        fsoc.shot('fsg86-05-generate-dialog', { contrastSkip: RECORD_CHROME_SKIP, crop: fsocPages.openDialog(fsoc) }));
      const ip = alert.name.split(' ').pop() as string;

      await fsoc.ui.modules.openRecordSettled('alerts', alert.id);
      await fsoc.ui.recordActions.openCommentsWith(`${ip} blocked on the FortiGate`, { timeoutMs: 120_000 });
      await snap(fsoc, 'fsg86-06-auto-block-comment', { contrastSkip: RECORD_CHROME_SKIP, expect: 'confirmed on its ban list' });

      await fsoc.ui.recordActions.openExecuteMenu('Undo', { waitFor: UNDO });
      await snap(fsoc, 'fsg86-07-undo-menu', { contrastSkip: RECORD_CHROME_SKIP });
      await fsoc.ui.recordActions.runFromExecuteMenu(UNDO);
      await fsoc.ui.recordActions.waitForComment(`${ip} removed from the FortiGate ban list`, { timeoutMs: 120_000 });
      await snap(fsoc, 'fsg86-08-undone-comment', { contrastSkip: RECORD_CHROME_SKIP, expect: 'read back from the device' });
      return `alert ${alert.id} (${ip}) blocked then unblocked; shots 4`;
    },

    'fsg86-04-psirt': async (ctx) => {
      const fsoc = await open(ctx);
      const alert = await generate(ctx, fsoc, 'FortiOS PSIRT', /^FortiOS PSIRT: /, 'FortiOS PSIRT');
      await fsoc.ui.tasks.openApprovalTasks();
      const modal = await fsoc.ui.tasks.openPendingApproval(/Upgrade the FortiGate to/);
      await snap(fsoc, 'fsg86-09-psirt-approval', { crop: fsocPages.openDialog(fsoc), expect: 'affected by the advisory' });
      // Decline: a picture run never reboots the FortiGate. The playbook's own option, then its comment as proof.
      await fsoc.ui.tasks.chooseDecisionOption(modal, 'Not Now');
      await fsoc.ui.tasks.closeTasksPanel();
      await fsoc.ui.modules.openRecordSettled('alerts', alert.id);
      await fsoc.ui.recordActions.openCommentsWith('Upgrade declined by the analyst', { timeoutMs: 120_000 });
      return `alert ${alert.id}: approval pictured, declined; shots 1`;
    },

    'fsg86-05-approval-switch': async (ctx) => {
      const fsoc = await open(ctx);
      await fsoc.ui.designer.openPlaybookDetail('Auto: Patch FortiOS PSIRT');
      await fsoc.ui.designer.openCanvasStep('Response Settings');
      await snap(fsoc, 'fsg86-10-require-approval', { expect: 'Response Settings' });
      await fsocPages.leaveDesignerUnsaved(fsoc);
      return 'Response Settings shown; shots 1';
    },

    'fsg86-06-reset': async (ctx) => {
      const fsoc = await open(ctx);
      const alert = await generate(ctx, fsoc, 'Malicious IP', /^Malicious IP: outbound connections to /, 'Malicious IP');
      const ip = alert.name.split(' ').pop() as string;
      await fsoc.ui.modules.openRecordSettled('alerts', alert.id);
      await fsoc.ui.recordActions.openCommentsWith(`${ip} blocked on the FortiGate`, { timeoutMs: 120_000 });
      await fsoc.ui.recordActions.closeComments();

      await fsocPages.openAlertList(fsoc);
      await fsoc.ui.recordActions.openExecuteMenu(RESET, { from: 'list', waitFor: RESET });
      await fsoc.ui.recordActions.runFromExecuteMenu(RESET, { from: 'list' });
      await fsoc.ui.modules.openRecordSettled('alerts', alert.id);
      await fsoc.ui.recordActions.openCommentsWith(`${ip} removed from the FortiGate ban list`, { timeoutMs: 180_000 });
      await fsoc.ui.recordActions.closeComments();
      await fsocPages.openAlertList(fsoc);
      await fsocPages.filterAlertsByText(fsoc, 'source', SOURCE);
      await snap(fsoc, 'fsg86-11-reset-closed', { expect: 'Malicious IP', crop: fsocPages.alertGrid(fsoc) });
      return `reset undid ${ip} and closed the demo alerts; shots 1`;
    },
  },
});
