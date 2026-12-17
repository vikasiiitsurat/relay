# Relay — Service usage dashboard

Relay helps an operations lead decide which service to investigate first. It brings 30 days of traffic, errors and costs for eight services into one dashboard. The supplied report covers October 1–30, 2026.

**The first service to check is search.** Its error rate rose from 0.84% on October 17–23 to 2.70% on October 24–30, even as traffic fell. Select **View search** to inspect the daily trend.

## Run locally

Use Node.js 24 with npm. Extract the ZIP, open a terminal in the folder containing `package.json` and run one command.

```sh
npm start
```

The first run needs internet access to install dependencies. The command builds the React page and starts Express. Open [the dashboard](http://localhost:3000/) and keep the terminal open. Press Ctrl+C to stop the server.

## Explore the dashboard

- **Overview** shows total requests, error rate and recorded cost. Select a service or date range to update the whole page.
- **Daily trends** lets you switch between requests, error rate and cost. Hover over a point or focus the chart and use the arrow keys.
- **Needs attention** highlights the largest increase in error rate between two consecutive periods of up to seven days each.
- **Service breakdown** lets you sort services, search by name or region and filter by health. Search and health filters affect only the table. On smaller screens, each service appears as a card.
- **Data notes** explains incomplete values. **Reset filters** restores the full report.

## How service health works

The dashboard divides total errors by total requests for the selected dates and multiplies by 100. This gives busy services their proper weight in the overall error rate.

| Health | Error rate | Full report |
| --- | --- | --- |
| Critical | 1% or higher | search |
| Warning | 0.5% to below 1% | reports, media-resize |
| Healthy | Below 0.5% | auth-api, ledger, notifications, payments-api, web-gateway |
| Unknown | No usable request count | None |

These are example thresholds. Edit `limits` in [stats.mjs](stats.mjs) to change them. Health shows the error level over the selected dates. The trend alert shows how quickly that level changed.

## Data quality

The original [service-usage.json](service-usage.json) stays unchanged. The full report contains **44,229,319 recorded requests**, a **0.38% error rate** and **$16,713.25 in known costs**. Cost is partial because only 238 of 240 expected daily service records have usable cost values.

| Issue | How Relay handles it |
| --- | --- |
| Duplicate payments-api row on October 12 | Counts it once. |
| Conflicting Payments-API row on October 19 | Keeps the first payments record. Web-gateway is missing that day, so the dashboard flags the gap without guessing where the extra traffic belongs. |
| Negative search cost on October 9 | Excludes the unverified amount and keeps the traffic and error counts. |
| Missing latency for media-resize and auth-api | Skips only the missing latency values. |

**Peak p95** is the highest daily p95 response time in the selection. A daily p95 of 200 ms means about 95% of requests that day finished within 200 milliseconds.

## How the project works

1. [data.js](data.js) reads the JSON file and prepares 239 cleaned records and five data notes.
2. [server.js](server.js) uses esbuild to bundle the frontend. Node.js and Express serve the page and [GET /api/usage](http://localhost:3000/api/usage), which returns `rows` and `notes`.
3. [app.jsx](app.jsx) loads the data once. React applies filters in the browser and uses [stats.mjs](stats.mjs) for calculations. [style.css](style.css) controls the responsive layout.

The app uses a fixed October 2026 report. It needs no separate database. Restart the server and refresh the page after editing the source data.

## Tests

```sh
npm test
```

The four tests in [data.test.js](data.test.js) check duplicate handling, totals and missing values, health thresholds and the expected service classifications.
