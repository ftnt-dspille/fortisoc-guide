---
title: "Use FortiAI"
linkTitle: "FortiAI"
weight: 75
description: "Use FortiAI in FortiSOC to enrich cases, summarize threats and investigate with an AI agent"
---

FortiAI is the AI service included with FortiSOC. It helps analysts review cases faster by producing summaries, impact assessments and suggested next steps. FortiAI gives a first opinion. Analysts verify its output against the alerts, indicators and logs before they act on it.

FortiAI provides these capabilities:

- **Case enrichment and impact analysis:** a summary, impact assessment and SOC action plan for a case. See [Enrich a case with FortiAI]({{% relref "/75-ai/76-case-enrichment" %}}).
- **FortiAI Insight:** a summary of current threats, prioritized cases, high-risk assets and recurring cases. See [FortiAI Insight]({{% relref "/75-ai/77-insight" %}}).
- **Investigation agent:** a chat agent that answers questions about your alerts, cases and assets, and suggests next steps. See [Investigation agent]({{% relref "/75-ai/78-investigation-agent" %}}).
- **AI agents:** the ready-made agents behind these features, and what each one takes in and returns. See [AI agents]({{% relref "/75-ai/79-ai-agents" %}}).
- **Settings and tokens:** turn FortiAI features on, give consent and track your token balance. See [FortiAI settings and tokens]({{% relref "/75-ai/80-fortiai-settings" %}}).
- **Case Triage Board:** the cases FortiAI investigated, sorted into Escalate, Investigate and Auto-closed lanes. See [Case Triage Board]({{% relref "/75-ai/81-case-triage-board" %}}).
- **FortiAI Case Verdict:** the score, evidence, predicted next move and recommended actions on a case. See [FortiAI Case Verdict]({{% relref "/75-ai/82-case-verdict" %}}).

FortiAI runs through the Fortinet FortiAI connector, which comes preconfigured for your FortiSOC tenant. FortiAI sends its chat completion requests through a secure proxy, not directly to the large language model provider.

Any response action that FortiAI suggests requires an analyst to approve it before it runs.
