---
title: "Automation agents"
linkTitle: "Automation agents"
weight: 45
description: "Connect an automation agent on your own network to FortiSOC, then configure the FortiGate connector so FortiSOC can act on your firewall."
---

FortiSOC runs in the cloud. A FortiGate on your private network usually cannot be reached from the cloud, so FortiSOC
cannot run connector actions against it directly. An **automation agent** closes that gap. The agent is a service on a
Linux host inside your network. It connects out to FortiSOC, receives connector actions, and runs them from your
network, so the actions reach devices your host can reach.

Use an agent whenever a connector action must reach a device that only your network can reach.

## Set up an agent

Complete these two pages in order:

1. [Install an automation agent]({{% relref "/45-automation-agent/10-agent-certificate-auth" %}}). Choose Basic Auth
   or Certificate Auth, create the agent in FortiSOC, install it on a Linux host, and confirm that it shows **Remote Node Connected**.
2. [Configure the FortiGate connector]({{% relref "/45-automation-agent/20-fortigate-connector" %}}). Install the
   FortiGate connector on the agent, create an API user on the FortiGate, and save a configuration that targets the
   agent.
3. [Install and upgrade a custom connector]({{% relref "/45-automation-agent/30-custom-connector" %}}). Upload your own
   connector, install it on the agent, run an action on it, and move the agent to a newer version.

## Requirements

- A FortiSOC tenant, and an account that can manage agents under **Settings > Agent Configurations > Agents**.
- A Rocky Linux or RHEL host, version 9.5 or later, that you can administer as root. The host must have the outbound
  connections listed in [Install an automation agent]({{% relref "/45-automation-agent/10-agent-certificate-auth" %}}).
- A FortiGate whose management address the agent host can reach over HTTPS (port 443 by default).
- An administrator account on the FortiGate that can open the CLI and create an admin profile and an API user.
