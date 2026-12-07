---
title: "Connect an agent with Certificate Auth"
linkTitle: "Certificate Auth"
weight: 10
description: "Generate the agent's client certificate on the tenant with WebSSH, create the agent, and install it on a Linux host"
---

An agent runs connector actions on your own network and talks to your FortiSOC tenant over its message broker
(AMQPS, port 5671, mutual TLS). With **Certificate Auth**, the agent proves its identity with a client certificate
instead of a user name and password. The broker trusts only certificates issued by the tenant's own CA,
**FSRDefaultCA**, so you generate the certificate pair on the tenant itself.

You need a FortiSOC tenant you can administer, its WebSSH login, and a Rocky Linux or RHEL 9.5+ host with the outbound
access in the next section.

{{% notice note %}}
The pictures on this page use an agent named `tour-agent` as an example. Replace it with your own agent name,
`<agent-name>`, in every step.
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

## What each certificate field is for

| Field | Where | Purpose |
|---|---|---|
| **Client Certificate** | Agent record | The agent's identity, issued by FSRDefaultCA. |
| **Client Key** | Agent record | The private key of that certificate. It goes into the agent record. Keep it as secret as a password. |
| **CA Certificate** | Secure Message Exchange | FSRDefaultCA. The agent uses it to check the broker. You do not upload it: the installer carries it. |

The broker checks only that FSRDefaultCA signed the certificate. The common name is yours to choose. Use the agent's
name. A certificate from your own CA never connects unless an administrator adds that CA to the broker's trust store
(`csadm mq truststore add --ca-cert <file>`).

## 1. Generate the certificate on the tenant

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

## 2. Create the agent

1. Open **Settings > Agent Configurations > Agents** and click **Add**.
2. **Name:** `<agent-name>`. **Auth Type:** **Certificate Auth**. **Secure Message Exchange:** **Default (Embedded)**.

   ![Add New Agent dialog with Certificate Auth and Default (Embedded) selected](agent-add.png?height=500px)

3. Scroll down. Paste `client-cert.pem` into **Client Certificate** and `client-key.pem` into **Client Key**. Leave
   **Installer Type** on **Bash Script**. Check that **Owners** lists at least one of your teams. If no team
   owns the agent, you can lose access to its settings after you create it. Click **Create**.

   The certificate text is hidden in the picture below.

   ![Add New Agent dialog with the certificate fields, Bash Script installer type and SOC Team as owner](agent-add-certs.png?height=500px)

The new record shows **Certificate Auth** and the certificate you pasted. Its status reads **Remote Node Connected**
after the agent is installed (step 3).

![Agent record showing Certificate Auth and the certificate](agent-record.png?height=500px)

## 3. Download and run the installer

1. In the **Agent Actions** column, open the actions for your agent and click **Download Installer**.

   ![Agent Actions menu with Download Installer](agent-actions.png?height=500px)

2. Leave **Do not install connectors by default** selected. You add connectors later from the Content Hub. Click
   **Download Installer**. The browser saves `<agent-name>-install.bin`.

   ![Prepare and Download Agent Installer dialog](agent-download.png?height=400px)

3. Copy the file to the Linux host and run it as root:

   ```sh
   sudo bash ./<agent-name>-install.bin
   ```

   The installer asks for nothing. It installs the agent services and their Python packages. It ends with
   **Agent Deployed Successfully** and then restarts the services.

   ![Installer output ending with Agent Deployed Successfully and restarting services](agent-install.png?height=500px)

4. On the host, check that the agent's broker settings point at the certificate files that the installer wrote, and
   that the certificate is the one you generated:

   ```sh
   sudo grep -E "authType|clientCertFileName|clientKeyFileName" /opt/cyops/configs/integrations/agent/*.yml
   sudo openssl x509 -noout -subject -issuer -in /opt/cyops/configs/integrations/agent/client-cert.pem
   ```

   The subject shows `CN=<agent-name>`, and the issuer shows `CN=FSRDefaultCA`.

   ![Output of the grep and openssl check showing the certificate file paths and the certificate subject and issuer](agent-files.png?height=500px)

## You are done when

The agent's row on **Agents** shows **Remote Node Connected**.

![Agents list with the example agent showing Remote Node Connected](agent-connected.png?height=400px)

The agent is ready to run connector actions. Next, see [Configure the FortiGate connector]({{% relref "/45-automation-agent/20-fortigate-connector" %}}) to connect it to your FortiGate.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The agent never reaches **Remote Node Connected**, though the host reaches port 5671 | The certificate is not issued by FSRDefaultCA | Generate it with `csadm mq client-certs generate`, or add your CA with `csadm mq truststore add` |
| **The directory [...] does not exist** | `--target-dir` was not created | Run `mkdir -p` on the directory first |
| **Configuration Failed** after you replace the pair | The tenant re-checks only when the agent is re-enabled | Disable the agent, then enable it again |
| **Remote Node Unreachable** after the installer finished | The host cannot reach port 5671, or the agent was not re-enabled after the pair changed | Test with `openssl s_client -connect <region>.fortisoc.forticloud.com:5671`, then disable and enable the agent |
| WebSSH says **Fetch web SSH account info failed** | The portal tab lost the selected account | Go back to **Select an account**, choose the account, and click **WebSSH** from that tab |
| The certificate has expired | The pair is valid for 730 days | Generate a new pair, paste it into the agent record, disable and enable the agent, and run a freshly downloaded installer on the host |
