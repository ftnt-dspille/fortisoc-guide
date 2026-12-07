---
title: "Next steps"
linkTitle: "Next steps"
weight: 80
description: "Summary of the FortiSOC guide and where to go next to extend your SOC workflows"
---

This guide covered the main FortiSOC workflow from start to finish. You now know how to:

- Sign in to FortiSOC and find your way around the console.
- Confirm that your data sources are sending data, and check the SIEM, Analyzer and SOAR modules.
- Triage alerts, assign them, and prioritize them.
- Investigate alerts and indicators, and work with their enrichment results.
- Escalate alerts to cases, and manage a case from detection to closure.
- Connect an automation agent and use it to act on devices in your own network.
- Build playbooks that run connector actions on an agent, verify the result, and run scripts on other hosts.
- Use FortiAI to enrich cases, review threat summaries and investigate with an AI agent.

## Where to go next

- **Connect more of your environment.** Add the connectors for the systems you want to act on, and install them on the agents that can reach those systems.
- **Automate your routine response.** Turn the playbooks you built into the response steps your team uses most, and review each one before you make it automatic.
- **Tune escalation.** Review your escalation rules and the cases they create. Adjust the rules that create too many or too few cases. Change rules only after you have reviewed their matching conditions.
- **Measure your SOC.** Use the reports and dashboards to track alert volume, case handling and response times.

For the agent and connector setup that the playbooks depend on, see [Connect an automation agent]({{% relref "/45-automation-agent" %}}).
