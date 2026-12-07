---
title: "Investigate cases"
linkTitle: "Cases"
weight: 60
description: "Investigate a suspicious login as a FortiSOC case: triage the alert, escalate it, enrich it with FortiAI and block the source with a playbook"
---

A case groups related alerts into one investigation. The analyst who owns the case takes it from detection through containment to closure, and every action is recorded on the case.

This section walks through a common incident: several failed VPN logins from an external address, followed by a successful login for the same user. You classify the threat, investigate it in a case, and run a playbook that blocks the source address.

**Scenario:** repeated failed VPN logins from a foreign IP address, followed by a successful login for the same user.

**Expected findings:**

- Credential compromise.
- Access from an unusual geography.

**Expected outcome:**

- Classify the case as a true positive.
- Block the source IP address with a playbook.
