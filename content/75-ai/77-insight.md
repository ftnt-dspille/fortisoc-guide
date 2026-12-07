---
title: "FortiAI Insight"
linkTitle: "FortiAI Insight"
weight: 77
description: "Read the FortiAI Insight view to see current threats, prioritized cases, high-risk assets, recurring cases and noise reduction candidates"
---

**FortiAI Insight** gives you a summary of your environment. When you open it, FortiAI reviews your cases and alerts and correlates them. The page then highlights the threats that need attention first and suggests the next steps.

Go to **Cases & Alerts > FortiAI Insight**.

![FortiAI Insight summary](fortiai-insight-summary.png)

The summary bar shows the current threat level and four counts:

- **Prioritized Cases:** the cases FortiAI ranks as most urgent.
- **High-Risk Assets:** the assets with the highest risk scores.
- **Recurring Cases:** assets, IP addresses or indicators that appear in several cases.
- **Noise Reduction Alerts:** alerts that FortiAI identifies as likely noise.

Below the summary, the page lists each category in detail. Each panel has an **AI Analysis** button that shows the reasoning behind the most recent analysis.

Review **Recommended Actions** first. FortiAI ranks them so you can focus your time on the most important actions.

## Keep and refresh the analysis

- The analysis stays on the page when you leave it and come back.
- Click **Re-run Analysis** to start a new analysis from current data.

{{% notice note %}}
FortiAI Insight is generated from your own logs, indicators and alerts. Use it to decide where to start. Verify each finding in the case or alert before you change anything.
{{% /notice %}}

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The page shows no prioritized cases | No cases were created in the analysis window | Check the analysis window, then click **Re-run Analysis**. |
| The analysis looks out of date | The page shows the last completed analysis | Click **Re-run Analysis**. |
