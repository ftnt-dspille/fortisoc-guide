---
title: "Install an automation agent"
linkTitle: "Install an agent"
weight: 10
description: "Install a FortiSOC automation agent on a Rocky Linux or RHEL host with Basic Auth or Certificate Auth, and bring it to Remote Node Connected"
---

An automation agent runs connector actions on your own network and talks to your FortiSOC tenant over its message
broker (AMQPS, port 5671, TLS). This page installs one on a Linux host and brings it to **Remote Node Connected**.

You need a FortiSOC tenant you can administer and a Rocky Linux or RHEL 9.5+ host, with root access and the outbound
connections listed below.

## Choose how the agent signs in

The agent proves its identity to the broker in one of two ways. Pick one before you create the agent.

| | Basic Auth | Certificate Auth |
|---|---|---|
| Identity | A user name and password that FortiSOC creates for the agent | A client certificate that you generate from the tenant's CA, **FSRDefaultCA** |
| Extra steps | None | Generate the certificate pair on the tenant with WebSSH |
| Needs WebSSH access | No | Yes |
| Choose it when | You want the quickest install | Your policy requires certificate-based identity, or you want no passwords on the host |

The rest of the page is the same for both. Where the steps differ, select your option in the tabs.

{{% notice note %}}
The pictures use example agents named `basic-agent` (Basic Auth) and `tour-agent` (Certificate Auth). Replace the name
with your own agent name, `<agent-name>`, in every step.
{{% /notice %}}

## What the agent host needs from the network

The agent only connects out. Nothing connects in to it.

```mermaid
flowchart LR
  subgraph site["Your network"]
    agent["Agent host<br/>(Rocky Linux / RHEL 9)"]
    target["Targets the connectors reach<br/>(for example SSH, port 22)"]
  end
  broker["&lt;region&gt;.fortisoc.forticloud.com<br/>tenant message broker"]
  repo["fsr-os.secops-content.forticloud.com<br/>agent and connector packages"]
  os["Your OS package mirrors<br/>(Rocky Linux or RHEL)"]
  agent -- "TCP 5671, mutual TLS<br/>install and always" --> broker
  agent -- "TCP 443<br/>install and connector installs" --> repo
  agent -- "TCP 443<br/>install only" --> os
  agent -- "what each connector uses" --> target
```

| Destination | Port | When | Purpose |
|---|---|---|---|
| `<region>.fortisoc.forticloud.com` (for example `us-west-1`; the **Address** of **Default (Embedded)** under **Secure Message Exchange**) | TCP 5671 | Always | The agent's only standing connection: actions in, results out |
| `fsr-os.secops-content.forticloud.com` | TCP 443 | Install, and each connector install | Agent packages (`/fortisoar/` RPM repository) and connector Python packages (`/connectors/deps/simple/`) |
| The OS package mirrors your host already uses | TCP 443 | Install | OS packages the installer adds (for example gcc) |
| DNS | UDP 53 | Always | Name lookups for the connections above |

Connector traffic is separate. The SSH connector, for example, reaches its target on port 22 inside your network.

## 1. Create the agent

{{% tabs groupid="agent-auth" %}}
{{% tab title="Basic Auth" %}}

<!-- step: fsg45-01-add-basic-agent -->
1. Open **Settings > Agent Configurations > Agents** and click **Add**.

<!-- capture: fsg45-01-add-basic-agent-list alt="Agents list with the Add button" -->
![Agents list with the Add button](fsg45-01-add-basic-agent-list.png)

2. **Name:** `<agent-name>`. **Auth Type:** **Basic Auth**. **Secure Message Exchange:** **Default (Embedded)**.

<!-- capture: fsg45-01-add-basic-agent-form alt="Add New Agent dialog with the agent name, Basic Auth and Default (Embedded) selected" -->
![Add New Agent dialog with the agent name, Basic Auth and Default (Embedded) selected](fsg45-01-add-basic-agent-form.png)

3. Scroll down. Leave **Client Certificate** and **Client Key** empty: FortiSOC generates them. Leave
   **Installer Type** on **Bash Script**. Check that **Owners** lists at least one of your teams. If no team owns the
   agent, you can lose access to its settings after you create it. Click **Create**.

<!-- capture: fsg45-01-add-basic-agent-owners alt="Lower half of the Add New Agent dialog with empty certificate fields, Bash Script installer type and SOC Team as owner" -->
![Lower half of the Add New Agent dialog with empty certificate fields, Bash Script installer type and SOC Team as owner](fsg45-01-add-basic-agent-owners.png)

FortiSOC creates the agent's broker user name and password. The installer you download in step 2 carries them, so you
type no password on the host. The new agent's row reads **Awaiting Remote Node Connection** until you install it.

{{% /tab %}}
{{% tab title="Certificate Auth" %}}

#### What each certificate field is for

| Field | Where | Purpose |
|---|---|---|
| **Client Certificate** | Agent record | The agent's identity, issued by FSRDefaultCA. |
| **Client Key** | Agent record | The private key of that certificate. It goes into the agent record. Keep it as secret as a password. |
| **CA Certificate** | Secure Message Exchange | FSRDefaultCA. The agent uses it to check the broker. You do not upload it: the installer carries it. |

The broker checks only that FSRDefaultCA signed the certificate. The common name is yours to choose. Use the agent's
name. A certificate from your own CA never connects unless an administrator adds that CA to the broker's trust store
(`csadm mq truststore add --ca-cert <file>`).

#### Generate the certificate on the tenant

1. Sign in to the FortiCloud portal, open your FortiSOC account, and click **WebSSH**. Sign in with the WebSSH login.
2. Generate the pair, named after the agent:

   ```sh
   mkdir -p ~/agent-certs
   sudo csadm mq client-certs generate --common-name <agent-name> --target-dir ~/agent-certs
   ```

   The command ends with **Successfully generated client certificates**.

   ![Terminal output of csadm mq client-certs generate, ending with Successfully generated client certificates](webssh-generate.png?height=500px)

3. Show the two files and copy the contents of each one:

   ```sh
   cat ~/agent-certs/<agent-name>/client-cert.pem
   cat ~/agent-certs/<agent-name>/client-key.pem
   ```

#### Create the agent

1. Open **Settings > Agent Configurations > Agents** and click **Add**.
2. **Name:** `<agent-name>`. **Auth Type:** **Certificate Auth**. **Secure Message Exchange:** **Default (Embedded)**.

   ![Add New Agent dialog with Certificate Auth and Default (Embedded) selected](agent-add.png?height=500px)

3. Scroll down. Paste `client-cert.pem` into **Client Certificate** and `client-key.pem` into **Client Key**. Leave
   **Installer Type** on **Bash Script**. Check that **Owners** lists at least one of your teams. If no team
   owns the agent, you can lose access to its settings after you create it. Click **Create**.

   The certificate text is hidden in the picture below.

   ![Add New Agent dialog with the certificate fields, Bash Script installer type and SOC Team as owner](agent-add-certs.png?height=500px)

The new record shows **Certificate Auth** and the certificate you pasted. Its status reads **Remote Node Connected**
after the agent is installed (step 2).

![Agent record showing Certificate Auth and the certificate](agent-record.png?height=500px)

{{% /tab %}}
{{% /tabs %}}

## 2. Download and run the installer

<!-- step: fsg45-02-installer -->
1. In the **Agent Actions** column, open the actions for your agent. The menu has **Download Installer** and
   **Copy Encryption Key**.

<!-- capture: fsg45-02-installer-actions alt="Agent Actions menu with Download Installer, Update Config, Enable Input Bridge and Copy Encryption Key" -->
![Agent Actions menu with Download Installer, Update Config, Enable Input Bridge and Copy Encryption Key](fsg45-02-installer-actions.png)

2. Click **Copy Encryption Key**. FortiSOC shows **Copied to clipboard**. Paste the key somewhere safe for the next
   steps: the installer asks for it, and it is the agent's own key, so keep it as secret as a password.

<!-- capture: fsg45-02-installer-key-copied alt="Agents list with the Copied to clipboard message after Copy Encryption Key" -->
![Agents list with the Copied to clipboard message after Copy Encryption Key](fsg45-02-installer-key-copied.png)

3. Open the actions again and click **Download Installer**. Leave **Do not install connectors by default** selected.
   You add connectors later from the Content Hub. Click **Download Installer**. The browser saves
   `<agent-name>-install.bin`.

<!-- capture: fsg45-02-installer-download alt="Prepare and Download Agent Installer dialog with Do not install connectors by default selected" -->
![Prepare and Download Agent Installer dialog with Do not install connectors by default selected](fsg45-02-installer-download.png)

<!-- step: fsg45-03-run-installer -->
4. Copy the file to the Linux host and run it as root:

   ```sh
   sudo bash ./<agent-name>-install.bin
   ```

   The installer first asks **Enter the shared encryption key (cannot be empty)**. Paste the key from step 2 and press
   **Enter**. A wrong key gets **Encryption key didn't match. Please try again.**

<!-- capture: fsg45-03-run-installer-key-prompt alt="Installer start with the shared encryption key prompt answered" -->
![Installer start with the shared encryption key prompt answered](fsg45-03-run-installer-key-prompt.png)

   The installer then installs the agent services and their Python packages, which takes a few minutes. It ends with
   **Agent Deployed Successfully** and restarts the services.

<!-- capture: fsg45-03-run-installer-done alt="Installer output ending with Agent Deployed Successfully and restarting services" -->
![Installer output ending with Agent Deployed Successfully and restarting services](fsg45-03-run-installer-done.png)

5. Optional, for Certificate Auth: on the host, check that the agent's broker settings point at the certificate
   files that the installer wrote, and that the certificate is the one you generated:

   ```sh
   sudo grep -E "authType|clientCertFileName|clientKeyFileName" /opt/cyops/configs/integrations/agent/*.yml
   sudo openssl x509 -noout -subject -issuer -in /opt/cyops/configs/integrations/agent/client-cert.pem
   ```

   The subject shows `CN=<agent-name>`, and the issuer shows `CN=FSRDefaultCA`.

   ![Output of the grep and openssl check showing the certificate file paths and the certificate subject and issuer](agent-files.png?height=500px)

## You are done when

<!-- step: fsg45-04-connected -->
The agent's row on **Agents** shows **Remote Node Connected**.

<!-- capture: fsg45-04-connected alt="Agents list with the example agent showing Remote Node Connected" -->
![Agents list with the example agent showing Remote Node Connected](fsg45-04-connected.png)

The agent is ready to run connector actions. Next, see [Configure the FortiGate connector]({{% relref "/45-automation-agent/20-fortigate-connector" %}}) to connect it to your FortiGate.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The agent never reaches **Remote Node Connected**, though the host reaches port 5671 (Certificate Auth) | The certificate is not issued by FSRDefaultCA | Generate it with `csadm mq client-certs generate`, or add your CA with `csadm mq truststore add` |
| **The directory [...] does not exist** (Certificate Auth) | `--target-dir` was not created | Run `mkdir -p` on the directory first |
| **Configuration Failed** after you replace the pair | The tenant re-checks only when the agent is re-enabled | Disable the agent, then enable it again |
| **Remote Node Unreachable** after the installer finished | The host cannot reach port 5671, or the agent was not re-enabled after the pair changed | Test with `openssl s_client -connect <region>.fortisoc.forticloud.com:5671`, then disable and enable the agent |
| The installer repeats **Encryption key didn't match. Please try again.** | The key is from another agent, or it was cut short when you pasted it | Copy it again with **Agent Actions > Copy Encryption Key** for this agent, and paste the whole key |
| WebSSH says **Fetch web SSH account info failed** | The portal tab lost the selected account | Go back to **Select an account**, choose the account, and click **WebSSH** from that tab |
| The certificate has expired (Certificate Auth) | The pair is valid for 730 days | Generate a new pair, paste it into the agent record, disable and enable the agent, and run a freshly downloaded installer on the host with the agent's encryption key |
