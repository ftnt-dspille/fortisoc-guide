---
title: "FortiGuard SOCaaS"
linkTitle: "SOCaaS"
weight: 85
description: "Ingest the escalations the Fortinet SOC raises in FortiGuard SOCaaS, keep the alerts current, act on them with playbooks, and contain on your own FortiGate."
---

FortiGuard SOCaaS analyzes the security events your Fortinet Security Fabric forwards, triages them, and escalates
verified threats to you. The **Fortinet FortiGuard SOCaaS** connector brings that side of the service into FortiSOC:
the SOC's escalations become FortiSOC alerts that you work like any other alert, and your triage decisions flow back
to the SOC's portal.

![What the SOCaaS integration does end to end: ingestion keeps the records true to the portal, the use-case playbooks act on them, containment reaches your FortiGate](solution-overview.png?height=500px)

## What you do

- [Set up the SOCaaS connector]({{% relref "/85-socaas/10-setup" %}}). Create a FortiCloud API user, install the
  connector, and confirm the configuration with a health check.
- [Ingest the SOC escalations]({{% relref "/85-socaas/20-ingest" %}}). The Data Ingestion wizard turns the SOC's
  escalations into FortiSOC alerts.
- [Keep the open alerts current]({{% relref "/85-socaas/30-sync" %}}). A scheduled Sync playbook applies the portal's
  moves - comments, closures, new indicators, new evidence - onto the alerts ingestion created.
- [Act on an escalation]({{% relref "/85-socaas/40-act" %}}). Take triage with the SOC's recommendation, push your
  verdict back through the SOCaaS workflow, and block the indicators on your own FortiGate.

## Prerequisites

- A SOCaaS subscription, with at least one Fortinet Security Fabric device registered to it.
- A FortiCloud account whose subscription includes SOCaaS.
- FortiSOAR 8.0.0 or later, with a user role that can install connectors and run the Data Ingestion wizard.
- For containment on your FortiGate: an automation agent with the FortiGate connector configured, as in
  [Automation agents]({{% relref "/45-automation-agent" %}}).
