---
title: "Investigate an IPS exploit alert"
linkTitle: "Investigate"
weight: 40
description: "Scope an IPS exploit alert: find the events that its source IP produced, group them by IP pair, check related alerts and record a summary."
---

An IPS exploit alert names one source IP. That IP may have done more than trigger the alert. Before you decide on a
response, find out what else it sent, where it went, and how often. This section shows how to build that scope in
FortiSOC.

## What you do

- Search the events of the last five days for the alert's source IP, as a source and as a destination.
- Group the results by source and destination IP to see each IP pair and its event count.
- Check related alerts and their related evidence.
- Write a short summary of the activity.

## Prerequisites

- An IPS exploit alert, or any alert with a source IP, in your FortiSOC tenant.
- Access to **Cases & Alerts > Search** and **Cases & Alerts > Alerts** in your tenant.

## Write the summary

Record these four points before you move on to a response:

- **What happened:** the alert's signature and the activity you found for the source IP.
- **Scope:** the source and destination pairs, and the systems or users they affect.
- **Risk level:** your assessment, based on the event counts and the targets.
- **Next step:** the reasonable action. For a source IP that is attacking your network, this is usually a block.
  See [Respond]({{% relref "/50-response" %}}).
