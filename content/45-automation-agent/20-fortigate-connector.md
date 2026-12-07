---
title: "Configure the FortiGate connector"
linkTitle: "FortiGate connector"
weight: 20
description: "Install the FortiGate connector on your agent, create an API user on the FortiGate, and save a configuration that targets the agent."
---

A FortiGate connector action, such as **Block IP Address**, runs on the agent that you choose. This page connects that
action to your FortiGate. It starts from an agent that is already connected, so complete
[Connect an agent with Certificate Auth]({{% relref "/45-automation-agent/10-agent-certificate-auth" %}}) first.

## Prerequisites

- An agent with the status **Remote Node Connected**.

  ![Agents list with the agent showing Remote Node Connected](agent-list-remote-node-connected.png?height=300px)

- Administrator access to the FortiGate CLI. You create an API user there.
- A network path from the agent host to the FortiGate management address on HTTPS (port 443 by default).

## 1. Install the connector on your agent

1. Navigate to **Content Hub > Manage**. Search for **FortiGate** and open the **Fortinet FortiGate** connector.

   ![Content Hub Manage view with the FortiGate connector found by search](content-hub-fortigate-manage.png?height=400px)

2. Select the **Agents** tab. If your agent is listed with **Installed (Active)**, skip to step 2.
3. Otherwise, click **Install Connector On Agent**.

   ![FortiGate connector Agents tab with the Install Connector On Agent button](fortigate-connector-agents-tab.png?height=400px)

4. Select your agent and click **Install**. The dialog lists only agents that have the status **Remote Node Connected**
   and that allow **Remote Connector Management**.

   ![Agents dialog with one agent selected and the Install button](install-connector-on-agent-dialog.png?height=350px)

## 2. Create an API user on the FortiGate

1. Sign in to the FortiGate GUI as an administrator. Open the **CLI Console** from the terminal icon (`>_`) in the
   top-right toolbar.
2. Paste the following commands into the CLI:

   ```text
   config system accprofile
       edit "fsoc_admin"
           set secfabgrp read-write
           set ftviewgrp read-write
           set authgrp read-write
           set sysgrp read-write
           set netgrp read-write
           set loggrp read-write
           set fwgrp read-write
           set vpngrp read-write
           set utmgrp read-write
           set wanoptgrp read-write
           set wifi read-write
       next
   end
   config system api-user
       edit "fsoc"
           set accprofile "fsoc_admin"
       next
   end
   ```

   {{% notice note %}}
   The profile grants read-write access to every area in the list. Narrow it to the areas that your playbooks and
   actions need.
   {{% /notice %}}

3. Watch the console while you paste. After `next` under `config system api-user`, FortiGate asks for the current
   administrator password. Type the password and press **Enter**. It appears as `*`. Make sure the final `end` runs.

   ![FortiGate CLI asking for the current administrator password after next](fortigate-cli-api-user-password-prompt.png?height=120px)

   {{% notice warning %}}
   If you do not type the password, the next pasted line (`end`) is taken as the password. The check fails, and the
   `fsoc` API user is not saved. To recover, press the **Up arrow** to bring back the commands from history and run
   them again, typing the password at the prompt.
   {{% /notice %}}

4. Confirm that the API user exists:

   ```text
   show system api-user fsoc
   ```

   The output includes `set accprofile "fsoc_admin"`. If you get an error instead, repeat step 2 and step 3.

## 3. Generate the API key

1. Run the command:

   ```text
   execute api-user generate-key fsoc
   ```

2. When FortiGate asks for the administrator password, type it and press **Enter**.
3. Copy the generated API key to a secure location. FortiGate shows it once, and you cannot retrieve it later. If you
   lose it, run the command again to generate a new key.

   ![FortiGate CLI output of execute api-user generate-key fsoc, with the new API key shown once](fortigate-cli-generate-key-output.png?height=180px)

## 4. Save the configuration in FortiSOC

1. Open the **FortiGate** connector and select the **Configurations** tab. Click **Add Configuration**.
2. Set **Configuration Target** to **Agent**, click **Select Agent**, and choose your agent.
3. Fill in the fields:

   | Field | Value |
   |---|---|
   | Configuration Name | A name that identifies the agent and the FortiGate, for example `FortiGate <agent-name>`. |
   | Mark As Default Configuration | Leave unchecked unless this configuration should be the default for every action. |
   | Hostname | The FortiGate management address that the agent host can reach, for example `<fortigate-address>`. |
   | API Key | The key from section 3. |
   | Port | `443`, the default. |
   | VDOM | Optional. Enter VDOM names in the format the field shows, or leave it blank. |
   | Verify SSL | Check it only when the agent host trusts the FortiGate's certificate. Leave it unchecked for a self-signed certificate. |

   ![FortiGate configuration form with the Agent target selected and the fields filled in](fortigate-connector-configuration-form.png?height=500px)

4. Click **Save**. Give each configuration a unique name. Two configurations with the same name are hard to tell apart
   when you choose one in an action.
5. FortiSOC verifies the installation and runs the health check.

   ![Configuring Connector dialog showing Installation Verified, Configuration Completed and Health Check Status Available](fortigate-connector-health-check.png?height=300px)

## You are done when

- The configuration's health check reports **Available**.
- The configuration targets your agent.

The connector is ready. Next, see [Respond]({{% relref "/50-response" %}}) to block a source IP through this
configuration.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The health check does not report **Available** | The agent host cannot reach the FortiGate on HTTPS | From the agent host, test the port with `nc -zv <fortigate-address> 443`. Fix the routing or the firewall rule that blocks it. |
| The health check fails after the connection works | The API key is wrong, or the API user does not have the profile | Run `show system api-user fsoc`. Generate a new key with `execute api-user generate-key fsoc` and update the **API Key** field. |
| The health check fails with a certificate error | **Verify SSL** is checked, and the agent host does not trust the FortiGate's certificate | Uncheck **Verify SSL**, or install a certificate that the agent host trusts. |
| `show system api-user fsoc` returns an error | The commands did not finish. The password prompt was not answered | Repeat step 2 of section 2, and type the password when FortiGate asks for it. |
| The configuration does not appear in an action | It belongs to a different agent, or the action target is **Self** | Set the action's **Target** to **Agent**, then choose your agent. |
