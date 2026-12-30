import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  initial,
  remaining,
  usedDays,
  leaveByYear,
  mark,
} from "../app/model.mjs";
import { apply } from "../app/operations.mjs";
import { inScope, canReview, dayStats, segments } from "../app/insights.mjs";

const s = initial("2026-12-30", true);
const admin = { role: "HR Admin", name: "Reviewer" };
const first = s.requests[0];
const employee = s.people.find((e) => e.id === first.emp);
const decide = (s, r) =>
  apply(s, admin, "decision", { emp: r.emp, id: r.id, status: "Approved" });
const submit = (s, type, from, to = from) =>
  apply(s, admin, "request", {
    emp: employee.id,
    type,
    from,
    to,
    reason: "Year boundary",
  });
decide(s, first);
assert.equal(remaining(s, employee, "2026"), employee.allowance - 1);
assert.equal(remaining(s, employee, "2027"), employee.allowance);
assert.equal(mark(s, employee.id, "2027-01-01"), "Holiday");
for (const type of ["Annual leave", "Volunteer leave"]) {
  const state = structuredClone(s);
  state.requests = [];
  state.people[0].allowance = 1;
  state.policies = [{ name: "Volunteer leave", limit: 1, pay: "Paid" }];
  state.time["2027-01-02"] = { [employee.id]: { status: "Weekly off" } };
  assert.deepEqual(
    leaveByYear(state, employee.id, "2026-12-31", "2027-01-03"),
    [
      { year: "2026", days: 1 },
      { year: "2027", days: 1 },
    ],
  );
  assert.throws(
    () => submit(state, type, "2026-12-30", "2027-01-03"),
    /2026 balance/,
  );
  assert.throws(
    () => submit(state, type, "2026-12-31", "2027-01-04"),
    /2027 balance/,
  );
  assert.throws(
    () => submit(state, type, "2027-01-01", "2027-01-02"),
    /holidays/,
  );
  submit(state, type, "2026-12-31", "2027-01-03");
  const pending = state.requests[0];
  const locked = structuredClone(state);
  locked.runs = [{ month: "2027-01" }];
  assert.throws(() => decide(locked, pending), /finalized/);
  assert.equal(locked.requests[0].status, "Pending");
  submit(state, type, "2027-01-06");
  const later = state.requests[0];
  decide(state, pending);
  assert.equal(usedDays(state, employee.id, type, 2026), 1);
  assert.equal(usedDays(state, employee.id, type, 2027), 1);
  assert.throws(() => decide(state, later), /2027 balance/);
  assert.equal(later.status, "Pending");
}

const staff = dayStats(s, s.people, s.day).active;
const selected = staff.filter((e) =>
  inScope((key) => ({ Department: e.dept, Location: e.location })[key], {
    Department: "Engineering",
    Location: "Chennai",
  }),
);
assert.equal(selected.length, 12);
assert.equal(
  inScope(() => "Engineering support", { Department: "Engineering" }),
  false,
);
for (const name of ["Chennai", "All locations", "Mumbai"])
  assert.equal(
    inScope(() => name, { Location: ["Chennai", "All locations"] }),
    name !== "Mumbai",
  );

const teamLead = { role: "Manager", emp: "boss" };
const direct = { ...employee, manager: "boss" };
assert.equal(canReview(teamLead, direct, first), true);
assert.equal(canReview(teamLead, direct, { type: "Site transfer" }), false);
assert.equal(canReview(teamLead, employee, first), false);
assert.equal(
  canReview(teamLead, { id: "boss", manager: "boss" }, first),
  false,
);
assert.equal(canReview(admin, direct, { type: "Site transfer" }), true);

const day = "2027-01-10";
s.time[day] = { e1: { status: "Present" } };
s.requests.push({ ...first, type: "Travel claim", from: day, to: day });
const rate = () => dayStats(s, selected, day).rate;
assert.equal(rate(), null);
s.time[day].e0 = { status: "Unmarked" };
assert.equal(rate(), null);
s.time[day].e0.status = "Absent";
assert.equal(rate(), 0);
s.requests.push({ ...first, type: "Work from home", from: day, to: day });
assert.equal(rate(), 8);
assert.deepEqual(segments([null, 0, 52, null, null, 80, null]), [
  [
    { i: 1, value: 0 },
    { i: 2, value: 52 },
  ],
  [{ i: 5, value: 80 }],
]);
assert.deepEqual(segments([null, null]), []);
console.log(
  "Year-end balances, approval limits, payroll locks, scopes and attendance gaps passed.",
);

// Relative luminance for the actual foreground and background tokens.
function luminance(hex) {
  return hex.match(/[0-9a-f]{2}/gi).reduce((sum, channel, i) => {
    const v = parseInt(channel, 16) / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
const css = readFileSync(
  new URL("../app/palette.css", import.meta.url),
  "utf8",
);
const themes = [...css.matchAll(/\[data-theme="(\w+)"\]\s*\{([^}]+)\}/g)];
assert.equal(themes.length, 3);
for (const [, theme, style] of themes) {
  const tokens = Object.fromEntries(
    [...style.matchAll(/--([\w-]+):\s*(#[a-f0-9]{6})/gi)].map(
      ([, key, color]) => [key, luminance(color)],
    ),
  );
  const verify = (fg, bg, target = 4.5) => {
    const a = tokens[fg],
      b = tokens[bg];
    const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(
      contrast >= target,
      theme + " " + fg + " on " + bg + " contrast " + contrast,
    );
  };
  for (const bg of ["bg", "surface", "tint"])
    for (const fg of ["ink", "copy", "muted", "accent"]) verify(fg, bg);
  for (const fg of ["success", "attention", "danger", "info"])
    verify(fg, fg + "-bg");
  for (const bg of ["accent", "strong"]) verify("on-accent", bg);
  verify("danger", "surface");
  verify("compare", "surface", 3);
}
console.log(
  "Theme text, action, status and chart contrast passed in all three palettes.",
);
