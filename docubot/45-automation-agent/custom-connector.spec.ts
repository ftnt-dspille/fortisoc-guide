// Install and upgrade a custom connector on an automation agent (45-automation-agent/30-custom-connector.md), run live:
//
//   fsg45-11  Upload Connector panel, then the uploaded Hello Agent 1.0.1 in Manage
//   fsg45-12  Install Connector On Access Node: the agent ticked, then its row Installed (Active)
//   fsg45-13  the agent configuration form (Public visibility) and its Available health check
//   fsg45-14  version 1.1.1 uploaded, the agent row with its upgrade arrow, after the arrow: the agent on 1.1.1 with no configuration
//   fsg45-15  the working path: Uninstall Connector on the agent row, install 1.1.1 again, the configuration created again
//
// The example connector is the page's download (content/45-automation-agent/hello-agent-*.tgz). The agent is a connected
// example agent named by FSG_CONNECTOR_AGENT (default tour-agent). The connector must not be installed before the run: the
// first step refuses otherwise (uninstall it from the tenant first). Steps share state: stopOnFailure.
//
// Run: make chapter T=<this repo> CH=45-automation-agent
import path from 'node:path';
import { chapter, pollUntil, type StepCtx } from 'docubot';
import { fortisoc, fsocPages } from 'docubot/products/fortisoc';

const AGENT = process.env.FSG_CONNECTOR_AGENT ?? 'tour-agent';
const CONNECTOR = 'Hello Agent';
const CONFIG = 'hello-agent-public';
const BUNDLES = path.resolve(__dirname, '../../content/45-automation-agent');
const V100 = path.join(BUNDLES, 'hello-agent-1_0_1.tgz');
const V110 = path.join(BUNDLES, 'hello-agent-1_1_1.tgz');

/** Poll the open connector's Access Nodes rows until one matches. */
async function waitRows(ch: { agentConnectorRows(): Promise<string[]> }, re: RegExp, label: string): Promise<void> {
  await pollUntil(label, async () => ((await ch.agentConnectorRows()).some((r) => re.test(r)) ? 'yes' : ''), { timeoutMs: 120_000, intervalMs: 3000 });
}

let collection = '';

/**
 * Build a one-step manual playbook in the designer: Hello Agent <action> on the agent, with the configuration `CONFIG`
 * and Person "guide". Optionally shoots the filled step panel. Returns the playbook's name.
 */
async function buildHelloPlaybook(ctx: StepCtx, kind: string, action: string, panelShot?: string): Promise<string> {
  const fsoc = await ctx.open(fortisoc, 'fsoc');
  if (!collection) {
    collection = ctx.scratch.name('fsg connector');
    await ctx.scratch.create('collections', collection, () => fsoc.ui.playbooks.createCollection(collection));
  }
  const name = ctx.scratch.name(`Hello Agent ${kind}`);
  const pb = await fsoc.ui.designer.buildManualTriggerPlaybook({
    name, title: name, collection, module: 'Alerts', execution: 'no-record',
    onCreated: (created) => { ctx.scratch.track({ kind: 'workflows', id: created.uuid, label: created.name }); },
  });
  await fsoc.ui.designer.addConnectorStep({
    fromStep: 'Start', name: action, connector: CONNECTOR, configuration: CONFIG, action,
    place: 'drag', target: 'agent', agent: AGENT, params: { Person: 'guide' },
    onFilled: panelShot ? () => fsoc.shot(panelShot, {
      expect: action, highlight: [fsocPages.locateText(fsoc, 'Agent'), fsocPages.locateText(fsoc, /^Action:/)],
    }) : undefined,
  });
  await fsoc.ui.designer.savePlaybook();
  await fsoc.ui.designer.expectStepConnected({ parent: 'Start', step: action });
  await fsoc.ui.designer.finishPlaybook({ workflowUuid: pb.uuid, chain: ['Start', action], keep: pb.keep });
  return name;
}

/** Run the open playbook from the designer and show the step's OUTPUT in the run log. */
async function runAndShowLog(ctx: StepCtx, action: string, shotId: string, expect: string): Promise<string> {
  const fsoc = await ctx.open(fortisoc, 'fsoc');
  await fsoc.ui.designer.triggerFromDesigner();
  const run = await fsoc.ui.executionLog.waitForRunFinished();
  await fsoc.ui.executionLog.openExecutionLogStep(action);
  await fsoc.ui.executionLog.stepTab('OUTPUT');
  await fsoc.ui.executionLog.expandAll();
  await fsoc.shot(shotId, { expect, highlight: [fsocPages.locateText(fsoc, expect)] });
  return run.status;
}

export default chapter('45-automation-agent', {
  devices: ['fsoc'],
  scratch: ['collections', 'workflows'],
  policy: { name: '45-automation-agent', scrubSkip: ['date-or-time'] },
  stopOnFailure: true,
  stepTimeoutMs: 10 * 60_000,
  steps: {
    'fsg45-11-upload': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const labels = await fsoc.ui.contentHub.installedConnectorLabels();
      if (labels.includes(CONNECTOR)) throw new Error(`${CONNECTOR} is already installed: uninstall it from the tenant before the run`);
      await fsoc.ui.contentHub.openUploadConnector();
      await fsoc.shot('fsg45-11-upload-panel', { expect: 'Upload Connector', highlight: [fsocPages.locateText(fsoc, 'Browse File')] });
      const out = await fsoc.ui.contentHub.uploadConnectorBundle(V100);
      if (!/added successfully/i.test(out)) throw new Error(`upload did not report success: ${out}`);
      await fsoc.ui.contentHub.searchInstalledContent(CONNECTOR);
      await fsoc.shot('fsg45-11-uploaded', { expect: 'Hello Agent', highlight: [fsocPages.locateText(fsoc, 'Hello Agent')] });
    },

    'fsg45-12-install': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const ch = fsoc.ui.contentHub;
      await ch.openConnectorVersion(CONNECTOR, '1.0.1');
      await ch.openConnectorTab('Access Nodes');
      await ch.installOnAccessNode(AGENT, {
        onPicked: () => fsoc.shot('fsg45-12-install-pick-agent', { expect: '1 selected', highlight: [fsocPages.locateText(fsoc, AGENT)] }),
      });
      await waitRows(ch, /Installed \(Active\)/, 'agent row installed');
      await fsoc.shot('fsg45-12-installed', { expect: 'Installed (Active)', highlight: [fsocPages.locateText(fsoc, 'Installed (Active)')] });
    },

    'fsg45-13-configure': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const ch = fsoc.ui.contentHub;
      await ch.openConnectorVersion(CONNECTOR, '1.0.1');
      await ch.openConnectorTab('Configurations');
      await ch.setConfigurationTarget('agent', AGENT);
      await ch.addConfiguration({
        name: CONFIG, agent: AGENT, publicVisibility: true, fields: { Greeting: 'Hello from the agent' },
        beforeSave: () => fsoc.shot('fsg45-13-config-form', { expect: 'Public', highlight: [fsocPages.locateText(fsoc, 'Public')] }),
      });
      await fsoc.shot('fsg45-13-config-health', { expect: 'Available' });
    },

    'fsg45-16-run-hello': async (ctx) => {
      await buildHelloPlaybook(ctx, 'Say Hello 1.0.1', 'Say Hello', 'fsg45-16-step-panel');
      const status = await runAndShowLog(ctx, 'Say Hello', 'fsg45-16-log-output', 'Hello from the agent');
      if (!/finish/i.test(status)) throw new Error(`the Say Hello run did not finish: ${status}`);
    },

    'fsg45-14-upgrade-arrow': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const ch = fsoc.ui.contentHub;
      const out = await ch.uploadConnectorBundle(V110);
      if (!/added successfully/i.test(out)) throw new Error(`upload did not report success: ${out}`);
      await ch.openConnectorVersion(CONNECTOR, '1.1.1');
      await ch.openConnectorTab('Access Nodes');
      await fsoc.shot('fsg45-14-upgrade-arrow', { expect: '1.0.1' });
      await ch.agentRowAction(AGENT, 'Upgrade Connector');
      await waitRows(ch, /1\.1\.1 Installed \(Active\)/, 'agent row on 1.1.1');
      await fsoc.shot('fsg45-14-after-upgrade', { expect: '1.1.1' });
      await ch.openConnectorTab('Configurations');
      await ch.setConfigurationTarget('agent', AGENT);
      await fsoc.shot('fsg45-14-config-gone', { expect: 'Configuration' });
      // The reader's next try: create the configuration again on 1.1.1, then run an action.
      await ch.addConfiguration({ name: CONFIG, agent: AGENT, publicVisibility: true, healthOptional: true, fields: { Greeting: 'Hello from the agent' } });
    },

    'fsg45-17-run-after-arrow': async (ctx) => {
      // After the arrow the tenant has lost the connector's operations: the designer's Configuration list for the agent stays empty.
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      if (!collection) {
        collection = ctx.scratch.name('fsg connector');
        await ctx.scratch.create('collections', collection, () => fsoc.ui.playbooks.createCollection(collection));
      }
      const name = ctx.scratch.name('Hello Agent after upgrade');
      await fsoc.ui.designer.buildManualTriggerPlaybook({
        name, title: name, collection, module: 'Alerts', execution: 'no-record',
        onCreated: (created) => { ctx.scratch.track({ kind: 'workflows', id: created.uuid, label: created.name }); },
      });
      await fsoc.ui.designer.addConnectorStep({
        fromStep: 'Start', name: 'Say Hello', connector: CONNECTOR, action: 'Say Hello',
        place: 'drag', target: 'agent', agent: AGENT, expectNoConfiguration: true,
        onFilled: () => fsoc.shot('fsg45-17-no-configuration', {
          expect: 'Configuration', highlight: [fsocPages.locateText(fsoc, /^Configuration:/)],
        }),
      });
    },

    'fsg45-15-uninstall-install': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const ch = fsoc.ui.contentHub;
      await ch.openConnectorVersion(CONNECTOR, '1.1.1');
      await ch.openConnectorTab('Access Nodes');
      await ch.agentRowAction(AGENT, 'Uninstall Connector');
      await pollUntil('agent row gone', async () => ((await ch.agentConnectorRows()).some((r) => r.includes(AGENT)) ? '' : 'gone'), { timeoutMs: 120_000, intervalMs: 3000 });
      await fsoc.shot('fsg45-15-uninstalled', { expect: 'Install Connector On Access Node' });
      await ch.installOnAccessNode(AGENT);
      await waitRows(ch, /1\.1\.1 Installed \(Active\)/, 'agent row on 1.1.1');
      await ch.openConnectorTab('Configurations');
      await ch.setConfigurationTarget('agent', AGENT);
      await ch.addConfiguration({ name: CONFIG, agent: AGENT, publicVisibility: true, fields: { Greeting: 'Hello from the agent' } });
      await fsoc.shot('fsg45-15-config-again', { expect: 'Available' });
      // The designer pins a connector step to the first installed version: remove 1.0.1 so the steps offer the 1.1.1 actions.
      await ch.uninstallConnectorVersion(CONNECTOR, '1.0.1');
    },

    'fsg45-18-run-after-fix': async (ctx) => {
      await buildHelloPlaybook(ctx, 'Shout 1.1.1', 'Shout');
      const status = await runAndShowLog(ctx, 'Shout', 'fsg45-18-log-shout', 'Hello from the agent, guide!');
      if (!/finish/i.test(status)) throw new Error(`the Shout run did not finish: ${status}`);
    },
  },
});
