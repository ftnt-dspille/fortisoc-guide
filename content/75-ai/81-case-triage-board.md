---
title: "Case Triage Board"
linkTitle: "Case Triage Board"
weight: 81
description: "Review the cases FortiAI investigated, sorted into Escalate, Investigate and Auto-closed lanes, and decide what to do next"
---

The FortiAI Case Triage Board shows the cases that FortiAI investigated, sorted by what each case needs from an analyst. It answers one question first: which case do I look at now? FortiAI gives a recommendation for each case. The analyst makes the decision.

## 1. Open the board

1. Go to **Cases & Alerts** > **Case Triage Board**.
<!-- step: fsg75-04-triage-board -->

The summary tiles at the top count the cases FortiAI investigated in the selected time window, and how many landed in each lane:

| Lane | Meaning | Analyst action |
|---|---|---|
| **Escalate** | An active or critical threat | Review and respond |
| **Investigate** | The case needs analyst judgment | Review and decide |
| **Auto-closed** | FortiAI investigated the case and closed it | No action needed |

<!-- capture: fsg75-04-triage-board alt="The FortiAI Case Triage Board with summary tiles for Escalate, Investigate and Auto-closed, and case cards in the Investigate lane" -->
![The FortiAI Case Triage Board with summary tiles for Escalate, Investigate and Auto-closed, and case cards in the Investigate lane](fsg75-04-triage-board.png)

Each case card shows the case number, FortiAI's confidence as a percentage, the case name and a short summary, its status and tags, its SLA state and the assigned analyst. Cards in a lane are ordered by confidence by default.

Use the controls above the lanes to narrow the board:

- **Time window:** **1h**, **6h**, **24h**, **3d** or **7d**. The board lists the cases FortiAI investigated in that window, and it opens on **24h**.
- **All assignees:** show the cases of one analyst, or the unassigned ones.
- **MITRE tactics:** show only cases that cover the tactics you select.
- **Grid** and **List:** switch the layout.
- **Sort:** order the cards by **Confidence**, **Date** or **ID**.
- **Refresh:** reload the board. The **Updated** time shows when it last loaded.
- **How it works:** a short explanation of the lanes.

## 2. Review a case and decide

1. On a card, select **Review & decide**.
<!-- step: fsg75-05-triage-review -->
1. Read the drawer that opens beside the board. It does not leave the board.

The drawer shows:

- **Next step:** what FortiAI asks of you. For an investigated case it reads "Review & decide": review the evidence and decide what to do.
- The case number, name and the confidence ring.
- **Status** and **SLA**, and the analyst assigned, with an **Assign** button.
- **What FortiAI found:** a summary and the evidence behind it.
- **ATT&CK coverage:** the MITRE ATT&CK tactics the case covers.
- **Recommended response:** numbered next steps, for example investigate a host, isolate it, or hunt for an indicator.

<!-- capture: fsg75-05-triage-review alt="The Review and decide drawer for a case on the board, with status, SLA, what FortiAI found, ATT&CK coverage and the recommended response" -->
![The Review and decide drawer for a case on the board, with status, SLA, what FortiAI found, ATT&CK coverage and the recommended response](fsg75-05-triage-review.png)

Verify FortiAI's findings against the case's alerts and indicators before you act. To go deeper, open the case itself and read its [FortiAI Case Verdict]({{% relref "/75-ai/82-case-verdict" %}}).

## How a card is produced

The FortiSOC Triage Engine connector produces the verdict behind each card. For one case, it gathers the case, works out the users, hosts and IP addresses involved, collects the alerts linked to the case and the other alerts for the same entities, builds the kill chain, and scores the case with a rule engine. It then asks FortiAI for one structured verdict and response plan. You can also run it on demand: the connector's **Triage Case** operation takes a case ID and returns the verdict, confidence, kill chain, MITRE techniques and recommended actions.

## You are done when

- The board lists the cases FortiAI investigated, in their lanes.
- You opened **Review & decide** on one case and read the recommended response.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The board shows no cases | No case was investigated in the selected time window | Choose a longer window, such as **7d**, or select **Refresh**. |
| A case you expect is missing | The case is older than the selected window, or FortiAI has not investigated it | Open the case from **Cases** and check its **AI Verdict** column. |
