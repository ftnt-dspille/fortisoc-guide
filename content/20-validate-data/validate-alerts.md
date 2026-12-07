---
title: "Find alerts to review"
linkTitle: "Find alerts"
weight: 28
description: "Find alerts in the alert list by type and source, then review their details, indicators, and playbook history."
---

Alerts in FortiSOC are under **Cases & Alerts**. This page shows how to find alerts by type and source, and how to review what each alert contains.

Go to **Cases & Alerts** > **Alerts** > **Alert List**.

## Find a data leakage alert

<!-- step: fsg20-08-alerts-by-source -->
1. Filter the alert list by:

   | Filter | Value |
   |---|---|
   | **Type** | **Data Leakage** |
   | **Source** | `Fortinet FortiSIEM` |


   <!-- capture: fsg20-08-alerts-by-source -->
   ![fsg20-08-alerts-by-source](fsg20-08-alerts-by-source.png)

1. Open any alert by double-clicking it. Data leakage alerts describe events such as a mailbox sign-in from an unexpected location, excessive outbound mail, or a suspicious file created on a server.
<!-- step: fsg20-09-alert-detail -->
1. Review the alert:
   - **Find the triggering event:** Look in the alert details for the event or log that caused the alert.
   - **Find extracted indicators:** Look for the indicators section on the alert. If none appear, the alert type may not produce indicators. Try an alert with an IP address in its title, because those are more likely to have indicators extracted.
   - **Review the playbooks:** Select the **Audit Logs** tab on the alert. It lists the playbooks that ran automatically. If no playbooks are listed, check the historical playbook logs.

   <!-- capture: fsg20-09-alert-detail -->
   ![fsg20-09-alert-detail](fsg20-09-alert-detail.png)

## Find an unauthorized access alert

1. Filter the alert list by:

   | Filter | Value |
   |---|---|
   | **Type** | **Unauthorized Access** |
   | **Source** | `Fortinet FortiAnalyzer` |

1. Show the **username** column if it is hidden.
1. Look for an alert about successful authentication from multiple geographic locations, such as:

   ```
   Suspicious successful authentication from multiple geo locations for user: <username>
   ```

1. Open the alert and review it:
   - Note the source and destination IP addresses.
   - Check for malicious indicators. If there are several, note where the malicious indicator originates.
   - Check whether other alerts share the same malicious indicator.
   - Describe what happened in the alert and identify the affected user.

## You are done when

- You can find alerts by type and source.
- You can locate the triggering event, the indicators, and the playbook history for an alert.
- You can describe the activity in an unauthorized access alert, including the affected user and the related alerts.

## Summary

In this section, you learned how to monitor event status in the SIEM and Analyzer, check SOAR connectors, and find alerts. Continue with [Alert triage]({{% relref "/30-triage/_index.md" %}}) to decide which alerts to work on first.
