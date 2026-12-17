// Rates are percentages. These demo limits can be adjusted for a team's goals.
export const limits = { warning: 0.5, critical: 1 };

export function healthStatus(rate) {
  if (!Number.isFinite(rate) || rate < 0) return "Unknown";
  if (rate >= limits.critical) return "Critical";
  if (rate >= limits.warning) return "Warning";
  return "Healthy";
}

export function summarize(rows) {
  let requests = 0,
    errors = 0,
    cents = 0,
    peak = null,
    costs = 0;
  for (const r of rows) {
    requests += r.requests;
    errors += r.errors;
    if (r.cost_usd != null) {
      cents += Math.round(r.cost_usd * 100);
      costs++;
    }
    if (r.p95_ms != null) peak = Math.max(peak, r.p95_ms);
  }
  return {
    requests: rows.length ? requests : null,
    errors,
    rate: requests ? (100 * errors) / requests : null,
    cost: costs ? cents / 100 : null,
    peak,
    costs,
  };
}
