---
title: "FortiAI settings and tokens"
linkTitle: "Settings and tokens"
weight: 80
description: "Turn FortiAI features on for your tenant, give consent and track your monthly token balance"
---

FortiAI features run only after an administrator turns them on and accepts the consent statement. The same page shows how many AI tokens your tenant has used, so you can plan your use.

## 1. Check that FortiAI is on

1. Go to **System** > **System Configuration**.
1. Select the **FortiAI** tab.
<!-- step: fsg75-03-fortiai-settings -->
1. Check the **Enable AI Features** switch.

The page explains that enabling AI features lets FortiSOC process investigation data with AI models to generate insights, recommendations and automated actions, and that all actions are logged for audit and compliance. When an administrator enables the switch, a line under it records who acknowledged the consent and when.

<!-- capture: fsg75-03-fortiai-settings alt="System Configuration FortiAI tab with Enable AI Features switched on, the consent line and the monthly token counters" -->
![System Configuration FortiAI tab with Enable AI Features switched on, the consent line and the monthly token counters](fsg75-03-fortiai-settings.png)

{{% notice warning %}}
Enabling AI features is a consent decision for your organization. Confirm that your policies permit AI processing of security data before you turn the switch on.
{{% /notice %}}

## 2. Read the token balance

The counters on the same page show your tenant's AI usage:

| Counter | What it shows |
|---|---|
| **Entitled Monthly Tokens** | The monthly token allowance included with your license. The figure depends on your license. |
| **Remaining Monthly Tokens** | How many of those tokens are left. |
| **Entitled Top-Up Tokens** | Extra tokens you bought with a FortiAI Token Top-Up license. |
| **Remaining Top-Up Tokens** | How many top-up tokens are left. |

The **Monthly tokens remaining** bar shows the remaining share of the monthly allowance.

Large language models measure text in tokens. A request uses tokens for the prompt and for the answer, and a longer chat thread uses more because the earlier messages are sent again. Requests that pull a lot of data use more tokens than the length of your question suggests.

To use your allowance well:

- Keep questions short and specific.
- Add filters, such as a time range, so less data is retrieved and summarized.
- Start a new chat when you move to a different case, so old messages are not sent again.

## You are done when

- **Enable AI Features** is on, and the consent line names who acknowledged it.
- The token counters show a balance.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| FortiAI features do not appear in the product | **Enable AI Features** is off | Turn the switch on after you confirm your policy allows it, then select **Save**. |
| The remaining balance is zero | The monthly allowance is used up | Add a FortiAI Token Top-Up license, or ask your Fortinet representative about your allowance. |
