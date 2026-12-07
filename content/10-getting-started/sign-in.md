---
title: "Sign in to FortiSOC"
linkTitle: "Sign in"
weight: 13
description: "Sign in to your FortiSOC instance with a FortiCloud account or an IAM user, and learn the product abbreviations used in the documentation."
---

Use this procedure to open your FortiSOC instance and set up the console for the rest of this guide.

## Prerequisites

- A FortiCloud account, or an IAM user in a FortiCloud account, that has access to a FortiSOC instance.
- Your FortiSOC account ID, if you sign in as an IAM user.

## Steps

1. Go to [https://fortisoc.forticloud.com](https://fortisoc.forticloud.com) and click **Login / Create Account**.

   ![FortiSOC sign-in landing page](sign-in-landing.png?height=400px)

1. Sign in with one of the following options:
   - **FortiCloud account:** Select **Email user** and sign in with the email address and password for your FortiCloud account.
   - **IAM user:** Select **IAM user**, enter your **Account ID / Alias**, **Username**, and **Password**, then click **Log in as IAM user**.

   ![IAM user sign-in form](iam-user-sign-in.png?height=400px)

   {{% notice note %}}
   IAM user credentials are case sensitive. If your account requires a security code, enter the code from your email.
   {{% /notice %}}

1. Select your account and click **Enter**. This opens the FortiSOC instance that belongs to your account. The page also shows the instance region and the entitlements that are active.

   ![Account page with the Enter button](instance-enter-page.png?height=500px)

1. Click the arrow at the top left of the console to expand the main navigation. The menu labels make the rest of this guide easier to follow.

   ![Expand the main navigation](expand-navigation.png?height=500px)

You are done when the FortiSOC dashboard loads and the navigation menu shows the sections listed in the [introduction]({{% relref "/10-getting-started/_index.md" %}}).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The sign-in page does not load, or the certificate is not trusted. | A VPN or proxy that inspects SSL traffic is in the path. | Disconnect the VPN, or add a bypass for the FortiSOC domain, and try again. |
| The IAM user sign-in fails. | The account ID, username, or password is wrong, or the field is case sensitive. | Check each field. Use the account ID that your administrator gave you. Reset the password if needed. |
| The page looks stale or shows missing elements. | The browser cached an older version of the page. | Refresh the browser. If the problem continues, sign out and sign in again. |

## Product abbreviations

The documentation and the console use these abbreviations for Fortinet products. They are used interchangeably.

| Abbreviation | Product |
|---|---|
| FSOC | FortiSOC |
| FSM | FortiSIEM |
| FSR | FortiSOAR |
| FAZ | FortiAnalyzer |
| FGT | FortiGate |
