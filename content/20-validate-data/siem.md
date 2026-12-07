---
title: "Verify SIEM data collection"
linkTitle: "SIEM"
weight: 22
description: "Check the SIEM collector, the CMDB, and log analytics to confirm that FortiSOC receives logs."
---

FortiSOC's SIEM module collects logs through a **collector**. After you set up a collector and add your data sources, use three checks to confirm that events arrive. Work through them in order.

{{% notice note %}}
The SIEM module requires an Advanced subscription. For licensing details, see the FortiSIEM licensing guide on the Fortinet documentation site.
{{% /notice %}}

## 1. Check the collector

1. Go to **SIEM** > **Settings** > **Health**.
1. Review the **Collector Health** table.
<!-- step: fsg20-01-collector-health -->
1. Confirm that the **Last File Received** time is recent. A recent time means that the collector is uploading logs to FortiSOC.


<!-- capture: fsg20-01-collector-health -->
![fsg20-01-collector-health](fsg20-01-collector-health.png)

{{% notice note %}}
A collector can show a health status other than **Normal**, for example during a restart or when a source is offline. Investigate the status before you assume that data is missing. Use the troubleshooting table below.
{{% /notice %}}

## 2. Check the CMDB

1. Go to **SIEM** > **CMDB**.
1. Change **Discovered by** from **All** to your collector name.
<!-- step: fsg20-02-cmdb-discovered-by -->
1. Review the devices. Confirm that each device you expect is listed and that its **Event Status** is **Normal**.


<!-- capture: fsg20-02-cmdb-discovered-by -->
![fsg20-02-cmdb-discovered-by](fsg20-02-cmdb-discovered-by.png)

## 3. Check analytics

1. Go to **Cases & Alerts** > **Search**.
<!-- step: fsg20-03-search-load-report -->
1. Select **Load Report**, choose **Top Reporting Devices**, open the drop-down arrow, and click **Run**.


   <!-- capture: fsg20-03-search-load-report -->
   ![fsg20-03-search-load-report](fsg20-03-search-load-report.png)

<!-- step: fsg20-10-top-reporting-devices -->
1. Review the results. Device names should be consistent, and the log volumes should show the relative activity of each device.

<!-- capture: fsg20-10-top-reporting-devices -->
![fsg20-10-top-reporting-devices](fsg20-10-top-reporting-devices.png)

Compare the top reporting devices with the devices in the CMDB. Every device that sends logs should appear in both places.

{{% notice note %}}
FortiSOC can also raise an alert when a device stops sending logs within a time window that you configure. This guide does not cover that alert.
{{% /notice %}}

## You are done when

- The collector reports a recent **Last File Received** time.
- Your expected devices appear in the CMDB with a **Normal** event status.
- The Top Reporting Devices report lists your devices with consistent names and log volumes.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| **Last File Received** is old or empty. | The collector cannot reach FortiSOC, or the source has stopped sending logs. | Check the collector network path to FortiSOC and the source's log settings. Wait for the next upload, then check again. |
| A device is missing from the CMDB. | The source is not sending logs to the collector, or it was not added to the collector. | Confirm the source's syslog or log destination points to the collector. Confirm that the device is in the collector configuration. |
| The Top Reporting Devices report is empty. | The time range does not include events, or no data has arrived yet. | Widen the time range, for example to 1 day or 7 days, and run the report again. |

## Summary

Collectors gather data through the SIEM module. After a collector is set up, you can configure third-party sources to send logs to it.
