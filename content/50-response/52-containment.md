---
title: "Block a source IP with a FortiGate action"
linkTitle: "Block a source IP"
weight: 52
description: "Run the FortiGate Block IP Address action on an alert's source IP through your automation agent, then confirm the block on the FortiGate."
---

A connector action runs one predefined operation against a device. You do not need a playbook for it. This page runs the
**Block IP Address** action from an alert's **Actions** panel, sends it to your agent, and confirms the result on the
FortiGate.

## Open the action

1. Open the alert. It must contain the IP address that you want to block, in its **Source IP** attribute.
2. At the bottom of the alert, click **Actions**.
3. In the **Actions** list, enter **FortiGate** in the search box and expand **Fortinet FortiGate**.

   ![Alert Actions panel with the FortiGate connector found by search](alert-actions-filter-fortigate.png?height=400px)

4. Select **Block IP Address**.

   ![Block IP Address selected in the FortiGate connector](alert-actions-block-ip-action.png?height=400px)

   {{% notice note %}}
   The list also contains **Block IP Address (Deprecated)**. Use **Block IP Address**.
   {{% /notice %}}

## Point the action at your agent

5. Set **Target** to **Agent**. The **Target** switch is at the top right of the action dialog.

   {{% notice warning %}}
   With **Target** set to **Self**, the action runs inside FortiSOC in the cloud. The cloud cannot reach a FortiGate
   on a private address, so the action times out.
   {{% /notice %}}

6. Click **Select Agent** and choose your agent.
7. Choose the **Configuration** for your FortiGate. The list shows only the configurations that belong to the agent you
   selected. If the configuration you need is missing, it belongs to another agent. Check it in
   [Configure the FortiGate connector]({{% relref "/45-automation-agent/20-fortigate-connector" %}}).

## Set the inputs

8. Set **Block Method** to **Quarantine Based**.
9. Click the **IP Addresses** field. In the window that opens, select the **Source IP** attribute. The source IP from the
   alert fills the field.
10. Leave **Time to Live** at its default. Leave **VDOM** blank.

    ![Block IP Address action with the agent and FortiGate configuration selected and the source IP filled in](block-ip-action-agent-target.png?height=400px)

## Run the action and confirm the block

11. Click **Execute Action**. A successful run lists the IP under `newly_blocked` in the **Output** panel.
12. Confirm the block on the device. The action's reply is not proof on its own. Run **Get Blocked IP Addresses** with
    the same settings: **Target** set to **Agent**, your agent, your configuration, and **Block Method** set to
    **Quarantine Based**. The source IP from the alert appears in the list.

## You are done when

The source IP appears in the list returned by **Get Blocked IP Addresses**. The block is then in place on your FortiGate.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The action times out | **Target** is set to **Self** | Set **Target** to **Agent**, then select your agent and its configuration |
| Your configuration is not in the list | The configuration belongs to a different agent | Select the agent that the configuration belongs to, or add the configuration to your agent |
| The **Output** panel reports an error | The agent is not connected, or the configuration's health check is not **Available** | Check the agent status under **Settings > Agent Configurations > Agents**, and the health check of the configuration |
| **Get Blocked IP Addresses** does not list the IP | The block ran against a different agent or configuration, or it did not run | Use the same agent and configuration as the block, and run the block again if needed |
