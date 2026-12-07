---
title: "Enrich a case with FortiAI"
linkTitle: "Case enrichment"
weight: 76
description: "Run FortiAI Case Enrichment and Impact Analysis on a case to generate a summary, impact assessment and SOC action plan"
---

FortiAI Case Enrichment and Impact Analysis reviews a case and its related alerts. It writes the case description and the **Impact Assessments** field. Use it to get a quick summary of an incident before you pivot through each alert yourself.

The impact assessment uses this structure:

- **Executive Highlights**
- **Alert Correlation Analysis**
- **Cybersecurity Concerns**
- **Impact Analysis**
- **SOC Action Plan**

## Run the playbook

1. Go to **Cases & Alerts > Cases**.
2. Double-click a case to open its details.
3. At the bottom of the page, click **FortiAI - Case Enrichment & Impact Analysis**.

   ![FortiAI button in the case toolbar](fortiai-button-case-toolbar.png)

4. If the case already has an impact assessment, choose one of the options in the dialog:
   - **Update Existing Assessment** keeps the current text and updates it.
   - **Start Fresh** replaces the current assessment.

5. A notification confirms that the playbook is running in the background.

   ![Notification that FortiAI has started](fortiai-enrichment-started.png)

6. When the run finishes, FortiAI updates the **Description** and **Impact Assessments** fields. Click **View More** under **Impact Assessments** to read the full output.

The run can take a few minutes. You can keep working in the case while it runs.

## Review the output

FortiAI output is written for SOC analysts, but it is generated text. Check each claim before you act on it:

- Confirm that the alert IDs, users, IP addresses and devices in the summary match the related alerts.
- Check the **SOC Action Plan** against the playbooks and response actions you have available.
- Compare the output across several cases to see how consistent it is.

{{% notice note %}}
The output reflects the alerts and indicators on the case when the run started. Run the playbook again after you add alerts or change indicators.
{{% /notice %}}

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The impact assessment does not change | The run has not finished, or it did not start | Wait for the notification to clear, then reopen the case. |
| The dialog asks about an existing assessment every time | The case already has an assessment | Choose **Update Existing Assessment** to keep the text, or **Start Fresh** to replace it. |
