// The SSH playbooks of 74-ssh-playbooks.md, from live tenant state: the standing connector's
// Discover/Manage surfaces, the two scratch playbooks drag-placed in the designer (Host Facts,
// and Check Port with its port prompt and its Set Variable message), the runs over a scratch
// alert, and the standing Block IP playbook's step panel and run log.
//
// Standing state, reused and never deleted: the SSH connector (installed on the tenant and the
// tour agent), its configurations tour-ssh and script-host (both health check Available), the
// Agent Tour collection and the standing Agent: Block IP on Script Host playbook. The Block IP
// run appends to the script host's blocklist file - the chapter's own artifact on that host, not
// tenant state, and teardown leaves it.
//
// Scratch: one collection, the two playbooks, one alert. Teardown deletes exactly those and
// verifies they are gone.
//
// Step dependencies: fsg74-03-run-and-logs runs the playbooks fsg74-02-build-playbooks builds. Its
// arrange rebuilds whatever is missing through the same designer path, so ONLY=fsg74-03-run-and-logs
// works alone; in a full run it finds them and builds nothing. fsg74-01-config-pictures reads only
// standing state and is always runnable. (Step ids carry their two-digit index: the kit's step
// selection - ONLY/SKIP/FROM - matches ids of the shape <chapter>-<NN>-<name> only.)
//
// The agent and configuration names, and the two target hosts' addresses, are lab identities:
// they live in the gitignored labconfig.local.yaml (env: and DOCUBOT_SHOW_AS), which shows the
// hosts under the documentation ranges in every picture, so neither a picture nor a tracked file
// carries the real ones.
//
// Before a run, sign in once in the kept-open window (docubot kit: make forticloud-signin
// T=<this repo> DEVICE=fsoc) and leave the tenant tab open. Run: make chapter T=<this repo> CH=70-agent-playbooks
import { chapter, type StepCtx } from 'docubot';
import { fortisoc, fortisoarPolicy } from 'docubot/products/fortisoc';
import type { FortisoarSession } from 'docubot/products/fortisoc';

/** The page's `<your-name>` placeholder: every object this chapter creates carries it. */
const IDENT = 'fsg';
const COLLECTION = `${IDENT} agent tour`;
const HOST_FACTS = 'Agent: Host Facts';
const CHECK_PORT = 'Agent: Check Port';
/** The Execute-menu entry and the input-prompt title are the trigger's Button Label, not the playbook's name. */
const CHECK_PORT_LABEL = 'Agent Check Port';
const STANDING_BLOCK = 'Agent: Block IP on Script Host';
/** The standing Block IP playbook's trigger Button Label. */
const STANDING_BLOCK_LABEL = 'Block IP on Script Host';
const STANDING_COLLECTION = 'Agent Tour';
const ALERT_NAME = 'Beaconing from developer laptop';
const BLOCKED_IP = '203.0.113.50';
const REASON = 'O\'Brien\'s laptop beaconing; see "C2" note';
const TICKET = 'IR-2214';
const PORT_22 = '22';
const PORT_8443 = '8443';
const FACTS_COMMAND = 'hostname; whoami; uptime';
const PORT_COMMAND = "ss -ltn 'sport = :{{ vars.input.params.port | int }}' | tail -n +2 | grep -q . && echo listening || echo closed";
const NOTE_MESSAGE = "Port {{ vars.input.params.port }} on the agent's SSH target: {{ vars.steps.Check_Port.data | trim }}";

/**
 * The connector surfaces' own white-on-color badges and buttons (Installed (Active) on green,
 * Edit/Export/Install Connector On Agent on teal): the product's chrome, low-contrast by design,
 * not an overlay or masking defect. The contrast gate exempts these labels.
 */
const CONNECTOR_CHROME_SKIP = [
  /^Installed \(Active\)$/i, /^Available$/i, /^Edit$/i, /^Export$/i, /^Uninstall$/i,
  /^Install Connector On Agent$/i, /^Add Configuration$/i, /^Health Check$/i,
];
/** The record view, prompt dialog, comments panel and log panels' accent controls: white on the
 * app teal (2.94:1) and the dim empty-panel hints, exactly as a reader of the live screen sees
 * them. The same rendering the original walkthrough's pictures show. */
const RECORD_CHROME_SKIP = [
  /^Actions$/i, /^Execute$/i, /^Cancel$/i, /^Options$/i, /^Send$/i, /^OUTPUT$/i,
  /^Workspace$/i, /^New Comment$/i, /^There are no comments\./i,
];

/** The lab identities the pictures show, from the gitignored labconfig (env:). */
function sshIdentities(): { agent: string; sshConfig: string } {
  const agent = process.env.FSG_SSH_AGENT;
  const sshConfig = process.env.FSG_SSH_CONFIG;
  if (!agent || !sshConfig) {
    throw new Error('set FSG_SSH_AGENT and FSG_SSH_CONFIG in docubot/labconfig.local.yaml (env:): '
      + 'the automation agent and its SSH configuration the pictures show');
  }
  return { agent, sshConfig };
}

/** The playbook's uuid by exact name (null when absent) - the arrange's count-verified read. */
async function playbookUuid(fsoc: FortisoarSession, name: string): Promise<string | null> {
  const rows = await fsoc.api('GET', '/api/3/workflows?$limit=1000') as { 'hydra:member'?: Array<{ name?: string; uuid?: string }> };
  const hit = (rows?.['hydra:member'] ?? []).find((w) => w.name === name);
  return hit?.uuid ?? null;
}

/**
 * Build one or both scratch playbooks the way the prose builds them: trigger form, then
 * drag-placed steps whose routes build on their saves, each save proven from the designer model.
 * `shoot` adds the build pictures (fsg74-04/05/06); the arrange runs it with shoot: false.
 * Every created playbook is tracked the moment its record exists.
 */
async function buildSshPlaybooks(
  ctx: StepCtx,
  fsoc: FortisoarSession,
  opts: { agent: string; sshConfig: string; shoot: boolean; which?: { hostFacts?: boolean; checkPort?: boolean } },
): Promise<void> {
  const which = { hostFacts: true, checkPort: true, ...opts.which };
  const track = (created: { uuid: string; name: string }) =>
    ctx.scratch.track({ kind: 'workflows', id: created.uuid, label: created.name });

  if (which.hostFacts && !(await playbookUuid(fsoc, HOST_FACTS))) {
    // No record input — but the Manual trigger's module picker is still required on 8.0.1 (an
    // empty pick silently rejects the panel's Save), so Alerts is picked here exactly as the
    // original walkthrough's picture shows: the button still shows in an alert's Execute menu
    // (the menu lists every manual trigger by its button label).
    const hf = await fsoc.ui.designer.buildManualTriggerPlaybook({
      name: HOST_FACTS,
      title: 'Agent Host Facts',
      collection: COLLECTION,
      module: 'Alerts',
      execution: 'no-record',
      onCreated: track,
    });
    await fsoc.ui.designer.addConnectorStep({
      fromStep: 'Start',
      name: 'Host Facts',
      connector: 'SSH',
      configuration: opts.sshConfig,
      action: 'Execute remote command',
      place: 'drag',
      target: 'agent',
      agent: opts.agent,
      params: { Command: FACTS_COMMAND },
    });
    await fsoc.ui.designer.savePlaybook();
    await fsoc.ui.designer.expectStepConnected({ parent: 'Start', step: 'Host Facts' });
    await fsoc.ui.designer.finishPlaybook({ workflowUuid: hf.uuid, chain: ['Start', 'Host Facts'], keep: hf.keep });
  }

  if (which.checkPort && !(await playbookUuid(fsoc, CHECK_PORT))) {
    const cp = await fsoc.ui.designer.buildManualTriggerPlaybook({
      name: CHECK_PORT,
      title: 'Agent Check Port',
      collection: COLLECTION,
      module: 'Alerts',
      execution: 'requires-record',
      runMode: 'separately',
      prompts: [{ name: 'port' }],
      onCreated: track,
      onFilled: opts.shoot ? () => fsoc.shot('fsg74-04-playbook-manual-trigger', {
        // The trigger form's own dim labels and helper lines (2.5:1 grey on the dark theme), and
        // its accent-colored controls — the selected module and prompt chips, the row's Input
        // Field label, the panel's Save and the toolbar's Save Playbook (white on the app teal,
        // 2.94:1). The picture shows them exactly as a reader of the live screen sees them.
        contrastSkip: [
          /^Run Mode$/i, /^Choose record modules /i, /^Alerts$/i, /^port$/i,
          /^Input Field$/i, /^Save$/i, /^Save Playbook$/i,
        ],
      }) : undefined,
    });
    // The prompt survived the publish: reopen the trigger and read its rows back.
    await fsoc.ui.designer.openCanvasStep('Start');
    await fsoc.ui.designer.expectTriggerPrompts([{ name: 'port' }]);
    await fsoc.ui.designer.closeStepPanel();

    // The connector step with Target > Agent: its picture shows the panel filled, before its save
    // (place: 'drag' - the reader's way; the route from Start builds on the save).
    await fsoc.ui.designer.addConnectorStep({
      fromStep: 'Start',
      name: 'Check Port',
      connector: 'SSH',
      configuration: opts.sshConfig,
      action: 'Execute remote command',
      place: 'drag',
      target: 'agent',
      agent: opts.agent,
      params: { Command: PORT_COMMAND },
      onFilled: opts.shoot
        ? () => fsoc.shot('fsg74-05-playbook-connector-target-agent', { contrastSkip: CONNECTOR_CHROME_SKIP })
        : undefined,
    });

    // The message sits on a step AFTER the connector step: a step's own Message cannot read that
    // step's result (the prose's note), so Note Result posts the Check Port output to the alert.
    // The YAML's port_state variable is deliberately not set: the prose's designer steps give this
    // step only the Message (which reads the step result directly), and the dictionary's value
    // field is the one surface this build does not drive.
    await fsoc.ui.designer.addSetVariableStep({
      fromStep: 'Check Port',
      name: 'Note Result',
      message: NOTE_MESSAGE,
    });
    await fsoc.ui.designer.savePlaybook();
    await fsoc.ui.designer.expectStepConnected({ parent: 'Check Port', step: 'Note Result' });
    if (opts.shoot) await fsoc.shot('fsg74-06-playbook-check-port-steps');
    await fsoc.ui.designer.finishPlaybook({ workflowUuid: cp.uuid, chain: ['Start', 'Check Port', 'Note Result'], keep: cp.keep });
  }
}

export default chapter('70-agent-playbooks', {
  devices: ['fsoc'],
  // The run step's arrange rebuilds both playbooks through the designer (~3 min) and the step
  // then runs two playbooks and waits for their comments; the default 180 s step budget cannot
  // hold it (the 240 s deadline fired while the flow was still working).
  stepTimeoutMs: 600_000,
  policy: fortisoarPolicy,
  scratch: ['collections', 'workflows', 'alerts'],
  steps: {
    // Part 1: the standing connector's surfaces. Read-only: the SSH connector is installed on the
    // tenant and the agent already, so the Discover picture shows the search result grid the prose
    // points at, and the Agents tab shows the row the prose promises.
    'fsg74-01-config-pictures': async (ctx) => {
      const { agent, sshConfig } = sshIdentities();
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsoc.viewport(1600, 900);
      await fsoc.reloadAppRoot();

      await fsoc.ui.contentHub.openDiscover();
      const tiles = await fsoc.ui.contentHub.searchDiscover('SSH');
      if (!tiles.includes('SSH')) {
        throw new Error(`the Discover search for SSH does not show the SSH tile (tiles: ${tiles.join(', ')})`);
      }
      await fsoc.shot('fsg74-01-content-hub-ssh-connector');

      await fsoc.ui.contentHub.openManage();
      await fsoc.ui.contentHub.searchInstalledContent('SSH', { expectCount: 2 });
      await fsoc.ui.contentHub.openConnector('SSH');
      await fsoc.ui.contentHub.openConnectorTab('Agents');
      await fsoc.shot('fsg74-02-ssh-connector-agents-tab', { contrastSkip: CONNECTOR_CHROME_SKIP });

      await fsoc.ui.contentHub.openConnectorTab('Configurations');
      // The tab defaults to Self mode ("CONFIGURATION: NOT CONFIGURED", blank form); the
      // agent-scoped configurations only render under the Agent target the prose sets.
      await fsoc.ui.contentHub.setConfigurationTarget('agent', agent);
      if (!(await fsoc.ui.contentHub.selectConfig(sshConfig))) {
        throw new Error(`the SSH connector does not list the ${sshConfig} configuration on the agent target`);
      }
      // The health check the prose promises: re-run it on the agent and require Available.
      const health = await fsoc.ui.contentHub.checkConnectorHealth(sshConfig);
      if (health.status !== 'Available') {
        throw new Error(`the ${sshConfig} health check reads "${health.status}", not Available`);
      }
      await fsoc.shot('fsg74-03-ssh-configuration-on-agent', { contrastSkip: CONNECTOR_CHROME_SKIP });
      return `standing state: SSH connector, ${sshConfig} ${health.status}; shots 3`;
    },

    // Part 2: the two playbooks, drag-placed, each save proven. The trigger picture shows the
    // filled form unsaved; the connector picture shows the filled panel unsaved; the canvas
    // picture shows the committed, connected chain.
    'fsg74-02-build-playbooks': async (ctx) => {
      const { agent, sshConfig } = sshIdentities();
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsoc.viewport(1600, 900);
      await fsoc.reloadAppRoot();

      await ctx.scratch.create('collections', COLLECTION, () => fsoc.ui.playbooks.createCollection(COLLECTION));
      await buildSshPlaybooks(ctx, fsoc, { agent, sshConfig, shoot: true });
      return `collection ${COLLECTION}; playbooks built and published; shots 3`;
    },

    // Part 3: the runs. One scratch alert accumulates everything the prose shows: the Execute
    // menu (all three button labels), the filled port prompt, both port results as comments, the
    // Check Port run log, the filled Block IP prompt, the standing Run Script panel, and the
    // Block IP run's Parse Result log.
    'fsg74-03-run-and-logs': async (ctx) => {
      const { agent, sshConfig } = sshIdentities();
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsoc.viewport(1600, 900);
      await fsoc.reloadAppRoot();

      // Arrange: the playbooks part 2 builds (rebuild whatever is missing by the same designer
      // path, so this step runs alone).
      const cols = await fsoc.api('GET', '/api/3/workflow_collections?$limit=200') as { 'hydra:member'?: Array<{ name?: string }> };
      if (!(cols?.['hydra:member'] ?? []).some((c) => c.name === COLLECTION)) {
        await ctx.scratch.create('collections', COLLECTION, () => fsoc.ui.playbooks.createCollection(COLLECTION));
      }
      const have = {
        hostFacts: !!(await playbookUuid(fsoc, HOST_FACTS)),
        checkPort: !!(await playbookUuid(fsoc, CHECK_PORT)),
      };
      // buildSshPlaybooks' `which` selects what to BUILD; pass the complement of what exists.
      await buildSshPlaybooks(ctx, fsoc, {
        agent, sshConfig, shoot: false,
        which: { hostFacts: !have.hostFacts, checkPort: !have.checkPort },
      });

      // The scratch alert, created already extracted (a box without the extraction playbook leaves
      // a new alert in "New", and its detail view then shows the extraction banner in pictures).
      const severity = await fsoc.records.picklistIri('Severity', 'High');
      const extracted = await fsoc.records.picklistIri('AlertState', 'Indicator Extracted');
      // scratch.create's make must return the object's ID (that is what gets tracked); the record
      // object itself would enter the ledger stringified ('[object Object]') and no cleanup could
      // ever address it.
      const alertId = await ctx.scratch.create('alerts', ALERT_NAME, async () => {
        const created = await fsoc.records.create<{ '@id'?: string; uuid?: string }>('alerts', {
          name: ALERT_NAME,
          severity,
          state: extracted,
          sourceIp: BLOCKED_IP,
          description: 'Repeated outbound HTTPS connections from a developer laptop to an address in a feed-flagged range. Seeded by the 74 picture run; it removes this alert at the end.',
        });
        const id = (created['@id'] ?? created.uuid ?? '').split('/').pop();
        if (!id) throw new Error(`alert ${ALERT_NAME}: the create returned no @id or uuid`);
        return id;
      });

      // The Execute menu: reopen the record until the just-published trigger shows, then require
      // the button labels the run flow chooses from this menu. A no-record trigger (Agent Host
      // Facts) does not appear in a record's Execute menu — the original walkthrough's own menu
      // picture shows the same entries without it.
      if (!(await fsoc.ui.recordActions.waitForExecuteMenuEntry('alerts', alertId, 'Agent Check Port'))) {
        throw new Error("the Agent Check Port trigger never appeared in the alert's Execute menu (4 record reopens)");
      }
      const entries = await fsoc.ui.recordActions.openExecuteMenu('', { waitFor: 'Agent Check Port' });
      for (const label of ['Agent Check Port', 'Block IP on Script Host']) {
        if (!entries.some((e) => e.label === label)) {
          throw new Error(`the Execute menu does not list "${label}" (entries: ${entries.map((e) => e.label).join(', ')})`);
        }
      }
      await fsoc.shot('fsg74-07-alert-execute-playbook-menu', { contrastSkip: RECORD_CHROME_SKIP });

      // Run 1: port 22. The prompt picture shows the dialog filled, before its Execute.
      await fsoc.ui.recordActions.runFromExecuteMenu(CHECK_PORT_LABEL);
      await fsoc.ui.recordActions.fillExecuteInputs(CHECK_PORT_LABEL, { port: PORT_22 });
      await fsoc.shot('fsg74-08-alert-port-input', { contrastSkip: RECORD_CHROME_SKIP });
      await fsoc.ui.recordActions.submitExecuteInputs(CHECK_PORT_LABEL, { port: PORT_22 });
      const note22 = NOTE_MESSAGE
        .replace('{{ vars.input.params.port }}', PORT_22)
        .replace('{{ vars.steps.Check_Port.data | trim }}', 'listening');
      await fsoc.ui.recordActions.openComments();
      await fsoc.ui.recordActions.waitForComment(note22);

      // Run 2: port 8443 - the closed case the prose tries.
      await fsoc.ui.recordActions.runFromExecuteMenu(CHECK_PORT_LABEL);
      await fsoc.ui.recordActions.submitExecuteInputs(CHECK_PORT_LABEL, { port: PORT_8443 });
      const note8443 = NOTE_MESSAGE
        .replace('{{ vars.input.params.port }}', PORT_8443)
        .replace('{{ vars.steps.Check_Port.data | trim }}', 'closed');
      await fsoc.ui.recordActions.waitForComment(note8443);
      await fsoc.shot('fsg74-09-alert-playbook-comments', { contrastSkip: RECORD_CHROME_SKIP });

      // The run log: open the run, select the Check Port step, and show the agent's OUTPUT.
      await fsoc.ui.recordActions.openPlaybookLogs({ select: CHECK_PORT });
      await fsoc.ui.executionLog.waitForRunFinished();
      await fsoc.ui.executionLog.openExecutionLogStep('Check Port');
      await fsoc.ui.executionLog.stepTab('OUTPUT');
      await fsoc.shot('fsg74-10-playbook-log-check-port', { contrastSkip: RECORD_CHROME_SKIP });

      // The log check leaves the record's playbook-logs section mounted over the Execute menu's
      // click area: its section intercepted the Block IP menu item's click even with the comments
      // drawer closed (runs 1 and 2 clicked fine before any log panel was opened). A full page
      // load clears the panel state; the menu wait re-opens the record and leaves the menu open.
      if (!(await fsoc.ui.recordActions.waitForExecuteMenuEntry('alerts', alertId, STANDING_BLOCK_LABEL))) {
        throw new Error("the Block IP on Script Host trigger never appeared in the alert's Execute menu (4 record reopens)");
      }
      await fsoc.ui.recordActions.runFromExecuteMenu(STANDING_BLOCK_LABEL);
      await fsoc.ui.recordActions.fillExecuteInputs(STANDING_BLOCK_LABEL, { ip: BLOCKED_IP, reason: REASON, ticket: TICKET });
      await fsoc.shot('fsg74-11-alert-block-script-input', { contrastSkip: RECORD_CHROME_SKIP });
      await fsoc.ui.recordActions.submitExecuteInputs(STANDING_BLOCK_LABEL, { ip: BLOCKED_IP, reason: REASON, ticket: TICKET });

      // While the run executes: the standing Run Script step's filled panel, opened verify-only
      // (no save - the standing playbook is never edited).
      await fsoc.ui.designer.openPlaybook({ collectionName: STANDING_COLLECTION, playbookName: STANDING_BLOCK });
      await fsoc.ui.designer.openCanvasStep('Run Script');
      await fsoc.shot('fsg74-12-playbook-run-script-command', { contrastSkip: CONNECTOR_CHROME_SKIP });
      await fsoc.ui.designer.closeStepPanel();
      await fsoc.ui.designer.leaveDesigner();

      // The run's Parse Result log: the parsed JSON the prose shows. The designer visit left the
      // app at its root with no record open, where the log sidenav opens in the dashboard's
      // context (the run selection and step clicks then find nothing); re-open the alert first,
      // the way the reader returns to it.
      await fsoc.ui.modules.openRecord('alerts', alertId);
      await fsoc.ui.recordActions.openPlaybookLogs({ select: STANDING_BLOCK });
      await fsoc.ui.executionLog.waitForRunFinished();
      await fsoc.ui.executionLog.openExecutionLogStep('Parse Result');
      await fsoc.ui.executionLog.stepTab('OUTPUT');
      await fsoc.shot('fsg74-13-playbook-log-parse-result', { contrastSkip: RECORD_CHROME_SKIP });
      return `alert ${alertId}; 3 runs; shots 7`;
    },
  },
});
