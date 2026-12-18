// FortiAI in FortiSOC 26.4.1 (75-ai/79-ai-agents.md, 80-fortiai-settings.md, 81-case-triage-board.md, 82-case-verdict.md):
// the AI agents in Content Hub, the FortiAI switch and token meter, the Case Triage Board with its Review & decide
// drawer, and the FortiAI Case Verdict on a case. Read-only: nothing is created, saved, run or decided.
//
//   fsg75-01  Content Hub filtered to AI Agent, then one agent opened (two pictures)
//   fsg75-03  System Configuration > FortiAI: the switch, consent line and token meter
//   fsg75-04  Cases & Alerts > Case Triage Board, then one card's Review & decide drawer (two pictures)
//   fsg75-06  a case opened on its FortiAI Case Verdict: evidence, next move, recommended actions (three pictures)
//
// The case and the agent are demo data on the tenant: point FSG_CASE at a case your tenant has triaged.
// Run: make chapter T=<this repo> CH=75-ai
import { chapter } from 'docubot';
import { fortisoc, fortisoarPolicy, fsocNew } from 'docubot/products/fortisoc';

const CASE_ID = Number(process.env.FSG_CASE ?? 387);
const AGENT = 'Investigation Summarization';

export default chapter('75-ai', {
  devices: ['fsoc'],
  policy: fortisoarPolicy,
  steps: {
    'fsg75-01-ai-agents': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openInstalledAiAgents(fsoc);
      await fsoc.shot('fsg75-01-ai-agents', { expect: /AI AGENT/ });
    },
    'fsg75-02-agent-detail': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openInstalledAiAgents(fsoc);
      await fsocNew.openContentDetail(fsoc, AGENT);
      await fsoc.shot('fsg75-02-agent-detail', { expect: AGENT });
    },
    'fsg75-03-fortiai-settings': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openAiFeaturesSetup(fsoc);
      // OCR reads a capital I after A as l (FortiAl): the claim takes both.
      await fsoc.shot('fsg75-03-fortiai-settings', { expect: /Enable A[Il1] Features/ });
    },
    'fsg75-04-triage-board': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openCaseTriageBoard(fsoc);
      await fsoc.shot('fsg75-04-triage-board', { expect: /FortiA[Il1] Case Triage Board/ });
    },
    'fsg75-05-triage-review': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openCaseTriageBoard(fsoc);
      // The board lists the last 24 hours only: open its first card instead of a fixed case.
      await fsocNew.openTriageCardReview(fsoc);
      await fsoc.shot('fsg75-05-triage-review', { expect: /WHAT FORTIA[Il1] FOUND/i });
    },
    'fsg75-06-case-verdict': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openCaseVerdict(fsoc, CASE_ID);
      await fsoc.shot('fsg75-06-case-verdict', { expect: /FortiA[Il1] Case Verdict/ });
    },
    'fsg75-07-verdict-next-move': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openCaseVerdict(fsoc, CASE_ID);
      await fsocNew.glideTo(fsoc, /Predicted Next Move/);
      await fsoc.shot('fsg75-07-verdict-next-move', { expect: 'Predicted Next Move' });
    },
    'fsg75-08-verdict-actions': async (ctx) => {
      const fsoc = await ctx.open(fortisoc, 'fsoc');
      await fsocNew.openCaseVerdict(fsoc, CASE_ID);
      await fsocNew.glideTo(fsoc, /Recommended Actions/);
      await fsoc.shot('fsg75-08-verdict-actions', { expect: /Recommended Actions/ });
    },
  },
});
