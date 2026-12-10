---
title: "Build a block playbook that runs on your agent"
linkTitle: "Block playbook"
weight: 72
description: "Build a manual playbook on the Indicators module that blocks an IP address through your automation agent, then reads the block back from the FortiGate"
---

Build a playbook that blocks an IP address on a FortiGate through your automation agent. Then read the block back from the device, so the result is proven and not assumed.

The **Block Case Source IP** playbook uses the same connector. This page builds your own version that runs on an indicator and verifies the result.

**Difficulty:** Intermediate

**What you learn:**

- How to build a manual playbook on the **Indicators** module.
- How to send a connector step to a specific agent with **Target > Agent**.
- How to run the playbook on an indicator and read its execution log.
- How to confirm the block on the FortiGate, and how to remove it.

## Prerequisites

- Your agent shows **Remote Node Connected** under **Settings > Agent Configurations > Agents**.
- The Fortinet FortiGate connector is installed on the agent.
- A FortiGate configuration on the agent shows a health check of **Available**. Note its exact name, for example `FortiGate (<agent-name>)`.

Use the same agent name and configuration name in every step below. Replace the placeholders:

| Placeholder | What to enter |
|---|---|
| `<agent-name>` | The name of your automation agent |
| `<fortigate-config>` | The name of your FortiGate configuration on that agent |
| `<your-name>` | A short identifier for your own objects, such as your initials |

{{% notice note %}}
Your tenant can contain playbooks, indicators and agents from other users. Include your identifier in every name you create on this page, so you do not run, edit or block with another user's objects.
{{% /notice %}}

## Part 1: Create the playbook

<!-- step: fsg72-build-block-playbook -->
### Create a collection and playbook

1. Go to **Automation > Playbooks**.
2. Click **+ New Collection**, name it `<your-name> playbooks`, and click **Create**.
3. With your collection selected, click **+ Add Playbook**.
4. Name the playbook `Agent Block IP - <your-name>` and click **Save**.

### Set the manual trigger

1. Choose **Manual Trigger** and set:

   | Field | Value |
   |---|---|
   | Trigger Button Label | `Agent Block IP - <your-name>` |
   | Select module | **Indicators** |
   | Execution behaviour | **Requires record input to run**, run separately for each selected record |

   <!-- capture: fsg72-01-trigger-manual-start alt="Manual trigger configured on the Indicators module" -->
   ![Manual trigger configured on the Indicators module](fsg72-01-trigger-manual-start.png)

2. Click **Save**. The designer opens with a **Start** step.

### Add the block step on your agent

1. Drag a connection out of the bottom of the **Start** step and choose **Connector**.
2. Search for and select **Fortinet FortiGate**.
3. Fill in the step:

   | Field | Value |
   |---|---|
   | Step Name | `Block On FortiGate` |
   | Target | **Agent** |
   | Select Agent | `<agent-name>` |
   | Configuration | `<fortigate-config>` |
   | Action | **Block IP Address** |
   | Block Method | **Quarantine Based** |
   | IP Addresses | `{{vars.input.records[0].value}}` |
   | Time to Live | `1 Hour` |
   | VDOM | Leave blank |

   <!-- capture: fsg72-02-block-on-fortigate-step alt="Block On FortiGate step with Target set to Agent" -->
   ![Block On FortiGate step with Target set to Agent](fsg72-02-block-on-fortigate-step.png)

4. Click **Save** on the step, then click **Save Playbook** at the top right. The canvas now shows **Start** connected to **Block On FortiGate**.

   <!-- capture: fsg72-04-canvas-block-connected alt="The canvas with Start connected to Block On FortiGate" -->
   ![The canvas with Start connected to Block On FortiGate](fsg72-04-canvas-block-connected.png)

{{% notice tip %}}
**Target > Agent** decides where the step runs. With **Self**, the step runs inside FortiSOC, which cannot reach a private FortiGate address. **Select Agent** lists only the configurations that belong to the agent you pick. If your configuration is missing from the list, it belongs to a different agent. Create it on the agent you selected.
{{% /notice %}}

{{% notice note %}}
**Quarantine Based** adds the address to the FortiGate's banned IP list and needs nothing pre-built on the device. **Policy Based** needs an existing policy and address group.
{{% /notice %}}

`{{vars.input.records[0].value}}` is the **Value** field of the indicator the playbook runs on, which is the IP address.

### Add the verify step

A block call that returns success does not prove the block exists. Ask the device what it holds.

1. Drag a connection out of **Block On FortiGate** and choose **Connector > Fortinet FortiGate**.
2. Fill in the step:

   | Field | Value |
   |---|---|
   | Step Name | `Verify On Device` |
   | Target | **Agent**, then `<agent-name>` |
   | Configuration | `<fortigate-config>` |
   | Action | **Get Blocked IP Addresses** |
   | Block Method | **Quarantine Based** |

   <!-- capture: fsg72-05-verify-on-device-step alt="Verify On Device step with Target set to Agent" -->
   ![Verify On Device step with Target set to Agent](fsg72-05-verify-on-device-step.png)

3. Click **Save** on the step, then click **Save Playbook** at the top right. The canvas shows the whole chain, **Start** through **Verify On Device**.

   <!-- capture: fsg72-06-canvas-chain alt="The finished playbook chain on the canvas" -->
   ![The finished playbook chain on the canvas](fsg72-06-canvas-chain.png)

4. Make sure the playbook is **Active** in your collection's list.

{{% notice warning %}}
Use **Get Blocked IP Addresses** for the read-back. **Get Quarantine Hosts** reads a different FortiGate list, the FortiClient quarantine. It returns nothing even when your block worked.
{{% /notice %}}

## Part 2: Run the playbook on an indicator

### Create a test indicator

1. Go to **Threat Intel Management > Indicators**.
2. Click **+ Add** and enter:

   | Field | Value |
   |---|---|
   | Value | A documentation address, such as `203.0.113.10` |
   | Type | **IP Address** |

   <!-- capture: fsg72-03-create-indicator alt="New indicator with a documentation IP address" -->
   ![New indicator with a documentation IP address](fsg72-03-create-indicator.png)

3. Click **Save**.

{{% notice note %}}
`203.0.113.0/24` is reserved for documentation (RFC 5737). No real host uses it, so blocking it cannot cut off traffic. Use a different last octet for each test so runs do not overlap.
{{% /notice %}}

### Run it

1. Open your indicator.
2. From the **Execute** menu, choose **Agent Block IP - &lt;your-name&gt;**.
3. Wait for the run to finish. It usually takes less than a minute.

### Read the execution log

1. Open the executed playbook logs (the **Executed Playbook Logs** icon at the top of the screen) and select your run.
2. Expand **Block On FortiGate**. The output lists your address under `newly_blocked`.
3. Expand **Verify On Device**. The output lists the banned addresses. Your address should appear under `result > results > ip_address`.

**You are done when** both steps finished and both ran on your agent.

## Part 3: Confirm on the FortiGate and clean up

### Check the ban on the device

1. Log in to the FortiGate CLI with an administrator account. You can open the CLI from the FortiGate GUI, or connect over SSH.
2. Run:

   ```text
   diagnose user banned-ip list
   ```

3. Your address appears with the cause **Administrative**:

   ```text
   src-ip-addr       created                  expires                  cause
   203.0.113.10      Thu Oct  1 13:49:48 2026 Thu Oct  1 14:49:48 2026 Administrative
   ```

This line confirms the whole path: FortiSOC sends the request, your agent carries it into your network, and the FortiGate applies a real change.

### Remove the ban

Use either method:

- **In FortiSOC (preferred):** open your indicator, click **Actions**, and select **Fortinet FortiGate > Unblock IP Address**. Set **Target > Agent** to your agent, select your configuration, set **Unblock Method** to **Quarantine Based**, enter the IP address, and click **Execute Action**.
- **On the FortiGate:**

  ```text
  diagnose user banned-ip delete src4 203.0.113.10
  ```

Run `diagnose user banned-ip list` again to confirm the address is gone.

{{% notice tip %}}
If a step fails with a timeout, check these in order:

1. The agent still shows **Remote Node Connected**.
2. The step's **Target** is **Agent**, and the selected agent is yours.
3. The configuration's health check shows **Available**.
{{% /notice %}}

## Going further: make the playbook verify its own result

The playbook above blocks and reads back, but leaves the judgement to you. A production version lets the playbook decide:

![Block-and-verify playbook with a decision step](playbook-flow.png?width=360px)

- **Verify Gate** (Decision): continue only if the indicator's value appears in the **Verify On Device** output.
- **Mark Blocked** (Update Record): set the indicator's **Status** to **Blocked** only after the device confirms the block.
- **Block Failed Comment** (Create Record, Comments): if the block is not confirmed, record that on the indicator and leave its status unchanged.

A block that fails silently then produces a visible failure, not a false record of success.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The **Select Agent** list does not show your configuration | The configuration belongs to another agent | Select the agent that owns the configuration, or create the configuration on the agent you selected. |
| **Verify On Device** does not list your address | The block failed, or you read the wrong list | Confirm **Get Blocked IP Addresses** is the action, and check the block step's output. |
| The run times out | The agent is offline, or the health check is failing | Check the agent state and the configuration's health check. |

## Summary

- A connector step's **Target > Agent** decides where it runs. The configuration you select must belong to that agent.
- Name every object you create with your identifier. Tenants are shared.
- Verify a change on the device with a read-back step. Do not trust the action's return value alone.
- Use **Get Blocked IP Addresses** to read back a **Quarantine Based** block.

For commands and scripts on other hosts, continue with [Run SSH playbooks on an agent]({{% relref "/70-agent-playbooks/74-ssh-playbooks" %}}).
