---
title: "Install and upgrade a custom connector on an agent"
linkTitle: "Custom connectors on agents"
weight: 30
description: "Upload your own connector, install it on an automation agent, configure it, and upgrade it to a new version from the FortiSOC UI"
---

A custom connector is a connector you wrote or received as a `.tgz` file. FortiSOC runs its actions on the automation
agent when the connector is installed on that agent and its configuration targets that agent. This page uploads a small
example connector, installs it on an agent, proves that an action runs on the agent host, and then upgrades it to a
newer version. It uses only the FortiSOC UI, plus a playbook to run the actions.

The example connector is **Hello Agent**. Version 1.0.1 has one action, **Say Hello**, which returns the greeting from
its configuration, the name you pass, and the host name of the machine it ran on. Version 1.1.1 adds a second action,
**Shout**.

{{% resources style="blue" title="Download the example connector" pattern="hello-agent-.*\.tgz" /%}}

You need an agent that shows **Remote Node Connected** (see [Install an automation agent]({{% relref "/45-automation-agent/10-agent-certificate-auth" %}})),
and an account that can upload connectors in Content Hub and manage agents.

{{% notice note %}}
A connector file name holds exactly one dot, and the version dots are written as underscores: `hello-agent-1_0_1.tgz`.
A name with two dots is rejected or misread.
{{% /notice %}}

## 1. Upload the connector

1. Open **Content Hub > Manage**.
2. Select **Upload > Upload Connector**.
3. Select **Browse File** and choose `hello-agent-1_0_1.tgz`. Leave **Replace existing version** cleared.

The upload activates the connector at once. **Connector hello-agent added successfully.** appears, and **Hello Agent**
is listed in **Manage** with version 1.0.1.


<!-- step: fsg45-11-upload -->

<!-- capture: fsg45-11-upload-panel alt="Upload Connector panel with the Browse File button and the Replace existing version checkbox" -->
![Upload Connector panel with the Browse File button and the Replace existing version checkbox](fsg45-11-upload-panel.png)

<!-- capture: fsg45-11-uploaded alt="Manage list showing the Hello Agent connector card at version 1.0.1" -->
![Manage list showing the Hello Agent connector card at version 1.0.1](fsg45-11-uploaded.png)

## 2. Install it on the agent

Uploading puts the connector on the tenant only. The agent does not have it yet.

1. In **Manage**, open **Hello Agent**.
2. Open the **Access Nodes** tab and select **Install Connector On Access Node**.
3. Tick your agent in the **Access Nodes** list and select **Install**. Only agents that are **Remote Node Connected**
   and allow **Remote Connector Management** are listed.

The agent's row shows **Hello Agent 1.0.1** with the status **Installed (Active)** within a few seconds.


<!-- step: fsg45-12-install -->

<!-- capture: fsg45-12-install-pick-agent alt="Access Nodes dialog with the agent ticked and 1 selected" -->
![Access Nodes dialog with the agent ticked and 1 selected](fsg45-12-install-pick-agent.png)

<!-- capture: fsg45-12-installed alt="Access Nodes tab with the agent row showing Installed (Active)" -->
![Access Nodes tab with the agent row showing Installed (Active)](fsg45-12-installed.png)

## 3. Configure it on the agent

1. Open the **Configurations** tab and set **Configuration Target** to **Access Node**.
2. Choose your agent under **Select Access Node**, then select **Add New Configuration**.
3. Enter the **Configuration Name** `hello-agent-public` and the **Greeting** `Hello from the agent`.
4. Set **Visibility** to **Public**.
5. Select **Save**.

The health check reports **Available**.


<!-- step: fsg45-13-configure -->

<!-- capture: fsg45-13-config-form alt="New agent configuration with the name, the Greeting and Visibility set to Public" -->
![New agent configuration with the name, the Greeting and Visibility set to Public](fsg45-13-config-form.png)

<!-- capture: fsg45-13-config-health alt="Saved configuration with Configuration Completed and Health Check Available" -->
![Saved configuration with Configuration Completed and Health Check Available](fsg45-13-config-health.png)

{{% notice warning %}}
Choose **Public**. A **Private** configuration belongs to your team, and a playbook does not run as you. The playbook
step fails with **Configuration hello-agent-public is not accessible**.
{{% /notice %}}

## 4. Run an action on the agent

Create a playbook with a manual trigger and one connector step, and run it:

1. Add a **Connector** step. Set **Connector** to **Hello Agent** and **Action** to **Say Hello**.
2. Set **Target** to **Access Node**, **Select Access Node** to your agent, and **Configuration** to
   `hello-agent-public`.
3. Enter `guide` in **Person**, save the step, and run the playbook.

<!-- step: fsg45-16-run-hello -->

<!-- capture: fsg45-16-step-panel alt="Connector step panel with Target set to Access Node, the agent, the configuration, the Say Hello action and Person guide" -->
![Connector step panel with Target set to Access Node, the agent, the configuration, the Say Hello action and Person guide](fsg45-16-step-panel.png)

The step output shows the greeting, the name, the version, and the operating system of the agent host:

<!-- capture: fsg45-16-log-output alt="Executed Playbook Logs with the Say Hello output: os, name guide, version 1.0.1 and the greeting" -->
![Executed Playbook Logs with the Say Hello output: os, name guide, version 1.0.1 and the greeting](fsg45-16-log-output.png)

The **os** value is read on the agent host, not on the tenant. That proves the action ran on the agent.

## 5. Upgrade to a newer version

An upgrade has two parts: put the new version on the tenant, then move the agent to it.

1. In **Content Hub > Manage**, select **Upload > Upload Connector** and upload `hello-agent-1_1_1.tgz`. Both versions
   now show in **Manage**.
2. Open the **Hello Agent 1.1.1** card, then the **Access Nodes** tab. Your agent's row shows 1.0.1 with an upgrade
   arrow.


<!-- step: fsg45-14-upgrade-arrow -->

<!-- capture: fsg45-14-upgrade-arrow alt="Access Nodes tab of Hello Agent 1.1.1 with the agent row at 1.0.1 and the upgrade arrow" -->
![Access Nodes tab of Hello Agent 1.1.1 with the agent row at 1.0.1 and the upgrade arrow](fsg45-14-upgrade-arrow.png)

Before you use the arrow, read the next section.

### What the upgrade arrow does on a FortiSOC 8.0.1 tenant

Tested with the example connector on an 8.0.1 tenant, with a bash agent and with a Docker agent. Both behave the same. Selecting the upgrade arrow moves the agent to
1.1.1 and the row shows **Installed (Active)**, but:

- The agent's configuration is gone from the tenant. **Configurations** lists nothing for the agent.
- Creating the configuration again does not help. Every action fails with **Operation matching query does not exist**,
  even the action that worked in 1.0.1.


<!-- capture: fsg45-14-after-upgrade alt="Access Nodes tab with the agent row at 1.1.1 Installed (Active) after the upgrade arrow" -->
![Access Nodes tab with the agent row at 1.1.1 Installed (Active) after the upgrade arrow](fsg45-14-after-upgrade.png)

<!-- capture: fsg45-14-config-gone alt="Configurations tab for the agent with no configuration left and an empty new-configuration form" -->
![Configurations tab for the agent with no configuration left and an empty new-configuration form](fsg45-14-config-gone.png)

A playbook cannot use the new version either. In the connector step, with **Target** set to **Access Node** and your
agent chosen, the **Configuration** list stays empty even though the configuration exists.

<!-- step: fsg45-17-run-after-arrow -->

<!-- capture: fsg45-17-no-configuration alt="Connector step panel with the agent chosen and an empty Configuration list" -->
![Connector step panel with the agent chosen and an empty Configuration list](fsg45-17-no-configuration.png)

Do not use the upgrade arrow for a custom connector on this version. The agent's old configuration is not carried over,
and the tenant does not record the new version's actions for that agent.

### Upgrade by uninstalling and installing

This path works and uses only the UI.

1. Write down the configuration values (here, **Greeting**) from the **Configurations** tab. Secret values are not shown
   again, so keep them from where you first set them.
2. Open **Hello Agent 1.1.1** and the **Access Nodes** tab. On your agent's row, select the **Uninstall Connector**
   (trash can) icon and confirm.
3. When the row is gone, select **Install Connector On Access Node** and install 1.1.1 on the agent, as in step 2.
4. On the **Configurations** tab, create the configuration again as in step 3. Use the same name and values.
5. Open **Hello Agent 1.0.1**, select **Uninstall**, and confirm, so the tenant keeps only 1.1.1. The playbook
   designer offers the actions of the first installed version, so with both versions installed **Shout** is not listed.
6. Edit every playbook step that used the old configuration and choose the new one. The new configuration has a new
   identifier, so steps that point at the old one fail until you do.

<!-- step: fsg45-15-uninstall-install -->

<!-- capture: fsg45-15-uninstalled alt="Access Nodes tab with the agent row removed after Uninstall Connector" -->
![Access Nodes tab with the agent row removed after Uninstall Connector](fsg45-15-uninstalled.png)

<!-- capture: fsg45-15-config-again alt="The configuration created again on version 1.1.1 with Health Check Available" -->
![The configuration created again on version 1.1.1 with Health Check Available](fsg45-15-config-again.png)

Build a playbook step with **Shout** the same way as in step 4 and run it. **Shout** returns
**Hello from the agent, guide!** and `version: 1.1.1`.

<!-- step: fsg45-18-run-after-fix -->

<!-- capture: fsg45-18-log-shout alt="Executed Playbook Logs with the Shout output Hello from the agent, guide! and version 1.1.1" -->
![Executed Playbook Logs with the Shout output Hello from the agent, guide! and version 1.1.1](fsg45-18-log-shout.png)

{{% notice note %}}
Give every build a new version number. The agent keeps the files of an uninstalled connector, so installing the same
version again can run the old code. A new version number runs the new code.
{{% /notice %}}

| | Upgrade arrow | Uninstall, then install |
|---|---|---|
| Agent ends on the new version | Yes | Yes |
| Configuration kept | No, it is deleted | No, you create it again |
| Actions run afterwards | No (**Operation matching query does not exist**) | Yes |
| Playbook steps keep working | No | After you pick the new configuration |

The UI cannot keep the configuration through an upgrade. Plan to re-select the configuration in each playbook step.

## You are done when

- **Hello Agent 1.1.1** shows **Installed (Active)** on your agent.
- A playbook run of **Shout** on the agent configuration returns **Hello from the agent, guide!**.
- The **Say Hello** result lists the operating system of the agent host.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The upload does not take, or the connector shows under the wrong name | The file name has more than one dot | Rename it to `name-1_0_1.tgz` |
| Your agent is not in the **Access Nodes** list | It is not **Remote Node Connected**, or it does not allow **Remote Connector Management** | Fix the agent first, then reopen the list |
| **Configuration is not accessible** in a playbook run | The configuration is **Private** | Edit it and set **Visibility** to **Public** |
| **Operation matching query does not exist** | The agent was moved with the upgrade arrow | Uninstall the connector from the agent, install it again, and create the configuration again |
