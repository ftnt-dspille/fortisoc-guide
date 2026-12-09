---
title: "Keep the open alerts current"
linkTitle: "Keep alerts current"
weight: 30
description: "Schedule the ingestion collection's Sync playbook so the portal's comments, closures, indicators, evidence and assets flow onto the open SOCaaS alerts."
---

The wizard's schedule creates alerts. **Sync** keeps the ones already here current. Once an hour it walks every
**open** SOCaaS alert, pulls the portal thread and detail for each, and applies whatever moved onto the FortiSOC
record. Without it, an escalation is a snapshot from ingest time; with it, the alert tracks the portal until it
closes.

## Schedule the Sync playbook

1. In FortiSOC, go to **Automation > Playbooks** and open the
   `> Fortinet FortiGuard SOCaaS > Sync` playbook, in the ingestion collection. It ships active but **unscheduled** -
   nothing runs until you point a schedule at it.
2. Put it on a schedule under **Automation > Schedules**. Hourly is the documented interval.

## What one run applies

- **Portal to FortiSOC.** New portal comments land as comments on the alert, each with an attribution line
  (*Synced from SOCaaS - user - timestamp*). A SOCaaS status change lands as a note comment. Severity and name drift
  update the record, normalized through the picklists.
- **Portal closures close the alert.** When the SOCaaS side closes an alert (for example *Closed (False Positive)*),
  the FortiSOC alert's status moves to Closed - the portal owns the escalation lifecycle.
- **New indicators.** Indicators the SOC correlated are appended to the alert's description, where the platform's
  indicator-extraction automation creates the indicator records - extraction stays the platform's job, not the
  connector's.
- **New evidence.** Portal attachments the alert does not have yet are downloaded, stored and linked, up to 10 files
  per run; the rest wait for the next run. Downloads are one batched connector call per run, and only a real portal
  refusal counts against a file's 3 attempts - a file the portal keeps refusing retires and is named in the run
  summary, while a connector outage never counts against the cap.
- **Assets.** The SOCaaS assets and endpoints become FortiSOAR asset records (find-or-create on name) linked to the
  alert, on tenants whose `alerts` module has the `assets` relationship. On tenants without it the records are still
  created, and the run summary says the link was skipped.
- **FortiSOC to portal.** Analyst comments written on the alert are pushed to the portal, each led by a
  *From FortiSOAR* attribution line.

{{% notice note %}}
Loop prevention is three-sided, so the comment feed never ping-pongs: pulled comments skip anything this integration
pushed, and pushed comments skip anything that came from the portal. Every non-comment change dedups off the alert's
`sourcedata` snapshot, so a re-run with no portal movement is a no-op.
{{% /notice %}}

## Capacity and rate limits

- One run makes two SOCaaS GETs per open alert, one batched download call when evidence is pending, and at most one
  POST per pushed comment. The connector paces POSTs at SOCaaS's 5-per-minute cap, so a backlog finishes over
  consecutive runs.
- 200 open alerts is the per-run ceiling; raise it in the playbook's **Get SOCaaS Alerts** step if your open volume
  grows past it.
- All write operations respect the SOCaaS rate limits (5 POST/minute, 60 POST/hour per source IP).

## You are done when

A move on the portal side - a comment, a closure, a new indicator - shows up on the FortiSOC alert within an hour of
the Sync schedule, and a run with no portal movement changes nothing.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Nothing runs | The playbook ships unscheduled | Create the schedule under **Automation > Schedules** |
| Comments appear twice | Two Sync schedules, or a second ingestion configuration | Keep one Sync schedule and one SOCaaS ingestion configuration |
| A file never arrives | The portal refused the download three times | The file is named in every run summary; fetch it from the portal by hand or ask the SOC team to re-attach it |
| Rate-limit errors in the run | Another integration shares the source IP's budget | Slow the schedule and check for loops that call the write operations |
