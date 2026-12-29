import {
  employeeCode,
  claim,
  attendance,
  duration,
  leave,
  types,
  stages,
  marks,
  checklists,
  remaining,
  payroll,
  days,
  uid,
  isActive,
} from "./model.mjs";
export function assert(test, message) {
  if (!test) throw new Error(message);
}
const required = (v, label = "Value") => {
  assert(
    typeof v === "string" && v.trim() && v.length <= 240,
    label + " is required (maximum 240 characters).",
  );
  return v.trim();
};
const amount = (v, min = 0, max = 100000000) => {
  assert(
    v !== "" && Number.isSafeInteger(+v) && +v >= min && +v <= max,
    "Enter a whole number between " + min + " and " + max + ".",
  );
  return +v;
};
const date = (d) => {
  assert(
    /^\d{4}-\d\d-\d\d$/.test(d) &&
      Number.isFinite(Date.parse(d)) &&
      new Date(d).toISOString().slice(0, 10) === d,
    "Enter a valid date.",
  );
  return d;
};
const choice = (v, list) => {
  assert(list.includes(v), "Choose an available option.");
  return v;
};
const get = (items, id) => {
  const r = items.find((item) => item.id === id);
  assert(r, "Record unavailable. Refresh to try again.");
  return r;
};
function contact(p) {
  const email = required(p.email, "Email").toLowerCase();
  assert(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    "Enter a valid email address.",
  );
  return { name: required(p.name, "Name"), email };
}
function job(s, p) {
  return {
    job: required(p.job, "Job title"),
    dept: choice(p.dept, s.departments),
    location: choice(p.location, s.locations),
  };
}
function time(v) {
  assert(/^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Enter a valid time.");
  return v;
}
export function apply(s, actor, cmd, p) {
  const d = s.day,
    admin = actor.role === "HR Admin",
    self = actor.emp,
    e = s.people.find((x) => x.id === p.emp);
  const access = admin || self === p.emp,
    manager = actor.role === "Manager" && e?.manager === self && e.id !== self;
  const lock = (a, b = a) =>
    assert(
      !s.runs.some((x) => x.month >= a.slice(0, 7) && x.month <= b.slice(0, 7)),
      "This payroll period has been finalized.",
    );
  const log = (action) =>
    s.log.unshift({
      id: uid(),
      when: new Date().toISOString(),
      actor: actor.name,
      action,
    });
  assert(
    admin || ["request", "decision", "punch"].includes(cmd),
    "HR access required.",
  );
  switch (cmd) {
    case "person": {
      const data = {
        ...contact(p),
        ...job(s, p),
        salary: amount(p.salary, 1),
        allowance: amount(p.allowance, 0, 365),
        manager: p.manager || "",
        phone: String(p.phone || "").slice(0, 24),
      };
      assert(
        !s.people.some((x) => x.email === data.email && x.id !== p.emp),
        "This email is already in use.",
      );
      let boss = data.manager;
      while (boss) {
        const m = get(s.people, boss);
        assert(
          m.id !== p.emp && m.status === "Active",
          "Choose an active manager outside this reporting chain.",
        );
        boss = m.manager;
      }
      if (e) {
        assert(e.status !== "Exited", "This employment has ended.");
        if (data.email !== e.email) {
          delete e.user;
          delete e.role;
        }
        Object.assign(e, data);
        log("Updated " + data.name);
      } else {
        const start = date(p.start);
        lock(start, d);
        if (p.candidate) {
          const c = get(s.candidates, p.candidate);
          assert(c.status === "Offer", "An offer is required before hiring.");
          c.status = "Hired";
        }
        s.people.unshift({
          ...data,
          start,
          id: uid(),
          code: employeeCode(1001 + s.people.length),
          status: "Onboarding",
          checks: [],
        });
        log("Started onboarding for " + data.name);
      }
      break;
    }
    case "access":
      assert(
        e.status === "Active" && !s.demo,
        "Select an active employee in the live workspace.",
      );
      e.role = choice(p.role, ["Manager", "Employee", "No access"]);
      delete e.user;
      log(e.name + " · " + e.role);
      break;
    case "exit":
      assert(
        e.status === "Active" && date(p.end) >= e.start && p.end <= d,
        "Choose a last working day between joining and today.",
      );
      lock(p.end, d);
      assert(
        !s.people.some((a) => a.manager === e.id && a.status !== "Exited"),
        "Reassign direct reports before starting the exit.",
      );
      assert(
        !s.requests.some((a) => a.emp === e.id && a.status === "Pending"),
        "Resolve pending requests first.",
      );
      e.status = "Offboarding";
      e.end = p.end;
      e.checks = [];
      delete e.role;
      delete e.user;
      log("Started exit for " + e.name);
      break;
    case "check": {
      const tasks = checklists[e.status];
      assert(tasks, "No checklist is open.");
      e.checks = tasks.filter((x) => p.checks.includes(x));
      if (p.finish) {
        assert(e.checks.length === tasks.length, "Complete each task first.");
        assert(
          e.start <= d,
          "You can activate this employee on their joining date.",
        );
        if (e.status === "Onboarding") lock(e.start, d);
        e.status = e.status === "Onboarding" ? "Active" : "Exited";
      }
      log(e.name + " · " + e.status + " checklist");
      break;
    }
    case "job":
      s.jobs.unshift({
        ...job(s, p),
        notes: String(p.notes || "").slice(0, 240),
        id: uid(),
        date: d,
        status: "Open",
      });
      log("Opened " + p.job);
      break;
    case "toggleJob": {
      const j = get(s.jobs, p.id);
      j.status = j.status === "Open" ? "Closed" : "Open";
      log(j.status + " · " + j.job);
      break;
    }
    case "candidate": {
      const j = get(s.jobs, p.role);
      assert(j.status === "Open", "This job is closed.");
      const c = contact(p);
      assert(
        !s.candidates.some((x) => x.email === c.email && x.role === p.role),
        "Already applied for this job.",
      );
      s.candidates.unshift({
        ...c,
        id: uid(),
        date: d,
        role: j.id,
        notes: String(p.notes || "").slice(0, 240),
        status: stages[0],
      });
      log("Added applicant " + c.name);
      break;
    }
    case "stage": {
      const c = get(s.candidates, p.id);
      assert(c.status !== "Hired", "Already hired.");
      c.status = choice(
        p.status,
        stages.filter((x) => x !== "Hired"),
      );
      log(c.name + " · " + c.status);
      break;
    }
    case "punch":
    case "mark": {
      const day = cmd === "mark" ? date(p.date) : d;
      assert(
        access && isActive(e, day) && day <= d,
        "Select an active employee and a working date up to today.",
      );
      lock(day);
      assert(
        !s.requests.some(
          (r) =>
            r.emp === e.id &&
            r.status === "Approved" &&
            (leave(r.type) || (cmd === "mark" && attendance(r.type))) &&
            r.from <= day &&
            r.to >= day,
        ),
        "An approved request already covers this date.",
      );
      const rec = (s.time[day] ??= {}),
        prev = rec[e.id];
      if (cmd === "punch") {
        const t = new Intl.DateTimeFormat("en-GB", {
          timeZone: s.zone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date());
        assert(!prev?.out, "Already checked out.");
        assert(
          !prev?.in || t >= prev.in,
          "Check-in is later than the current time.",
        );
        rec[e.id] = {
          status: "Present",
          in: prev?.in || t,
          out: prev?.in ? t : "",
        };
      } else {
        assert(
          !p.out || (p.in && time(p.out) >= time(p.in)),
          "Check-out must follow check-in.",
        );
        rec[e.id] = {
          status: choice(p.status, marks),
          in: p.in ? time(p.in) : "",
          out: p.out || "",
        };
      }
      log("Attendance · " + e.name + " · " + day);
      break;
    }
    case "decision":
    case "request": {
      const newReq = cmd === "request",
        r = newReq
          ? {
              id: uid(),
              emp: p.emp,
              type: choice(p.type, [
                ...types,
                ...s.policies.map((x) => x.name),
              ]),
              from: date(p.from),
              to: [types[5], "Expense", "Site transfer"].includes(p.type)
                ? p.from
                : date(p.to),
              reason: required(p.reason, "Reason"),
              status: "Pending",
              submitted: d,
              place: ["Travel claim", "Work from anywhere", "On duty"].includes(
                p.type,
              )
                ? required(p.place, "Location")
                : "",
              amount: claim(p.type) ? amount(p.amount, 1) : 0,
              target:
                p.type === "Site transfer" ? choice(p.target, s.locations) : "",
            }
          : get(s.requests, p.id);
      assert(
        e &&
          r.emp === e.id &&
          r.status === "Pending" &&
          (newReq ? access : admin || manager),
        "Unable to change this request.",
      );
      if (!newReq) {
        assert(
          admin || r.type !== "Site transfer",
          "HR must decide transfers.",
        );
        r.status = choice(p.status, ["Approved", "Rejected"]);
        r.decision = actor.name;
        r.note = String(p.note || "").slice(0, 240);
        r.decided = d;
      }
      if (r.status !== "Rejected") {
        assert(
          e.status === "Active" && r.from >= e.start && r.from <= r.to,
          "Check employment and request dates.",
        );
        if (r.type === "Site transfer") {
          assert(admin || newReq, "HR must approve site transfers.");
          assert(
            r.target !== e.location && r.from <= d,
            "Choose another site and an effective date up to today.",
          );
          if (!newReq) e.location = r.target;
        } else lock(r.from, r.to);
        if (attendance(r.type)) {
          assert(days(r.from, r.to) <= 366, "Choose up to 366 days.");
          if (leave(r.type))
            assert(
              duration(s, e.id, r.from, r.to) > 0,
              "This period contains only holidays or weekly offs.",
            );
          assert(
            !s.requests.some(
              (x) =>
                x !== r &&
                x.emp === e.id &&
                x.status !== "Rejected" &&
                attendance(x.type) &&
                x.from <= r.to &&
                x.to >= r.from,
            ),
            "A request already covers these dates.",
          );
          const policy = s.policies.find((x) => x.name === r.type);
          if (policy?.limit) {
            const used = s.requests
              .filter(
                (x) =>
                  x !== r &&
                  x.emp === r.emp &&
                  x.status === "Approved" &&
                  x.type === r.type &&
                  x.from.slice(0, 4) === r.from.slice(0, 4),
              )
              .reduce((n, x) => n + duration(s, r.emp, x.from, x.to), 0);
            assert(
              r.from.slice(0, 4) === r.to.slice(0, 4) &&
                used + duration(s, r.emp, r.from, r.to) <= policy.limit,
              "This request exceeds the yearly limit or crosses years.",
            );
          }
          if (r.type === types[0])
            assert(
              r.to.slice(0, 4) === r.from.slice(0, 4) &&
                remaining(s, e, r.from.slice(0, 4)) >=
                  (newReq ? duration(s, e.id, r.from, r.to) : 0),
              "Check the annual balance and use dates within one year.",
            );
        }
      }
      if (newReq) s.requests.unshift(r);
      log(r.status + " · " + e.name + " · " + r.type);
      break;
    }
    case "adjust":
    case "finalize": {
      const month = date(p.month + "-01").slice(0, 7);
      lock(month);
      const rows = payroll(s, month);
      if (cmd === "adjust") {
        assert(
          rows.some((x) => x.emp === p.emp),
          "Employee is not in this payroll.",
        );
        (s.adjust[month] ??= {})[e.id] = {
          bonus: amount(p.bonus),
          deduction: amount(p.deduction),
        };
        assert(
          payroll(s, month).find((x) => x.emp === e.id).net >= 0,
          "Deductions exceed pay.",
        );
        log("Adjusted payroll · " + month + " · " + e.name);
      } else {
        assert(
          rows.length &&
            month <= d.slice(0, 7) &&
            rows.every((x) => x.net >= 0),
          "Check the month and net amounts before finalizing.",
        );
        assert(
          !s.requests.some(
            (x) =>
              x.status === "Pending" &&
              x.from.slice(0, 7) <= month &&
              x.to.slice(0, 7) >= month,
          ),
          "Resolve pending requests for this period first.",
        );
        s.runs.unshift({ month, rows, when: d });
        log("Finalized payroll · " + month);
      }
      break;
    }
    case "goal":
      (s.goals ??= []).unshift({
        id: uid(),
        emp: e.id,
        goal: required(p.goal),
        date: date(p.date),
        progress: 0,
      });
      log("Assigned goal · " + e.name);
      break;
    case "progress": {
      const g = get(s.goals, p.id);
      g.progress = amount(p.progress, 0, 100);
      log("Progress · " + g.goal);
      break;
    }
    case "review":
      s.reviews.unshift({
        id: uid(),
        emp: e.id,
        date: date(p.date),
        goal: required(p.goal),
        notes: required(p.notes),
        rating: amount(p.rating, 1, 5),
      });
      log("Recorded review · " + e.name);
      break;
    case "event":
      if (p.type === "Holiday") lock(p.date);
      s.events.push({
        name: required(p.name),
        date: date(p.date),
        time: p.type === "Holiday" ? "" : time(p.time),
        type: required(p.type),
        location: choice(p.location, ["All locations", ...s.locations]),
        notes: String(p.notes || "").slice(0, 240),
        id: uid(),
      });
      log("Scheduled " + p.name);
      break;
    case "removeEvent":
      if (get(s.events, p.id).type === "Holiday")
        lock(get(s.events, p.id).date);
      log("Cancelled " + get(s.events, p.id).name);
      s.events = s.events.filter((x) => x.id !== p.id);
      break;
    case "policy": {
      const name =
        required(p.name)
          .replace(/(\s+leave)?$/i, "")
          .trim() + " leave";
      assert(
        ![...types, ...s.policies.map((x) => x.name)].some(
          (x) => x.toLowerCase() === name.toLowerCase(),
        ),
        "This leave type already exists.",
      );
      s.policies.push({
        name,
        pay: choice(p.pay, ["Paid", "Unpaid"]),
        limit: p.limit ? amount(p.limit, 1, 366) : null,
      });
      log("Added " + name);
      break;
    }
    case "settings":
      s.org = required(p.org);
      for (const k of ["locations", "departments"])
        if (p[k]) {
          const v = required(p[k]);
          assert(!s[k].includes(v), "Already exists.");
          s[k].push(v);
        }
      log("Updated organization settings");
      break;
    case "upload":
      s.docs.unshift({
        id: uid(),
        emp: e.id,
        key: p.key,
        name: required(p.name),
        date: d,
        type: required(p.type),
      });
      log("Added document · " + e.name);
      break;
    default:
      throw Error("Unknown action.");
  }
}
