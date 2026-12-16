---
title: "Automatic response with undo"
linkTitle: "Auto-response"
weight: 86
description: "Respond to an alert automatically on a FortiGate or a FortiEDR endpoint, keep an analyst in the loop when you want one, undo any response with one click, and ask FortiAgent what FortiSOC did."
---

This chapter turns FortiSOC into an automatic responder you can demonstrate and trust. An alert arrives, a playbook acts
on your own devices through an automation agent, reads the result back from the device, and records what it changed on
the alert. Every response has an **Undo Auto-Response** button that reverses exactly that change, and one
**Demo: Reset Scenario** run puts the whole demo back to where it started.

Three responses ship in the **FortiSOC Auto-Response Demo** collection:

| Alert | Response | Read back from | Undo |
| --- | --- | --- | --- |
| Malicious IP | Ban the destination address on the FortiGate | The FortiGate ban list | Remove the ban |
| Compromised Host | Isolate the endpoint with FortiEDR | The FortiEDR collector list | Release the endpoint |
| FortiOS PSIRT | Upgrade the FortiGate to the fixed release from FortiGuard | The FortiGate's running version | Roll back to the recorded release |

Each response runs on its own. Human in the loop is opt-in per playbook: set `require_approval` to `true` in the
playbook's **Response Settings** step and the playbook asks an analyst before it acts. The firmware playbook ships with
approval on, because an upgrade reboots the FortiGate.

## How it fits with the rest of FortiSOC

- **The alerts.** The demo makes its own alerts with **Demo: Generate Sample Alert**, so the story runs on demand. In
  production the same playbooks act on ingested alerts: the FortiSIEM and FortiAnalyzer ingestion from
  [Validate your data]({{% relref "/20-validate-data" %}}), or the SOC escalations from
  [FortiGuard SOCaaS]({{% relref "/85-socaas" %}}). Widen each playbook's trigger filter to the alerts you want it to
  answer.
- **The reach.** FortiSOC runs in the cloud; the agent from [Automation agents]({{% relref "/45-automation-agent" %}})
  carries the FortiGate actions into your network.
- **The conversation.** FortiAgent, Fortinet's agent app, connects to the same tenant: an analyst asks it what happened
  on an alert and tells it to undo the response, in plain language.

## In this chapter

{{% children %}}

## Download

The collection, ready to import under **Automation > Playbooks > Import**. Before you activate it, set the agent and
the connector configuration names in the steps that carry them, as
[Set up the auto-response demo]({{% relref "/86-auto-response/10-setup" %}}) describes.

{{% resources style="blue" title="FortiSOC Auto-Response Demo playbooks" pattern="fortisoc-auto-response-demo.*" /%}}
