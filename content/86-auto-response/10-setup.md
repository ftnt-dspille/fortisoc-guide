---
title: "Set up the auto-response demo"
linkTitle: "Set up"
weight: 10
description: "Give the agent a FortiGate API user and two FortiGate connector configurations, check the FortiEDR configuration, and import the auto-response collection."
---

The playbooks reach the FortiGate through an automation agent, and FortiEDR through its cloud API. This page puts the
three connector configurations they use in place and imports the collection.

## Before you start

- An automation agent that shows **Remote Node Connected** and can reach the FortiGate's management address over
  HTTPS, as in [Install an automation agent]({{% relref "/45-automation-agent/10-agent-certificate-auth" %}}).
- A FortiGate you may block addresses on and upgrade. The firmware response reboots it.
- A FortiEDR tenant with the collector you want to isolate in the demo.

<!-- step: fsg86-01-setup-connectors -->
## 1. Create the FortiGate API user

The block and unblock actions need only firewall rights, but a firmware upgrade needs a super_admin profile. Create one
API user for the demo, and keep its trusted hosts to the agent's network.

1. Open the FortiGate CLI and create the user. Replace the trusted host with your agent's subnet:

   ```text
   config system api-user
       edit "fsoc-autoresponse"
           set accprofile "super_admin"
           set vdom "root"
           config trusthost
               edit 1
                   set ipv4-trusthost 10.0.0.0 255.0.0.0
               next
           end
       next
   end
   ```

   The FortiGate asks for the current administrator password when the profile is super_admin.

2. Generate the key and copy it. It shows once:

   ```text
   execute api-user generate-key fsoc-autoresponse
   ```

## 2. Configure the FortiGate connectors on the agent

The block, unblock and ban-list reads use the Fortinet FortiGate connector. The firmware steps call the FortiOS REST API
through **Execute API Request** in the Fortinet FortiGate v2 connector
([release 1.1.0 on GitHub](https://github.com/ftnt-dspille/connector-fortigatev2/releases)), which sends the key only to
the configured FortiGate.

3. In **Content Hub > Manage**, open **Fortinet FortiGate**. On the **Configurations** tab, set the target to your
   agent and add a configuration:

   | Field | Value |
   | --- | --- |
   | Configuration Name | `AutoResponse FortiGate` |
   | Hostname | The FortiGate's management address, as the agent reaches it |
   | API Key | The key from step 2 |
   | Port | `443` |
   | Verify SSL | Off, unless the FortiGate has a certificate the agent trusts |

4. Save, then click **Health Check**. It reads **Available**.

   <!-- capture: fsg86-01-fortigate-config-on-agent alt="The AutoResponse FortiGate configuration on the agent" -->
   ![The AutoResponse FortiGate configuration on the agent](fsg86-01-fortigate-config-on-agent.png)

5. Install **Fortinet FortiGate v2** (import the release `.tgz` under **Content Hub > Manage > Upload**), install it on
   the same agent, and add a configuration with the same name, `AutoResponse FortiGate`, the same address and key, and
   **VDOM** `root`. Its health check reads **Available** too.

   <!-- capture: fsg86-02-fortigatev2-config-on-agent alt="The Fortinet FortiGate v2 configuration on the agent" -->
   ![The Fortinet FortiGate v2 configuration on the agent](fsg86-02-fortigatev2-config-on-agent.png)

## 3. Check the FortiEDR configuration

6. Open **Fortinet FortiEDR** in **Content Hub > Manage**. Its configuration runs in FortiSOC itself, because the
   FortiEDR API is in the cloud. Click **Health Check** and confirm **Available**.

   <!-- capture: fsg86-03-fortiedr-config alt="The FortiEDR configuration with health check Available" -->
   ![The FortiEDR configuration with health check Available](fsg86-03-fortiedr-config.png)

<!-- step: fsg86-02-collection -->
## 4. Import the collection

7. Go to **Automation > Playbooks**, click **Import**, and import the collection from the
   [chapter download]({{% relref "/86-auto-response" %}}).

8. In each FortiGate step (**Block On FortiGate**, **Verify On Device**, **Firmware Inventory**, **Upgrade Firmware**,
   **Read Version**, and their twins in **Undo: Reverse One Alert**), set **Target** to your agent and **Configuration**
   to `AutoResponse FortiGate`. In the FortiEDR steps, set **Configuration** to your FortiEDR configuration.

9. Open the collection. It holds seven playbooks: the generator, the three auto-responses, the Undo button, the undo
   worker both buttons call, and the reset.

   <!-- capture: fsg86-04-collection-playbooks alt="The FortiSOC Auto-Response Demo collection with its seven playbooks" -->
   ![The FortiSOC Auto-Response Demo collection with its seven playbooks](fsg86-04-collection-playbooks.png)

## You are done when

Both FortiGate configurations on the agent and the FortiEDR configuration read **Available**, and the collection lists
its seven playbooks, all **Active**.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Health check fails on the agent | The agent cannot reach the FortiGate, or the trusted host does not cover the agent | Check the address from the agent host, and the API user's trusted hosts |
| `403` on the firmware steps only | The API user's profile is not super_admin | Firmware upgrade needs super_admin; block and unblock work with less |
| The health check shows **Available**, then **Disconnected** a few seconds later | The page runs a second check without the agent, against FortiSOC itself, where an agent configuration does not exist | Read the first result. To check again, run any action of the connector from a playbook step that targets the agent |
| The FortiGate steps run in FortiSOC and time out | The step's **Target** is not the agent | Set **Target** to the agent in each FortiGate step |
