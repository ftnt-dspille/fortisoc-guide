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
1. Confirm that the **Last File Received** time is recent. A recent time means that the collector is uploading logs to FortiSOC.

![SIEM collector health](siem-collector-health.png?height=400px)

{{% notice note %}}
A collector can show a health status other than **Normal**, for example during a restart or when a source is offline. Investigate the status before you assume that data is missing. Use the troubleshooting table below.
{{% /notice %}}

## 2. Check the CMDB

1. Go to **SIEM** > **CMDB**.
1. Change **Discovered by** from **All** to your collector name.
1. Review the devices. Confirm that each device you expect is listed and that its **Event Status** is **Normal**.

![CMDB devices discovered by a collector](cmdb-discovered-by.png?height=400px)

## 3. Check analytics

1. Go to **Cases & Alerts** > **Search**.
1. Select **Load Report**, choose **Top Reporting Devices**, open the drop-down arrow, and click **Run**.

   ![Load the Top Reporting Devices report](load-report-shortcuts.png?height=400px)

1. Review the results. Device names should be consistent, and the log volumes should show the relative activity of each device.

![Top Reporting Devices report](top-reporting-devices-report.png?height=400px)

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
