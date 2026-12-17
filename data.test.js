const test = require("node:test");
const assert = require("node:assert/strict");
const { rows, notes } = require("./data");
const { summarize } = require("./stats.mjs");
test("one observation per service-day, no invented gateway traffic", () => {
  assert.equal(rows.length, 239);
  assert.equal(new Set(rows.map((r) => r.date + r.service)).size, 239);
  assert.equal(new Set(rows.map((r) => r.service)).size, 8);
  assert.equal(
    rows.find((r) => r.date === "2026-10-19" && r.service === "payments-api")
      .requests,
    95398,
  );
  assert.equal(notes.length, 5);
});
test("missing values only affect their own metric", () => {
  const total = summarize(rows);
  assert.equal(total.cost, 16713.25);
  assert.equal(total.requests, 44229319);
  assert.equal(total.rate, (100 * 167518) / 44229319);
  assert.equal(summarize(rows.filter((r) => r.p95_ms === null)).peak, null);
  assert.equal(
    summarize(rows.filter((r) => r.cost_usd === null)).requests,
    273809,
  );
  assert.equal(summarize([]).rate, null);
});

const { healthStatus } = require("./stats.mjs");

test("health uses exact percentage boundaries and handles missing traffic", () => {
  assert.equal(healthStatus(0), "Healthy");
  assert.equal(healthStatus(0.4999), "Healthy");
  assert.equal(healthStatus(0.5), "Warning");
  assert.equal(healthStatus(0.9999), "Warning");
  assert.equal(healthStatus(1), "Critical");
  assert.equal(healthStatus(summarize([]).rate), "Unknown");
  assert.equal(
    healthStatus(summarize([{ requests: 0, errors: 0 }]).rate),
    "Unknown",
  );
});

test("October health counts match the supplied report", () => {
  const grouped = Object.groupBy(rows, (r) => r.service);
  const statuses = Object.entries(grouped).map(([name, list]) => ({
    name,
    status: healthStatus(summarize(list).rate),
  }));
  const names = (status) =>
    statuses
      .filter((s) => s.status === status)
      .map((s) => s.name)
      .sort();
  assert.deepEqual(names("Critical"), ["search"]);
  assert.deepEqual(names("Warning"), ["media-resize", "reports"]);
  assert.equal(names("Healthy").length, 5);
});
