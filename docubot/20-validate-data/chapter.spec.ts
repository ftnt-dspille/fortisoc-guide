// Validate data: FortiSIEM collector health and CMDB, the Search report list, FortiAnalyzer devices and logs, the
// FortiSOAR connector and ingestion screens, and an alert from live replay data. Nothing is created; fsg20-24 runs the
// unlock playbook, which only marks the FortiSIEM ingestion playbooks editable (they already are on this tenant).
//
// Before a run, sign in once in the kept-open window (docubot kit: make forticloud-signin T=<this repo> DEVICE=fsoc)
// and leave the tenant tab open. Run: make chapter T=<this repo> CH=20-validate-data
import * as path from 'node:path';
import { chapter } from 'docubot';
import { fortisoc, fortisoarPolicy, fsocPages } from 'docubot/products/fortisoc';

/** The collector the guide filters the CMDB by: the one the tenant's devices report through. */
const COLLECTOR = 'xperts_collector';

/** Data mapping page: the FortiSIEM ingestion collection, its playbooks and the IPS alert from the investigation chapter. */
const FSM_COLLECTION = 'Fortinet FortiSIEM 6.0.0 TestIngestion(6740d9bd-e3a8-4bf6-968b-9280addbbfa1)';
const FSM_INGEST = 'FortiSIEM > Ingest';
const FSM_EVENTS = '>> FortiSIEM > Fetch Associated events for Incident';
/** An IPS alert whose indicators are extracted (an alert still in state New shows a permanent loading banner). */
/** The unlock playbook the page offers for download. */
const UNLOCK_FILE = path.resolve(__dirname, '../../static/downloads/unlock-playbooks-in-collection.json');
const IPS_ALERT_UUID = 'f1073add-cf46-436a-9e8e-0c355eea3c29';

export default chapter('20-validate-data', {
  devices: ['fsoc'],
  policy: fortisoarPolicy,
  steps: {
    'fsg20-01-collector-health': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openSiemCollectorHealth(fsoc);
      await fsoc.shot('fsg20-01-collector-health');
    },
    'fsg20-02-cmdb-discovered-by': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const f = await fsocPages.openSiemCmdb(fsoc);
      await fsocPages.cmdbDiscoveredBy(f, COLLECTOR);
      await fsoc.shot('fsg20-02-cmdb-discovered-by');
    },
    'fsg20-03-search-load-report': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const f = await fsocPages.openSiemSearch(fsoc);
      await fsocPages.openLoadReportShortcuts(f);
      await fsoc.shot('fsg20-03-search-load-report');
    },
    'fsg20-10-top-reporting-devices': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const f = await fsocPages.openSiemSearch(fsoc);
      await fsocPages.runSiemReport(fsoc.page, f, 'Top Reporting Devices');
      // The tenant's own FortiSIEM host is a reporting device: box its first label (the tenant ID), keep the public domain.
      await fsoc.shot('fsg20-10-top-reporting-devices', { maskText: [/[a-z0-9]{6,}(?=\.[a-z0-9-]+\.fortisiem\.forticloud\.com)/] });
    },
    'fsg20-04-analyzer-devices': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAnalyzerDeviceManager(fsoc);
      await fsoc.shot('fsg20-04-analyzer-devices');
    },
    'fsg20-05-analyzer-log-view': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const f = await fsocPages.openAnalyzerLogView(fsoc);
      await fsocPages.setAnalyzerRange(f, 'Any time');
      await fsoc.shot('fsg20-05-analyzer-log-view');
    },
    'fsg20-06-data-ingestion': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openDataIngestion(fsoc);
      await fsocPages.expandIngestion(fsoc, 'Fortinet FortiSIEM');
      await fsoc.shot('fsg20-06-data-ingestion');
    },
    'fsg20-07-tim-menu': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openTimIndicators(fsoc);
      await fsoc.shot('fsg20-07-tim-menu');
    },
    'fsg20-08-alerts-by-source': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertList(fsoc);
      await fsocPages.filterAlertsByType(fsoc, 'Data Leakage');
      await fsocPages.filterAlertsByText(fsoc, 'source', 'FortiSIEM');
      await fsoc.shot('fsg20-08-alerts-by-source');
    },
    'fsg20-09-alert-detail': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      const a = await fsocPages.liveAlert(fsoc, 'Excessive End User Mail');
      await fsocPages.openAlertById(fsoc, IPS_ALERT_UUID, 'Alert Details');
      await fsoc.shot('fsg20-09-alert-detail');
    },
    'fsg20-11-ips-incident-details': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertById(fsoc, IPS_ALERT_UUID, 'Alert Details');
      await fsocPages.scrollAlertToText(fsoc, 'Incident Source');
      await fsoc.shot('fsg20-11-ips-incident-details', { expect: ['Incident Source', 'Incident Details'] });
    },
    'fsg20-12-ips-evidence-event-action': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertById(fsoc, IPS_ALERT_UUID);
      await fsocPages.showEvidenceColumn(fsoc, 'Event Action');
      await fsoc.shot('fsg20-12-ips-evidence-event-action', { highlight: [fsocPages.locateText(fsoc, 'Event Action')], expect: ['Event Action', '0 (Permit)'] });
    },
    'fsg20-13-ips-evidence-firewall-action': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertById(fsoc, IPS_ALERT_UUID);
      await fsocPages.showEvidenceColumn(fsoc, 'Firewall Action');
      await fsoc.shot('fsg20-13-ips-evidence-firewall-action', { highlight: [fsocPages.locateText(fsoc, /^Firewall Action/)], expect: ['Firewall Action', 'detected'] });
    },
    'fsg20-14-ingest-canvas': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybookStep(fsoc, FSM_COLLECTION, FSM_INGEST);
      await fsoc.shot('fsg20-14-ingest-canvas', { expect: ['FortiSIEM > Ingest', 'Create Record'] });
    },
    'fsg20-15-create-record-update-list': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybookStep(fsoc, FSM_COLLECTION, FSM_INGEST, 'Create Record');
      await fsoc.shot('fsg20-15-create-record-update-list', { highlight: [fsocPages.locateText(fsoc, 'Threat Action')], expect: ['Selectively update', 'Threat Name'] });
      await fsocPages.leaveDesignerUnsaved(fsoc);
    },
    'fsg20-16-create-record-threat-jinja': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybookStep(fsoc, FSM_COLLECTION, FSM_INGEST, 'Create Record', 'Threat');
      await fsoc.shot('fsg20-16-create-record-threat-jinja', { highlight: [fsocPages.locateText(fsoc, /^Threat Action:/)], expect: ['vars.item.eventType', 'toDict'] });
      await fsocPages.leaveDesignerUnsaved(fsoc);
    },
    'fsg20-21a-playbooks-import-button': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybooksList(fsoc);
      await fsoc.shot('fsg20-21a-playbooks-import-button', { highlight: fsocPages.playbookImportButton(fsoc), expect: ['Include System Collections', 'Import'] });
    },
    'fsg20-21b-import-dialog-uploader': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybookImportDialog(fsoc);
      await fsoc.shot('fsg20-21b-import-dialog-uploader', { highlight: fsocPages.playbookImportUploaderLink(fsoc), expect: ['Import Collections', 'standard uploader'] });
      await fsocPages.cancelPlaybookImport(fsoc);
    },
    'fsg20-21-import-unlock-playbook': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.choosePlaybookImport(fsoc, UNLOCK_FILE);
      await fsoc.shot('fsg20-21-import-unlock-playbook', { highlight: fsocPages.playbookImportConfirmButton(fsoc), expect: ['Import Collections', 'Utilities - Playbook Admin'] });
      await fsocPages.cancelPlaybookImport(fsoc);   // already imported on this tenant; the reader selects Import
    },
    'fsg20-22-unlock-collection': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.findCollection(fsoc, 'Utilities - Playbook Admin', { open: /Utilities - Playbook Admin \(1\)/ });
      await fsoc.shot('fsg20-22-unlock-collection', { highlight: [fsocPages.locateText(fsoc, /^Unlock all playbooks/)], expect: ['Utilities - Playbook Admin', 'Unlock all playbooks'] });
    },
    'fsg20-23-execute-unlock': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.searchExecuteMenu(fsoc, 'Unlock', /Unlock playbooks in collections/);
      await fsoc.shot('fsg20-23-execute-unlock', { highlight: [fsocPages.locateText(fsoc, 'Unlock playbooks in collections')], expect: ['Unlock playbooks in collections', 'Utilities - Playbook Admin'] });
    },
    'fsg20-24-unlock-input': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.searchExecuteMenu(fsoc, 'Unlock', /Unlock playbooks in collections/);
      await fsocPages.openExecuteForm(fsoc, /Unlock playbooks in collections/);
      await fsocPages.chooseExecuteSelect(fsoc, 'match_by', 'Name contains');
      await fsocPages.fillExecuteInput(fsoc, 'name_contains', 'FortiSIEM');
      await fsoc.shot('fsg20-24-unlock-input', { expect: ['Unlock playbooks', 'Collection name contains', 'FortiSIEM'] });
      await fsocPages.submitExecuteForm(fsoc, { button: 'Unlock' });
    },
    'fsg20-25-find-ingestion-collection': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.findCollection(fsoc, 'FortiSIEM 6.0.0', { includeSystem: true });
      await fsoc.shot('fsg20-25-find-ingestion-collection', { highlight: [fsocPages.locateText(fsoc, 'Include System Collections')], expect: ['Include System Collections', 'TestIngestion'] });
    },
    'fsg20-26-ingestion-collection-open': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.findCollection(fsoc, 'FortiSIEM 6.0.0', { includeSystem: true, open: /TestIngestion/ });
      await fsoc.shot('fsg20-26-ingestion-collection-open', { highlight: [fsocPages.locateText(fsoc, />> FortiSIEM > Fetch Associa/)], expect: ['Fetch Associa', 'FortiSIEM > Ingest'] });
    },
    'fsg20-17-update-record-threat-action': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openPlaybookStep(fsoc, FSM_COLLECTION, FSM_EVENTS, 'Update Record', 'Threat');
      await fsoc.shot('fsg20-17-update-record-threat-action', { highlight: [fsocPages.locateText(fsoc, /^Threat Action:/)], expect: ['Update Record', 'namespace(acts'] });
      await fsocPages.leaveDesignerUnsaved(fsoc);
    },
    'fsg20-18-alert-threat-action': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertById(fsoc, IPS_ALERT_UUID, 'Alert Details');
      await fsocPages.scrollAlertToField(fsoc, 'Threat Action');
      await fsoc.shot('fsg20-18-alert-threat-action', { highlight: [fsocPages.locateText(fsoc, 'Threat Action'), fsocPages.locateText(fsoc, /^Threat Na/)], expect: ['Threat Action', '(detected)', 'MS.DCERPC'] });
    },
    'fsg20-19-alert-grid-menu': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertList(fsoc);
      await fsocPages.openAlertGridMenuAt(fsoc, 'Threat Action');
      await fsoc.shot('fsg20-19-alert-grid-menu', { highlight: [fsocPages.locateText(fsoc, 'Threat Action')], highlightFit: 'text', expect: ['Reporting Device Name', 'Threat Action'] });
    },
    'fsg20-20-alert-list-threat-action': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocPages.openAlertList(fsoc);
      await fsocPages.filterAlertsByText(fsoc, 'name', 'Permitted IPS Exploit');
      await fsocPages.showAlertColumn(fsoc, 'Threat Action');
      await fsoc.shot('fsg20-20-alert-list-threat-action', { highlight: [fsocPages.locateText(fsoc, /^Threat Acti/)], expect: ['IPS Exploit', 'Permit (det'] });
    },
  },
});
