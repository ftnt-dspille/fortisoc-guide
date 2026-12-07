---
title: "Contain a threat"
linkTitle: "Respond"
weight: 50
description: "Block a source IP on a FortiGate from a FortiSOC alert, using a connector action that runs through your automation agent."
---

Investigation tells you what happened. Response is what you do about it. FortiSOC can run response actions against
connected infrastructure. In this section you block an IP address on a FortiGate firewall with a connector action. The
action runs through the automation agent that you set up in [Automation agents]({{% relref "/45-automation-agent" %}}).

## What you do

- Open the alert whose source IP you want to block.
- Run the FortiGate **Block IP Address** action on your agent, with the source IP from the alert.
- Confirm the block on the FortiGate with **Get Blocked IP Addresses**.
- Record your deliverable: the recommended action and a short justification.

## Prerequisites

- An agent with the status **Remote Node Connected**, and a FortiGate configuration whose health check reports
  **Available**. See [Configure the FortiGate connector]({{% relref "/45-automation-agent/20-fortigate-connector" %}}).
- An alert that contains a source IP, such as an IPS exploit alert. To scope the alert first, see
  [Investigate an IPS exploit alert]({{% relref "/40-investigation" %}}).

## Deliverable

Record two things:

- **Recommended action:** for example, block the source IP on the FortiGate.
- **Justification:** one or two sentences that cite the evidence, such as the event count, the targets, and the time
  range from your investigation.
