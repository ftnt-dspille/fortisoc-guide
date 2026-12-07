---
title: "Scope an IPS exploit alert"
linkTitle: "Scope the alert"
weight: 42
description: "Search events for an alert's source IP, group them by source and destination, add the destination port, and check related alerts."
---

Use structured search to find every event that the alert's source IP sent or received. Grouping the results by IP pair
shows which destinations the IP reached and how many events each pair produced.

The steps use `<source-ip>` for the source IP from your alert. Replace it with that address.

## Search for the source IP

1. Navigate to **Cases & Alerts > Search**. This opens the search and analytics view. Use structured search.
2. Click the filter line and add two rows to the **Event Attribute** list:
   - **Source IP** **=** `<source-ip>` with **OR** as the next operator.
   - **Destination IP** **=** `<source-ip>`.

   {{% notice warning %}}
   Use **OR** between the two rows. With **AND**, the search returns only events where the IP is both the source and the
   destination, which is rarely what you want.
   {{% /notice %}}

   | Attribute | Operator | Value | Next |
   |---|---|---|---|
   | **Source IP** | **=** | `<source-ip>` | **OR** |
   | **Destination IP** | **=** | `<source-ip>` | |

   ![Search filter with the source IP and the destination IP joined by OR, over the last five days](ips-alert-filter-source-or-destination.png?height=500px)

3. Set the time range to **Relative** and **Last 5 Days**.
4. Click **Apply & Run**. If the IP appears in your data, the results list its events.

## Group the results by IP pair

5. Click the display template icon to the right of the query (highlighted in the picture below). The **Group By and
   Display Fields** dialog opens.

   ![Display template icon to the right of the query](ips-alert-display-template-icon.png?height=90px)

6. Click **Load**.

   ![Group By and Display Fields dialog with Load highlighted](ips-alert-group-by-dialog.png?height=420px)

7. Select **Top Source IPs, Destination IPs** and click **Load**.

   ![Load Group By and Display Fields list with Top Source IPs, Destination IPs selected](ips-alert-load-top-source-ips.png?height=420px)

8. The attributes change to **Source IP**, **Destination IP**, and **COUNT( Matched Events )**, shown as **Count**.
   Click **Apply & Run**.

   ![Group By attributes changed to Source IP, Destination IP and Count](ips-alert-attributes-changed.png?height=420px)

9. Review the table. Each row is one source and destination pair with its event count.

   ![Grouped results showing source IP, destination IP and count](ips-alert-grouped-results.png?height=220px)

   Look for:
   - **Destinations:** whether the source IP reached one host or several inside your network.
   - **Counts:** a high count to one destination suggests repeated activity, such as a scan or repeated exploit attempts.
   - **Unexpected pairs:** destinations or activity that your normal traffic does not explain.

10. To see which services the IP targeted, open the display fields, add **Destination TCP/UDP Port**, and click
    **Apply & Run**.

## Check related alerts

11. Navigate to **Cases & Alerts > Alerts > Alert List**. Filter the list for `<source-ip>` to find other alerts that
    involve the same address.
12. Open an alert and select the **Related Evidence** tab. It lists the logs related to that alert. Use them with your
    analysis to form your conclusion.

## You are done when

- You know each destination the source IP reached in the last five days, and how many events each pair produced.
- You have checked the related alerts and their related evidence.
- You have written the summary described on the [investigation overview]({{% relref "/40-investigation" %}}) page.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The search returns no results | The IP has no events in the time range, or the rows are joined by **AND** | Widen the time range, and check that the operator between the rows is **OR** |
| The grouped table is empty or shows the raw events | The display template was not applied | Repeat steps 5 to 8, and click **Apply & Run** after you load the template |
