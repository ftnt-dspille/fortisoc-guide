---
title: "Getting started"
linkTitle: "Getting started"
weight: 10
description: "An overview of FortiSOC, its main components, and what this guide covers."
---

FortiSOC is a cloud-native security operations platform. It brings SIEM, SOAR, threat intelligence management, and case management into one console, so analysts can validate data, triage alerts, investigate incidents, and respond to threats from a single place. Built-in machine learning and behavioral analytics add context to alerts, and playbooks automate the repetitive steps.

## Components

| Component | What it does |
|---|---|
| **SIEM** | Collects logs from Fortinet and third-party sources through a collector. Shows device health, the CMDB, and log analytics. |
| **Analyzer** | Stores and analyzes logs from Fortinet Fabric devices, such as FortiGate. Lets you check which devices are logging and when they last sent logs. |
| **SOAR** | Runs playbooks and connectors. Ingests alerts from SIEM and Analyzer, and performs enrichment and response actions. |
| **Threat intelligence management (TIM)** | Extracts indicators from alerts and checks them against threat intelligence. Provides dashboards, threat search, and MITRE ATT&CK details. |
| **Cases and alerts** | Shows the alerts that SIEM, Analyzer, and other sources produce. Lets analysts track status and SLAs, correlate related items, and escalate alerts to cases. |

Data flows from your sources, through the SIEM and Analyzer, into FortiSOC. Alerts are normalized, enriched, correlated, and escalated automatically. Analysts then investigate them and respond from the same console.

![Data sources that FortiSOC ingests](soc-data-sources.png?height=300px)

## What this guide covers

By the end of this guide, you can:

- Confirm that FortiSOC is receiving data from your sources.
- Triage and prioritize alerts.
- Investigate an alert to understand the scope of an incident.
- Run a response action to contain a threat.
- Escalate an alert to a case and close out the incident.

Start with [Sign in]({{% relref "/10-getting-started/sign-in.md" %}}) to open your FortiSOC instance.

![FortiSOC dashboard](dashboard-overview.png?height=500px)
