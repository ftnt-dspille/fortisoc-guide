---
title: "Ingest the SOC escalations"
linkTitle: "Ingest escalations"
weight: 20
description: "Run the Data Ingestion wizard for the SOCaaS connector so the Fortinet SOC's escalations become FortiSOC alerts, and check what landed."
---

The connector ships a sample collection tagged for data ingestion. The Data Ingestion wizard clones it into your
tenant, maps the SOCaaS fields onto the `alerts` module, and schedules the pulls. Each escalated SOCaaS alert becomes
a FortiSOC alert whose `sourceId` field carries the SOCaaS alert UUID that all of the integration's playbooks key on.

## Start the wizard

1. In FortiSOC, go to **Automation > Data Ingestion**, expand the **Fortinet FortiGuard SOCaaS** row, and click
   **Configure Ingestion**. You can also start it from the connector's Configurations tab with **Configure Data
   Ingestion**.

   ![The connector's row on the Data Ingestion page](data-ingestion.png?height=400px)

2. The wizard opens on its Start screen. Choose **Let's start by fetching some data**.

3. The Fetch Data step shows what every pull will use: the saved configuration, the optional MSSP client scope, the
   fetch date range for the preview, and the record cap.

   ![The wizard's Fetch Data step](wizard-fetch.png?height=400px)

## Map the fields

4. Click **Fetch Data**. The wizard runs the fetch in preview mode and lands on Field Mapping, where each SOCaaS field
   lands in the `alerts` module: the name, a status expression that maps the SOCaaS closure workflow onto the
   FortiSOAR status picklist, severity, type, SLA, and the rest.

   ![The wizard's Field Mapping step](wizard-mapping.png?height=400px)

5. Click **Save Mapping & Continue**.

## Schedule the ingestion

6. On the Scheduling step, set the ingestion frequency. Keep it at **15 minutes or slower**: SOCaaS rate limits GETs
   at 100 per minute per source IP.

   ![The wizard's Scheduling step](wizard-scheduling.png?height=400px)

7. Finish the wizard. It creates the schedule **disabled** on purpose: review the settings summary, then enable the
   schedule from the connector's row on the Data Ingestion page once you are happy with the mapping.

## What the wizard leaves behind

- A five-playbook chain scoped to your configuration: **Fetch** (the connector's Get Alert List over a time window),
  **Enrich** (per alert: the current SOCaaS detail and comment thread), **Ingest** (upsert into the `alerts` module),
  the orchestration between them, and **Sync** - the scheduled half that keeps the open alerts current
  ([Keep the open alerts current]({{% relref "/85-socaas/30-sync" %}})).

  ![The five-playbook ingestion chain: Init Macros, Fetch, Enrich, Ingest, and the scheduled Sync](ingestion-chain.png?height=400px)

- A first run that backfills **7 days** of alerts (configurable in the Fetch playbook's Configuration step). After
  that, every run reads from the last-pull time minus a 5 minute overlap, so nothing is missed between runs.
- Ingest upserts keyed on `sourceId` (the SOCaaS alert UUID), so re-runs never duplicate. It is **create-only by
  design**: SOCaaS windows alerts on their creation date, which never changes, so a status change on the SOCaaS side
  does not re-enter the ingestion window. The Enrich step and the Sync playbook carry SOCaaS-side state forward
  instead.
- **Client UUID (MSSP only)**: leave empty to ingest every alert the account can see, or set it to one client's UUID
  from the Get Client List operation to scope ingestion.

## Check what landed

8. Filter the alerts grid on **Source = Fortinet FortiGuard SOCaaS**.

   ![SOCaaS alerts in the alerts grid](alerts-list.png?height=400px)

9. Open one of the alerts. It carries the SOCaaS vocabulary: severity and status resolve to the FortiSOAR picklists,
   the name, type and escalation path come from the portal, and **Alert UUID** (`sourceId`) holds the SOCaaS alert
   UUID that the playbooks key on.

   ![One SOCaaS alert's detail](alert-detail.png?height=400px)

The alert's description is its detail view: the SOCaaS-side summary (type, SLA, status, escalation path and the
analysis recommendation) followed by what the Enrich step pulled from the portal at ingest time - detection and
escalation dates, correlation counts, the first indicators with their types, and the portal comment thread. The raw
portal detail also stays on the alert in its `sourcedata` field, and every use-case playbook re-pulls the current
portal state when it runs, so the description is the ingest-time snapshot, never a stale copy.

## You are done when

The alerts grid shows SOCaaS escalations under **Source = Fortinet FortiGuard SOCaaS**, and an opened alert carries
the SOCaaS summary in its description. Put the Sync playbook on a schedule next
([Keep the open alerts current]({{% relref "/85-socaas/30-sync" %}})).

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| The wizard's fetch returns no alerts | No alert is inside the fetch window, or the account has no escalations yet | Widen the fetch date range in the preview, and check the SOCaaS portal for escalations |
| Ingestion pulls nothing new later | The window is creation-date based and create-only: alerts older than the backfill window never re-enter it, and SOCaaS-side status changes do not trigger a pull | Check that the schedule is enabled; run **SOCaaS - Take Triage** for current state on one alert, and schedule the Sync playbook so comments, closures, indicators, evidence and assets keep flowing |
| Duplicate-looking alerts | Another ingestion configuration writes to the same module | Keep one SOCaaS ingestion configuration per tenant |
