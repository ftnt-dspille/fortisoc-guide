---
title: "Check SOAR connectors and data ingestion"
linkTitle: "SOAR"
weight: 26
description: "Confirm that SOAR connectors are configured and healthy, review data ingestion from FortiSIEM, and learn how TIM enriches alerts."
---

Playbooks in the SOAR module automate response actions. A playbook works only when the connectors that it uses are healthy. This page shows how to check the connectors, review how alerts are ingested, and find the threat intelligence features.

## Check the connectors

1. Go to **Automation** > **Connectors**.
1. Find the **Fortinet FortiGuard Threat Intelligence** connector and open it.
1. Confirm that the connector is **Active**, that its configuration status is **Completed**, and that its health check is **Available**.

![FortiGuard IOC connector configuration](fortiguard-connector-configuration.png?height=500px)

{{% notice warning %}}
Do not change connector configurations unless you have a reason to. Changing a server name or SSL setting can stop playbooks from running.
{{% /notice %}}

## Review data ingestion

The SOAR module ingests alerts from the SIEM and Analyzer components.

1. Go to **Automation** > **Data Ingestion**.
1. Select the **Fortinet FortiSIEM** connector and expand its configuration.
<!-- step: fsg20-06-data-ingestion -->
1. Review the **Status**, **Schedule**, and **Last Data Pulled On** columns.


<!-- capture: fsg20-06-data-ingestion -->
![fsg20-06-data-ingestion](fsg20-06-data-ingestion.png)

The schedule controls how quickly an analyst sees a new alert in the SOAR after the alert is generated in the SIEM. In the example above, the FortiSIEM configuration polls every 8 minutes.

{{% notice note %}}
Ingestion is not instant. The FortiSIEM schedule is typically 8 minutes, and the FortiAnalyzer schedule is typically 10 minutes. To check a logging connection without waiting, select **Trigger Ingestion Now** on the configuration row.
{{% /notice %}}

![Trigger Ingestion Now action](trigger-ingestion-now.png?height=300px)

## Threat intelligence management

TIM enriches alerts by checking whether IP addresses, domains, and file hashes in an alert are known threats. Without TIM, an analyst must research each indicator by hand. The FortiGuard IOC connector and other threat intelligence connectors feed this module.

<!-- step: fsg20-07-tim-menu -->
1. Go to **Threat Intel Management** and review the menu.


   <!-- capture: fsg20-07-tim-menu -->
   ![fsg20-07-tim-menu](fsg20-07-tim-menu.png)

The menu contains these areas:

- **Indicators:** Lists the indicators extracted from alerts. Click an indicator to see its details. Use the playbook icon in the top-right corner to see the playbook that extracted it. You can also see the alerts and cases that are associated with the indicator.
- **Dashboards:** Shows current statistics for the indicators.
- **Threat Intel Search:** Searches for an indicator, such as an IP address. For example, enter `203.0.113.10` to see its risk level and details.
- **Intelligence:** Shows the latest FortiGuard threat intelligence by industry or threat actor. Use the **Feed Configuration** tab to add more threat feeds.
- **MITRE ATT&CK:** Shows details on groups, tactics, and techniques. Playbooks can use this information to enrich alerts.

## Playbooks and connectors

Playbooks and connectors are the core of FortiSOC automation and response. A playbook can run manually or automatically, based on ingested data. It performs actions inside FortiSOC or in connected applications and devices to support triage and response.

FortiSOC includes predefined playbook collections. Some are system playbooks that the product needs to function. Others come with solution packs for common tasks, such as enriching alerts, cases, assets, and identities. Find them in **Automation** > **Playbooks**.

## You are done when

- The FortiGuard IOC connector is active and its health check is available.
- The FortiSIEM configuration shows a recent **Last Data Pulled On** time.
- You can open an indicator in TIM and search for an IP address.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| A connector shows a health check error. | The connector configuration is incomplete, or the external service cannot be reached. | Open the connector's **Configurations** tab, confirm the required fields, and run the health check again. |
| No new alerts appear from FortiSIEM. | The ingestion schedule has not run yet, or the SIEM has no new alerts. | Wait for the next scheduled run, or select **Trigger Ingestion Now**. Confirm the SIEM generates alerts. |
| Alerts have no indicators. | The alert type does not produce indicators. | Look for alerts with an IP address in the title. These alerts are more likely to have indicators extracted. |
