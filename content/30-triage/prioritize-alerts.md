---
title: "Prioritize and manage alerts"
linkTitle: "Prioritize alerts"
weight: 32
description: "Use the Alert Summary, filters, and alert details to find, prioritize, and manage the alerts that need investigation."
---

Use the Alert Summary to find the hosts and alerts with the most impact. Then filter the alert list, open an alert, and manage its status and SLAs.

## Review the Alert Summary

1. Go to **Cases & Alerts** > **Alerts** > **Alert Summary**.

   ![Open the Alert Summary](alert-summary-menu.png?height=300px)

1. Select **Input** in the top-right corner and set the time range to the last 7 days.
1. Review the views:
   - **Top 20 Alerts** grouped by device.
   - **Top 20 Impacted Hosts** grouped by severity or risk score.
1. Select the **Top 20 Impacted Hosts** view and click the top alert. This opens the alert view with a filter applied to that host.

## Create a filter for a reporting device

Create a filter to show only the alerts from a device that you want to review.

1. In the alert view, select **Clear Filter Criteria** to remove the current filter.
1. Select **Create Advanced Filter**.
1. Enter a name that identifies you, such as `Reporting-Name-<your-initials>`.
1. Set the field to **Assets**. Add the condition **Reporting Device Name** **Equals** `<device-name>`.
1. Select **Save As User** and close the dialog.

{{% notice warning %}}
Save the filter **As User**, not as a system filter. A system filter is visible to all users of the instance.
{{% /notice %}}

To use the filter, select the drop-down arrow next to the filter button at the top right of the alert list, and choose your filter.

## Open a high-severity alert

1. Find an alert that matches the pattern below, and double-click it:

   ```
   High Severity Inbound Permitted IPS Exploit FortiGate-ips-signature-<id> from <source-ip> to <destination-ip>
   ```

   Several alerts can share the same name. Open any one of them.

1. Determine whether the alert is escalated. Check the **Escalated** field in **Alert Status**. Then check the **Cases** link in the **Correlation** tab to see any related cases. The escalation status and the related cases are your evidence.

1. Scroll down to the details section and select the **Correlation** tab, then the **Assets** tab. This tab lists the correlated assets for the alert. Select **Cases** to see every case related to this alert.

1. Make sure that you are on the **Alert Details** tab. Review **SLA Details** and **Alert Status**. Analysts use these sections to manage an alert, assign it to another analyst, and track its progress.

   ![SLA details and alert status](alert-sla-and-status.png?height=300px)

   - **Ack Due Date** and **Response Due Date:** When the alert must be acknowledged and responded to.
   - **Ack SLA** and **Response SLA:** The state of each SLA, such as **Awaiting Action** until the analyst acknowledges or responds.
   - **Status:** For example, **Open**.
   - **Severity:** For example, **High**.
   - **Escalated:** Whether the alert has been escalated to a case.
   - **Assigned To:** The analyst responsible for the alert.

{{% notice note %}}
When an alert is ingested, its status is **Open**, even if an escalation rule has already escalated it to a case.
{{% /notice %}}

## Escalate an alert

To start an investigation, escalate an alert that is not yet escalated. Escalating an alert creates a new case for the analyst to work on.

## You are done when

- You can find the top impacted hosts in the Alert Summary.
- You can filter the alert list to a reporting device with a saved user filter.
- You can state whether an alert is escalated, and show the evidence for your answer.
- You can read the SLA and status fields for an alert and update its status, severity, or assignment.

## Summary

In this section, you learned where to find alerts, how to filter them, and how to manage them. Use the SLA and status fields to decide which alerts to investigate next.
