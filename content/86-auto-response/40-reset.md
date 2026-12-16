---
title: "Reset the demo"
linkTitle: "Reset"
weight: 40
description: "Undo every demo alert's response and close the demo alerts in one run, so the next demo starts clean."
---

**Demo: Reset Scenario** finds every open alert the generator made, runs the same undo the **Undo Auto-Response**
button runs on each of them, and closes them. Each undo reads the device back, so the reset leaves the FortiGate ban
list and the FortiEDR collectors the way they were before the demo.

<!-- step: fsg86-06-reset -->
1. Go to **Incident Response > Alerts**, click **Execute**, and pick **Demo: Reset Scenario**. It needs no input.

2. Filter the list on **Source** `FortiSOC Auto-Response Demo`. Every demo alert is **Closed**, and each one carries an
   **Undone** comment, or **Nothing to undo** when its response had already been reversed.

   <!-- capture: fsg86-11-reset-closed alt="The demo alerts, all Closed after the reset" -->
   ![The demo alerts, all Closed after the reset](fsg86-11-reset-closed.png)

{{% notice note %}}
The reset includes a firmware roll-back when a PSIRT alert is still open and patched. Close or undo PSIRT alerts first
when you do not want the FortiGate to reboot.
{{% /notice %}}

## You are done when

No demo alert is open, the FortiGate ban list holds none of the demo addresses, and the demo host is not isolated.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| A closed alert's comments say **Undo NOT confirmed** | Its undo failed the read-back; the reset closes the alert anyway | The comment names what to check on the device; reopen the alert and run **Undo Auto-Response** again once it is fixed |
| The reset finds nothing | Every demo alert is already closed | Nothing to do |
