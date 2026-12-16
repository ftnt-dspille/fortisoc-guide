---
title: "Generate an alert, watch the response, undo it"
linkTitle: "Respond and undo"
weight: 20
description: "Make a sample alert, watch FortiSOC block the address on the FortiGate or isolate the host with FortiEDR on its own, then reverse the response with one click."
---

**Demo: Generate Sample Alert** makes an alert that looks like the real thing. The moment it is saved, the matching
auto-response playbook starts on its own: nobody clicks anything. Every response reads its result back from the device
before it reports, and writes what it changed into the alert, so **Undo Auto-Response** knows exactly what to reverse.

<!-- step: fsg86-03-respond-undo -->
## 1. Generate a Malicious IP alert

1. Go to **Incident Response > Alerts**. Click **Execute** at the bottom of the list and pick
   **Demo: Generate Sample Alert**.

2. Set **Scenario** to **Malicious IP** and click **Execute**.

   <!-- capture: fsg86-05-generate-dialog alt="The Generate Sample Alert dialog with Scenario set to Malicious IP" -->
   ![The Generate Sample Alert dialog with Scenario set to Malicious IP](fsg86-05-generate-dialog.png)

   The alert lands in the list as **Malicious IP: outbound connections to 203.0.113.x**, with a random address in the
   documentation range 203.0.113.0/24, so a demo block never cuts real traffic.

## 2. Watch the automatic block

3. Open the alert and open the **Comments** panel. Within a few seconds **Auto: Block Malicious IP** has banned the
   address on the FortiGate through the agent, read the FortiGate's ban list back, moved the alert to
   **Investigating**, and left the comment **Auto-response: 203.0.113.x blocked on the FortiGate and confirmed on its
   ban list**.

   <!-- capture: fsg86-06-auto-block-comment alt="The alert's comments with the auto-response block confirmed on the FortiGate ban list" -->
   ![The alert's comments with the auto-response block confirmed on the FortiGate ban list](fsg86-06-auto-block-comment.png)

   To see the same ban on the device, run `diagnose user banned-ip list` on the FortiGate CLI. The address shows with
   source **Administrative**.

## 3. Undo the block

4. On the same alert, click **Execute** and pick **Undo Auto-Response**.

   <!-- capture: fsg86-07-undo-menu alt="The alert's Execute menu with Undo Auto-Response" -->
   ![The alert's Execute menu with Undo Auto-Response](fsg86-07-undo-menu.png)

5. The undo removes the ban, reads the ban list back, and comments **Undone: 203.0.113.x removed from the FortiGate ban
   list, read back from the device.** Running it a second time does nothing and says so: the alert records that its
   response is undone.

   <!-- capture: fsg86-08-undone-comment alt="The alert's comments with the undo confirmed on the device" -->
   ![The alert's comments with the undo confirmed on the device](fsg86-08-undone-comment.png)

## 4. Isolate a host, then release it

The **Compromised Host** scenario works the same way with FortiEDR. **Auto: Isolate Endpoint** isolates the host named
on the alert and reads the collector list back. An online collector shows **Isolated** as its state; an offline one
keeps **Disconnected** and records the isolation, which FortiEDR enforces the moment the host reconnects. **Undo
Auto-Response** releases it and reads the list back the same way.

{{% notice note %}}
FortiEDR's isolate call reports success even for a host it does not know. That is why every response here trusts only
the read-back, never the call's own answer.
{{% /notice %}}

## You are done when

A Malicious IP alert shows the block comment without anyone running a playbook, the FortiGate ban list holds the
address, and after **Undo Auto-Response** the ban is gone and the alert says so.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| No comment appears on the new alert | The auto-response playbook is inactive, or its trigger filter does not match | Activate the playbook; the demo trigger matches alerts with source **FortiSOC Auto-Response Demo** |
| **Block NOT confirmed** | The agent is disconnected, or the configuration's health check fails | Check the agent and the configuration as in [Set up]({{% relref "/86-auto-response/10-setup" %}}) |
| **Nothing to undo** | The alert's response was already undone, or it never ran | Check the alert's comments for the response and the undo |
