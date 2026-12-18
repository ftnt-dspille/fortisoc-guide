---
title: "AI agents"
linkTitle: "AI agents"
weight: 79
description: "See the AI agents that ship with FortiSOC, read what each one does and review its configuration"
---

FortiSOC includes a set of ready-made AI agents. Each agent does one job, such as correlating alerts, enriching an asset or summarizing an investigation. FortiAI features, such as the case verdict and the Investigation Agent chat, use these agents. You can read what each agent does, what it takes as input and what it returns, before you rely on it.

Agents are installed content. You find them in Content Hub, next to connectors, solution packs and widgets.

## 1. List the installed agents

1. Go to **Content Hub** > **Manage**.
1. In the **Content Type** filter, select **AI Agent**.
<!-- step: fsg75-01-ai-agents -->

The counter above the cards shows how many agents are installed. Each card shows the agent name, its version, the publisher and a short description.

<!-- capture: fsg75-01-ai-agents alt="Content Hub Manage page filtered to AI Agent, showing agent cards such as Alert Correlation and Chat Assistant" -->
![Content Hub Manage page filtered to AI Agent, showing agent cards such as Alert Correlation and Chat Assistant](fsg75-01-ai-agents.png)

## 2. Read what an agent does

1. Select an agent card, for example **Investigation Summarization**.
<!-- step: fsg75-02-agent-detail -->
1. On the **Summary** tab, review the description, the tags and the solution pack the agent belongs to.
1. Scroll down to the **Inputs** and **Outputs** tables. They list each parameter the agent expects and each field it returns. Both are JSON objects.

<!-- capture: fsg75-02-agent-detail alt="The Investigation Summarization agent Summary tab with its description, tags, dependent solution pack and input parameters" -->
![The Investigation Summarization agent Summary tab with its description, tags, dependent solution pack and input parameters](fsg75-02-agent-detail.png)

The **FortiSOC AI** solution pack carries the agents. The pack shows **Installed** when its agents are available on your tenant.

## 3. Review an agent's configuration

The **Configurations** tab sets how the agent runs:

- **Configuration Type:** use the default system configuration, or a custom configuration for this agent.
- **LLM Provider:** the large language model profile the agent uses (a custom configuration only).
- **MCP Server:** the sets of tools the agent can call, for example **SOC Framework** or **Utility Tools**.
- **Masking Agent:** the agent that masks sensitive values, such as email addresses, IP addresses and credentials, before data is sent to the model. Keep the default, **IOC Masking**, on.

{{% notice note %}}
Changing an agent's configuration changes how it behaves for every feature that uses it. Review the tab to understand a setting, and change it only for a reason you can explain to your team.
{{% /notice %}}

## You are done when

- Content Hub lists the agents when you filter to **AI Agent**.
- You opened at least one agent and found its inputs and outputs on the **Summary** tab.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The **AI Agent** filter is missing or the list is empty | The AI agents content is not installed on the tenant | Check that the **FortiSOC AI** solution pack shows **Installed** in Content Hub. |
| The agent details open on **Configurations** instead of **Summary** | The details drawer can open on the **Configurations** tab for an agent | Select the **Summary** tab. |
