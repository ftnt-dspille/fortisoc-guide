// Validate data: FortiSIEM collector health and CMDB, the Search report list, FortiAnalyzer devices and logs, the
// FortiSOAR connector and ingestion screens, and an alert from live replay data. Read-only: nothing is created.
//
// Before a run, sign in once in the kept-open window (docubot kit: make forticloud-signin T=<this repo> DEVICE=fsoc)
// and leave the tenant tab open. Run: make chapter T=<this repo> CH=20-validate-data
import { chapter } from 'docubot';
import { fortisoc, fortisoarPolicy, fsocPages } from 'docubot/products/fortisoc';

/** The collector the guide filters the CMDB by: the one the tenant's devices report through. */
const COLLECTOR = process.env.FSG_COLLECTOR ?? 'xperts_collector';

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
      await fsocPages.openAlertById(fsoc, a.uuid, 'Alert Details');
      await fsoc.shot('fsg20-09-alert-detail');
    },
  },
});
