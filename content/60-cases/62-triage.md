---
title: "Triage and investigate a case"
linkTitle: "Triage a case"
weight: 62
description: "Triage a successful-login alert, investigate the case, enrich it with FortiAI, block the source IP with a playbook and close the case"
---

Use this procedure to work an alert from first review to a closed case. Replace the example user and addresses with the values from your own alerts.

## Triage the alert

1. Go to **Cases & Alerts > Alerts > Alert List**.
2. In the **Target User** column, filter for the user whose logins you are investigating.

   {{% notice warning %}}
   Investigate only alerts for users in your scope. Changes to another user's alerts or case can disrupt that user's investigation.
   {{% /notice %}}

   ![Alert list filtered by target user](alert-list-filtered-by-target-user.png)

3. Check the **Escalated** column. **Yes** means an escalation rule has already created a case for the alert. If the column shows **No**, see [If an alert is not escalated](#if-an-alert-is-not-escalated).
4. Open a successful VPN login alert. For example, select an alert whose name reads *Successful VPN login from &lt;user&gt; at IP &lt;address&gt; from outside my country*.
5. Set the alert fields you need. For example, set **Assigned To** to your user account.

   ![Alert status and assignment fields](alert-status-and-assignment.png)

6. Scroll to the bottom of the alert and review the extracted indicators. Expand an external IP address indicator to read its rating. The rating combines:
   - VirusTotal detections and community votes.
   - The FortiGuard Threat Intelligence category and confidence.
   - WHOIS registration details, such as the autonomous system.

   ![Indicator rating expanded](indicator-reputation-rating.png)

7. If only the FortiGuard result appears, select the IP address indicator, choose **Get Latest Reputation** from the **Execute** menu, and wait about a minute before you check the result.

   ![Execute menu with Get Latest Reputation](indicator-get-latest-reputation.png)

## Investigate the case

1. Open the alert's **Correlations** tab. The linked case appears in the **Cases** count. Click the case to open it.

   ![Correlations tab showing the linked case](case-correlations-tab.png)

2. Assign the case to yourself in the **Case Lead** field. Check **Status**, **Phase**, **Tenant** and **Type**. A case created by an escalation rule typically has the type **Explained Anomaly**.

   ![Case details: lead, status, phase and type](case-details-type-and-lead.png)

3. At the bottom of the case, click **FortiAI - Case Enrichment & Impact Analysis**. The run can take a few minutes. See [Enrich a case with FortiAI]({{% relref "/75-ai/76-case-enrichment" %}}) for what it produces.

   ![FortiAI button in the case toolbar](fortiai-button-case-toolbar.png)

   If the case already has an impact assessment, FortiAI asks whether to update it or start fresh. Choose **Update Existing Assessment** to keep the current text, or **Start Fresh** to replace it.

   ![Prompt to update or replace the existing assessment](fortiai-overwrite-assessment-prompt.png)

4. When the run finishes, click **View More** under **Impact Assessments** to read the full summary.
5. Scroll to the bottom of the case, click **Correlations**, then **Alerts**, and review every related alert.

## Contain the source with a playbook

1. Decide on containment. For this scenario, blocking the public source IP address is a reasonable first step.
2. From the bottom of the case, open the **Execute** menu and run the prebuilt playbook **00 - Block Case Source IP**.
3. The playbook shows a **Choose which IP to block** prompt. Select each source IP you want to block, then click **Block**.

   ![Choose which IP to block prompt](block-ip-source-selection.png)

   {{% notice warning %}}
   The prompt can take a while to appear. Do not run the playbook again while you wait. Each extra run queues another execution.
   {{% /notice %}}

4. Open the **Playbooks** tab on the case to confirm the run. A finished run shows **FINISHED** and each step's status.

   ![Playbook execution log for the block run](playbook-execution-log.png)

## Close the case

After the playbook finishes successfully:

1. Set the case **Phase** to the final phase for this case.
2. Fill in the closure details.
3. Make sure all pending items on the case are closed.

## If an alert is not escalated

FortiSOC scores every alert against its escalation rules. It creates a case only when the score reaches the threshold. Part of the score is the live reputation of the attacker IP. When an alert is linked to a rule but the score is below the threshold, the alert's **Comments** panel explains why.

![Alert comment: linked to a rule, not escalated](alert-comment-not-escalated.png)

To create the case manually:

1. Open the successful VPN login alert.
2. At the bottom of the screen, click **Escalate**.
3. Fill in the form:

   | Field | Value |
   |---|---|
   | Case Name | A descriptive name, such as `Detected anomaly login activities with <user>` |
   | Severity | **High** |
   | Case Lead | Yourself |
   | Escalation Reason | Leave the default |
   | Case Type | **Explained Anomaly** |
   | Close Alerts | Leave cleared |

   ![Escalate form](escalate-alert-form.png)

4. Click **Escalate**.
5. Open the new case from the alert's **Correlations > Cases** tab. On the case details page, select **Is Active**.

   A case created by an escalation rule is activated automatically. A case you escalate by hand starts inactive, so you must activate it.

## How alerts become cases

Escalation rules decide which alerts are grouped into one case. Review them under **Resources > Escalation Rules**. This procedure needs only a read-only review. Do not change the rules.

![Escalation Rules list](escalation-rules-list.png)

Open the **FSOC - User login anomaly** rule to see its matching conditions and correlation criteria. In this rule, alerts are matched on their **Type** or tags, and they are correlated into one case when their **Target User** values match. Grouping related alerts this way keeps an analyst from working dozens of separate login alerts from the same attack.

![Escalation rule detail: matching conditions and correlation criteria](escalation-rule-detail.png)

## You are done when

- The alert is assigned, its indicators are reviewed, and the source IP reputation is recorded.
- The case has a lead, an impact assessment, and every related alert has been reviewed.
- The block playbook finished successfully, and the case is closed.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| **Escalated** shows **No** | The alert score is below the escalation threshold | Escalate the alert manually. See [If an alert is not escalated](#if-an-alert-is-not-escalated). |
| The source IP prompt does not appear | The playbook is still starting | Wait a minute. Do not run the playbook again. |
| The IP rating shows only FortiGuard | The other enrichment results are not in yet | Run **Get Latest Reputation** from the **Execute** menu. |
| The FortiAI summary does not appear | The run is still in progress, or the previous run has not finished | Wait for the run to finish, then click **View More**. |
