---
title: "Alert triage"
linkTitle: "Alert triage"
weight: 30
description: "Separate the alerts that need investigation from the noise, using FortiSOC's automated triage and your own classification."
---

A SOC analyst can receive thousands of alerts a day. Triage is the skill of separating real threats from noise, so that you investigate the alerts that matter first. FortiSOC automates the first stages of triage and gives you the context to make the decision.

Alerts from security devices contain curated detections, with details about the source and target, and security context for each detection.

## How FortiSOC triages alerts

When an alert is ingested into FortiSOC, it goes through these stages:

1. **Normalization:** FortiSOC ingests alerts from many sources, which can use different field names. The fields are normalized and mapped to the fields that FortiSOC uses.
1. **Extraction:** Playbooks extract information from the alert, such as indicators, so that it can be used for enrichment.
1. **Enrichment:** Predefined playbooks enrich the alert and update its attributes.
1. **Correlation:** Playbooks correlate the alert with other alerts, assets, identities, and other data in FortiSOC.
1. **Escalation:** Escalation rules escalate an alert to a case when it matches the criteria. You can also escalate an alert manually.

This automated initial triage reduces noise and adds context for investigation. FortiSOC continues to enrich alerts as more data arrives.

## What you do

- Review the current alerts.
- Select the top alerts that are worth investigating.
- Understand your escalation rules.
- Classify each alert by:
  - **Status:** The state of the alert in your workflow.
  - **Severity:** High, Medium, or Low.

Continue with [Prioritize and manage alerts]({{% relref "/30-triage/prioritize-alerts.md" %}}).
