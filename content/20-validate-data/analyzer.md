---
title: "Verify Analyzer log collection"
linkTitle: "Analyzer"
weight: 24
description: "Check that Fortinet Fabric devices, such as FortiGate, are onboarded to Analyzer and sending logs."
---

Analyzer stores and analyzes logs from Fortinet Fabric devices. Use it to confirm that devices such as FortiGate are connected and sending logs.

FortiSOC supports two ways to collect logs through Analyzer:

- An on-premise FortiAnalyzer that sends logs through a connector.
- Analyzer device onboarding and log collection directly in FortiSOC.

The steps below apply to both.

## Check device status

1. Go to **Analyzer** > **Device Manager**.
1. Review the list of logging devices. Each device shows a status of **Up** or **Down**, its platform, and its last log time.
<!-- step: fsg20-04-analyzer-devices -->
1. Find your FortiGate or other Fabric devices. Confirm that each is **Up** and that its last log time is recent.

<!-- capture: fsg20-04-analyzer-devices -->
![fsg20-04-analyzer-devices](fsg20-04-analyzer-devices.png)


{{% notice note %}}
The device list depends on your environment. The status of each device and the time that its logs were last received show whether data is current.
{{% /notice %}}

## Check the log view

1. Go to **Analyzer** > **Log View**.
1. Add a filter if you want to narrow the logs, for example to one device.
<!-- step: fsg20-05-analyzer-log-view -->
1. Set the time range, for example **Last 7 Days**, and review the logs. If none appear, choose **Any time** to see every stored log.

<!-- capture: fsg20-05-analyzer-log-view -->
![fsg20-05-analyzer-log-view](fsg20-05-analyzer-log-view.png)


Use this view to confirm that a FortiGate or other Fabric device is onboarded correctly and is producing logs. If the view has no entries for a device, check that the device is configured to send logs to FortiSOC.

## You are done when

- Your Fabric devices show as **Up** in the Device Manager.
- The last log time for each device is recent.
- The Log View shows entries for your FortiGate or other Fabric devices.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| A device shows **Down**. | The device cannot reach the log destination, or it has stopped sending logs. | Check the device's log settings and the network path to FortiSOC or FortiAnalyzer. |
| A device is not in the list. | The device is not onboarded to Analyzer. | Onboard the device in Analyzer, or add it on the FortiAnalyzer that forwards its logs. |
| The Log View is empty for a device. | The time range is too narrow, or the device has not sent logs yet. | Widen the time range and check the device's last log time in the Device Manager. |
