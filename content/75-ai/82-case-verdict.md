---
title: "FortiAI Case Verdict"
linkTitle: "Case Verdict"
weight: 82
description: "Read the FortiAI Case Verdict on a case: score, disposition, key evidence, predicted next move and recommended actions"
---

When FortiAI has investigated a case, the case opens on the FortiAI Case Verdict. It puts the result of the investigation at the top of the case, so you read the conclusion and its evidence before you open the individual alerts.

## 1. Open a case with a verdict

1. Go to **Cases & Alerts** > **Cases**.
1. Find a case with a value in the **AI Verdict** column, such as **Investigate** or **Escalate**, and open it.
<!-- step: fsg75-06-case-verdict -->

The **Case Details** tab starts with the **FortiAI Case Verdict**:

- A score ring with the **disposition** next to it, for example **Investigate**.
- A written summary of what FortiAI found and why.

<!-- capture: fsg75-06-case-verdict alt="A case opened on the FortiAI Case Verdict, with the score ring, the Investigate disposition, key evidence and the AI Verdict Summary" -->
![A case opened on the FortiAI Case Verdict, with the score ring, the Investigate disposition, key evidence and the AI Verdict Summary](fsg75-06-case-verdict.png)

## 2. Follow the evidence and the prediction

Below the summary, the verdict is split into panels:

- **Key Evidence:** the facts the verdict rests on, such as the traffic and the malicious destination.
- **AI Verdict Summary:** the conclusion in two or three sentences.
- **MITRE ATT&CK:** the techniques FortiAI mapped to the case.
- **Attack Progression:** the kill-chain stages seen so far, and the stage FortiAI expects next.
- **Predicted Next Move:** what the attacker is likely to do next, with a likelihood percentage.
- **Alerts:** the alerts behind the case on a timeline. Use **Zoom** to change the period, and the filters to show all, open or one category.
<!-- step: fsg75-07-verdict-next-move -->

<!-- capture: fsg75-07-verdict-next-move alt="The verdict panels for key evidence, MITRE ATT&CK, attack progression, predicted next move and the alert timeline" -->
![The verdict panels for key evidence, MITRE ATT&CK, attack progression, predicted next move and the alert timeline](fsg75-07-verdict-next-move.png)

## 3. Read the recommended actions

**AI Recommended Actions** lists the steps FortiAI suggests, each with the target (a host or an indicator) and a priority such as **High**.
<!-- step: fsg75-08-verdict-actions -->

<!-- capture: fsg75-08-verdict-actions alt="AI Recommended Actions on the case verdict: isolate a host, hunt for an indicator and investigate the host, each with a High priority" -->
![AI Recommended Actions on the case verdict: isolate a host, hunt for an indicator and investigate the host, each with a High priority](fsg75-08-verdict-actions.png)

{{% notice warning %}}
The verdict is a recommendation. Confirm the evidence in the alerts and indicators before you isolate a host or block an address. Response actions run only when an analyst approves them.
{{% /notice %}}

## You are done when

- You opened a case and found the **FortiAI Case Verdict** at the top of **Case Details**.
- You can name the case's disposition, its key evidence and the first recommended action.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The case has no **FortiAI Case Verdict** | FortiAI has not investigated the case yet | Check the **AI Verdict** column in the case list. Cases without a value have no verdict yet. |
| The **AI Verdict** column is empty for many cases | FortiAI has not investigated those cases | Review those cases manually, or use the [Investigation agent]({{% relref "/75-ai/78-investigation-agent" %}}). |
