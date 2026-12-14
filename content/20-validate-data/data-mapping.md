---
title: "Where Alert Data Comes From"
linkTitle: "Data Mapping"
weight: 27
description: "How FortiSIEM incidents and FortiAnalyzer alerts become FortiSOC alerts, assets and identities, field by field."
---

Every alert you triage in FortiSOC started life as a FortiSIEM incident or a FortiAnalyzer alert. An ingestion playbook fetches the raw record, and a **Create Record** step turns each source value into a FortiSOC field through a Jinja expression. Later, a second set of playbooks finds the assets and identities involved and links them to the alert.

This page follows one example value from each source all the way to the field you see on screen. The example values are illustrative; the Jinja is what the playbooks on FortiSOC actually use.

## 1. The path from source to alert

```mermaid
flowchart LR
    FSM[FortiSIEM incident] --> FSMF["FortiSIEM > Ingest<br/>(Create Record)"]
    FAZ[FortiAnalyzer alert] --> FAZF["> FortiAnalyzer > Fetch<br/>(Create Record)"]
    FSMF --> A[FortiSOC Alert]
    FAZF --> A
    A -- "on create" --> L1["FortiSIEM - Link Assets and<br/>Identities on Alert (On Create)"]
    A -- "on create" --> L2["FortiAnalyzer - Link Assets &<br/>Identities on Alert (On Create)"]
    L1 --> AS[Assets]
    L1 --> ID[Identities]
    L2 --> AS
    L2 --> ID
```

| Stage | FortiSIEM playbook | FortiAnalyzer playbook | Collection |
|---|---|---|---|
| Fetch and create the alert | FortiSIEM > Ingest | > FortiAnalyzer > Fetch | the connector's **Ingestion** collection |
| Link assets and identities | FortiSIEM - Link Assets and Identities on Alert (On Create) | FortiAnalyzer - Link Assets & Identities on Alert (On Create) | **FortiSIEM Assets and Identities** / **FortiAnalyzer Assets & Identities** |
| Create a missing asset | FortiSIEM - Create Assets | FortiAnalyzer - Create Assets | same as above |
| Create a missing identity | FortiSIEM - Create Identities | FortiAnalyzer - Create Identities | same as above |

In the Jinja below, `vars.item` is one raw record from the source. The whole raw record is also kept on the alert in **Source Data**, so any value the mapping skips is still there.

## 2. Alert fields

### FortiSIEM

FortiSIEM sends an incident. The values nest under `incidentSrc` (the attacker side) and `incidentTarget` (the victim side).

| FortiSIEM value (example) | SOAR Jinja | FortiSOC alert field |
|---|---|---|
| `incidentTitle`: Excessive Denied Connections From Same Source | `{{vars.item.incidentTitle}}` | **Name** |
| `incidentId`: 22061 | `{{vars.item["incidentId"]}}` | **Source ID** |
| (fixed) | `Fortinet FortiSIEM` | **Source** |
| `eventSeverityCat`: HIGH | `{{vars.item.eventSeverityCat \| resolveRange(vars.alerts_severity_map)}}` | **Severity** (High) |
| `incidentStatus`: 0 | `{{vars.item.incidentStatus \| resolveRange(vars.status_map)}}` | **Status** |
| `phSubIncidentCategory`: Network Scan | `{{vars.item.phSubIncidentCategory \| resolveRange(vars.alert_type_map)}}` | **Type** |
| `phIncidentCategory`: Security | `{{vars.item.phIncidentCategory}}` | **Category** |
| `incidentSrc.srcIpAddr`: 198.51.100.23 | `{{vars.item.incidentSrc.srcIpAddr or None}}` | **Source IP** |
| `incidentTarget.destIpAddr`: 10.0.1.25 | `{{vars.item.incidentTarget.destIpAddr or None}}` | **Destination IP** |
| `incidentTarget.hostName`: win-ws-07 | `{{vars.item.incidentTarget.hostName or vars.item.incidentTarget.destName or None}}` | **Host Name**, **Target Asset** |
| `incidentTarget.user`: jsmith | `{{vars.item.incidentTarget.user or None}}` | **Username**, **Target User** |
| `incidentRptDevName`: FGT-Branch-01 | `{{vars.item.incidentRptDevName}}` | **Reporting Device Name** |
| `incidentRptIp`: 10.0.0.1 | `{{vars.item.incidentRptIp}}` | **Reporting Device IP** |
| `incidentFirstSeen`: 1765440000000 (ms) | `{{ (vars.item["incidentFirstSeen"] / 1000) \| int }}` | **First Seen** |
| `incidentLastSeen`: 1765443600000 (ms) | `{{ (vars.item["incidentLastSeen"] / 1000) \| int }}` | **Last Seen** |
| `attackTechnique[0].techniqueid`: T1046 | `{{vars.item["attackTechnique"][0]["techniqueid"] or None}}` | **Technique ID** |
| `count`: 42 | `{{vars.item.count \| default(None, true)}}` | **Occurrence Count** |
| (the whole incident) | `{{vars.item \| toJSON}}` | **Source Data** |

Details such as file hash, process name or command line come from the incident's detail JSON, for example `incidentDetail.procName` to **Process Name**.

### FortiAnalyzer

FortiAnalyzer sends an alert from its event handlers. The endpoint and the user it involves arrive as IDs (`epid`, `euid`), which the linking step uses later.

| FortiAnalyzer value (example) | SOAR Jinja | FortiSOC alert field |
|---|---|---|
| `subject`: IPS attack detected | `{{vars.item['subject']}}` | **Name** |
| `alertid`: 202612111000000042 | `{{vars.item['alertid']}}` | **Source ID** |
| (fixed) | `Fortinet FortiAnalyzer` | **Source** |
| `severity`: high | `{{vars.item['severity'] \| resolveRange(vars.alerts_severity_map)}}` | **Severity** (High) |
| `eventstatus`: unhandled | `{{vars.item['eventstatus'] \| resolveRange(vars.alerts_status_map)}}` | **Status** |
| `category`: Intrusion | `{{vars.item['category']}}` | **Category** |
| `epip`: 10.0.1.25 | `{{vars.item['epip']}}` | **Source IP** |
| `epname`: win-ws-07 | `{{vars.item['epname']}}` | **Source Name** |
| `euname`: jsmith | `{{vars.item['euname']}}` | **Username** |
| `event_details.dst_port`: 445 | `{{vars.item['event_details']['dst_port']}}` | **Destination Port** |
| `event_details.attack_name`: SMB.Login.Brute.Force | `{{ (ed.get('attack_name') or '') \| trim ... }}` | **Threat Name** |
| `devname`: FGT-Branch-01 | `{{vars.item['devname']}}` | **Reporting Device Name** |
| `devid`: FGVM00000000001 | `{{vars.item['devid']}}` | **Device Serial No** |
| `firstlogtime`: 1765440000 | `{{vars.item['firstlogtime']}}` | **First Seen** |
| `alerttime`: 1765443600 | `{{vars.item['alerttime']}}` | **Event Time** |
| `mitre_info.enterprise`: T1110 | `{{ (vars.item['mitre_info']['enterprise'] \| default([]) + ...) \| join(', ') }}` | **Technique ID** |
| `event_count`: 12 | `{{vars.item['event_count']}}` | **Occurrence Count** |
| `epid`: 1024, `euid`: 2048 | kept in `{{vars.item \| toJSON}}` | **Source Data** (used for linking) |


Severity, status and type are not copied as text: `resolveRange` looks the source value up in a map defined earlier in the playbook and returns the matching FortiSOC picklist item.

## 3. How assets and identities get linked

As soon as an alert is created, the **On Create** playbook for its source runs. The two sources find the related entities in different ways.

### FortiSIEM

1. The playbook asks FortiSIEM for the incident's context: `GET /rest/soc/incident/context?id=<Source ID>`.
2. It sorts each context entry by parameter:
   - IPs (`srcIpAddr`, `destIpAddr`, `hostIpAddr`) and host names (`srcName`, `destName`, `hostName`, `targetHostName`) become device lookups in the FortiSIEM CMDB.
   - Users (`user`, `targetUser`, `srcUser`, `destUser`) become identities.
3. For each device found, it searches FortiSOC assets where **FortiSIEM Source ID** equals the CMDB device ID and **Hostname** equals the device name.
4. Existing assets are linked to the alert. Missing ones are created by **FortiSIEM - Create Assets** and then linked.
5. Each user name goes to **FortiSIEM - Create Identities**, which creates or updates the identity and links it to the alert.

### FortiAnalyzer

1. The playbook reads the endpoint IDs (`epid`) and user IDs (`euid`) from the alert's **Source Data**. If FortiAnalyzer reported several, they come from `multiData.epids` and `multiData.euids`.
2. It searches FortiSOC assets where **FortiAnalyzer Source ID** is one of the `epid` values, and identities where **FortiAnalyzer Source ID** is one of the `euid` values.
3. Matches are linked to the alert.
4. IDs with no match go to **FortiAnalyzer - Create Assets** or **FortiAnalyzer - Create Identities**, which fetch the endpoint or user from FortiAnalyzer, create the record and link it.


The key that ties everything together is the source ID: **FortiSIEM Source ID** and **FortiAnalyzer Source ID** on the asset or identity. One asset can carry both, so the same laptop seen by FortiSIEM and FortiAnalyzer stays a single record. **Device UID** shows both, for example `FSM: 1001 | FAZ: 1024`.

## 4. Asset fields

### FortiSIEM

Source: a FortiSIEM CMDB device (`/rest/pub/device`), as `vars.item.sourceData`.

| FortiSIEM value (example) | SOAR Jinja | FortiSOC asset field |
|---|---|---|
| `name`: win-ws-07 | `{{ (vars.item.sourceData.name \| trim) or None }}` | **Display Name**, **Hostname** |
| `accessIp`: 10.0.1.25 | `{{vars.item.sourceData.accessIp or None}}` | **IP Address** |
| `hardwareInfo.interfaces[0].macAddr`: 00:50:56:aa:bb:cc | `{{vars.item.sourceData.hardwareInfo.interfaces[0].macAddr or None}}` | **MAC Address** |
| `hwSerialNum`: VMW-1234 | `{{vars.item.sourceData.hwSerialNum or None}}` | **Serial No** |
| `deviceType.vendor` / `.model`: Microsoft / Windows | `{{vars.item.sourceData.deviceType.vendor or None}}` | **Vendor**, **Product** |
| `assetCategory`: Server | `{{"AssetCategory" \| picklist(vars.item.sourceData.assetCategory, "@id")}}` | **Category** |
| `importance`: High | `{{"Criticality" \| picklist(vars.item.sourceData.importance, "@id")}}` | **Asset Criticality** |
| `riskScore`: 72.4 | `{{vars.item.sourceData.riskScore \| round}}` | **Risk Score** |
| `locationName`: HQ | `{{vars.item.sourceData.locationName}}` | **Location** |
| `id`: 1001 | `{{vars.item.sourceData.id \| trim}}` | **FortiSIEM Source ID** |

### FortiAnalyzer

Source: a FortiAnalyzer endpoint, as `vars.item.sourceData`.

| FortiAnalyzer value (example) | SOAR Jinja | FortiSOC asset field |
|---|---|---|
| `epname`: win-ws-07 | `{{ (vars.item.sourceData.epname \| trim) or None }}` | **Display Name**, **Hostname** |
| `epip`: 10.0.1.25 | `{{vars.item.sourceData.epip or None}}` | **IP Address** |
| `mac`: 00:50:56:aa:bb:cc | `{{vars.item.sourceData.mac or None}}` | **MAC Address** |
| `fctuid`: 5A1B2C3D... | `{{vars.item.sourceData.fctuid or None}}` | **Serial No** |
| `osname`: Windows | `{{"OperatingSystem" \| picklist(vars.item.sourceData.osname, "@id")}}` | **Operating System** |
| `epdevtype`: Windows PC | `{{"AssetCategory" \| picklist(vars.item.sourceData.epdevtype, "@id")}}` | **Category** |
| `importance`: Mission-critical | `{{"Criticality" \| picklist("Mission Critical", "@id")}}` | **Asset Criticality** |
| `risk_score`: 0.72 | `{{ ((vars.item.sourceData.risk_score \| float) * 100) \| int }}` | **Risk Score** (72) |
| `office`: HQ | `{{vars.item.sourceData.office or None}}` | **Location** |
| `epid`: 1024 | `{{vars.item.sourceData.epid \| trim}}` | **FortiAnalyzer Source ID** |


## 5. Identity fields

### FortiSIEM

Source: the user from the incident context, enriched with FortiSIEM user info, as `vars.consolidatedIdentityInfo.sourceData`.

| FortiSIEM value (example) | SOAR Jinja | FortiSOC identity field |
|---|---|---|
| `value`: jsmith | `{{vars.consolidatedIdentityInfo.sourceData.value or None}}` | **User Name** |
| `userInfo.userId`: jsmith | `{{...sourceData.value or ...sourceData.userInfo.userId}}` | **User ID** |
| `userInfo.fullName`: Jane Smith | `{{...sourceData.userInfo.fullName or None}}` | **First Name** |
| `userInfo.jobTitle`: Accountant | `{{...sourceData.userInfo.jobTitle or None}}` | **Title** |
| `userInfo.manager`: Alex Lee | `{{...sourceData.userInfo.manager or None}}` | **Manager** |
| `userInfo.groups`: Finance, VPN Users | `{{...sourceData.userInfo.groups \| join(", ")}}` | **User Group** |
| `risk.score`: 65 | `{{...sourceData.risk.score \| round}}` | **Risk Score**, **Identity Risk** |
| `userInfo.userId`: jsmith | `{{...userInfo.userId or ...userInfo.employeeId or ...value}}` | **FortiSIEM Source ID** |

### FortiAnalyzer

Source: a FortiAnalyzer end user, as `vars.item.sourceData`.

| FortiAnalyzer value (example) | SOAR Jinja | FortiSOC identity field |
|---|---|---|
| `euname`: jsmith | `{{vars.item.sourceData.euname}}` | **User Name** |
| `euid`: 2048 | `{{ vars.item.sourceData.euid \| trim }}` | **User ID** |
| `firstname` / `lastname`: Jane / Smith | `{{vars.item.sourceData.firstname}}` | **First Name**, **Last Name** |
| `title`: Accountant | `{{vars.item.sourceData.title}}` | **Title** |
| `manager`: Alex Lee | `{{vars.item.sourceData.manager}}` | **Manager** |
| `eugroup`: Finance | `{{vars.item.sourceData.eugroup}}` | **User Group** |
| `department`: Finance | `{{vars.item.sourceData.department}}` | **Department** |
| `vpnip`: 10.212.134.5 | `{{vars.item.sourceData.vpnip}}` | **VPN IP** |
| `risk_score`: 0.65 | `{{ ((vars.item.sourceData.risk_score \| float) * 100) \| int }}` | **Risk Score** (65) |
| `euid`: 2048 | `{{ vars.item.sourceData.euid \| trim }}` | **FortiAnalyzer Source ID** |


## 6. Map an extra field: the firewall action

The mappings above cover the common fields, but sooner or later you want one more value on the alert. This walk-through adds the firewall action of an IPS alert to the **Threat Action** field, and shows it as a column in the alert list. It uses an IPS alert of the same kind as the one in the investigation chapter:

```text
High Severity Inbound Permitted IPS Exploit FortiGate-ips-signature-15995 from 202.138.247.143 to 192.168.22.10
```

### Step 1: Find the value in the source data

1. Go to **Cases & Alerts** > **Alerts** > **Alert List** and open the IPS alert.
<!-- step: fsg20-11-ips-incident-details -->
1. On **Alert Details**, read the incident values FortiSIEM sent: source, target, reporting device and **Incident Details**.

<!-- capture: fsg20-11-ips-incident-details -->
![The IPS alert Alert Details tab scrolled to the incident values: source, target, reporting device, times and an empty Incident Details placeholder](fsg20-11-ips-incident-details.png)

The incident has the rule (`PH_RULE_HIGH_SEV_SEC_IPS_IN_PERMIT`) and the attack, but no firewall action. Further down, **Incident Details** shows an empty placeholder (`java.util.HashMap`) instead of the details.

The action is in the raw FortiGate events that triggered the incident. The **>> FortiSIEM > Fetch Associated events for Incident** playbook fetches them for every new alert, and they show on the alert's **Related Evidence** tab.

<!-- step: fsg20-12-ips-evidence-event-action -->
1. Select **Related Evidence** and scroll right to **Event Action**: **0 (Permit)** is FortiSIEM's verdict that the traffic was allowed.

<!-- capture: fsg20-12-ips-evidence-event-action -->
![Related Evidence scrolled to Event Action, showing 0 (Permit) for each event](fsg20-12-ips-evidence-event-action.png)

<!-- step: fsg20-13-ips-evidence-firewall-action -->
1. Scroll further to **Firewall Action**: **detected** is the FortiGate IPS status (`detected`, `dropped` or `reset`).

<!-- capture: fsg20-13-ips-evidence-firewall-action -->
![Related Evidence scrolled to Firewall Action, showing detected](fsg20-13-ips-evidence-firewall-action.png)

In the playbook these events are `vars.fetch_event`, and each event's values are under `attributes`, for example `attributes."Event Action"`.

### Step 2: Pick the FortiSOC field

Check whether the alert module already has a field for the value. Here it does: **Threat Action** (`threatAction`), a text field. If none fits, add a field to the Alerts module in **Settings** > **Modules** first.

### Step 3: Set the field when the events arrive

{{% notice note %}}
Solution pack playbooks are locked. Unlock the ingestion collection before you edit it, and keep a copy of each step's original value so you can put it back.
{{% /notice %}}

To unlock a whole collection at once, import and run this playbook:

{{< download "/downloads/unlock-playbooks-in-collection.json" >}}Unlock all playbooks in collections{{< /download >}}

<!-- step: fsg20-21a-playbooks-import-button -->
1. Go to **Automation** > **Playbooks** and select **Import** above the collection list (the one beside **New Collection**, not the **Import** above the playbook table).

<!-- capture: fsg20-21a-playbooks-import-button -->
![Automation > Playbooks with the Import button above the collection list outlined in red](fsg20-21a-playbooks-import-button.png)

<!-- step: fsg20-21b-import-dialog-uploader -->
1. In the **Import Collections** dialog, select **or click to use standard uploader** and choose the downloaded file.

<!-- capture: fsg20-21b-import-dialog-uploader -->
![The Import Collections dialog with the "or click to use standard uploader" link outlined in red](fsg20-21b-import-dialog-uploader.png)

<!-- step: fsg20-21-import-unlock-playbook -->
1. Select **Import**. The dialog shows the collection it adds: **Utilities - Playbook Admin**, with one playbook.

<!-- capture: fsg20-21-import-unlock-playbook -->
![The Import Collections dialog with unlock-playbooks-in-collection.json chosen, adding Utilities - Playbook Admin with one playbook, and the Import button outlined in red](fsg20-21-import-unlock-playbook.png)

<!-- step: fsg20-22-unlock-collection -->
1. The collection list now has **Utilities - Playbook Admin (1)**, with the **Unlock all playbooks in collections** playbook.

<!-- capture: fsg20-22-unlock-collection -->
![The Utilities - Playbook Admin collection with the Unlock all playbooks in collections playbook](fsg20-22-unlock-collection.png)

<!-- step: fsg20-23-execute-unlock -->
1. Go to **Cases & Alerts** > **Alerts** > **Alert List**. Without selecting an alert, open **Execute**, type `Unlock` in the search box, and select **Unlock playbooks in collections** under **Utilities - Playbook Admin**.

<!-- capture: fsg20-23-execute-unlock -->
![The alert list Execute menu searched for Unlock, showing Unlock playbooks in collections](fsg20-23-execute-unlock.png)

<!-- step: fsg20-24-unlock-input -->
1. The form opens. Set **Choose by** to **Name contains**, enter `FortiSIEM` in **Collection name contains**, and select **Unlock**. (To unlock one named collection instead, leave **Choose by** on **Collection** and pick it from the **Collection (has locked playbooks)** list.) The playbook marks every playbook in each matching collection as editable. When they already are, it stops at a **No playbooks to update** prompt in your pending tasks instead.

<!-- capture: fsg20-24-unlock-input -->
![The Unlock playbooks form with Choose by set to Name contains and FortiSIEM entered](fsg20-24-unlock-input.png)

Now open the ingestion collection. The Data Ingestion wizard creates it as a system collection, so it is hidden until you include system collections.

<!-- step: fsg20-25-find-ingestion-collection -->
1. Go to **Automation** > **Playbooks**, select **Include System Collections**, and type `FortiSIEM 6.0.0` in **Search Collection**. The list on the left shows the ingestion collection, named **Fortinet FortiSIEM 6.0.0** followed by the ingestion configuration name.

<!-- capture: fsg20-25-find-ingestion-collection -->
![Include System Collections selected and the collection list searched for FortiSIEM 6.0.0, showing the Fortinet FortiSIEM 6.0.0 ingestion collection](fsg20-25-find-ingestion-collection.png)

<!-- step: fsg20-26-ingestion-collection-open -->
1. Select the collection. It holds three playbooks: **> FortiSIEM > Fetch**, **>> FortiSIEM > Fetch Associated events for Incident** and **FortiSIEM > Ingest**.

<!-- capture: fsg20-26-ingestion-collection-open -->
![The FortiSIEM ingestion collection open, listing its three playbooks](fsg20-26-ingestion-collection-open.png)

1. Open **>> FortiSIEM > Fetch Associated events for Incident**.
1. Open its **Update Record** step.
<!-- step: fsg20-17-update-record-threat-action -->
1. In **Fields**, search for `Threat`, and set **Threat Action** to:

   ```jinja
   {%- set ns = namespace(acts=[], fw=[]) -%}
   {%- for e in (vars.fetch_event or []) -%}
     {%- set ea = (e.attributes or {}).get('Event Action') -%}
     {%- set fa = (e.attributes or {}).get('Firewall Action') -%}
     {%- if ea -%}{%- set ns.acts = ns.acts + [ea.split('(')[-1].rstrip(')')] -%}{%- endif -%}
     {%- if fa -%}{%- set ns.fw = ns.fw + [fa] -%}{%- endif -%}
   {%- endfor -%}
   {%- set val = (ns.acts | unique | join(', ')) ~ (' (' ~ (ns.fw | unique | join(', ')) ~ ')' if ns.fw else '') -%}
   {{ val if val else vars.incidentdata.threatAction }}
   ```

   It takes the verdict from each event's **Event Action** (`0 (Permit)` becomes `Permit`), adds the **Firewall Action** in brackets, and keeps the alert's current value when no events came back.

<!-- capture: fsg20-17-update-record-threat-action -->
![The events playbook Update Record step with the Threat Action Jinja](fsg20-17-update-record-threat-action.png)

1. Select **Save** and then **Save Playbook**.

### Step 4: Set a first value at ingest

The events arrive a moment after the alert. To show an action right away, also set the field in **FortiSIEM > Ingest**, from the rule name.

<!-- step: fsg20-14-ingest-canvas -->
1. Open the **FortiSIEM > Ingest** playbook in the same collection.

<!-- capture: fsg20-14-ingest-canvas -->
![The FortiSIEM > Ingest playbook canvas with its Create Record step](fsg20-14-ingest-canvas.png)

<!-- step: fsg20-15-create-record-update-list -->
1. Open the **Create Record** step. Under **Uniqueness conflict settings**, the step is set to **Selectively update some fields of the existing record**: when FortiSIEM sends an incident again, only the fields in that list change on the existing alert. Add **Threat Action** (and **Threat Name**, see below) to the list, or the field only appears on alerts created after your change.

<!-- capture: fsg20-15-create-record-update-list -->
![The Create Record step set to Selectively update some fields, with Threat Action and Threat Name in the list](fsg20-15-create-record-update-list.png)

<!-- step: fsg20-16-create-record-threat-jinja -->
1. In **Fields**, search for `Threat`, and set **Threat Action** to:

   ```jinja
   {%- set et = (vars.item.eventType or '') | upper -%}
   {%- if 'PERMIT' in et -%}Permit
   {%- elif 'BLOCK' in et or 'DENY' in et or 'DROP' in et -%}Block
   {%- else -%}{{ None }}{%- endif -%}
   ```

<!-- capture: fsg20-16-create-record-threat-jinja -->
![The Create Record fields filtered to Threat, showing the Threat Action and Threat Name Jinja](fsg20-16-create-record-threat-jinja.png)

1. Select **Save** and then **Save Playbook**.

{{% notice tip %}}
The same check found a bug: **Threat Name** was empty on these alerts. Its Jinja read `incidentDetailJson`, the empty placeholder from Step 1, instead of `incidentDetail`. Set **Threat Name** in the same step to read the attack name straight from `incidentDetail`:

`{%- set d = (vars.item.incidentDetail | toDict) if vars.item.incidentDetail else {} -%}{{ d.attackName | default(None, true) }}`
{{% /notice %}}

### Step 5: Verify on an alert

Wait for the next ingestion run (the schedule is on **Automation** > **Data Ingestion**), then open the IPS alert again.

<!-- step: fsg20-18-alert-threat-action -->
1. On **Alert Details**, scroll to **Threat Action** and **Threat Name**.

<!-- capture: fsg20-18-alert-threat-action -->
![The alert showing Threat Action Permit (detected) and Threat Name MS.DCERPC.netAPI32.Buffer.Overflow](fsg20-18-alert-threat-action.png)

Other alerts get their own values, for example **Deny (dropped)** for a blocked IPS exploit and **Permit (close)** for an allowed session.

### Step 6: Show the field as a column in the alert list

1. Go to **Cases & Alerts** > **Alerts** > **Alert List**.
<!-- step: fsg20-19-alert-grid-menu -->
1. Select the grid menu (**≡**) at the top right of the list, scroll to **Threat Action** and select it.

<!-- capture: fsg20-19-alert-grid-menu -->
![The alert list grid menu with Threat Action selected](fsg20-19-alert-grid-menu.png)

<!-- step: fsg20-20-alert-list-threat-action -->
1. Filter **Name** by `Permitted IPS Exploit` and scroll right: the **Threat Action** column shows each alert's action at a glance, without opening the alerts.

<!-- capture: fsg20-20-alert-list-threat-action -->
![The alert list filtered to Permitted IPS Exploit alerts with the Threat Action column](fsg20-20-alert-list-threat-action.png)

## 7. See it yourself

1. Open an alert and select the **Source Data** field to see the raw record the mapping read.
2. In **Automation > Playbooks**, open **FortiSIEM > Ingest** or **> FortiAnalyzer > Fetch** and select the **Create Record** step to see each field's Jinja.
3. On the alert, open the **Assets** and **Identities** tabs. On a linked asset, compare **FortiSIEM Source ID** or **FortiAnalyzer Source ID** with the ID in the alert's **Source Data**.
