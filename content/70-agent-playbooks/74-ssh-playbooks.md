---
title: "Run SSH playbooks on an agent"
linkTitle: "SSH playbooks"
weight: 74
description: "Install the SSH connector, add a configuration on your automation agent, and build playbooks that run commands and scripts on hosts only the agent can reach"
---

A connector action that runs on an agent starts on the tenant, travels to the agent over its message channel, and runs inside your network. This page uses the SSH connector. The tenant never connects to the target host. The agent does.

Use this page after [Build a block playbook]({{% relref "/70-agent-playbooks/72-playbook" %}}). That page covers a FortiGate block with its own connector. This page covers any Linux host the agent can reach over SSH, and it does not repeat the block steps.

{{% notice note %}}
The text uses placeholders, such as `<agent-name>`. The screenshots keep the example names from the original walkthrough, such as `tour-agent`, `tour-ssh` and `script-host`. Use your own names in the same places.
{{% /notice %}}

## Prerequisites

- A connected automation agent. See [Connect an automation agent]({{% relref "/45-automation-agent" %}}).
- A Linux host that the agent can reach on TCP port 22.
- A user name and password for that host.

## 1. Install the SSH connector

<!-- step: fsg74-01-config-pictures -->
1. Open **Content Hub > Discover**, search for `SSH`, and open the **SSH** connector.
2. Click **Install**, then **Confirm**. The connector installs on the tenant.

<!-- capture: fsg74-01-content-hub-ssh-connector -->
![fsg74-01-content-hub-ssh-connector](fsg74-01-content-hub-ssh-connector.png)

3. Open **Content Hub > Manage**, open **SSH**, and select the **Agents** tab. Click **Install Connector On Agent** and select your agent. The row shows **Installed (Active)** when the agent has the connector.

<!-- capture: fsg74-02-ssh-connector-agents-tab -->
![fsg74-02-ssh-connector-agents-tab](fsg74-02-ssh-connector-agents-tab.png)

## 2. Add a configuration on the agent

1. On the SSH connector's **Configurations** tab, set **Configuration Target** to **Agent** and select your agent.
2. Enter these values:

   | Field | Value |
   |---|---|
   | Configuration Name | `tour-ssh` (or any name you choose) |
   | Host | The target host's address |
   | Port | `22` |
   | Username and Password | The target host's login |

3. Click **Save**. The health check runs on the agent. **Configuration** shows **Completed**, and **Health Check** shows **Available**.

<!-- capture: fsg74-03-ssh-configuration-on-agent -->
![fsg74-03-ssh-configuration-on-agent](fsg74-03-ssh-configuration-on-agent.png)

## 3. Build the playbooks

<!-- step: fsg74-02-build-playbooks -->
The two playbooks below are in [agent-tour-playbooks.yaml](agent-tour-playbooks.yaml). The file describes the playbooks; build them in the designer as shown here.

### Agent: Host Facts

This playbook runs three read-only commands on the target host.

1. Go to **Automation > Playbooks**. Create a collection, for example `Agent Tour`, and a playbook named `Agent: Host Facts`.
2. Set the trigger to **Manual**. Set **Trigger Button Label** to `Agent Host Facts`. Choose **Does not require a record input to run**, and the **Alerts** module.
3. Add a **Connector** step for **SSH**, with these values:

   | Field | Value |
   |---|---|
   | Target | **Agent**, then `<agent-name>` |
   | Configuration | `tour-ssh` |
   | Action | **Execute remote command** |
   | Command | `hostname; whoami; uptime` |

### Agent: Check Port

This playbook checks whether a TCP port is listening on the target host and writes the result to the alert.

1. Create a second playbook named `Agent: Check Port`.
2. Set the trigger to **Manual**. Set **Trigger Button Label** to `Agent Check Port`. Choose **Requires record input to run**, **Run separately for each selected records**, and the **Alerts** module.
3. Under **User Prompt**, add a text input named `port`.

<!-- capture: fsg74-04-playbook-manual-trigger -->
![fsg74-04-playbook-manual-trigger](fsg74-04-playbook-manual-trigger.png)

4. Add an SSH **Connector** step named `Check Port`, with the same **Target**, **Agent**, and configuration as above. Set **Command** to:

   ```text
   ss -ltn 'sport = :{{ vars.input.params.port | int }}' | tail -n +2 | grep -q . && echo listening || echo closed
   ```

5. Add a **Set Variable** step after it, with this **Message** to the alert:

   ```text
   Port {{ vars.input.params.port }} on the agent's SSH target: {{ vars.steps.Check_Port.data | trim }}
   ```

   <!-- capture: fsg74-06-playbook-check-port-steps -->
   ![fsg74-06-playbook-check-port-steps](fsg74-06-playbook-check-port-steps.png)

The connector step's **Target** sends the step to the agent:

<!-- capture: fsg74-05-playbook-connector-target-agent -->
![fsg74-05-playbook-connector-target-agent](fsg74-05-playbook-connector-target-agent.png)

{{% notice note %}}
Post the comment from a step after the connector step. A step's own **Message** cannot read that step's result, so the comment would be empty.
{{% /notice %}}

## 4. Run the playbooks

<!-- step: fsg74-03-run-and-logs -->
1. Open an alert, click **Execute** at the bottom of the screen, and choose **Agent Check Port**. The menu lists each playbook by its trigger button label — only playbooks whose trigger takes a record, so Agent Host Facts is not in it.

<!-- capture: fsg74-07-alert-execute-playbook-menu -->
![fsg74-07-alert-execute-playbook-menu](fsg74-07-alert-execute-playbook-menu.png)

2. Enter a port number, such as `22`, and click **Execute**.

<!-- capture: fsg74-08-alert-port-input -->
![fsg74-08-alert-port-input](fsg74-08-alert-port-input.png)

3. The alert gets a comment with the result. For example, port `22` returns `listening`. Try a port with no listener, such as `8443`, which returns `closed`.

<!-- capture: fsg74-09-alert-playbook-comments -->
![fsg74-09-alert-playbook-comments](fsg74-09-alert-playbook-comments.png)

4. To confirm the output came from the agent, open **Playbook Logs**, open the run, and select the **Check Port** step. The output shows the result the agent returned.

<!-- capture: fsg74-10-playbook-log-check-port -->
![fsg74-10-playbook-log-check-port](fsg74-10-playbook-log-check-port.png)

## 5. Run a script with parameters on another host

The agent can reach other hosts in your network, not only its own target. This example runs a Python script, [blocklist.py](blocklist.py), on a second host. The script takes an IP address, a free-text reason and a ticket number. It appends them to a blocklist file on that host.

The **Command** field runs exactly as you write it, through the target's shell. Text that an analyst or an alert supplies can contain spaces, quotes, `;` or `$(...)`, and the shell acts on them. Apply Jinja's `quote` filter to every value you insert. The filter wraps the value so the script receives it as one argument, exactly as written.

1. On the target host, copy [blocklist.py](blocklist.py) to `/opt/ir/blocklist.py`, make it executable, and create a user for the agent to sign in as. The script writes to `/var/lib/ir/blocklist.jsonl`, so that directory must be writable by that user.
2. Add a second SSH configuration on the agent, as in step 2. Name it `script-host`, and use that host's address and the user you created.
3. Create a playbook named `Agent: Block IP on Script Host`. Set the **Manual** trigger, **Trigger Button Label** to `Block IP on Script Host`, and the **Alerts** module. Under **User Prompt**, add text inputs named `ip`, `reason` and `ticket`.

<!-- capture: fsg74-11-alert-block-script-input -->
![fsg74-11-alert-block-script-input](fsg74-11-alert-block-script-input.png)

4. Add a **Connector** step named `Run Script`, with **Target** set to **Agent**, configuration `script-host`, action **Execute remote command**, and this **Command**:

   ```text
   /opt/ir/blocklist.py --ip {{ vars.input.params.ip | quote }} --reason {{ vars.input.params.reason | quote }} --ticket {{ vars.input.params.ticket | default('') | quote }}
   ```

   <!-- capture: fsg74-12-playbook-run-script-command -->
   ![fsg74-12-playbook-run-script-command](fsg74-12-playbook-run-script-command.png)

5. Add a **Set Variable** step named `Parse Result` after it, with a variable named `result`:

   ```text
   {{ vars.steps.Run_Script.data | replace('\r', '') | trim | from_json }}
   ```

   The script prints JSON. This step turns the output into an object that later steps can read, such as `vars.result.entry.reason`.

Run the playbook from an alert. Enter a reason such as `O'Brien's laptop beaconing; see "C2" note`. The output shows the reason stored exactly as typed.

To see the protection work, enter an address that is not an IP, such as `not-an-ip; id`. The step fails. The script rejects the value and exits with code 2, and `id` never runs.

<!-- capture: fsg74-13-playbook-log-parse-result -->
![fsg74-13-playbook-log-parse-result](fsg74-13-playbook-log-parse-result.png)

The table shows what the `quote` filter changes:

| Without `quote` | With `quote` |
|---|---|
| `my file.txt` reaches the script as two arguments | One argument, `my file.txt` |
| `O'Brien` breaks the command | `O'Brien` |
| `host1; id` runs `id` on the target | `host1; id`, as text |
| `$HOME` and `` `whoami` `` are expanded | Stored as written |

The script is also in [blocklist.py](blocklist.py). The playbook is in [agent-tour-playbooks.yaml](agent-tour-playbooks.yaml).

**You are done when** the alert carries the **Check Port** comment, and the run's **Check Port** step shows the target's answer.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Installing the connector on the agent fails with a server error | The connector is not installed on the tenant yet | Install it from **Content Hub > Discover** first. |
| The configuration list is empty | The configuration lives on the agent | Set **Configuration Target** to **Agent**. |
| The health check shows **Disconnected** | The agent cannot reach the host, or the login is wrong | From the agent host, test the same user name and password with an SSH client against the target host. |
| The alert comment is empty | The **Message** sits on the connector step itself | Move the message to a step after the connector step. |
| A value with a quote or `;` breaks the command, or runs something else | The value went into **Command** without quoting | Add `\| quote` to every inserted value. |
| **Command failed with exit code: 2** from the script | The script rejected an input, such as an address that is not an IP | Check the value the analyst entered. |
