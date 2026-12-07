---
title: "Build agent playbooks"
linkTitle: "Agent playbooks"
weight: 70
description: "Build playbooks that run connector actions on an automation agent, so they can reach devices your FortiSOC tenant cannot reach directly"
---

Some devices, such as a FortiGate on a private network, are reachable only from inside your network. An automation agent runs inside that network. A connector step set to **Target > Agent** runs on the agent, so the playbook can act on the device. The tenant never connects to the device directly.

This section shows you how to:

- Build a playbook that blocks an IP address on a FortiGate through your agent, then reads the block back from the device to confirm it. See [Build a block playbook]({{% relref "/70-agent-playbooks/72-playbook" %}}).
- Run commands and scripts on any host the agent can reach over SSH. See [Run SSH playbooks on an agent]({{% relref "/70-agent-playbooks/74-ssh-playbooks" %}}).

The block playbook covers a FortiGate with a connector configuration. The SSH page covers any host with an SSH login. Use them together: start with the block playbook, then use the SSH page for other hosts.

Before you start, connect an agent and install the connector it needs. See [Connect an automation agent]({{% relref "/45-automation-agent" %}}).
