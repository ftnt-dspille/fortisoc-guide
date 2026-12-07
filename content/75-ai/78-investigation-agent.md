---
title: "Investigation agent"
linkTitle: "Investigation agent"
weight: 78
description: "Use the FortiAI Investigation Agent to ask questions about alerts, cases, assets and indicators, and to get suggested next steps"
---

The FortiAI Investigation Agent helps analysts investigate threats. Ask a question in plain language, and the agent answers with text, images, widgets and data from your FortiSOC tenant. Response actions that the agent suggests remain under analyst control. You approve them before they run.

## Open the agent

Click the **FortiAI** button at the bottom right of any of these panes:

- Alerts
- Cases
- Assets
- Identities
- Indicators

The agent opens with suggested prompts for the record you are viewing. You can also type your own question.

![FortiAI Investigation Agent with suggested prompts](investigation-agent-panel.png)

## Ask a question

Write a clear, specific question about data in FortiSOC. For example, ask the agent to:

- Add context, such as asset information, user identity or threat intelligence.
- Correlate events and build a timeline of what happened.
- Analyze the data for patterns or a likely attack scenario.
- Suggest next steps, such as escalating the case, containing the threat, monitoring or closing the case.

Avoid prompts that are vague, that omit the record they refer to, or that ask about things outside FortiSOC. The agent cannot answer those reliably.

![Investigation agent response to a case question](investigation-agent-response.png)

## Work with the response

After the agent answers, you can:

1. **Show reasoning:** click **Show reasoning** at the bottom of the response to see how the agent reached its answer.
2. **Export the chat:** click **Export** to download the full chat as a PDF. Share it with other analysts.
3. **Start a new chat:** click **+ New Chat**.
4. **Ask a follow-up:** type in the text box at the bottom and click **Send**.

Compare the answer with the alert, case or indicator it refers to. The agent's output is a starting point for your investigation.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The agent answers with general information | The prompt does not name a record or a data source in FortiSOC | Name the case, alert or indicator you want the agent to examine. |
| The agent does not answer | The request timed out, or the connector is not available | Try again. If it still fails, check the FortiAI connector status. |
