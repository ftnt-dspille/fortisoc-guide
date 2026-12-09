---
title: "Act on an escalation"
linkTitle: "Act on an escalation"
weight: 40
description: "Run the SOCaaS use-case playbooks on an ingested alert: take triage with the SOC's recommendation, push your verdict back to the SOCaaS workflow, and contain on your own FortiGate."
---

The connector installs a playbook collection, **SOC Use Cases - Fortinet FortiGuard SOCaaS**, with the three decisions
and actions an analyst takes on a SOCaaS escalation. All three ship **inactive**; slide the toggle to Active on the
playbook list when you are ready to use them.

![The SOC Use Cases collection with its three playbooks](use-case-playbooks.png?height=400px)

## Take triage

**SOCaaS - Take Triage** is record-driven: it runs on an ingested SOCaaS alert and reads the SOCaaS alert UUID from
that alert's `sourceId` field, so there is nothing to type.

1. Open the alert, click **Execute**, and pick **SOCaaS - Take Triage**.
2. The playbook pulls the current SOCaaS alert detail and comment thread (fresher than the ingest-time snapshot in
   the description), creates the triage task that carries the SOC's recommendation, the correlation counts and the
   portal thread, links it to the alert (priority follows the SOCaaS severity), and acknowledges the escalation on the
   portal so the SOC team sees that FortiSOC picked it up.

When the run finishes, the alert's **Playbook Logs** panel shows the FINISHED run with every step green.

![A finished run, opened from the playbook's Execution History](use-case-run.png?height=400px)

{{% notice note %}}
On any other alert (no `sourceId`) the run ends with a note instead of a connector error. To force a refresh of one
alert right now, run Take Triage again or wait for the next Sync run
([Keep the open alerts current]({{% relref "/85-socaas/30-sync" %}})).
{{% /notice %}}

## Push a verdict back to the SOCaaS workflow

**SOCaaS - Update Alert Status** needs analyst input, so it runs from the playbook's own **Execute** (FortiSOAR hides
playbooks that prompt for input from a record's Execute menu).

1. In **Playbooks**, open the SOC Use Cases collection, select **SOCaaS - Update Alert Status**, and click
   **Execute** with:

   | Input | Value |
   | --- | --- |
   | source_id | The alert's SOCaaS UUID (the alert's `sourceId` field) |
   | status | `inprogress`, `confirmed`, `closed(duplicate)`, `closed(falsepositive)`, `closed(riskaccepted)` or `closed(resolved)` |
   | closure_notes | Why you closed it |

2. The playbook moves the alert through the SOCaaS closure workflow and leaves a comment that the Fortinet SOC team
   reads next to the alert in the portal.

## Contain on your FortiGate

Blocking an indicator in FortiSOC stops FortiSOC. **SOCaaS - Respond on FortiGate** stops the traffic: it blocks the
alert's indicators on the FortiGate the events were detected on, through an execution agent - a cloud SOC cannot and
should not reach your firewall directly.

The playbook pulls the current alert detail, collects URL hosts and public IP addresses from the correlated events,
and resolves the gate from the alert itself: the SOCaaS assets name the device, and the fortigatev2 connector
configuration named after that device carries the block. URL hosts go into the gate's web filter block table; public
IP addresses go into the address group `FSR_Blocked_IPs`, enforced by a top-of-list deny policy. The run ends only
after reading the gate's answer back - which URLs were newly blocked, which were already blocked.

![The Respond run, with the gate's answer in the logs](respond-run.png?height=400px)

{{% notice warning %}}
Internal space is never touched. Addresses that are RFC1918, loopback, link-local or multicast are reported as
skipped, never blocked - and a public *source* IP is reported too, because it is often the victim's address and
blocking it would cut a legitimate user.
{{% /notice %}}

The run's receipt is a note on the alert, and one comment led by a *From FortiSOAR* attribution goes to the portal, so
the SOC team sees the containment next to their alert.

![The containment receipt on the alert](respond-receipt.png?height=400px)

An alert whose device has no fortigatev2 configuration fails safe: the run ends with a note naming the device and its
serial, and nothing is blocked.

### Onboard a gate

One playbook covers every gate; onboarding a gate is wiring, not coding:

1. **In FortiSOC**: a fortigatev2 connector configuration named exactly after the device's SOCaaS hostname, bound to
   an execution agent that can reach that gate, with the gate's API address and key. The agent and the connector
   mechanics are in [Automation agents]({{% relref "/45-automation-agent/20-fortigate-connector" %}}).
2. **On the gate**: a web filter profile and URL filter table named `default`, the address group `FSR_Blocked_IPs`,
   and a deny policy named `FSR_Deny_Blocked_IPs` enforcing the group, placed above the accept policies.

From then on the same action responds on that gate.

## You are done when

The triage task carries the SOC's recommendation, your verdict appears next to the alert in the SOCaaS portal, and the
containment receipt on the alert states what was newly blocked, what was already blocked, and what was deliberately
skipped.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| The playbook is not in the alert's Execute menu | The collection ships inactive, or the playbook prompts for input | Activate the playbooks in the collection; input-driven playbooks always run from the playbook's own **Execute** |
| `RecordNotFound (no record for the given UUID)` | The alert is not a SOCaaS ingestion record | Run the use-case playbooks on alerts the SOCaaS ingestion created (their `sourceId` is the SOCaaS UUID), not on manually created alerts |
| The run names a device with no configuration | The gate that saw the events has no fortigatev2 configuration named after it | Onboard the gate: the configuration name must match the device's SOCaaS hostname exactly |
| The block did not take on the gate | The agent cannot reach the gate, or the configuration's health check is not **Available** | Check the agent status and the configuration's health check as in [Respond]({{% relref "/50-response" %}}) |
