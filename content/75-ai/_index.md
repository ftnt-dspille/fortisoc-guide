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

FortiAI runs through the Fortinet FortiAI connector, which comes preconfigured for your FortiSOC tenant. FortiAI sends its chat completion requests through a secure proxy, not directly to the large language model provider.

Any response action that FortiAI suggests requires an analyst to approve it before it runs.
