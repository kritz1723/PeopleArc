import assert from "node:assert/strict";
import {
  initial,
  normalizeIdentifiers,
  checklists,
  mark,
  remaining,
  payroll,
  hours,
  isActive,
} from "../app/model.mjs";
import { apply } from "../app/operations.mjs";
const day = "2026-12-29",
  s = initial(day, false),
  actor = { role: "HR Admin", name: "Tester" },
  admin = (cmd, p) => apply(s, actor, cmd, p);
const job = { job: "Engineer", dept: "Engineering", location: "Chennai" };
const contact = { name: "Demo Tester", email: "example@example.com" };
admin("job", job);
admin("candidate", { role: s.jobs[0].id, ...contact });
const id = s.candidates[0].id;
admin("stage", { id, status: "Offer" });
admin("person", {
  ...job,
  ...contact,
  candidate: id,
  salary: 31000,
  allowance: 12,
  start: "2026-10-01",
});
assert.equal(s.candidates[0].status, "Hired");
const e = s.people[0],
  emp = e.id;
assert.equal(e.status, "Onboarding");
admin("check", { emp, checks: checklists.Onboarding, finish: true });
assert.equal(e.status, "Active");
admin("mark", { emp, date: day, status: "Present", in: "09:00", out: "17:30" });
assert.equal(hours(s.time[day][emp]), "8h 30m");
admin("event", {
  name: "Holiday",
  date: "2026-12-10",
  location: "Chennai",
  type: "Holiday",
});
const request = (type, from, to = from) =>
  apply(s, { role: "Employee", emp, name: "Staff" }, "request", {
    type,
    from: "2026-12-" + from,
    to: "2026-12-" + to,
    emp,
    reason: "Test",
    place: "Hyderabad",
    amount: 500,
  });
const approve = () =>
  admin("decision", { id: s.requests[0].id, emp, status: "Approved" });
request("Annual leave", "09", "11");
assert.throws(() => admin("finalize", { month: "2026-12" }));
assert.throws(() =>
  apply(s, { role: "Employee", emp }, "decision", {
    emp,
    id: s.requests[0].id,
    status: "Approved",
  }),
);
approve();
assert.equal(remaining(s, e, "2026"), 10);
assert.equal(mark(s, emp, "2026-12-10"), "Holiday");
assert.throws(() => request("Work from home", "09"));
request("Unpaid leave", "12", "13");
approve();
for (const [i, k] of [
  "On duty",
  "Work from home",
  "Work from anywhere",
].entries()) {
  request(k, 14 + i);
  approve();
  assert.equal(mark(s, emp, "2026-12-" + (14 + i)), k);
}
request("Travel claim", "14", "15");
approve();
admin("adjust", { month: "2026-12", emp, bonus: 500, deduction: 200 });
assert.equal(payroll(s, "2026-12")[0].net, 29800);
admin("finalize", { month: "2026-12" });
assert.throws(() => admin("finalize", { month: "2026-12" }));
assert.throws(() =>
  admin("adjust", { month: "2026-12", emp, bonus: 100, deduction: 100 }),
);
assert.equal(s.runs[0].rows[0].net, 29800);
s.day = "2027-01-02";
admin("exit", { emp, end: s.day });
admin("check", { emp, checks: checklists.Offboarding, finish: true });
assert.equal(e.status, "Exited");
assert.equal(isActive(e, "2027-01-03"), false);
const demo = initial(day, true);
console.log(
  "Employee lifecycle, leave, claims, time, role and pay checks passed.",
  demo.people.filter((e) => isActive(e, day)).length,
  "active sample employees.",
);

assert.ok(demo.people.every((p) => /^EMP-\d+$/.test(p.code)));
assert.equal(s.people[0].code, "EMP-1001");
const historical = structuredClone(s);
historical.people[0].code = "AB-1001";
historical.runs[0].rows[0].code = "AB-1001";
normalizeIdentifiers(historical);
normalizeIdentifiers(historical);
assert.deepEqual(historical, s);
console.log("New and historical employee numbers match across profiles and pay records.");
