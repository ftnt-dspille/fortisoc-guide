---
title: "Validate data"
linkTitle: "Validate data"
weight: 20
description: "Confirm that FortiSOC is healthy, receiving logs from your sources, and surfacing alerts."
---

Before you rely on FortiSOC for detection and response, confirm that data is flowing. Check that the SIEM collects logs from an active source, that Analyzer receives logs from your Fabric devices, and that the SOAR connectors are healthy. An analyst who skips these checks ends up with an empty console and no explanation.

FortiSOC supports Fortinet and third-party data sources. Raw data from these sources is parsed and normalized automatically. FortiSOC stores the structured data for alerts, correlation, case investigation, and response.

![Data sources that FortiSOC ingests](soc-data-sources.png?height=300px)

## What this section covers

- Confirm that the SIEM ingests logs from an active data source.
- Confirm that Analyzer receives device logs.
- Confirm that the SOAR connectors are healthy.
- Understand what threat intelligence management (TIM) provides.
- Find at least one alert.

## You are done when

- The SIEM collector reports a recent **Last File Received** time, and your devices appear in the CMDB with a normal event status.
- Your Fabric devices show as up in the Analyzer **Device Manager** with a recent last log time.
- The **FortiGuard IOC** connector is active and its health check is available.
- You can open an alert from the alert list.

Continue with [SIEM]({{% relref "/20-validate-data/siem.md" %}}).
