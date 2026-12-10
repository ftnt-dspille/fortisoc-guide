// Build a block playbook that runs on an agent: the collection, the manual trigger on the Indicators
// module, the FortiGate block and verify steps drag-placed on the canvas (each picture shows the
// canvas growing), and the test indicator's Add form — the pictures of 72-playbook.md, taken from
// live tenant state the step builds first.
//
// Scratch: the step creates its own collection, playbook and indicator and tags them; the run's
// teardown deletes all three and verifies they are gone. Nothing else on the tenant is touched.
// The names carry the run id (ctx.scratch.name), so two runs against the tenant never collide on
// a duplicate-name 409 — and never land on a same-named standing object; ctx.shownAs shows every
// picture the page's plain placeholder name, so the run tag stays out of the prose's pictures.
// The Indicators module does not dedupe values and the tenant already holds an older row for this
// documentation address, so every run adds one more row with the same value; the read-back tracks
// the row THIS run saved (newest first) and teardown removes exactly that one.
//
// The agent and configuration names are lab identities: they live in the gitignored
// labconfig.local.yaml (DOCUBOT_SHOW_AS), which shows them under the generic names the prose's
// placeholder example uses in every picture, so neither a picture nor a tracked file carries the
// real ones.
//
// Run: make chapter T=<this repo> CH=70-agent-playbooks — with FortiCloud sign-in credentials in the
// environment (with-forticloud) the run signs in to the tenant by itself in its own browser; without
// them, sign in once in the kept-open window (docubot kit: make forticloud-signin T=<this repo> DEVICE=fsoc)
// and leave the tenant tab open.
import { chapter } from 'docubot';
import { fortisoc, fortisoarPolicy, fsocPages } from 'docubot/products/fortisoc';

/** The page's `<your-name>` placeholder: every object this chapter creates carries it. */
const IDENT = 'fsg';
const IP = '203.0.113.11';

export default chapter('70-agent-playbooks', {
  devices: ['fsoc'],
  policy: fortisoarPolicy,
  scratch: ['collections', 'workflows', 'indicators'],
  steps: {
    'fsg72-build-block-playbook': async (ctx) => {
      const agent = process.env.FSG_AGENT;
      const fgConfig = process.env.FSG_FG_CONFIG;
      if (!agent || !fgConfig) {
        throw new Error('set FSG_AGENT and FSG_FG_CONFIG in docubot/labconfig.local.yaml (env:): '
          + 'the automation agent and its FortiGate configuration the pictures show');
      }
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsoc.viewport(1600, 900);
      await fsoc.reloadAppRoot();

      // Run-tagged names, shown as the page's plain placeholder names in every picture: two runs
      // (and a run against a same-named standing object) never collide on a duplicate-name 409.
      const collection = ctx.scratch.name(`${IDENT} playbooks`);
      const playbook = ctx.scratch.name(`Agent Block IP - ${IDENT}`);
      ctx.shownAs(collection, `${IDENT} playbooks`);
      ctx.shownAs(playbook, `Agent Block IP - ${IDENT}`);

      // Part 1: collection, playbook, manual trigger. The trigger picture is taken with the form
      // filled but unsaved — the moment the prose tells the reader to check their own screen.
      await ctx.scratch.create('collections', collection, () => fsoc.ui.playbooks.createCollection(collection));
      const pb = await fsoc.ui.designer.buildManualTriggerPlaybook({
        name: playbook,
        module: 'Indicators',
        title: playbook,
        collection,
        execution: 'requires-record',
        runMode: 'separately',
        // Tracked the moment the record exists: a failure later in the build still tears it down.
        onCreated: (created) => { ctx.scratch.track({ kind: 'workflows', id: created.uuid, label: created.name }); },
        onFilled: async () => {
          await fsoc.shot('fsg72-01-trigger-manual-start', {
            // The trigger form's own dim label and helper line (2.5:1 grey on the dark theme):
            // the picture shows them exactly as a reader of the live screen sees them.
            contrastSkip: [/^Run Mode$/i, /^Choose record modules /i],
          });
        },
      });

      // The block step with Target > Agent: its picture shows the panel filled, before its save.
      // place: 'drag' — the reader's way (drag the handle to an empty spot below): the saved step
      // lands there and its route from Start builds on save, so the canvas grows in every picture.
      await fsoc.ui.designer.addConnectorStep({
        fromStep: 'Start',
        name: 'Block On FortiGate',
        connector: 'Fortinet FortiGate',
        configuration: fgConfig,
        action: 'Block IP Address',
        place: 'drag',
        target: 'agent',
        agent,
        params: {
          'Block Method': { select: 'Quarantine Based' },
          'IP Addresses': '{{vars.input.records[0].value}}',
          'Time to Live': { select: '1 Hour' },
        },
        onFilled: async () => {
          await fsoc.shot('fsg72-02-block-on-fortigate-step');
        },
      });
      // The canvas shows the committed, connected step only after the playbook save (a step save
      // alone leaves the node as "Select a Step (PLACEHOLDER)"): save, prove the model, then shoot.
      await fsoc.ui.designer.savePlaybook();
      await fsoc.ui.designer.expectStepConnected({ parent: 'Start', step: 'Block On FortiGate' });
      await fsoc.shot('fsg72-04-canvas-block-connected');

      // The read-back step completes the chain; its save builds the second route the same way.
      // Its filled panel gets the same before-save picture the block step has.
      await fsoc.ui.designer.addConnectorStep({
        fromStep: 'Block On FortiGate',
        name: 'Verify On Device',
        connector: 'Fortinet FortiGate',
        configuration: fgConfig,
        action: 'Get Blocked IP Addresses',
        place: 'drag',
        target: 'agent',
        agent,
        params: { 'Block Method': { select: 'Quarantine Based' } },
        onFilled: async () => {
          await fsoc.shot('fsg72-05-verify-on-device-step');
        },
      });
      await fsoc.ui.designer.savePlaybook();
      await fsoc.ui.designer.expectStepConnected({ parent: 'Block On FortiGate', step: 'Verify On Device' });
      await fsoc.shot('fsg72-06-canvas-chain');
      await fsoc.ui.designer.finishPlaybook({
        workflowUuid: pb.uuid,
        chain: ['Start', 'Block On FortiGate', 'Verify On Device'],
        keep: pb.keep,
      });

      // Part 2: the test indicator. Its picture shows the Add form filled, before its save.
      // Type needs no pick: the Add form defaults it to "IP Address" — and opening that field's
      // lookup popover would swallow the save (its outsideClick dismiss takes the first click
      // outside itself, which is exactly the save button).
      await fsocPages.openTimIndicators(fsoc);
      await fsoc.ui.modules.openRecordAdd('indicators');
      const uuid = await fsoc.ui.modules.fillAndSaveRecordAdd({
        module: 'indicators',
        fields: { value: IP },
        match: { value: IP },
        onFilled: async () => {
          await fsoc.shot('fsg72-03-create-indicator');
        },
      });
      ctx.scratch.track({ kind: 'indicators', id: uuid, label: IP });
      return `playbook ${pb.uuid}; indicator ${uuid}; shots 6`;
    },
  },
});
