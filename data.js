const seen = new Set();
const rows = [];
const notes = [];
for (const row of require("./service-usage.json")) {
  const { date, service, region } = row;
  const key = [date, service.trim().toLowerCase(), region].join("/");
  const note = (message) => notes.push({ date, service, message });
  if (seen.has(key)) {
    note(
      service === "Payments-API"
        ? "Conflicting payments record excluded. Web-gateway is missing that day. No traffic was reassigned."
        : "Duplicate record excluded.",
    );
    continue;
  }
  seen.add(key);
  if (row.p95_ms == null) note("Missing latency omitted from peak p95.");
  if (row.cost_usd < 0)
    note("Negative cost excluded pending verification. Spend is partial.");
  rows.push({ ...row, cost_usd: row.cost_usd < 0 ? null : row.cost_usd });
}
module.exports = { rows, notes };
