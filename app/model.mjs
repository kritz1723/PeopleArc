export const employeeCode = (number) => "EMP-" + number;

// Earlier generated IDs used a two-letter prefix. Keep record keys and pay intact.
export function normalizeIdentifiers(workspace) {
  const normalize = (record) => {
    const match = /^([A-Z]{2})-(\d+)$/.exec(record.code);
    if (match) record.code = employeeCode(match[2]);
  };
  workspace.people.forEach(normalize);
  workspace.runs.forEach((run) => run.rows.forEach(normalize));
  if (workspace.demo) {
    if (workspace.org.endsWith(" Demo")) workspace.org = "PeopleArc Demo";
    const setup = workspace.log.find(
      (x) => x.action === "Created sample workspace",
    );
    if (setup) setup.actor = "PeopleArc";
  }
}

export const zones = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Bangkok",
  "Africa/Dar_es_Salaam",
  "Africa/Nairobi",
  "Australia/Sydney",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "UTC",
];
export const calendar = (now = new Date(), zone = "Asia/Kolkata") =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
export const money = (n, currency = "INR") =>
  new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
export const offset = (d, n) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
export const days = (a, b) => 1 + (Date.parse(b) - Date.parse(a)) / 86400000;
export const pretty = (d, year = true) =>
  d
    ? new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: year ? "numeric" : undefined,
        timeZone: "UTC",
      })
    : "—";
export const cash = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const stages = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Rejected",
];
export const types = [
  "Annual leave",
  "Sick leave",
  "Unpaid leave",
  "Work from home",
  "On duty",
  "Attendance correction",
  "Expense",
  "Site transfer",
  "Work from anywhere",
  "Travel claim",
  "Casual leave",
  "Maternity leave",
  "Paternity leave",
  "Compensatory leave",
  "Bereavement leave",
  "Marriage leave",
  "Study leave",
  "Adoption leave",
  "Emergency leave",
];
export const marks = [
  "Present",
  "Work from home",
  "On duty",
  "Absent",
  "Weekly off",
  "Unmarked",
];
export const checklists = {
  Onboarding: [
    "Verify joining documents",
    "Confirm employment terms",
    "Issue equipment and access",
    "Complete induction",
  ],
  Offboarding: [
    "Complete handover",
    "Recover equipment",
    "Revoke access",
    "Confirm final settlement",
  ],
};
export const uid = () => crypto.randomUUID();
export const isActive = (e, d) =>
  e.start <= d && (!e.end || e.end >= d) && e.status !== "Onboarding";
export function mark(s, id, d) {
  const approved = s.requests.find(
    (r) =>
      r.emp === id &&
      r.status === "Approved" &&
      attendance(r.type) &&
      r.from <= d &&
      r.to >= d,
  );
  if (holiday(s, id, d) && !present(s.time[d]?.[id]?.status)) return "Holiday";
  if (
    s.time[d]?.[id]?.status === "Weekly off" &&
    approved &&
    leave(approved.type)
  )
    return "Weekly off";
  return approved
    ? approved.type.includes("leave")
      ? "On leave"
      : approved.type === types[5]
        ? "Present"
        : approved.type
    : s.time[d]?.[id]?.status || "Unmarked";
}
export const present = (v) =>
  [...marks.slice(0, 3), "Work from anywhere"].includes(v);
export function leaveByYear(s, id, from, to) {
  const parts = [];
  for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) {
    const year = String(y).padStart(4, "0");
    const start = year + "-01-01",
      end = year + "-12-31";
    parts.push({
      year,
      days: duration(s, id, from > start ? from : start, to < end ? to : end),
    });
  }
  return parts;
}

export function usedDays(s, id, type, year) {
  return s.requests.reduce((sum, r) => {
    if (
      r.emp !== id ||
      r.type !== type ||
      r.status !== "Approved" ||
      r.to < year + "-01-01" ||
      r.from > year + "-12-31"
    )
      return sum;
    return (
      sum +
      leaveByYear(s, id, r.from, r.to).find((p) => p.year === String(year)).days
    );
  }, 0);
}
export function remaining(s, e, year) {
  return e.allowance - usedDays(s, e.id, types[0], year);
}
export function payroll(s, month) {
  const a = month + "-01",
    b = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0))
      .toISOString()
      .slice(0, 10),
    total = days(a, b);
  return s.people
    .filter(
      (e) =>
        e.start <= b && (!e.end || e.end >= a) && e.status !== "Onboarding",
    )
    .map((e) => {
      const start = e.start > a ? e.start : a,
        end = e.end && e.end < b ? e.end : b;
      const unpaid = s.requests
        .filter(
          (r) =>
            r.emp === e.id &&
            (r.type === types[2] ||
              s.policies?.some(
                (p) => p.name === r.type && p.pay === "Unpaid",
              )) &&
            r.status === "Approved" &&
            r.from <= end &&
            r.to >= start,
        )
        .reduce(
          (n, r) =>
            n +
            duration(
              s,
              r.emp,
              r.from > start ? r.from : start,
              r.to < end ? r.to : end,
            ),
          0,
        );
      const expense = s.requests
        .filter(
          (r) =>
            r.emp === e.id &&
            claim(r.type) &&
            r.status === "Approved" &&
            r.from.startsWith(month),
        )
        .reduce((n, r) => n + r.amount, 0);
      const paid = days(start, end) - unpaid,
        gross = Math.round((e.salary * paid) / total),
        adj = s.adjust[month]?.[e.id] || { bonus: 0, deduction: 0 };
      return {
        emp: e.id,
        name: e.name,
        job: e.job,
        code: e.code,
        paid,
        total,
        unpaid,
        gross,
        expense,
        ...adj,
        net: gross + expense + adj.bonus - adj.deduction,
      };
    });
}
export function initial(d, demo) {
  const s = {
    day: d,
    org: demo ? "PeopleArc Demo" : "My organization",
    zone: "Asia/Kolkata",
    currency: "INR",
    policies: [],
    demo,
    people: [],
    requests: [],
    jobs: [],
    candidates: [],
    time: {},
    events: [],
    reviews: [],
    docs: [],
    adjust: {},
    runs: [],
    log: [],
    locations: ["Chennai", "Bengaluru", "Mumbai", "Hyderabad"],
    departments: [
      "Engineering",
      "Operations",
      "Finance",
      "Human Resources",
      "Sales",
    ],
  };
  if (!demo) return s;
  const first =
    "Priya Arjun Sneha Vikram Ananya Karthik Divya Rohit Lakshmi Suresh Meera Rahul Nisha Aditya Kavya Sanjay Isha Rohan Asha Hari Deepika Anil Neha Rajesh Anjali Varun Maya Rakesh Keerthi Pranav Vidya Anand Swathi Vijay Shreya Naveen Kavitha Harish Aditi Dinesh".split(
      " ",
    );
  const last =
    "Sharma Kumar Reddy Rao Nair Menon Iyer Singh Patel Pillai Joshi Krishnan Shah Verma Das Kapoor Mohan Venkatesh Pandey Bose Jain Gupta Chandra".split(
      " ",
    );
  for (let i = 0; i < 131; i++) {
    const j = (i * 37) % 128,
      k = j < 48 ? 0 : j < 80 ? 1 : j < 100 ? 2 : j < 116 ? 3 : 4;
    const name =
      first[i % 40] + " " + last[(i + Math.floor(i / 40) * 5) % last.length];
    s.people.push({
      id: "e" + i,
      code: employeeCode(1001 + i),
      name,
      email: name.replace(" ", ".").toLowerCase() + "@example.com",
      job: [
        "Software Engineer",
        "Operations Lead",
        "Accountant",
        "HR Specialist",
        "Sales Executive",
      ][k],
      dept: s.departments[k],
      location: s.locations[i % 4],
      salary: 36000 + i * 430,
      allowance: 22,
      manager: "",
      status: i >= 128 ? "Onboarding" : "Active",
      start: offset(
        d,
        i >= 128 ? i - 127 : i >= 120 ? -(128 - i) * 3 : -365 - i * 7,
      ),
      photo: i < 16 ? i : null,
      checks: [],
    });
  }
  const levels = [
    0.92, 0.88, 0.96, 0.91, 0.87, 0.93, 0.89, 0.84, 0.9, 0.86, 0.94, 0.89, 0.87,
    0.93, 0.88, 0.91, 0.86, 0.93, 0.9, 0.94, 0.91, 0.78, 0.86, 0.82, 0.91, 0.87,
    0.84, 0.9, 0.86, 0.96, 0.92, 0.89, 0.94, 0.91, 0.93, 0.91,
  ];
  const rates = [
    0.84, 0.92, 0.89, 0.95, 0.83, 0.87, 0.91, 0.88, 0.94, 0.91, 0.97, 0.89,
    0.92, 0.95,
  ];
  for (let i = 0; i < 36; i++) {
    const date = offset(d, i - 35),
      staff = s.people.filter((e) => isActive(e, date)),
      n = staff.length,
      p = Math.round(n * (i < 22 ? levels[i] : rates[i - 22]));
    const l = [4, 6, 5, 8, 4, 7, 6, 4, 5, 3, 2, 6, 4, 5][i - 22] || 5;
    s.time[date] = {};
    staff.forEach((e, z) => {
      const v = (z * 29 + i * 7) % n;
      s.time[date][e.id] = {
        status: v < p ? "Present" : v < p + l ? "On leave" : "Absent",
        in: v < p ? "09:00" : "",
        out: v < p && i !== 35 ? "18:00" : "",
      };
    });
  }
  [
    "Annual leave",
    "Work from home",
    "Expense",
    "Sick leave",
    "On duty",
    "Site transfer",
    "Attendance correction",
    "Annual leave",
  ].forEach((type, i) => {
    const from = offset(d, [1, 2, -2, 3, 4, 0, -1, 5][i]);
    s.requests.push({
      id: uid(),
      emp: "e" + i,
      type,
      from,
      to: i === 0 || i === 7 ? offset(from, 1) : from,
      amount: i === 2 ? 2450 : 0,
      reason: [
        "Family function",
        "Home appointment",
        "Travel to client office",
        "Medical appointment",
        "Supplier visit",
        "Project assignment",
        "Missed check-in",
        "Personal leave",
      ][i],
      target: "Hyderabad",
      status: "Pending",
      submitted: offset(d, -Math.floor(i / 2)),
    });
  });
  [
    "Software Engineer",
    "Payroll Analyst",
    "HR Executive",
    "Operations Manager",
  ].forEach((job, i) => {
    s.jobs.push({
      id: "j" + i,
      job,
      location: s.locations[i],
      dept: s.departments[[0, 2, 3, 1][i]],
      status: "Open",
      date: offset(d, -8 - i),
    });
  });
  [
    "Deepa Subramaniam",
    "Vishal Babu",
    "Amrita Iyer",
    "Mohit Sinha",
    "Smitha Thomas",
    "Amit Paul",
  ].forEach((name, i) =>
    s.candidates.push({
      id: uid(),
      name,
      email: "applicant" + i + "@example.com",
      role: "j" + (i % 4),
      status: stages[3 - (i % 4)],
      date: offset(d, -6 + i),
    }),
  );
  [
    ["New hire orientation", "Onboarding", "10:00"],
    ["Quarterly town hall", "Meeting", "15:00"],
    ["Payroll review", "Payroll", "11:30"],
    ["Safety training", "Training", "14:00"],
  ].forEach(([name, type, time], i) =>
    s.events.push({
      id: uid(),
      name,
      type,
      date: offset(d, [0, 1, 2, 6][i]),
      time,
      notes: "",
      location: "All locations",
    }),
  );
  s.events.push({
    id: uid(),
    name: "New Year’s Day",
    type: "Holiday",
    date: +d.slice(0, 4) + 1 + "-01-01",
    location: "All locations",
    time: "",
    notes: "",
  });
  s.goals = [
    {
      id: uid(),
      emp: "e0",
      goal: "Complete team training",
      date: offset(d, 21),
      progress: 75,
    },
    {
      id: uid(),
      emp: "e1",
      goal: "Review all open projects",
      date: offset(d, 14),
      progress: 50,
    },
  ];
  s.reviews = [
    {
      id: uid(),
      emp: "e0",
      date: offset(d, -2),
      goal: "Training delivery",
      notes: "Three of four workshops completed. Schedule the final workshop.",
      rating: 4,
    },
  ];
  s.log = [
    {
      id: uid(),
      actor: "PeopleArc",
      action: "Created sample workspace",
      when: new Date().toISOString(),
    },
  ];
  return s;
}
export const leaves = [
  "Annual leave",
  "Sick leave",
  "Unpaid leave",
  "Casual leave",
  "Maternity leave",
  "Paternity leave",
  "Compensatory leave",
  "Bereavement leave",
  "Marriage leave",
  "Study leave",
  "Adoption leave",
  "Emergency leave",
];
export const leave = (r) => r.endsWith("leave");
export const claim = (t) => ["Expense", "Travel claim"].includes(t);
export const attendance = (t) => !claim(t) && t !== "Site transfer";
export const holiday = (s, id, d) =>
  s.events.find(
    (a) =>
      a.type === "Holiday" &&
      a.date === d &&
      (a.location === "All locations" ||
        a.location === s.people.find((x) => x.id === id)?.location),
  );
export function duration(s, id, a, b) {
  let n = 0;
  for (let d = a; d <= b; d = offset(d, 1))
    if (!holiday(s, id, d) && s.time[d]?.[id]?.status !== "Weekly off") n++;
  return n;
}
export function hours(t) {
  if (!t?.in || !t?.out) return "—";
  const min = (v) => +v.slice(0, 2) * 60 + +v.slice(3);
  const n = min(t.out) - min(t.in);
  return Math.floor(n / 60) + "h " + (n % 60) + "m";
}
