import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Layers,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Search,
  Database,
  TriangleAlert,
  DollarSign,
  X,
  TrendingUp,
  Box,
  Globe,
  KeyRound,
  Bell,
  FileText,
  Image,
  CreditCard,
  BookOpen,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { summarize, healthStatus, limits } from "./stats.mjs";

const metrics = { requests: "Requests", rate: "Error rate", cost: "Cost" };
const colors = { requests: "#5255ed", rate: "#ec6444", cost: "#069f85" };
const icons = { requests: Activity, rate: TriangleAlert, cost: DollarSign };
const services = {
  search: Search,
  "auth-api": KeyRound,
  "payments-api": CreditCard,
  reports: FileText,
  "media-resize": Image,
  notifications: Bell,
  "web-gateway": Globe,
  ledger: BookOpen,
};
const num = (n) => n.toLocaleString("en-US");
const fmt = (k, n) =>
  n == null
    ? "—"
    : k === "rate"
      ? n.toFixed(2) + "%"
      : k === "cost"
        ? "$" +
          n.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : num(n) + (k === "peak" ? " ms" : "");
const date = (d) => "Oct " + Number(d.slice(-2));

function Plot({ daily, k, small = false }) {
  const [hover, setHover] = useState(null);
  const vals = daily.map((d) => d[k]),
    max = Math.max(...vals) || 1;
  const unit = 10 ** Math.floor(Math.log10(max / 4));
  const top = Math.ceil(max / 4 / unit) * unit * 4;
  const bottom = small ? Math.min(...vals) * 0.9 : 0;
  const id = k + (small ? "mini" : "big"),
    color = small ? colors[k] : "#5356ed";
  const x = (i) => (daily.length === 1 ? 50 : (100 * i) / (daily.length - 1));
  const y = (v) => 100 - (100 * (v - bottom)) / (top - bottom);
  const groups = [];
  vals.forEach((v, i) => {
    if (v != null) {
      if (vals[i - 1] == null) groups.push([]);
      groups.at(-1).push([x(i), y(v)]);
    }
  });
  const label = (v) =>
    k === "rate"
      ? v.toFixed(2) + "%"
      : k === "cost"
        ? "$" + num(v)
        : v >= 1e6
          ? v / 1e6 + "M"
          : v >= 1000
            ? v / 1000 + "k"
            : num(v);
  const active = hover != null && daily[hover] ? hover : null;
  return (
    <div
      className={small ? "mini" : "plot"}
      {...(!small && {
        tabIndex: 0,
        role: "slider",
        "aria-label": metrics[k] + " by day. Use the left and right arrows",
        "aria-valuemin": 1,
        "aria-valuemax": daily.length,
        "aria-valuenow": (active ?? 0) + 1,
        "aria-valuetext":
          date(daily[active ?? 0].date) + " " + fmt(k, vals[active ?? 0]),
        onFocus: () => setHover(0),
        onBlur: () => setHover(null),
        onKeyDown: (e) => {
          const index = active ?? 0;
          const targets = {
            ArrowLeft: index - 1,
            ArrowDown: index - 1,
            ArrowRight: index + 1,
            ArrowUp: index + 1,
            Home: 0,
            End: daily.length - 1,
          };
          if (Object.hasOwn(targets, e.key)) {
            e.preventDefault();
            setHover(Math.max(0, Math.min(daily.length - 1, targets[e.key])));
          }
        },
      })}
      onMouseLeave={() => setHover(null)}
      onMouseMove={
        small
          ? undefined
          : (e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setHover(
                Math.round(
                  Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) *
                    (daily.length - 1),
                ),
              );
            }
      }
    >
      {!small &&
        [0, 1, 2, 3, 4].map((i) => (
          <div className="grid" key={i} style={{ top: i * 25 + "%" }}>
            <span>{label((top * (4 - i)) / 4)}</span>
          </div>
        ))}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".23" />
            <stop offset="1" stopColor={color} stopOpacity=".01" />
          </linearGradient>
        </defs>
        {groups.map((g, i) => (
          <g key={i}>
            <polygon
              points={
                g.join(" ") + " " + g.at(-1)[0] + ",100 " + g[0][0] + ",100"
              }
              fill={"url(#" + id + ")"}
            />
            <polyline
              points={g.join(" ")}
              fill="none"
              stroke={color}
              strokeWidth={small ? 1.8 : 2.7}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>
      {!small &&
        daily.map((d, i) => (
          <React.Fragment key={d.date}>
            {(daily.length <= 6 ||
              [0, 1, 2, 3, 4, 5].some(
                (j) => Math.round((j * (daily.length - 1)) / 5) === i,
              )) && (
              <span className="tick" style={{ left: x(i) + "%" }}>
                {date(d.date)}
              </span>
            )}
            {d[k] != null &&
              (i === active ||
                i === daily.length - 1 ||
                (vals[i - 1] == null && vals[i + 1] == null)) && (
                <i style={{ top: y(d[k]) + "%", left: x(i) + "%" }} />
              )}
          </React.Fragment>
        ))}
      {active != null && (
        <aside
          style={{
            left: x(active) + "%",
            transform: active > daily.length / 2 ? "translateX(-100%)" : "",
          }}
        >
          {date(daily[active].date)} · {fmt(k, vals[active])}
          {daily[active].partial && " (partial)"}
        </aside>
      )}
    </div>
  );
}

function Dashboard({ rows, notes }) {
  const dates = [...new Set(rows.map((r) => r.date))].sort();
  const names = [...new Set(rows.map((r) => r.service))].sort();
  const [service, select] = useState(""),
    [range, setRange] = useState([dates[0], dates.at(-1)]);
  const [metric, setMetric] = useState("requests"),
    [q, search] = useState(""),
    [health, setHealth] = useState("All"),
    [sort, order] = useState(["rate", -1]);
  const info = useRef(),
    calendar = useRef();
  const days = dates.filter((d) => d >= range[0] && d <= range[1]);
  const filtered = rows.filter(
    (r) => (!service || service === r.service) && days.includes(r.date),
  );
  const total = summarize(filtered);
  const daily = days.map((date) => {
    const group = filtered.filter((r) => r.date === date),
      s = summarize(group);
    return {
      ...s,
      date,
      partial:
        group.length < (service ? 1 : names.length) ||
        (metric === "cost" && s.costs < group.length),
    };
  });
  const windowSize = Math.min(7, Math.floor(days.length / 2));
  const byService = Object.groupBy(filtered, (r) => r.service);
  const groups = (service ? [service] : names).map((name) => {
    const list = byService[name] ?? [];
    const summary = summarize(list);
    const recent = summarize(
      list.filter((r) => days.slice(-windowSize).includes(r.date)),
    );
    const prior = summarize(
      list.filter((r) =>
        days.slice(-2 * windowSize, -windowSize).includes(r.date),
      ),
    );
    return {
      name,
      region: rows.find((r) => r.service === name).region,
      ...summary,
      health: healthStatus(summary.rate),
      missing: !list.length,
      recent,
      prior,
      delta:
        recent.rate != null && prior.rate != null
          ? recent.rate - prior.rate
          : null,
      partial:
        list.length < days.length ||
        list.some((r) => r.cost_usd == null || r.p95_ms == null),
    };
  });
  const alert = groups
    .filter((g) => g.delta > 0)
    .sort((a, b) => b.delta - a.delta)[0];
  const matches = groups.filter((g) =>
    (g.name + " " + g.region).includes(q.trim().toLowerCase()),
  );
  const table = matches
    .filter((g) => health === "All" || g.health === health)
    .sort(
      (a, b) =>
        sort[1] *
        String(a[sort[0]]).localeCompare(String(b[sort[0]]), "en", {
          numeric: true,
        }),
    );
  if (sort[0] !== "name" && sort[0] !== "region")
    table.sort((a, b) => sort[1] * (a[sort[0]] - b[sort[0]]));
  function choose(s) {
    select(s);
    search("");
    setHealth("All");
  }
  const SortIcon = sort[1] === 1 ? ArrowUp : ArrowDown;
  return (
    <>
      <header>
        <nav>
          <b>
            <span className="logo">
              <Activity size={23} />
            </span>
            Relay
          </b>
          <strong>Overview</strong>
          <button className="notes" onClick={() => info.current.showModal()}>
            <Database size={16} /> Data notes <em>{notes.length}</em>
          </button>
        </nav>
      </header>
      <main>
        <section className="intro">
          <div>
            <h1>Service overview</h1>
            <p>
              Usage, reliability and cost across{" "}
              {service || names.length + " services"}.
            </p>
          </div>
          <div className="actions">
            {(service ||
              range[0] !== dates[0] ||
              range[1] !== dates.at(-1) ||
              q ||
              health !== "All") && (
              <button
                className="reset"
                onClick={() => {
                  choose("");
                  setRange([dates[0], dates.at(-1)]);
                }}
              >
                Reset filters
              </button>
            )}
            <label className="control">
              <Layers size={17} />
              {service || "All services"}
              <ChevronDown size={15} />
              <select
                aria-label="Service"
                value={service}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">All services</option>
                {names.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <button
              onClick={() => {
                const f = calendar.current.querySelector("form");
                f.reset();
                f.elements.end.min = range[0];
                calendar.current.showModal();
              }}
            >
              <CalendarDays size={17} />
              {date(range[0])} – {date(range[1])}, 2026
              <ChevronDown size={15} />
            </button>
          </div>
        </section>
        <div className="cards">
          {Object.keys(metrics).map((k) => {
            const Icon = icons[k];
            return (
              <article key={k}>
                <div className="caption">
                  <span
                    style={{ color: colors[k], background: colors[k] + "14" }}
                  >
                    <Icon size={18} />
                  </span>
                  {
                    {
                      requests: "Total requests",
                      rate: "Error rate",
                      cost: "Total cost",
                    }[k]
                  }
                </div>
                <h2>{fmt(k, total[k])}</h2>
                <small>
                  {k === "rate"
                    ? filtered.length
                      ? num(total.errors) + " failed requests"
                      : "No records"
                    : k === "cost"
                      ? "USD · " +
                        total.costs +
                        " of " +
                        days.length * (service ? 1 : names.length) +
                        " records"
                      : filtered.length + " service-days recorded"}
                </small>
                <Plot daily={daily} k={k} small />
              </article>
            );
          })}
        </div>
        <div className="middle">
          <article className="chart">
            <div className="bar">
              <h3>Daily trends</h3>
              <div className="tabs">
                {Object.entries(metrics).map(([k, v]) => (
                  <button
                    key={k}
                    aria-pressed={metric === k}
                    onClick={() => setMetric(k)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <Plot daily={daily} k={metric} />
            {daily.some((d) => d.partial) && (
              <button
                className="warning"
                onClick={() => info.current.showModal()}
              >
                Partial data on{" "}
                {daily
                  .filter((d) => d.partial)
                  .map((d) => date(d.date))
                  .join(", ")}
              </button>
            )}
          </article>
          <article className="insight">
            <div className="signal">
              <TrendingUp size={19} />{" "}
              {alert ? "Needs attention" : "Error rate check"}
            </div>
            {alert ? (
              <>
                <h3>{alert.name} error rate is rising</h3>
                <p>
                  Errors rose from <b>{fmt("rate", alert.prior.rate)}</b> to{" "}
                  <b>{fmt("rate", alert.recent.rate)}</b> of requests over the
                  last {windowSize === 1 ? "day" : windowSize + " days"}{" "}
                  compared with the previous{" "}
                  {windowSize === 1 ? "day" : windowSize + " days"}.
                </p>
                <button
                  onClick={() => {
                    choose(service ? "" : alert.name);
                    setMetric("rate");
                  }}
                >
                  {service ? "View all services" : "View " + alert.name}
                  <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                <h3>
                  {!windowSize || !groups.some((g) => g.delta != null)
                    ? "Too little data to compare"
                    : "No rising error rates"}
                </h3>
                <p>
                  Comparing the two most recent equal periods of up to seven
                  days each.
                </p>
              </>
            )}
          </article>
        </div>
        <article className="breakdown">
          <div className="bar">
            <h3>
              Service breakdown <em aria-live="polite">{table.length}</em>
            </h3>
            <label className="find">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search services"
                aria-label="Search services or regions"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div
            className="healthFilters"
            role="group"
            aria-label="Filter by health status"
          >
            {["All", "Critical", "Warning", "Healthy", "Unknown"].map(
              (status) => (
                <button
                  key={status}
                  className={status}
                  aria-pressed={health === status}
                  onClick={() => setHealth(status)}
                >
                  {status}
                  <span>
                    {status === "All"
                      ? matches.length
                      : matches.filter((g) => g.health === status).length}
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="mobileSort">
            <label>
              Sort by{" "}
              <select
                aria-label="Sort services"
                value={sort[0]}
                onChange={(e) => order([e.target.value, sort[1]])}
              >
                {Object.entries({
                  name: "Service",
                  region: "Region",
                  requests: "Requests",
                  errors: "Errors",
                  rate: "Error rate",
                  peak: "Peak p95",
                  cost: "Cost",
                }).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => order([sort[0], -sort[1]])}>
              <SortIcon size={15} />
              {sort[1] === 1 ? "Ascending" : "Descending"}
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {Object.entries({
                    name: "Service",
                    health: "Health",
                    region: "Region",
                    requests: "Requests",
                    errors: "Errors",
                    rate: "Error rate",
                    peak: "Peak p95",
                    cost: "Cost (USD)",
                  }).map(([k, v]) => (
                    <th
                      key={k}
                      aria-sort={
                        sort[0] === k
                          ? sort[1] === 1
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      {k === "health" ? (
                        v
                      ) : (
                        <button
                          onClick={() =>
                            order([k, sort[0] === k ? -sort[1] : -1])
                          }
                        >
                          {v}
                          {sort[0] === k && <SortIcon size={14} />}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((g) => {
                  const Icon = services[g.name] || Box;
                  return (
                    <tr key={g.name}>
                      <td>
                        <button
                          onClick={() => {
                            choose(g.name);
                            window.scrollTo(0, 0);
                          }}
                        >
                          <Icon size={16} />
                          {g.name}
                          {g.partial && "*"}
                        </button>
                      </td>
                      <td>
                        <span className={"badge " + g.health}>{g.health}</span>
                      </td>
                      <td data-label="Region">{g.region}</td>
                      <td data-label="Requests">
                        {fmt("requests", g.requests)}
                      </td>
                      <td data-label="Errors">
                        {g.missing ? "—" : num(g.errors)}
                      </td>
                      <td data-label="Error rate">{fmt("rate", g.rate)}</td>
                      <td data-label="Peak p95">{fmt("peak", g.peak)}</td>
                      <td data-label="Cost (USD)">{fmt("cost", g.cost)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!table.length && (
            <div className="empty">
              <strong>No matching services</strong>
              <p>Try another health status or search term.</p>
              <button
                onClick={() => {
                  search("");
                  setHealth("All");
                }}
              >
                Clear table filters
              </button>
            </div>
          )}
          <p>
            Health uses recorded error rates. Warning starts at {limits.warning}
            % and Critical at {limits.critical}%. Unknown means no usable
            request count.
          </p>
          {table.some((g) => g.partial) && (
            <p>* Incomplete data. See Data notes for details.</p>
          )}
        </article>
      </main>
      <dialog ref={info}>
        <div className="bar">
          <h3>Data notes · October 2026</h3>
          <button aria-label="Close" onClick={() => info.current.close()}>
            <X size={16} />
          </button>
        </div>
        {notes.map((n) => (
          <p key={n.date}>
            <b>
              {date(n.date)} · {n.service}
            </b>
            <br />
            {n.message}
          </p>
        ))}
        <p>
          Error rate uses total errors divided by total requests. Peak p95 is
          the highest reported daily p95.
        </p>
      </dialog>
      <dialog ref={calendar}>
        <form
          key={range.join()}
          onSubmit={(e) => {
            e.preventDefault();
            const { start, end } = e.target.elements;
            if (start.value > end.value) return;
            setRange([start.value, end.value]);
            calendar.current.close();
          }}
          onChange={(e) => {
            const { start, end } = e.currentTarget.elements;
            end.min = start.value;
          }}
        >
          <h3>Date range</h3>
          {["start", "end"].map((key, i) => (
            <label key={key}>
              {i ? "To" : "From"}
              <input
                required
                type="date"
                name={key}
                min={dates[0]}
                max={dates.at(-1)}
                defaultValue={range[i]}
              />
            </label>
          ))}
          <div className="actions">
            <button
              type="button"
              onClick={() => {
                setRange([dates[0], dates.at(-1)]);
                calendar.current.querySelector("form").reset();
                calendar.current.close();
              }}
            >
              Full month
            </button>
            <button type="button" onClick={() => calendar.current.close()}>
              Cancel
            </button>
            <button className="apply">Apply</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
const root = createRoot(document.getElementById("root"));
fetch("/api/usage")
  .then((r) => r.json())
  .then((data) => root.render(<Dashboard {...data} />))
  .catch(() => root.render(<p>Unable to load usage. Refresh to retry.</p>));
