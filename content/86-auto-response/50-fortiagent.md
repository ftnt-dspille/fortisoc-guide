---
title: "Ask FortiAgent what FortiSOC did"
linkTitle: "FortiAgent"
weight: 50
description: "Have FortiAgent explain an automatic response from the evidence, confirm it on the device, undo it and reset the demo, all through FortiSOC."
---

FortiSOC responds on its own; FortiAgent lets an analyst ask about it in plain language. FortiAgent reaches FortiSOC
through its FortiSOC MCP server, so it reads the same alerts, comments and connector results the playbooks wrote, runs
connector operations to check the device, and runs the same **Undo Auto-Response** and **Demo: Reset Scenario**
playbooks an analyst would click.

Together they show the SOC-as-a-service story end to end: the managed SOC raises the alert, FortiSOC acts on the
FortiGate or FortiEDR within seconds, and the analyst stays in control through FortiAgent.

## Before you start

- FortiAgent with a FortiSOC MCP server signed in to your tenant.
- A space for the demo with the FortiSOC server switched on. A space with only that server keeps the agent's tool list
  short.
- One open demo alert with an active response: run **Demo: Generate Sample Alert** with **Compromised Host**, as in
  [Respond and undo]({{% relref "/86-auto-response/20-respond-and-undo" %}}).

<!-- step: fsg86-07-fa-explain-undo -->
## 1. Ask what happened, then undo it

1. Open a new chat in the demo space and send:

   ```text
   On FortiSOC, find the newest open alert whose source is "FortiSOC Auto-Response Demo". Tell me what FortiSOC's automatic response did to it: read the alert's comments and its sourcedata. Confirm the result on the device itself: run the fortinet-fortiedr get_collector_list operation (configuration "Lab FortiEDR", type Name, devices = the alert's host) and report the host's state. Then undo the response: run the "Undo Auto-Response" playbook on that alert, wait for it to finish, and tell me what its undo comment says and what FortiEDR reports for the host now. Keep the answer short: what happened, the evidence, what the undo changed.
   ```

2. Approve each FortiSOC tool call as FortiAgent asks. The answer names the alert, quotes the response comment, shows
   FortiEDR's collector state before and after, and the **Undone** comment.

   <!-- capture: fsg86-07-fa-explain-undo alt="FortiAgent explains the automatic isolation, checks FortiEDR, runs Undo Auto-Response and confirms the release" -->
   ![FortiAgent explains the automatic isolation, checks FortiEDR, runs Undo Auto-Response and confirms the release](fsg86-07-fa-explain-undo.png)

<!-- step: fsg86-08-fa-reset -->
## 2. Reset the demo from the chat

3. In a new chat, send:

   ```text
   The demo is over. On FortiSOC, list the open alerts whose source is "FortiSOC Auto-Response Demo" and, for each, what its auto-response did (from its sourcedata). Then run the "Demo: Reset Scenario" playbook, wait for it to finish, and confirm: every demo alert is Closed, and each one has an "Undone" or "Nothing to undo" comment. Answer with a short table (alert, response, after reset) and one line on whether the demo is clean.
   ```

   <!-- capture: fsg86-08-fa-reset alt="FortiAgent lists the demo alerts and their responses, runs the reset and confirms the demo is clean" -->
   ![FortiAgent lists the demo alerts and their responses, runs the reset and confirms the demo is clean](fsg86-08-fa-reset.png)

## You are done when

FortiAgent's answer shows the host's state from FortiEDR before and after the undo, and after the reset no demo alert is
open.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| FortiAgent says it cannot reach FortiSOC | The FortiSOC MCP server is off in this space, or not connected | Switch it on for the space; check its status in FortiAgent's settings |
| The reset answer says the run timed out | FortiAgent stopped waiting before the reset finished | Ask it to read the run's result; the reset itself goes on |
