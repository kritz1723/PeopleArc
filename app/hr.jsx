"use client";
import React, {
  useState as state,
  useEffect,
  useEffectEvent,
  useSyncExternalStore,
} from "react";
import {
  Palette,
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
  Plus,
  MapPin,
  PanelLeft,
  Menu,
  Check,
  Clock3,
  ClipboardCheck,
  CalendarOff,
  UserRoundCheck,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Target,
  History,
  Building2,
  Ellipsis,
  Printer,
  Pencil,
  CalendarCheck,
  Inbox,
  CalendarPlus,
  Coins,
  CheckCheck,
  Contact,
  Database,
  Layers,
  Trash2,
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
  leaveByYear,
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
  stages,
} from "./model.mjs";
import Grid from "./grid";
import { Form, Modal } from "./form";
import Attendance from "./attendance";
import { useTheme, Appearance, Journey, BrandMark } from "./appearance";
import { canReview, dayStats } from "./insights.mjs";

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
    ["Offboarding", Contact],
    ["Performance", Target],
  ],
  [
    "Time & pay",
    ["Attendance", Clock3],
    ["Leave & OD", CalendarClock],
    ["Travel & claims", Coins],
    ["Payroll", Wallet],
  ],
  [
    "Administration",
    ["Documents", Files],
    ["Reports", ChartNoAxesCombined],
    ["Activity log", History],
    ["Settings", Settings],
  ],
];
const nav = groups.flatMap((g) => g.slice(1));
const detail = (label, value) => (
  <div className="detail" key={label}>
    <span>{label}</span>
    <strong>{value === "" || value == null ? "—" : value}</strong>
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
function subscribeToHistory(callback) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}
export default function HR() {
  const [theme, choose] = useTheme();
  const [workspace, R] = state("sample");
  const query = useSyncExternalStore(
    subscribeToHistory,
    () => location.search,
    () => "",
  );
  const careers = new URLSearchParams(query).get("careers");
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
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => N(""), 3500);
    return () => clearTimeout(timeout);
  }, [toast, N]);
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
      (r) => r.status === "Pending" && canReview(actor, emp(r.emp), r),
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
  const shortcuts = (
    admin
      ? ["Dashboard", "Approvals", "Employees", "Calendar"]
      : manager
        ? ["Dashboard", "Approvals", "Attendance", "Leave & OD"]
        : ["Dashboard", "Attendance", "Leave & OD", "Payroll"]
  ).map((name) => nav.find(([n]) => n === name));
  const cash = (n) => money(n, s?.currency);
  const endpoint = (k) =>
    "/api/hr?mode=hr" + (k === "sample" ? "" : "&org=" + encodeURIComponent(k));
  function switchOrg(k) {
    go("Dashboard");
    history.replaceState({}, "", location.pathname);
    L("All locations");
    T(0);
    E("");
    P(null);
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
  async function load(key, signal) {
    try {
      const response = await fetch(endpoint(key), {
        cache: "no-store",
        signal,
      });
      const v = await response.json();
      if (v.error) throw Error(v.error);
      if (signal?.aborted) return;
      E("");
      P(v);
      R(key);
      localStorage.setItem("hr-mode", key);
    } catch (x) {
      if (!signal?.aborted) E(x.message || "Could not load the workspace.");
    }
  }
  function notify(txt) {
    N({ text: txt });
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
    const url = "#" + encodeURIComponent(n);
    history[location.hash === url ? "replaceState" : "pushState"](
      { f, a, dt },
      "",
      url,
    );
  }
  const initialize = useEffectEvent((signal) => {
    const params = new URLSearchParams(location.search);
    if (params.get("careers")) return;
    const k = params.get("org") || localStorage.getItem("hr-mode");
    load(k && k !== "live" ? k : "sample", signal);
  });
  const keyboard = useEffectEvent((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k" && !careers && !box) {
      e.preventDefault();
      open("Search");
    }
  });
  useEffect(() => {
    const controller = new AbortController();
    initialize(controller.signal);
    function key(e) {
      keyboard(e);
    }
    window.addEventListener("keydown", key);
    return () => {
      controller.abort();
      window.removeEventListener("keydown", key);
    };
  }, []);
  const restore = useEffectEvent(() => {
    const n =
      buttons.find(
        ([v]) => "#" + encodeURIComponent(v) === location.hash,
      )?.[0] || "Dashboard";
    if (buttons.some(([v]) => v === n)) {
      G(n);
      const saved = history.state || {};
      F(saved.f || "");
      A(saved.a || "");
      D(saved.dt || "");
      close();
      V(false);
    }
  });
  const role = actor?.role;
  useEffect(() => {
    if (!role) return;
    function hash() {
      restore();
    }
    hash();
    window.addEventListener("popstate", hash);
    return () => window.removeEventListener("popstate", hash);
  }, [role]);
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
  if (careers) return <Careers key={careers} id={careers} />;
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
  const selected = people.filter(site);
  const scoped = loc === "All locations" ? {} : { Location: loc };
  const queue = (
    admin || manager ? pending : s.requests.filter((r) => r.emp === actor.emp)
  ).filter((r) => site(emp(r.emp)));
  const allUpcoming = s.events.filter((r) => r.date >= d).sort(order);
  const upcoming = allUpcoming.filter(
    (r) => site(r) || r.location === "All locations",
  );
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
    const { active, here, on, rate } = dayStats(s, selected, d);
    const head = active.length;
    const week = Array.from({ length: 7 }, (_, i) =>
      offset(d, i - 6 - period * 7),
    );
    const rates = (dates) =>
      dates.map((day) => dayStats(s, selected, day).rate);
    const current = rates(week),
      previous = rates(week.map((day) => offset(day, -7)));
    const breakdown = Object.entries(
      Object.groupBy(active, (e) =>
        group === "Department" ? e.dept : e.location,
      ),
    ).sort((a, b) => b[1].length - a[1].length);
    const change =
      head - selected.filter((e) => isActive(e, offset(d, -30))).length;
    const metric = (label, Icon, n, desc, fn) => (
      <button className="stat" onClick={fn}>
        <span>
          <Icon size={17} />
          {label}
        </span>
        <strong>{n}</strong>
        <small>{desc}</small>
      </button>
    );
    const approvalPage = admin || manager;
    const allRequests = () =>
      approvalPage
        ? go("Approvals", scoped)
        : go("Leave & OD", scoped, "My requests");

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
          <div className="panel stats">
            {metric(
              "Employees",
              Users,
              head,
              (change > 0 ? "+" : "") + change + " in 30 days",
              () => go("Employees", scoped, "Active"),
            )}
            {metric(
              "Present today",
              UserRoundCheck,
              rate === null ? "—" : here,
              rate === null ? "No records yet" : rate + "% attendance",
              () => go("Attendance", scoped, "Present"),
            )}
            {metric("On leave", CalendarOff, on, "Today", () =>
              go("Attendance", scoped, "On leave"),
            )}
            {metric(
              "Approvals",
              ClipboardCheck,
              queue.length,
              queue.length ? "Awaiting review" : "All caught up",
              allRequests,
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
            {[...current, ...previous].some(Number.isFinite) ? (
              <Attendance
                key={period + loc}
                week={week}
                current={current}
                previous={previous}
                select={(day) => go("Attendance", scoped, "All", day)}
              />
            ) : (
              empty("No attendance recorded in either week.")
            )}
          </section>
          <section className="panel approvals">
            <div className="panelhead">
              <h2>
                {approvalPage ? "Pending approvals" : "My requests"}{" "}
                <em>{queue.length}</em>
              </h2>
              <button className="link" onClick={allRequests}>
                View all
              </button>
            </div>
            {queue.slice(0, 4).map((r) => (
              <button className="approval" key={r.id} onClick={() => review(r)}>
                {approvalPage ? (
                  <Person e={emp(r.emp)} sub={r.type} />
                ) : (
                  <b>{r.type}</b>
                )}
                <span className="when">
                  {r.amount
                    ? cash(r.amount)
                    : pretty(r.from, false) +
                      (r.to !== r.from ? " – " + pretty(r.to, false) : "")}
                  {!approvalPage && <small>{r.status}</small>}
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
            {!queue.length &&
              empty(
                approvalPage ? "No pending approvals." : "No requests yet.",
              )}
          </section>
          {(admin || manager) && (
            <section className="panel distribution">
              <div className="panelhead">
                <h2>{manager ? "Team size" : "Headcount"}</h2>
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
              {breakdown.map(([key, list]) => (
                <button
                  className="dept"
                  key={key}
                  onClick={() =>
                    go(
                      admin ? "Employees" : "Attendance",
                      { ...scoped, [group]: key },
                      admin ? "Active" : "All",
                    )
                  }
                >
                  <span>{key}</span>
                  <span className="track">
                    <i style={{ width: (100 * list.length) / head + "%" }} />
                  </span>
                  <b>{list.length}</b>
                  <small>{Math.round((100 * list.length) / head)}%</small>
                </button>
              ))}
              {!head && empty("No active employees in this location.")}
            </section>
          )}
          <section className="panel events">
            <div className="panelhead">
              <h2>Upcoming events</h2>
              <button
                className="link"
                onClick={() =>
                  go(
                    "Calendar",
                    scoped.Location ? { Location: [loc, "All locations"] } : {},
                  )
                }
              >
                View all
              </button>
            </div>
            {upcoming.slice(0, 4).map((r) => (
              <button
                key={r.id}
                className="event"
                onClick={() => open("Event details", r)}
              >
                <span className="daytile">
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
                      : r.type}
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
      key={JSON.stringify([
        page,
        tab,
        date,
        typeof filter === "string" ? filter : "",
      ])}
      setExact={(f) => {
        F(f);
        history.replaceState({ ...history.state, f }, "");
      }}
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
      {arr.map((v) => (
        <button
          key={v}
          className={(tab || arr[0]) === v ? "active" : ""}
          onClick={() => {
            const keepScope =
              typeof filter === "object" &&
              page !== "Recruitment" &&
              !(page === "Leave & OD" && v === "Balances") &&
              !(page === "Attendance" && v === "Timesheets");
            go(
              page,
              keepScope ? filter : "",
              v,
              page === "Attendance" &&
                v !== "Timesheets" &&
                tab !== "Timesheets"
                ? date
                : "",
            );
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
      onChange={(e) => {
        D(e.target.value);
        history.replaceState({ ...history.state, dt: e.target.value }, "");
      }}
    />
  );
  const personnel = () =>
    grid(
      people.filter((e) =>
        tab === "Active"
          ? isActive(e, dt)
          : !tab || tab === "All" || e.status === tab,
      ),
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
                  canReview(actor, emp(r.emp), r),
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
                null,
                { vacancyName: (id) => selectedJob(id)?.job },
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
                        go("Recruitment", { Vacancy: j.id }, "Applications");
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
                    Department: "dept",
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
              ...(admin ? ["All requests"] : ["My requests"]),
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
                  s.requests.filter((r) =>
                    !admin && (!tab || tab === "My requests")
                      ? r.emp === actor.emp
                      : !claim(r.type) &&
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
                    (r) =>
                      go("Employees", { Department: r.dept }, "Active", dt),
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
      case "Appearance":
        return <Appearance theme={theme} choose={choose} />;
      case "Search": {
        const has = (a) => a.toLowerCase().includes(q.toLowerCase());
        return (
          <>
            <input
              autoFocus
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
            {allUpcoming
              .slice(0, 5)
              .map((r) =>
                line(
                  pretty(r.date, false) + " · " + r.name,
                  () => open("Event details", r),
                  CalendarDays,
                ),
              )}
            {!pending.length &&
              !allUpcoming.length &&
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
            <Journey employee={r} />
            {detail("Department", r.dept)}
            {detail("Location", r.location)}
            {r.end && detail("Joined", pretty(r.start))}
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
              leaveByYear(s, r.emp, r.from, r.to).map((part) =>
                detail("Leave days · " + part.year, String(part.days)),
              )}
            {r.amount > 0 && detail("Amount", cash(r.amount))}
            {r.place && detail("Location / route", r.place)}
            {r.target &&
              r.type === "Site transfer" &&
              detail("New site", r.target)}
            {detail("Reason", r.reason)}
            {r.decision && detail("Decision by", r.decision)}
            {r.note && detail("Comment", r.note)}
            {r.status === "Pending" &&
              canReview(actor, emp(r.emp), r) &&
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
          <BrandMark />
          <span>
            People<b>Arc</b>
          </span>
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
            <kbd>{navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K</kbd>
          </button>
          {admin && (
            <button className="mode" onClick={() => open("Workspace")}>
              <i />
              {s.demo ? "Sample data" : "Live data"}
            </button>
          )}
          <button
            className="icon"
            aria-label="Appearance"
            title="Appearance"
            onClick={() => open("Appearance")}
          >
            <Palette />
          </button>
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
        {shortcuts.map(([n, Icon]) => (
          <button
            key={n}
            className={page === n ? "current" : ""}
            onClick={() => go(n)}
          >
            <Icon />
            {{
              Dashboard: "Home",
              Employees: "People",
              "Leave & OD": "Leave",
              Attendance: "Time",
              Approvals: "Review",
            }[n] || n}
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
          {toast.text}
        </div>
      )}
    </div>
  );
}
