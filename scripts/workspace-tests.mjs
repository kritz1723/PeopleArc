import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { handle } from "../app/api/hr/handler.js";
import { checklists } from "../app/model.mjs";
import assert from "node:assert/strict";
const sqlite = new DatabaseSync(":memory:");
for (const file of readdirSync("drizzle")
  .filter((f) => f.endsWith(".sql"))
  .sort())
  sqlite.exec(readFileSync("drizzle/" + file, "utf8"));
const DB = {
  prepare(sql) {
    const stmt = sqlite.prepare(sql);
    return {
      bind(...args) {
        return {
          all: () => ({ results: stmt.all(...args) }),
          run: () => ({ meta: stmt.run(...args) }),
          sql,
        };
      },
    };
  },
  batch(list) {
    return list.map((q) => (q.sql.startsWith("SELECT") ? q.all() : q.run()));
  },
};
async function call(user, url, body, expected = 200) {
  const req = new Request(
    "http://localhost/api/hr?" + url,
    body
      ? {
          method: "POST",
          headers: { "x-hr": "1", "content-type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const r = await handle(
    req,
    { userId: user, email: user + "@example.com" },
    { DB },
  );
  const data = await r.json();
  assert.equal(r.status, expected, JSON.stringify(data).slice(0, 110));
  return data;
}
const create = async (name) =>
  "org=" +
  (
    await call("hr", "create=1", {
      name,
      location: "Office",
      dept: "Sales",
      zone: "Europe/London",
      currency: "GBP",
    })
  ).id;
const a = await create("Alpha"),
  b = await create("Beta");
const job = { job: "Sales Manager", dept: "Sales", location: "Office" };
let data = await call("hr", a);
const save = async (cmd, p) =>
  (data = await call("hr", a, { cmd, p, rev: data.rev }));
await save("job", job);
const board = await call("candidate", a + "&careers=1");
assert.equal(board.jobs.length, 1);
assert(!board.s);
await call("candidate", a + "&careers=1", {
  name: "Sample Applicant",
  role: board.jobs[0].id,
});
await call("candidate", a, null, 403);
await call("hr", a, { cmd: "job", p: job, rev: data.rev }, 409);
data = await call("hr", a);
assert.equal(data.s.candidates.length, 1);
await save("person", {
  ...job,
  name: "Person",
  email: "member@example.com",
  start: data.s.day,
  salary: 1000,
  allowance: 10,
});
const emp = data.s.people[0].id;
await save("check", { emp, checks: checklists.Onboarding, finish: true });
await save("access", { emp, role: "Employee" });
const m = await call("member", a);
assert.equal(m.s.candidates.length, 0);
assert.equal(m.actor.role, "Employee");
await call("member", a, { cmd: "job", p: job, rev: m.rev }, 400);
await call("member", b, null, 403);
assert.equal((await call("hr", b)).s.people.length, 0);
const demo = await call("hr", "");
const r = demo.s.requests[0];
await call("hr", "", {
  cmd: "decision",
  p: { id: r.id, emp: r.emp, status: "Approved" },
  rev: demo.rev,
});
assert.equal((await call("hr", "")).s.requests[0].status, "Approved");
assert.equal((await call("candidate", "")).s.requests[0].status, "Pending");
console.log(
  "Workspace isolation, careers, staff roles, conflict prevention and sample persistence passed.",
);
