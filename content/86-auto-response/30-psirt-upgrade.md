---
title: "Patch a FortiGate from a PSIRT alert"
linkTitle: "PSIRT upgrade"
weight: 30
description: "Let a PSIRT alert upgrade the FortiGate to the fixed release from FortiGuard after an analyst approves, confirm the running version, and roll back with one click."
---

A PSIRT advisory names the releases it affects and the release that fixes it. **Auto: Patch FortiOS PSIRT** compares
the FortiGate's running version with the fixed release, finds that release in the FortiGate's own FortiGuard firmware
list, and upgrades to it. Because the upgrade reboots the FortiGate, this playbook ships with
`require_approval: true`: it asks an analyst first.

The demo advisory says releases before 7.6.9 are affected. It is a demo advisory, not a real one.

<!-- step: fsg86-04-psirt -->
## 1. Raise the PSIRT alert

1. From **Incident Response > Alerts**, run **Demo: Generate Sample Alert** with **Scenario** set to **FortiOS PSIRT**.

2. The playbook reads the FortiGate's firmware list through the agent. When the FortiGate already runs the fixed
   release, it comments **Not affected** and stops. Otherwise it asks for approval.

## 2. Approve the upgrade

3. Open **Pending Tasks** at the top right, then the **Approval** tab, and open **Upgrade the FortiGate to v7.6.9?**. It
   names the running release, the fixed release, and warns that the FortiGate reboots.

   <!-- capture: fsg86-09-psirt-approval alt="The approval prompt for the FortiGate upgrade, naming the running and the fixed release" -->
   ![The approval prompt for the FortiGate upgrade, naming the running and the fixed release](fsg86-09-psirt-approval.png)

4. Click **Upgrade**. **Not Now** leaves the FortiGate as it is and comments that the analyst declined.

After **Upgrade**, the playbook records the release it upgrades from on the alert, starts the upgrade from FortiGuard,
waits for the reboot, and reads the running version back. The alert's comments end with
**Patched: the FortiGate runs v7.6.9 (was v7.6.8), read back after the reboot.** The whole run takes about ten minutes.

## 3. Roll back

5. Run **Undo Auto-Response** on the alert. It finds the recorded release in the firmware list, downgrades to it, waits
   for the reboot, and comments **Undone: the FortiGate runs v7.6.8 again, read back from the device.**

{{% notice warning %}}
Both directions reboot the FortiGate. Run this scenario only on a FortiGate where a few minutes of outage is
acceptable, and keep approval on outside a lab.
{{% /notice %}}

## Make it fully automatic

<!-- step: fsg86-05-approval-switch -->
6. Open the playbook in **Automation > Playbooks** and open its **Response Settings** step. Set `require_approval` to
   `false` and save. The other two responses ship with `false`; set it to `true` on them to put an analyst in the loop.

   <!-- capture: fsg86-10-require-approval alt="The Response Settings step with the require_approval variable" -->
   ![The Response Settings step with the require_approval variable](fsg86-10-require-approval.png)

## You are done when

After approval, the alert's last comment says the FortiGate runs the fixed release, and `get system status` on the
FortiGate shows the same version.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| **No upgrade.** FortiGuard offers no image | The FortiGate cannot see the fixed release (no FortiGuard access, or no such image for its model) | Check **System > Firmware & Registration** on the FortiGate |
| **Upgrade NOT confirmed** after 14 minutes | The FortiGate is still booting, or the image failed | Check the FortiGate; the alert already holds the release to roll back to |
| `403` on **Upgrade Firmware** | The API user is not super_admin | See [Set up]({{% relref "/86-auto-response/10-setup" %}}) |
