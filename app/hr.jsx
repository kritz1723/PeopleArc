"use client";
import React, { useState as state, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Users,
  UserRoundPlus,
  CalendarDays,
  CalendarClock,
  Wallet,
  Files,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Plus,
  MapPin,
  PanelLeft,
  Menu,
  X,
  Check,
  Clock3,
  ClipboardCheck,
  CalendarOff,
  UserRoundCheck,
  BriefcaseBusiness,
  ArrowUpRight,
  ArrowDownRight,
  ChartNoAxesCombined,
  Target,
  History,
  SlidersHorizontal,
  ArrowDownUp,
  Download,
  Building2,
  ArrowLeftRight,
  Ellipsis,
  Printer,
  Pencil,
  CalendarCheck,
  Inbox,
  FileText,
  GraduationCap,
  CalendarPlus,
  Coins,
  CheckCheck,
  Contact,
  FileClock,
  Database,
  Layers,
  Trash2,
  ListFilter,
  RefreshCw,
  TriangleAlert,
  ShieldCheck,
} from "lucide-react";
import Careers from "./careers";
import {
  money,
  zones,
  claim,
  leave,
  hours,
  duration,
  offset,
  pretty,
  types,
  marks,
  checklists,
  isActive,
  mark,
  present,
  payroll,
  remaining,
  days,
  stages,
} from "./model.mjs";
import Grid, { download } from "./grid";
import { Form, Modal } from "./form";
const groups = [
  [
    "Workspace",
    ["Dashboard", LayoutDashboard],
    ["Approvals", ClipboardCheck],
    ["Calendar", CalendarDays],
  ],
  [
    "People",
    ["Employees", Users],
    ["Recruitment", BriefcaseBusiness],
    ["Onboarding", UserRoundPlus],
    ["Performance", Target],
    ["Offboarding", Contact],
  ],
  [
    "Operations",
    ["Attendance", Clock3],
    ["Leave & OD", CalendarClock],
    ["Travel & claims", Coins],
    ["Payroll", Wallet],
    ["Documents", Files],
    ["Reports", ChartNoAxesCombined],
  ],
  ["System", ["Activity log", History], ["Settings", Settings]],
];
const nav = groups.flatMap((g) => g.slice(1));
const colors = [
  "#0a9074",
  "#8b80e8",
  "#f7b557",
  "#5e9bea",
  "#fa897b",
  "#4bbdc0",
  "#a78e73",
];
const fmt = (n) => n.toLocaleString("en-IN");
const detail = (label, value) => (
  <div className="detail" key={label}>
    <span>{label}</span>
    <strong>{value || "—"}</strong>
  </div>
);
const strDate = (d) => new Date(d + "T12:00:00Z");
const order = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
export function Face({ e, size = 36 }) {
  const i = e?.photo;
  return (
    <span
      className={"face " + (i != null ? "picture" : "")}
      style={{
        width: size,
        height: size,
        backgroundPosition:
          i != null
            ? ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) * 100) / 3 + "%"
            : "",
        fontSize: size * 0.36,
      }}
    >
      {i == null &&
        e?.name
          ?.split(" ")
          .slice(0, 2)
          .map((s) => s[0])
          .join("")}
    </span>
  );
}
export function Person({ e, sub }) {
  return (
    <div className="person">
      <Face e={e} />
      <div>
        <b>{e?.name}</b>
        <small>{sub ?? e?.job}</small>
      </div>
    </div>
  );
}
function Spark({ values, color, id, full = false, previous }) {
  const [hover, H] = state(null);
  const raw = values.map((x) => x.value ?? x),
    all = [...raw, ...(previous || [])].filter((x) => x != null),
    hi = full ? 100 : Math.max(...all),
    lo = full
      ? Math.max(0, Math.min(80, Math.floor((Math.min(...all) - 2) / 20) * 20))
      : Math.min(...all);
  const w = full ? 600 : 94,
    h = full ? 170 : 38;
  const x = (i) => (i * w) / (raw.length - 1),
    y = (v) =>
      h - (((v - lo) / (hi - lo || 1)) * (h - (full ? 0 : 5)) + (full ? 0 : 3));
  function path(a) {
    let line = "";
    a.forEach((n, i) => {
      if (n == null) return;
      const mid = (x(i - 1) + x(i)) / 2;
      line +=
        i === 0 || a[i - 1] == null
          ? "M" + x(i) + " " + y(n)
          : " C" +
            mid +
            " " +
            y(a[i - 1]) +
            " " +
            mid +
            " " +
            y(n) +
            " " +
            x(i) +
            " " +
            y(n);
    });
    return line;
  }
  const line = path(raw);
  return (
    <div className={full ? "chart" : "spark"}>
      {full && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="gridline" style={{ top: i * 25 + "%" }} key={i}>
              <span>{hi - ((hi - lo) * i) / 4}%</span>
            </div>
          ))}
          <div className="axis">
            {values.map((z, i) => (
              <span key={z.d} style={{ left: (x(i) / w) * 100 + "%" }}>
                {pretty(z.d, false)}
              </span>
            ))}
          </div>
        </>
      )}
      <svg
        width="100%"
        height="100%"
        viewBox={"0 0 " + w + " " + h}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".21" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {raw.every((v) => v != null) && (
          <path
            d={line + " L" + w + " " + h + " L0 " + h + " Z"}
            fill={"url(#" + id + ")"}
          />
        )}
        {previous && (
          <path
            d={path(previous)}
            fill="none"
            stroke="#a298ef"
            strokeWidth="2.4"
            strokeDasharray="6 6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={full ? 3 : 2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {full &&
        values.map((v, i) => (
          <button
            type="button"
            key={v.d}
            className={"point " + (hover === i ? "hot" : "")}
            style={{
              left: (i * 100) / (values.length - 1) + "%",
              width: 100 / values.length + "%",
            }}
            aria-label={pretty(v.d) + " " + (raw[i] ?? "No data") + " percent"}
            onMouseEnter={() => H(i)}
            onFocus={() => H(i)}
            onBlur={() => H(null)}
            onMouseLeave={() => H(null)}
            onClick={() => H(i)}
          >
            {raw[i] != null && (
              <i
                style={{ top: (y(raw[i]) * 100) / h + "%", borderColor: color }}
              />
            )}
            {hover === i && (
              <span className={"tip " + (i > 3 ? "right" : "")}>
                {pretty(v.d, false)} · {raw[i] ?? "—"}%<br />
                Previous · {previous[i] ?? "—"}%
              </span>
            )}
          </button>
        ))}
    </div>
  );
}
function Donut({ entries, total, go }) {
  let start = 0;
  return (
    <div className="distribution">
      <div className="ring">
        <svg viewBox="0 0 180 180">
          {entries.map(([k, v], i) => {
            const n = (v / total) * 100,
              a = start;
            start += n;
            return (
              <circle
                key={k}
                r="72"
                cx="90"
                cy="90"
                transform="rotate(-90 90 90)"
                pathLength="100"
                fill="none"
                strokeWidth="26"
                stroke={colors[i % 7]}
                strokeDasharray={Math.max(n - 0.62, n * 0.8) + " 100"}
                strokeDashoffset={-a}
                onClick={() => go(k)}
              >
                <title>{k + " · " + v}</title>
              </circle>
            );
          })}
        </svg>
        <div>
          <strong>{total}</strong>
          <small>Employees</small>
        </div>
      </div>
      <div className="keys">
        {entries.map(([k, v], i) => (
          <button key={k} onClick={() => go(k)}>
            <i style={{ background: colors[i % 7] }} />
            {k}
            <b>{v}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
export default function HR() {
  const [workspace, R] = state("sample"),
    [careers, Jobs] = state("");
  const [payload, P] = state(null),
    [error, E] = state(""),
    [page, G] = state("Dashboard"),
    [box, B] = state(null),
    [mini, M] = state(false),
    [loc, L] = state("All locations"),
    [period, T] = state(0),
    [group, U] = state("Department"),
    [toast, N] = state(""),
    [filter, F] = state(""),
    [tab, A] = state(""),
    [date, D] = state(""),
    [q, Q] = state(""),
    [busy, W] = state(false),
    [issue, I] = state(""),
    [mobile, V] = state(false),
    [choice, C] = state("");
  const timer = useRef(),
    search = useRef();
  const { s, actor, rev } = payload || {},
    admin = actor?.role === "HR Admin",
    manager = actor?.role === "Manager";
  const d = s?.day,
    mode = s?.demo ? "sample" : workspace,
    title = page;
  const people = s?.people || [],
    emp = (id) => people.find((e) => e.id === id),
    mine = emp(actor?.emp);
  const pending =
    s?.requests.filter(
      (r) =>
        r.status === "Pending" && (admin || (manager && r.emp !== actor.emp)),
    ) || [];
  const buttons = admin
    ? nav
    : nav.filter(([n]) =>
        [
          "Dashboard",
          "Calendar",
          "Attendance",
          "Leave & OD",
          "Travel & claims",
          "Documents",
          "Payroll",
          "Performance",
          ...(manager ? ["Approvals"] : []),
        ].includes(n),
      );
  const cash = (n) => money(n, s?.currency);
  const endpoint = (k) =>
    "/api/hr?mode=hr" + (k === "sample" ? "" : "&org=" + encodeURIComponent(k));
  function switchOrg(k) {
    go("Dashboard");
    history.replaceState({}, "", location.pathname);
    L("All locations");
    T(0);
    load(k);
  }
  async function copyURL(t) {
    const value = location.origin + "/?" + t + "=" + workspace;
    try {
      await navigator.clipboard.writeText(value);
      notify("Link copied");
      close();
    } catch {
      prompt("Copy the link", value);
    }
  }
  async function load(key) {
    E("");
    P(null);
    try {
      const response = await fetch(endpoint(key), { cache: "no-store" });
      const v = await response.json();
      if (v.error) throw Error(v.error);
      P(v);
      R(key);
      localStorage.setItem("hr-mode", key);
    } catch (x) {
      E(x.message || "Could not load the workspace.");
    }
  }
  function notify(txt) {
    N(txt);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => N(""), 3500);
  }
  function open(name, item = {}, other = "") {
    I("");
    C("");
    Q("");
    B({ name, item, other });
  }
  function close() {
    B(null);
    I("");
  }
  function go(n, f = "", a = "", dt = "") {
    G(n);
    F(f);
    A(a);
    D(dt);
    V(false);
    close();
    window.scrollTo(0, 0);
    if (location.hash !== "#" + encodeURIComponent(n))
      location.hash = encodeURIComponent(n);
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("careers")) {
      Jobs(params.get("careers"));
      return;
    }
    const k = params.get("org") || localStorage.getItem("hr-mode");
    load(k && k !== "live" ? k : "sample");
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        open("Search");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!actor) return;
    function hash() {
      const n = decodeURIComponent(location.hash.slice(1)) || "Dashboard";
      if (buttons.some(([v]) => v === n)) {
        G(n);
        close();
        V(false);
      }
    }
    hash();
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, [actor?.role]);
  async function save(cmd, p, msg, next) {
    if (busy) return;
    W(true);
    I("");
    try {
      let body = JSON.stringify({ cmd, p, rev }),
        headers = { "x-hr": "1" };
      if (cmd === "upload") {
        const f = new FormData();
        f.set("data", body);
        f.set("file", p.file);
        body = f;
      } else headers["Content-Type"] = "application/json";
      const res = await fetch(
        endpoint(mode) + (cmd === "create" ? "&create=1" : ""),
        { method: "POST", headers, body },
      );
      const v = await res.json();
      if (v.error) {
        if (res.status === 409) {
          const latest = await fetch(endpoint(mode)).then((r) => r.json());
          if (latest.s) P(latest);
        }
        throw Error(v.error);
      }
      if (cmd === "create") {
        switchOrg(v.id);
        notify("Organization created");
        return;
      }
      P(v);
      close();
      notify(msg || "Changes saved");
      if (next) next(v.s);
    } catch (x) {
      I(x.message || "Could not save. Check your connection.");
    } finally {
      W(false);
    }
  }
  if (careers) return <Careers id={careers} />;
  if (!s)
    return (
      <main aria-busy={!error} className="loading">
        {error ? (
          <div className="empty">
            <TriangleAlert />
            {error}
            <button
              className="primary"
              onClick={() => load(localStorage.getItem("hr-mode") || "sample")}
            >
              Try again
            </button>
            <button className="link" onClick={() => switchOrg("sample")}>
              Open sample workspace
            </button>
          </div>
        ) : (
          <>
            <div />
            <div />
            <div />
          </>
        )}
      </main>
    );
  const site = (e) => loc === "All locations" || e?.location === loc;
  const selected = people.filter(site),
    active = selected.filter((e) => isActive(e, d)),
    count = (when, kind) =>
      selected.filter(
        (e) =>
          isActive(e, when) &&
          (!kind ||
            (kind === "Present"
              ? present(mark(s, e.id, when))
              : mark(s, e.id, when) === kind)),
      ).length;
  const queue = pending.filter((r) => site(emp(r.emp)));
  const upcoming = s.events
    .filter((r) => r.date >= d && (site(r) || r.location === "All locations"))
    .sort(order);
  const head = active.length;
  const rate = (day) => {
    const total = count(day);
    return total &&
      (s.time[day] ||
        s.requests.some(
          (r) => r.status === "Approved" && r.from <= day && r.to >= day,
        ))
      ? Math.round((100 * count(day, "Present")) / total)
      : null;
  };
  const week = Array.from({ length: 7 }, (_, i) =>
    offset(d, i - 6 - period * 7),
  );
  const breakdown = Object.entries(
    active.reduce((a, e) => {
      let k = e[group === "Department" ? "dept" : "location"];
      a[k] = (a[k] || 0) + 1;
      return a;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  function metric(label, Icon, color, n, desc, values, action) {
    return (
      <button
        key={label}
        className="panel metric"
        onClick={action}
        style={{ "--tone": color }}
      >
        <span className="label">
          <i>
            <Icon size={19} />
          </i>
          {label}
        </span>
        <strong>{n}</strong>
        <span className="desc">{desc}</span>
        {values && (
          <Spark values={values} color={color} id={label.split(" ")[0]} />
        )}
      </button>
    );
  }
  function delta(n, unit) {
    const Arrow = n < 0 ? ArrowDownRight : ArrowUpRight;
    return (
      <>
        <b className={n < 0 ? "minus" : ""}>
          {n !== 0 && <Arrow size={15} />}
          {Math.abs(n)}
        </b>{" "}
        {unit}
      </>
    );
  }
  const sequence = (k, n = 1) =>
    Array.from({ length: 12 }, (_, i) => count(offset(d, (i - 11) * n), k));
  const on = count(d, "On leave"),
    here = count(d, "Present");
  function action(text, fn, Icon = Plus, cls = "primary") {
    return (
      <button className={cls} onClick={fn}>
        <Icon size={17} />
        {text}
      </button>
    );
  }
  const request = () => open("New request");
  const quick = () => open("Quick actions");
  const add = () => open("Add employee");
  const view = (e) => open("Employee profile", e);
  const review = (r) => open("Request details", r);
  const empty = (txt) => (
    <div className="empty">
      <Inbox />
      {txt}
    </div>
  );
  const selector = (
    <label className="select">
      <MapPin size={17} />
      <select
        aria-label="Location"
        value={loc}
        onChange={(e) => L(e.target.value)}
      >
        {["All locations", ...s.locations].map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
  const line = (n, fn, Icon = ChevronRight) => (
    <button key={n} className="line" onClick={fn}>
      <Icon />
      {n}
      <ChevronRight size={16} />
    </button>
  );
  function dashboard() {
    return (
      <>
        {!s.demo && admin && !people.length && (
          <section className="panel summary">
            <div>
              <h2>Set up {s.org}</h2>
              <small>
                Start with your locations, departments and first employee.
              </small>
            </div>
            <div className="actions">
              {action("Settings", () => go("Settings"), Settings, "outline")}
              {action("Add employee", add)}
            </div>
          </section>
        )}
        {admin ? (
          <div className="metrics">
            {metric(
              "Total employees",
              Users,
              "#079578",
              head,
              delta(head - count(offset(d, -30)), "in 30 days"),
              sequence("", 3),
              () =>
                go("Employees", loc === "All locations" ? "" : loc, "Active"),
            )}
            {metric(
              "Present today",
              UserRoundCheck,
              "#4486ea",
              here,
              <>
                <b>
                  {head ? Math.round((1000 * here) / head) / 10 + "%" : "—"}
                </b>{" "}
                attendance
              </>,
              sequence("Present"),
              () =>
                go("Attendance", loc === "All locations" ? "" : loc, "Present"),
            )}
            {metric(
              "On leave",
              CalendarOff,
              "#e99a27",
              on,
              delta(on - count(offset(d, -1), "On leave"), "vs yesterday"),
              sequence("On leave"),
              () =>
                go(
                  "Attendance",
                  loc === "All locations" ? "" : loc,
                  "On leave",
                ),
            )}
            {metric(
              "Pending approvals",
              ClipboardCheck,
              "#8872df",
              queue.length,
              <>
                <b>{queue.filter((r) => r.submitted === d).length} new</b> today
              </>,
              Array.from({ length: 12 }, (_, i) => {
                const day = offset(d, i - 11);
                return s.requests.filter(
                  (r) =>
                    site(emp(r.emp)) &&
                    r.submitted <= day &&
                    (!r.decided || r.decided > day),
                ).length;
              }),
              () => go("Approvals", loc === "All locations" ? "" : loc),
            )}
          </div>
        ) : (
          <div className="panel profile">
            <Person e={mine} />
            {detail(
              "Annual leave",
              remaining(s, mine, d.slice(0, 4)) + " days",
            )}
            {detail("Today", mark(s, mine.id, d))}
            {action(
              "Record time",
              () => open("Attendance record", mine),
              Clock3,
            )}
          </div>
        )}
        <div className="dashgrid">
          <section className="panel trend">
            <div className="panelhead">
              <h2>Attendance overview</h2>
              <label className="select small">
                <select
                  aria-label="Attendance period"
                  value={period}
                  onChange={(e) => T(+e.target.value)}
                >
                  <option value="0">Last 7 days</option>
                  <option value="1">Previous 7 days</option>
                  <option value="2">2 weeks ago</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>
            <div className="legend">
              <i />
              Attendance rate <i />
              Previous 7 days
            </div>
            {week.some((date) => rate(date) != null) ? (
              <Spark
                id="trend"
                full
                color="#009676"
                values={week.map((d) => ({ d, value: rate(d) }))}
                previous={week.map((d) => rate(offset(d, -7)))}
              />
            ) : (
              empty("No attendance recorded for this week.")
            )}
          </section>
          <section className="panel">
            <div className="panelhead">
              <h2>Employee distribution</h2>
              <label className="select small">
                <select
                  aria-label="Group by"
                  value={group}
                  onChange={(e) => U(e.target.value)}
                >
                  <option>Department</option>
                  <option>Location</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>
            {head ? (
              <Donut
                total={head}
                entries={breakdown}
                go={(k) =>
                  admin ? go("Employees", k, "Active") : go("Attendance", k)
                }
              />
            ) : (
              empty("No active employees in this location.")
            )}
          </section>
          <section className="panel approvals">
            <div className="panelhead">
              <h2>
                {admin || manager ? "Pending approvals" : "My requests"}{" "}
                <em>{admin || manager ? queue.length : s.requests.length}</em>
              </h2>
              <button
                className="link"
                onClick={() =>
                  go(
                    admin || manager ? "Approvals" : "Leave & OD",
                    loc === "All locations" ? "" : loc,
                  )
                }
              >
                View all
              </button>
            </div>
            {(admin || manager ? queue : s.requests).slice(0, 5).map((r) => (
              <button className="approval" key={r.id} onClick={() => review(r)}>
                <Person e={emp(r.emp)} sub={emp(r.emp).dept} />
                <span>
                  {r.type}
                  <small>
                    {r.amount
                      ? cash(r.amount)
                      : pretty(r.from, false) +
                        (r.to !== r.from ? " – " + pretty(r.to, false) : "")}
                  </small>
                </span>
                <span className="review">Review</span>
              </button>
            ))}
            {!(admin || manager ? queue : s.requests).length &&
              empty("No requests to review.")}
          </section>
          <section className="panel">
            <div className="panelhead">
              <h2>Upcoming events</h2>
              <button className="link" onClick={() => go("Calendar")}>
                View all
              </button>
            </div>
            {upcoming.slice(0, 4).map((r, i) => (
              <button
                key={r.id}
                className="event"
                onClick={() => open("Event details", r)}
              >
                <span
                  className="daytile"
                  style={{
                    "--tone": ["#00785e", "#7457c2", "#aa6108", "#3673c9"][i],
                  }}
                >
                  {pretty(r.date, false).split(" ")[1]}
                  <b>{+r.date.slice(-2)}</b>
                </span>
                <span>
                  <b>{r.name}</b>
                  <small>
                    {r.date === d
                      ? "Today"
                      : r.date === offset(d, 1)
                        ? "Tomorrow"
                        : pretty(r.date, false)}{" "}
                    ·{" "}
                    {r.time
                      ? r.time +
                        " " +
                        (s.zone === "Asia/Kolkata" ? "IST" : s.zone)
                      : "Holiday"}
                  </small>
                </span>
                <ChevronRight size={17} />
              </button>
            ))}
            {!upcoming.length && empty("No upcoming events.")}
          </section>
        </div>
      </>
    );
  }
  const dt = date || d,
    month = date || d.slice(0, 7);
  const selectedJob = (id) => s.jobs.find((j) => j.id === id);
  const member = (r) => emp(r.emp)?.name;
  const grid = (rows, cols, show, fn, params = {}) => (
    <Grid
      key={page + tab + date + filter}
      {...{
        rows,
        cols,
        show,
        fn,
        filter,
        currency: s.currency,
        scope: workspace,
        title: page + (tab ? " · " + tab : ""),
      }}
      {...params}
    />
  );
  const tabs = (arr) => (
    <div className="tabs">
      {arr.map((v, i) => (
        <button
          key={v}
          className={(tab || arr[0]) === v ? "active" : ""}
          onClick={() => {
            A(v);
            F("");
            D("");
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
  const picker = (type = "date") => (
    <input
      className="picker"
      type={type}
      aria-label={type}
      value={type === "date" ? dt : month}
      onChange={(e) => D(e.target.value)}
    />
  );
  const personnel = () =>
    grid(
      people.filter((e) => !tab || tab === "All" || e.status === tab),
      {
        Employee: "name",
        Department: "dept",
        Location: "location",
        Joined: "start",
        Status: "status",
      },
      view,
      null,
      { person: (r) => r },
    );
  const requestList = (rows) =>
    grid(
      rows,
      {
        Employee: member,
        "Request type": "type",
        From: "from",
        To: "to",
        Amount: (r) => r.amount || null,
        Location: (r) => emp(r.emp)?.location,
        Status: "status",
      },
      review,
      null,
      { person: (r) => emp(r.emp) },
    );
  const openJobs = s.jobs.filter((j) => j.status === "Open");
  const run = s.runs.find((r) => r.month === month);
  const payrollRows =
    run?.rows || (admin && page === "Payroll" ? payroll(s, month) : []);
  const ids = admin ? people : people.filter((e) => e.id === actor.emp);
  const staff = ids.filter((e) => e.status === "Active");
  const events = () =>
    grid(
      [...s.events]
        .filter((r) =>
          tab === "Holidays"
            ? r.type === "Holiday"
            : tab === "History"
              ? r.date < d
              : r.date >= d,
        )
        .sort(order),
      {
        Event: "name",
        Date: "date",
        Time: (r) => r.time || "All day",
        Type: "type",
        Location: "location",
      },
      (r) => open("Event details", r),
    );
  const showTime = (e) => open("Attendance record", e);
  function content() {
    switch (page) {
      case "Employees":
        return (
          <>
            {tabs(["All", "Active", "Onboarding", "Offboarding", "Exited"])}
            {personnel()}
          </>
        );
      case "Approvals":
        return (
          <>
            {tabs(["Pending", "Approved", "Rejected"])}
            {requestList(
              s.requests.filter(
                (r) =>
                  r.status === (tab || "Pending") &&
                  (admin || r.emp !== actor.emp),
              ),
            )}
          </>
        );
      case "Calendar":
        return (
          <>
            {tabs(["Upcoming", "Holidays", "History"])}
            {events()}
          </>
        );
      case "Recruitment":
        return (
          <>
            {tabs(["Job portal", "Applications"])}
            {tab === "Applications" ? (
              grid(
                s.candidates,
                {
                  Applicant: "name",
                  "Job title": (r) => selectedJob(r.role)?.job,
                  Email: "email",
                  Applied: "date",
                  Stage: "status",
                },
                (r) => open("Application", r),
              )
            ) : (
              <div className="jobgrid">
                {s.jobs.map((j) => (
                  <section className="panel job" key={j.id}>
                    <div className="panelhead">
                      <BriefcaseBusiness />
                      <span className="badge">{j.status}</span>
                    </div>
                    <h2>{j.job}</h2>
                    <p>
                      {j.dept} · {j.location}
                    </p>
                    <p>{j.notes}</p>
                    <button
                      className="link"
                      onClick={() => {
                        A("Applications");
                        F(j.job);
                      }}
                    >
                      {s.candidates.filter((c) => c.role === j.id).length}{" "}
                      applications
                    </button>
                    <div className="actions">
                      {j.status === "Open" &&
                        action("Apply", () =>
                          open("Add application", { role: j.id }),
                        )}
                      <button
                        className="outline"
                        onClick={() => open("Change vacancy", j)}
                      >
                        {j.status === "Open" ? "Close" : "Reopen"} job
                      </button>
                    </div>
                  </section>
                ))}
                {!s.jobs.length && empty("Post a job to collect applications.")}
              </div>
            )}
          </>
        );
      case "Onboarding":
      case "Offboarding":
        return grid(
          people.filter((e) => e.status === page),
          {
            Employee: "name",
            Department: "dept",
            Location: "location",
            [page === "Onboarding" ? "Start date" : "Last day"]:
              page === "Onboarding" ? "start" : "end",
            Checklist: (r) => r.checks.length + " of 4",
          },
          (r) => open(page + " checklist", r),
          null,
          { person: (r) => r },
        );
      case "Performance":
        return (
          <>
            {tabs(["Goals", "Reviews"])}
            {tab === "Reviews"
              ? grid(
                  s.reviews,
                  {
                    Employee: member,
                    "Review date": "date",
                    Objective: "goal",
                    Rating: (r) => r.rating + " / 5",
                  },
                  (r) => open("Review details", r),
                  null,
                  { person: (r) => emp(r.emp) },
                )
              : grid(
                  s.goals || [],
                  {
                    Employee: member,
                    Goal: "goal",
                    Due: "date",
                    Progress: (r) => r.progress + "%",
                  },
                  (r) => open("Goal progress", r),
                  null,
                  { person: (r) => emp(r.emp) },
                )}
          </>
        );
      case "Attendance":
        return (
          <>
            {tabs([
              "All",
              "Present",
              "On leave",
              "Absent",
              "Unmarked",
              "Timesheets",
            ])}
            {tab === "Timesheets"
              ? grid(
                  people.flatMap((e) =>
                    Object.entries(s.time)
                      .filter(
                        ([day, row]) => day.startsWith(month) && row[e.id],
                      )
                      .map(([day, row]) => ({
                        emp: e.id,
                        date: day,
                        ...row[e.id],
                        status: mark(s, e.id, day),
                      })),
                  ),
                  {
                    Employee: member,
                    Date: "date",
                    "Check-in": "in",
                    "Check-out": "out",
                    Hours: hours,
                    Status: "status",
                  },
                  (r) => {
                    D(r.date);
                    A("All");
                    open("Attendance record", emp(r.emp), r.date);
                  },
                  null,
                  { person: (r) => emp(r.emp) },
                )
              : grid(
                  people
                    .filter((e) => isActive(e, dt))
                    .map((e) => ({
                      ...e,
                      ...s.time[dt]?.[e.id],
                      status: mark(s, e.id, dt),
                    }))
                    .filter(
                      (r) =>
                        !tab ||
                        tab === "All" ||
                        (tab === "Present"
                          ? present(r.status)
                          : r.status === tab),
                    ),
                  {
                    Employee: "name",
                    Location: "location",
                    "Check-in": "in",
                    "Check-out": "out",
                    Hours: hours,
                    Status: "status",
                  },
                  (r) => showTime(emp(r.id)),
                  null,
                  { person: (r) => r },
                )}
          </>
        );
      case "Leave & OD":
        return (
          <>
            {tabs([
              "All requests",
              "Leave",
              "On duty",
              "Remote work",
              "Balances",
            ])}
            {tab === "Balances"
              ? grid(
                  staff,
                  {
                    Employee: "name",
                    "Annual allowance": "allowance",
                    "Days remaining": (e) => remaining(s, e, d.slice(0, 4)),
                    Year: () => d.slice(0, 4),
                  },
                  view,
                  null,
                  { person: (r) => r },
                )
              : requestList(
                  s.requests.filter(
                    (r) =>
                      !claim(r.type) &&
                      (tab === "Leave"
                        ? leave(r.type)
                        : tab === "On duty"
                          ? r.type === "On duty"
                          : tab === "Remote work"
                            ? r.type.startsWith("Work from")
                            : true),
                  ),
                )}
          </>
        );
      case "Travel & claims":
        return requestList(s.requests.filter((r) => claim(r.type)));
      case "Payroll":
        return (
          <>
            <section className="panel summary">
              {detail("Pay period", month)}
              {detail(
                "Status",
                run ? "Finalized" : admin ? "Draft" : "Awaiting payroll",
              )}
              {detail("Employees", String(payrollRows.length))}
              {detail(
                "Net pay",
                cash(payrollRows.reduce((n, r) => n + r.net, 0)),
              )}
              {!run &&
                admin &&
                action(
                  "Finalize payroll",
                  () => open("Finalize payroll"),
                  CheckCheck,
                )}
            </section>
            <p>
              {run
                ? "Select a record to view and print the payslip."
                : admin
                  ? "Calendar-day proration includes approved unpaid leave. Add incentives and deductions per employee. Review taxes and statutory amounts manually."
                  : "Payslips appear after HR finalizes the pay period."}
            </p>
            {grid(
              payrollRows,
              {
                Employee: "name",
                "Paid days": "paid",
                "Gross pay": "gross",
                Incentives: "bonus",
                Claims: "expense",
                Deductions: "deduction",
                "Net pay": "net",
              },
              (r) => open(run ? "Payslip" : "Salary calculation", r),
            )}
          </>
        );
      case "Documents":
        return grid(
          s.docs,
          {
            Document: "name",
            Employee: member,
            Category: "type",
            Uploaded: "date",
          },
          (r) => open("Document", r),
        );
      case "Reports":
        return (
          <>
            {tabs(["Headcount", "Attendance", "Leave", "Payroll"])}
            {tab === "Payroll"
              ? grid(
                  s.runs.flatMap((r) =>
                    r.rows.map((row) => ({ ...row, month: r.month })),
                  ),
                  {
                    Employee: "name",
                    Period: "month",
                    Gross: "gross",
                    Deductions: "deduction",
                    Net: "net",
                  },
                  (r) => open("Payslip", r),
                )
              : tab === "Leave"
                ? requestList(s.requests.filter((r) => leave(r.type)))
                : grid(
                    s.departments.map((dept) => {
                      const a = people.filter(
                        (e) => e.dept === dept && isActive(e, dt),
                      );
                      return {
                        dept,
                        n: a.length,
                        p: a.filter((e) => present(mark(s, e.id, dt))).length,
                        l: a.filter((e) => mark(s, e.id, dt) === "On leave")
                          .length,
                      };
                    }),
                    {
                      Department: "dept",
                      Employees: "n",
                      ...(tab === "Attendance"
                        ? {
                            Present: "p",
                            "On leave": "l",
                            Other: (r) => r.n - r.p - r.l,
                          }
                        : {
                            Share: (r) =>
                              Math.round(
                                (r.n * 100) /
                                  Math.max(
                                    1,
                                    people.filter((e) => isActive(e, dt))
                                      .length,
                                  ),
                              ) + "%",
                          }),
                    },
                    (r) => go("Employees", r.dept),
                  )}
          </>
        );
      case "Activity log":
        return grid(
          s.log,
          {
            Activity: "action",
            User: "actor",
            ["Time (" + s.zone + ")"]: (r) =>
              new Date(r.when).toLocaleString("en-IN", { timeZone: s.zone }),
          },
          (r) => open("Activity", r),
        );
      case "Settings":
        return (
          <div className="jobgrid">
            <section className="panel job">
              <h2>Organization</h2>
              <p>
                {s.org} · {s.currency} · {s.zone}
              </p>
              <p>{s.locations.join(", ")}</p>
              <p>{s.departments.join(", ")}</p>
              {action(
                "Edit settings",
                () => open("Organization settings"),
                Pencil,
              )}
            </section>
            <section className="panel job">
              <h2>Workspace</h2>
              <p>
                {s.demo
                  ? "Explore with sample records. Live records are stored separately."
                  : "Live workspace. Employee access can be configured from each active profile. Site access is also required."}
              </p>
              {action("Switch workspace", () => open("Workspace"), Layers)}
            </section>
            <section className="panel job">
              <h2>Leave and pay</h2>
              <p>
                Set annual allowances on employee profiles. Leave excludes
                registered holidays and weekly offs. Only unpaid types reduce
                salary. Configure additional leave types and yearly limits.
              </p>
              {line(
                "Leave policies",
                () => open("Leave policies"),
                CalendarCheck,
              )}
              {action(
                "Manage holidays",
                () => go("Calendar", "", "Holidays"),
                CalendarDays,
              )}
            </section>
          </div>
        );
      default:
        return dashboard();
    }
  }
  const commands = [
    ["Add employee", add, UserRoundPlus],
    ["New request", request, ClipboardCheck],
    ["Mark attendance", () => go("Attendance"), Clock3],
    ["Add travel claim", () => open("New claim"), Coins],
    ["Post a job", () => open("Post a job"), BriefcaseBusiness],
    ["Schedule event", () => open("Add event"), CalendarPlus],
    ["Add holiday", () => open("Add holiday"), CalendarDays],
    ["Upload document", () => open("Upload document"), Files],
    ["Run payroll", () => go("Payroll"), Wallet],
  ];
  const tools = {
    Dashboard: (
      <>
        {selector}
        {admin
          ? action("Quick actions", quick)
          : action("New request", request)}
      </>
    ),
    Employees: action("Add employee", add),
    Onboarding: action("Add employee", add),
    Offboarding: action("Start exit", () => open("Start exit")),
    Calendar:
      admin &&
      action(tab === "Holidays" ? "Add holiday" : "Add event", () =>
        open(tab === "Holidays" ? "Add holiday" : "Add event"),
      ),
    Recruitment: (
      <>
        {!s.demo && (
          <a
            className="outline"
            href={"/?careers=" + workspace}
            target="_blank"
            rel="noreferrer"
          >
            Careers page
          </a>
        )}
        {tab === "Applications"
          ? action("Add application", () => open("Add application"))
          : action("Post a job", () => open("Post a job"))}
      </>
    ),
    Attendance: (
      <>
        {picker(tab === "Timesheets" ? "month" : "date")}
        {tab !== "Timesheets" &&
          (admin
            ? action("Mark attendance", () => open("Mark attendance"))
            : action("My time", () => showTime(mine), Clock3))}
      </>
    ),
    "Leave & OD": action("New request", request),
    "Travel & claims": action("New claim", () => open("New claim")),
    Performance:
      admin &&
      action(tab === "Reviews" ? "New review" : "Add goal", () =>
        open(tab === "Reviews" ? "New review" : "Add goal"),
      ),
    Payroll: picker("month"),
    Documents:
      admin && action("Upload document", () => open("Upload document")),
    Reports: tab === "Attendance" && picker(),
  };
  function panel() {
    const { name: n, item: r, other } = box;
    const field = (
      key,
      label,
      type = "text",
      value = "",
      optional = false,
    ) => ({ key, label, type, value, optional });
    const opts = (list) => list.map((e) => [e.id, e.name + " · " + e.code]);
    const who = field("emp", "Employee", opts(staff), r.emp || mine?.id || "");
    const when = field("date", "Date", "date", d);
    const note = field("notes", "Notes", "textarea", "", true);
    const jobFields = (e) => [
      field("job", "Job title", "text", e.job),
      field("dept", "Department", s.departments, e.dept),
      field("location", "Location", s.locations, e.location),
    ];
    const form = (fields, label, cmd, extra = {}, next) => (
      <Form
        fields={fields}
        label={label}
        busy={busy}
        close={close}
        onChange={(k, v) => {
          if (k === "type") C(v);
        }}
        submit={(p) => save(cmd, { ...p, ...extra }, label + " · saved", next)}
      />
    );
    const confirm = (text, label, fn) => (
      <>
        <p>{text}</p>
        <footer>
          <button className="outline" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={busy} onClick={fn}>
            {busy ? "Saving…" : label}
          </button>
        </footer>
      </>
    );
    const clockFields = (t) => [
      field(
        "status",
        "Attendance",
        marks,
        marks.includes(t.status) ? t.status : "Present",
      ),
      field("in", "Check-in", "time", t.in, true),
      field("out", "Check-out", "time", t.out, true),
    ];
    switch (n) {
      case "Search": {
        const has = (a) => a.toLowerCase().includes(q.toLowerCase());
        return (
          <>
            <input
              autoFocus
              ref={search}
              type="search"
              aria-label="Search"
              placeholder="Search employees, pages or actions"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            {buttons
              .filter(([v]) => has(v))
              .slice(0, 4)
              .map(([v, Icon]) => line(v, () => go(v), Icon))}
            {admin &&
              commands
                .filter(([v]) => has(v))
                .slice(0, 3)
                .map((v) => line(...v))}
            {people
              .filter((e) => has(e.name + " " + e.code + " " + e.dept))
              .slice(0, 10)
              .map((e) => (
                <button key={e.id} className="line" onClick={() => view(e)}>
                  <Person e={e} />
                </button>
              ))}
            {!people.some((e) => has(e.name + " " + e.code + " " + e.dept)) &&
              !buttons.some(([v]) => has(v)) &&
              !commands.some(([v]) => has(v)) &&
              empty("No matches. Try another name.")}
          </>
        );
      }
      case "Workspace":
        return (
          <>
            <p>
              {s.demo
                ? "Explore fictional records in your sample workspace. Create a separate organization to use your own data."
                : "Each organization has independent employee records, requests and payroll."}
            </p>
            {payload.orgs.map((o) =>
              line(o.name, () => switchOrg(o.id), Building2),
            )}
            {line(
              "Create organization",
              () => open("Create organization"),
              Plus,
            )}
            {!s.demo &&
              line(
                "Explore sample workspace",
                () => switchOrg("sample"),
                Database,
              )}
            {!s.demo && admin && (
              <>
                <p>
                  Only people with site access can use these links. Employee
                  access also requires an active role and a matching sign-in
                  email.
                </p>
                {line(
                  "Copy employee sign-in link",
                  () => copyURL("org"),
                  Users,
                )}
                {line(
                  "Copy careers link",
                  () => copyURL("careers"),
                  BriefcaseBusiness,
                )}
              </>
            )}
          </>
        );
      case "Create organization":
        return form(
          [
            field("name", "Organization name"),
            field("location", "First work location"),
            field("dept", "First department"),
            field("zone", "Time zone", zones, "Asia/Kolkata"),
            field(
              "currency",
              "Payroll currency",
              [
                "INR",
                "USD",
                "GBP",
                "EUR",
                "SGD",
                "AED",
                "AUD",
                "CAD",
                "JPY",
                "KES",
                "TZS",
                "ZAR",
                "SAR",
                "PHP",
                "MXN",
                "BRL",
                "CHF",
                "NZD",
              ],
              "INR",
            ),
          ],
          "Create organization",
          "create",
        );
      case "Account":
        return (
          <>
            <Person e={actor} sub={actor.role} />
            {admin && line("Workspace", () => open("Workspace"), Layers)}
            {admin && line("Settings", () => go("Settings"), Settings)}
            {mine && line("My profile", () => view(mine), Contact)}
          </>
        );
      case "Quick actions":
        return commands.map((v) => line(...v));
      case "Notifications":
        return (
          <>
            {pending.map((r) =>
              line(member(r) + " · " + r.type, () => review(r), ClipboardCheck),
            )}
            {upcoming
              .slice(0, 5)
              .map((r) =>
                line(
                  pretty(r.date, false) + " · " + r.name,
                  () => open("Event details", r),
                  CalendarDays,
                ),
              )}
            {!pending.length &&
              !upcoming.length &&
              empty("You’re all caught up.")}
          </>
        );
      case "Add employee":
      case "Edit employee":
      case "Hire applicant": {
        const editing = n === "Edit employee",
          candidate = n === "Hire applicant";
        return form(
          [
            field("name", "Full name", "text", r.name),
            field("email", "Work email", "email", r.email),
            field("phone", "Phone", "tel", r.phone, true),
            ...jobFields(candidate ? selectedJob(r.role) : r),
            field(
              "manager",
              "Reporting manager",
              opts(staff.filter((x) => x.id !== r.id)),
              r.manager,
              true,
            ),
            ...(editing ? [] : [field("start", "Joining date", "date", d)]),
            field(
              "salary",
              "Monthly gross salary (" + s.currency + ")",
              "number",
              r.salary,
            ),
            field(
              "allowance",
              "Annual leave (days)",
              "number",
              r.allowance ?? 18,
            ),
          ],
          editing ? "Save employee" : "Start onboarding",
          "person",
          editing ? { emp: r.id } : candidate ? { candidate: r.id } : {},
          () => go(editing ? "Employees" : "Onboarding"),
        );
      }
      case "Employee profile":
        return (
          <>
            <div className="hero">
              <Face e={r} size={60} />
              <div>
                <h2>{r.name}</h2>
                <small>
                  {r.code} · {r.job}
                </small>
              </div>
            </div>
            {detail("Department", r.dept)}
            {detail("Location", r.location)}
            {detail("Status", r.status)}
            {detail("Joined", pretty(r.start))}
            {r.end && detail("Last day", pretty(r.end))}
            {detail("Manager", emp(r.manager)?.name)}
            {r.email && detail("Email", r.email)}
            {r.phone && detail("Phone", r.phone)}
            {r.salary && detail("Monthly gross", cash(r.salary))}
            {r.allowance != null &&
              detail(
                "Annual leave left",
                remaining(s, r, d.slice(0, 4)) + " days",
              )}
            {admin && r.status !== "Exited" && (
              <>
                {line("Edit employee", () => open("Edit employee", r), Pencil)}
                {checklists[r.status] ? (
                  line(
                    r.status + " checklist",
                    () => open(r.status + " checklist", r),
                    CheckCheck,
                  )
                ) : (
                  <>
                    {line(
                      "New request",
                      () => open("New request", { emp: r.id }),
                      CalendarPlus,
                    )}
                    {!s.demo &&
                      line(
                        "Access · " + (r.role || "No access"),
                        () => open("Employee access", r),
                        ShieldCheck,
                      )}
                    {line(
                      "Start exit",
                      () => open("Start exit", { emp: r.id }),
                      Contact,
                    )}
                  </>
                )}
                {line(
                  "Upload document",
                  () => open("Upload document", { emp: r.id }),
                  Files,
                )}
              </>
            )}
          </>
        );
      case "Employee access":
        return (
          <>
            <p>
              {r.email} must also have access to the site. Managers can view
              team attendance and decide direct reports’ requests. Transfers
              require HR.
            </p>
            {form(
              [
                field(
                  "role",
                  "Role",
                  ["No access", "Employee", "Manager"],
                  r.role || "No access",
                ),
              ],
              "Save access",
              "access",
              { emp: r.id },
            )}
          </>
        );
      case "Start exit":
        return (
          <>
            <p>
              Starting offboarding revokes employee access. Reassign direct
              reports and resolve pending requests first.
            </p>
            {form(
              [who, field("end", "Last working day", "date", d)],
              "Start offboarding",
              "exit",
              {},
              () => go("Offboarding"),
            )}
          </>
        );
      case "Onboarding checklist":
      case "Offboarding checklist":
        return (
          <>
            <Person e={r} />
            <p>
              {r.status === "Onboarding"
                ? "Joining " + pretty(r.start)
                : "Last day " + pretty(r.end)}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(
                  "check",
                  {
                    emp: r.id,
                    checks: new FormData(e.target).getAll("task"),
                    finish: e.nativeEvent.submitter.value === "yes",
                  },
                  "Checklist saved",
                );
              }}
            >
              {checklists[r.status].map((x) => (
                <label key={x} className="task">
                  <input
                    type="checkbox"
                    name="task"
                    value={x}
                    defaultChecked={r.checks.includes(x)}
                  />
                  {x}
                </label>
              ))}
              <footer>
                <button disabled={busy} className="outline">
                  Save progress
                </button>
                <button className="primary" disabled={busy} value="yes">
                  {r.status === "Onboarding"
                    ? "Activate employee"
                    : "Complete exit"}
                </button>
              </footer>
            </form>
          </>
        );
      case "Post a job":
        return form(
          [...jobFields({}), field("notes", "Job description", "textarea")],
          "Post job",
          "job",
        );
      case "Change vacancy":
        return confirm(
          r.job + " · " + r.location,
          r.status === "Open" ? "Close job" : "Reopen job",
          () => save("toggleJob", { id: r.id }),
        );
      case "Add application":
        return openJobs.length
          ? form(
              [
                field(
                  "role",
                  "Job",
                  openJobs.map((j) => [j.id, j.job + " · " + j.location]),
                  r.role,
                ),
                field("name", "Applicant name"),
                field("email", "Email", "email"),
                field(
                  "notes",
                  "Experience or résumé link",
                  "textarea",
                  "",
                  true,
                ),
              ],
              "Submit application",
              "candidate",
              {},
              () => go("Recruitment", "", "Applications"),
            )
          : empty("Post an open job first.");
      case "Application":
        return (
          <>
            <h2>{r.name}</h2>
            {detail("Position", selectedJob(r.role).job)}
            {detail("Email", r.email)}
            {detail("Applied", pretty(r.date))}
            {detail("Experience", r.notes)}
            {detail("Stage", r.status)}
            {r.status === "Offer" &&
              line(
                "Hire applicant",
                () => open("Hire applicant", r),
                UserRoundPlus,
              )}
            {r.status !== "Hired" &&
              form(
                [
                  field(
                    "status",
                    "Application stage",
                    stages.filter((v) => v !== "Hired"),
                    r.status,
                  ),
                ],
                "Save stage",
                "stage",
                { id: r.id },
              )}
          </>
        );
      case "Add event":
      case "Add holiday":
        return form(
          [
            field("name", n === "Add holiday" ? "Holiday name" : "Event name"),
            when,
            ...(n === "Add holiday"
              ? []
              : [
                  field("time", "Time (" + s.zone + ")", "time", "10:00"),
                  field("type", "Category", [
                    "Meeting",
                    "Training",
                    "Onboarding",
                    "Payroll",
                    "Other",
                  ]),
                ]),
            field(
              "location",
              "Location",
              ["All locations", ...s.locations],
              "All locations",
            ),
            note,
          ],
          "Save to calendar",
          "event",
          n === "Add holiday" ? { type: "Holiday" } : {},
        );
      case "Event details":
        return (
          <>
            <h2>{r.name}</h2>
            {detail(
              "When",
              pretty(r.date) +
                " · " +
                (r.time
                  ? r.time + " " + (s.zone === "Asia/Kolkata" ? "IST" : s.zone)
                  : "All day"),
            )}
            {detail("Category", r.type)}
            {detail("Location", r.location)}
            <p>{r.notes}</p>
            {admin &&
              line("Remove event", () => open("Remove event", r), Trash2)}
          </>
        );
      case "Remove event":
        return confirm(
          "Remove " + r.name + " from the calendar?",
          "Remove",
          () => save("removeEvent", { id: r.id }),
        );
      case "New request":
      case "New claim": {
        const t =
          choice ||
          (n === "New claim"
            ? "Travel claim"
            : tab === "On duty"
              ? "On duty"
              : tab === "Remote work"
                ? "Work from anywhere"
                : "Annual leave");
        const options =
          n === "New claim"
            ? types.filter(claim)
            : [
                ...types.filter((x) => !claim(x)),
                ...s.policies.map((x) => x.name),
              ];
        return form(
          [
            who,
            field("type", "Request type", options, t),
            field("from", "From", "date", d),
            ...(["Attendance correction", "Expense", "Site transfer"].includes(
              t,
            )
              ? []
              : [field("to", "To", "date", d)]),
            ...(claim(t)
              ? [field("amount", "Claim amount (" + s.currency + ")", "number")]
              : []),
            ...(["Travel claim", "Work from anywhere", "On duty"].includes(t)
              ? [
                  field(
                    "place",
                    t === "Travel claim" ? "Travel route" : "Work location",
                  ),
                ]
              : []),
            ...(t === "Site transfer"
              ? [field("target", "New site", s.locations)]
              : []),
            field("reason", "Reason or details", "textarea"),
          ],
          "Submit request",
          "request",
          {},
          () => go(claim(t) ? "Travel & claims" : "Leave & OD"),
        );
      }
      case "Request details":
        return (
          <>
            <Person e={emp(r.emp)} />
            {detail("Request", r.type)}
            {detail("Status", r.status)}
            {detail("Submitted", pretty(r.submitted))}
            {detail(
              "Dates",
              pretty(r.from) + (r.to !== r.from ? " – " + pretty(r.to) : ""),
            )}
            {leave(r.type) &&
              detail("Leave days", String(duration(s, r.emp, r.from, r.to)))}
            {r.amount > 0 && detail("Amount", cash(r.amount))}
            {r.place && detail("Location / route", r.place)}
            {r.target &&
              r.type === "Site transfer" &&
              detail("New site", r.target)}
            {detail("Reason", r.reason)}
            {r.decision && detail("Decision by", r.decision)}
            {r.note && detail("Comment", r.note)}
            {r.status === "Pending" &&
              (admin ||
                (manager &&
                  r.emp !== actor.emp &&
                  r.type !== "Site transfer")) &&
              form(
                [
                  field("status", "Decision", ["Approved", "Rejected"]),
                  field("note", "Comment", "textarea", "", true),
                ],
                "Confirm decision",
                "decision",
                { id: r.id, emp: r.emp },
              )}
          </>
        );
      case "Mark attendance":
        return form(
          [who, field("date", "Date", "date", dt), ...clockFields({})],
          "Save attendance",
          "mark",
        );
      case "Attendance record": {
        const day = other || dt,
          rec = s.time[day]?.[r.id] || {};
        return (
          <>
            <Person e={r} />
            {detail("Date", pretty(day))}
            {detail("Status", mark(s, r.id, day))}
            {detail("Time", (rec.in || "—") + " – " + (rec.out || "—"))}
            {detail("Hours", hours(rec))}
            {day === d &&
              (admin || mine?.id === r.id) &&
              !rec.out &&
              action(
                rec.in ? "Clock out" : "Clock in",
                () => save("punch", { emp: r.id }, "Time recorded"),
                Clock3,
              )}
            {admin &&
              form(clockFields(rec), "Save attendance", "mark", {
                emp: r.id,
                date: day,
              })}
          </>
        );
      }
      case "Add goal":
        return form(
          [
            who,
            field("goal", "Objective", "textarea"),
            field("date", "Due date", "date"),
          ],
          "Assign goal",
          "goal",
        );
      case "Goal progress":
        return (
          <>
            <Person e={emp(r.emp)} />
            <p>{r.goal}</p>
            {detail("Due", pretty(r.date))}
            {admin
              ? form(
                  [field("progress", "Progress (%)", "number", r.progress)],
                  "Update progress",
                  "progress",
                  { id: r.id },
                )
              : detail("Progress", r.progress + "%")}
          </>
        );
      case "New review":
        return form(
          [
            who,
            when,
            field("goal", "Objective"),
            field("rating", "Rating (out of 5)", ["1", "2", "3", "4", "5"]),
            field("notes", "Feedback and actions", "textarea"),
          ],
          "Save review",
          "review",
        );
      case "Review details":
        return (
          <>
            <Person e={emp(r.emp)} />
            {detail("Reviewed", pretty(r.date))}
            {detail("Objective", r.goal)}
            {detail("Rating", r.rating + " / 5")}
            <p>{r.notes}</p>
          </>
        );
      case "Upload document":
        return (
          <>
            <p>
              PDF, PNG, JPG or DOCX up to 5 MB. The employee can download this
              file.
            </p>
            {form(
              [
                field("emp", "Employee", opts(people), r.emp),
                field("type", "Category", [
                  "Joining",
                  "Offer",
                  "Payslip",
                  "Travel receipt",
                  "Policy",
                  "Exit",
                  "Other",
                ]),
                field("file", "File", "file"),
              ],
              "Upload document",
              "upload",
            )}
          </>
        );
      case "Document":
        return (
          <>
            <h2>{r.name}</h2>
            {detail("Employee", member(r))}
            {detail("Type", r.type)}
            <a
              className="primary"
              href={endpoint(mode) + "&file=" + r.id}
              download
            >
              Download file
            </a>
          </>
        );
      case "Salary calculation":
      case "Payslip":
        return (
          <>
            <h2>
              {s.org} · {r.month || month}
            </h2>
            <p>
              {r.name} · {r.code} · {r.job}
            </p>
            {detail("Paid days", r.paid + " of " + r.total)}
            {detail("Unpaid leave", String(r.unpaid))}
            {detail("Gross", cash(r.gross))}
            {detail("Claims", cash(r.expense))}
            {detail("Incentives", cash(r.bonus))}
            {detail("Deductions", cash(r.deduction))}
            {detail("Net pay", cash(r.net))}
            {n === "Payslip"
              ? action("Print / Save PDF", () => window.print(), Printer)
              : form(
                  [
                    field(
                      "bonus",
                      "Incentives (" + s.currency + ")",
                      "number",
                      r.bonus,
                    ),
                    field(
                      "deduction",
                      "Total deductions (" + s.currency + ")",
                      "number",
                      r.deduction,
                    ),
                  ],
                  "Save adjustments",
                  "adjust",
                  { month, emp: r.emp },
                )}
          </>
        );
      case "Finalize payroll":
        return confirm(
          "Lock " +
            month +
            " for " +
            payrollRows.length +
            " employees and issue payslips? Verify all adjustments and statutory deductions first. This cannot be undone. No payment will be sent.",
          "Finalize and issue",
          () =>
            save(
              "finalize",
              { month },
              "Payroll finalized. Payslips are ready.",
            ),
        );
      case "Leave policies":
        return (
          <>
            {action("Add leave type", () => open("Add leave type"))}
            {types
              .filter(leave)
              .map((x) =>
                detail(
                  x,
                  x === "Annual leave"
                    ? "Per employee"
                    : x === "Unpaid leave"
                      ? "Unpaid"
                      : "Paid",
                ),
              )}
            {s.policies.map((x) =>
              detail(
                x.name,
                x.pay + (x.limit ? " · " + x.limit + " days / year" : ""),
              ),
            )}
          </>
        );
      case "Add leave type":
        return form(
          [
            field("name", "Leave name"),
            field("pay", "Pay treatment", ["Paid", "Unpaid"]),
            field("limit", "Yearly limit in days", "number", "", true),
          ],
          "Add leave type",
          "policy",
          {},
          () => open("Leave policies"),
        );
      case "Organization settings":
        return form(
          [
            field("org", "Organization name", "text", s.org),
            field("locations", "Add a location", "text", "", true),
            field("departments", "Add a department", "text", "", true),
          ],
          "Save settings",
          "settings",
        );
      case "Activity":
        return (
          <>
            <p>{r.action}</p>
            {detail("User", r.actor)}
            {detail(
              "Time",
              new Date(r.when).toLocaleString("en-IN", { timeZone: s.zone }),
            )}
          </>
        );
    }
  }
  return (
    <div
      className={["app", mini ? "mini" : "", mobile ? "mobile" : ""].join(" ")}
    >
      {mobile && (
        <button
          className="veil"
          aria-label="Close menu"
          onClick={() => V(false)}
        />
      )}
      <aside>
        <button className="brand" onClick={() => go("Dashboard")}>
          <img width="36" height="36" src="/favicon.svg" alt="" />
          <span>People<b>Arc</b></span>
        </button>
        <nav>
          {groups.map(
            ([label, ...links]) =>
              links.some(([n]) => buttons.some(([v]) => v === n)) && (
                <div key={label}>
                  <h4>{label}</h4>
                  {links.map(
                    ([v, Icon]) =>
                      buttons.some(([n]) => n === v) && (
                        <button
                          key={v}
                          title={v}
                          aria-label={v}
                          className={page === v ? "current" : ""}
                          onClick={() => go(v)}
                        >
                          <Icon size={19} />
                          <span>{v}</span>
                          {v === "Approvals" && pending.length > 0 && (
                            <em>{pending.length}</em>
                          )}
                        </button>
                      ),
                  )}
                </div>
              ),
          )}
        </nav>
        <button className="org" onClick={() => open("Workspace")}>
          <Building2 />
          <span>
            <b>{s.org}</b>
            <small>{s.demo ? "Sample workspace" : "Live workspace"}</small>
          </span>
          <ChevronDown size={15} />
        </button>
      </aside>
      <div className="body">
        <header>
          <button
            aria-label="Toggle navigation"
            className="icon desktop"
            onClick={() => M(!mini)}
          >
            <PanelLeft />
          </button>
          <button
            aria-label="Open navigation"
            className="icon phone"
            onClick={() => V(true)}
          >
            <Menu />
          </button>
          <div className="divider" />
          <button className="search" onClick={() => open("Search")}>
            <Search size={18} />
            <span>Search employees, actions...</span>
            <kbd>⌘ K</kbd>
          </button>
          {admin && (
            <button className="mode" onClick={() => open("Workspace")}>
              <i />
              {s.demo ? "Sample data" : "Live data"}
            </button>
          )}
          <button
            className="bell icon"
            aria-label="Notifications"
            onClick={() => open("Notifications")}
          >
            <Bell />
            {!!pending.length && <i />}
          </button>
          <div className="divider" />
          <button className="account" onClick={() => open("Account")}>
            <Face e={{ ...actor, photo: s.demo ? 6 : null }} size={37} />
            <span>
              <b>{actor.name}</b>
              <small>{actor.role}</small>
            </span>
            <ChevronDown size={16} />
          </button>
        </header>
        <main>
          <div className="heading">
            <div>
              <h1>{title}</h1>
              <span>
                <CalendarDays size={16} />
                {strDate(d).toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </span>
            </div>
            <div className="actions">{tools[page]}</div>
          </div>
          {content()}
        </main>
      </div>
      <div className="bottom">
        {buttons.slice(0, 4).map(([n, Icon]) => (
          <button
            key={n}
            className={page === n ? "current" : ""}
            onClick={() => go(n)}
          >
            <Icon />
            {n === "Leave & OD" ? "Leave" : n}
          </button>
        ))}
        <button onClick={() => V(true)}>
          <Ellipsis />
          More
        </button>
      </div>
      {box && (
        <Modal
          key={box.name}
          title={box.name}
          busy={busy}
          close={close}
          issue={issue}
        >
          {panel()}
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          <Check />
          {toast}
        </div>
      )}
    </div>
  );
}
