---
title: "Set up the SOCaaS connector"
linkTitle: "Set up"
weight: 10
description: "Create a FortiCloud API user for SOCaaS, install the Fortinet FortiGuard SOCaaS connector, and confirm the configuration with a health check."
---

The connector signs in to the SOCaaS Portal API as a FortiCloud API user, not as your web login. You create that API
user in the IAM area of the FortiCloud portal, install the connector in FortiSOC, and save a configuration that carries
the API user's credentials.

## Before you start

- A SOCaaS subscription, with at least one Fortinet Security Fabric device registered to it.
- A FortiCloud account whose subscription includes SOCaaS.
- A FortiSOC tenant, and a user role that can install connectors.

## Create the FortiCloud API user

1. Sign in to the FortiCloud portal and go to **Services > IAM**.

2. Under **Permission Profiles**, click **Add New**. Give the profile a name and a description, and leave the type on
   **Local** so the profile is scoped to this account.

3. Click **Add Portal**, tick **SOCaaS** in the picker, and click **Add**.

   ![The portal picker with the SOCaaS entry at the bottom of the list](forticloud-profile-picker.png?height=400px)

4. The SOCaaS card lists the portal's resources. Set each of them (Alerts, Assets, Audit Logs, Dashboards, Forensic
   Analysis, MFAZ, Onboarding, Reports, Service Requests, Settings) to read-write, then click **Submit**.

   ![The SOCaaS card with its resources granted](forticloud-profile-grant.png?height=400px)

5. Under **Users**, click **Add API User**. Fill in an email address and a description, leave the permission scope on
   **My Assets**, and pick the profile you just created.

   ![The Add API User form with the SOCaaS profile selected](forticloud-api-user-form.png?height=400px)

6. Save the user and open it. Click **Download Credentials** and protect the ZIP with a password when the security
   check asks for one.

7. Unzip the file. It carries the three values the connector configuration needs: `apiId`, `password`, and `clientId`
   (`socaas`).

   ![The unzipped API credential file with its values redacted](forticloud-credentials.png?height=400px)

   {{% notice note %}}
   Downloading the credentials again resets the API user's password every time. Store the ZIP somewhere safe. If you
   lose it, download a fresh one and update the connector configuration's password with the new value.
   {{% /notice %}}

## Install the connector

8. In FortiSOC, go to **Content Hub > Custom Connectors** and import the connector package
   (`fortinet-socaas-<version>.tgz`), or deploy it with the `fortisoar` CLI. The connector appears in Content Hub with
   its operations and a sample collection that carries the data-ingestion playbooks.

## Configure the connection

9. Open the connector in Content Hub, stay on the **Configurations** tab, and click **Add New Configuration**. Fill in:

   | Field | Value |
   | --- | --- |
   | Configuration Name | Anything you like, for example `SOCaaS` |
   | API Server URL | `https://socaas.mss.fortinet.com` (the default) |
   | API User | The API ID from the FortiCloud credentials ZIP |
   | Password | The API user's password from the same ZIP |
   | Client ID | Leave the default `socaas` |
   | Verify SSL | On, unless your proxy terminates TLS with a private CA |

10. Save, then click the health check button. **HEALTH CHECK: AVAILABLE** means the OAuth token exchange against
    FortiCloud and a first SOCaaS call both succeeded.

    ![Configuration with the health check badge](connector-configuration.png?height=400px)

The connector caches the OAuth bearer token in the configuration and refreshes it with the refresh token, so no
scheduled job is needed to keep the session alive.

## You are done when

The configuration's health check reports **AVAILABLE**. You are ready to
[ingest the SOC escalations]({{% relref "/85-socaas/20-ingest" %}}).

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Health check fails | Wrong API ID, password or client id, or the permission profile does not include SOCaaS | Re-check the credentials ZIP values, and the profile's SOCaaS resources |
| `401` on every operation | The cached OAuth token expired and the refresh failed, for example after a password change | Re-save the configuration with the current password |
| SSL verification errors | A corporate proxy terminates TLS with a private CA | Import the CA into the appliance trust store, or turn **Verify SSL** off for that configuration |
