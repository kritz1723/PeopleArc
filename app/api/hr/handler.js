import { store } from "./store.js";
import { calendar, initial, uid, zones } from "../../model.mjs";
import { apply, assert } from "../../operations.mjs";

const reply = (v, status = 200) =>
  Response.json(v, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function handle(req, user, env) {
  if (!user) return reply({ error: "Sign in to access HR." }, 401);
  const params = new URL(req.url).searchParams,
    db = env.DB,
    day = calendar();
  const sample = "example:" + user.userId;
  const key = params.get("org") || sample;
  if (key !== sample && !/^[a-f0-9-]{36}$/.test(key))
    return reply({ error: "Invalid organization link." }, 400);
  const post = req.method === "POST";
  if (post && req.headers.get("x-hr") !== "1")
    return reply({ error: "Invalid request." }, 403);
  if (post && params.has("create")) {
    const { name, location, dept, zone, currency } = await req.json();
    if (
      ![name, location, dept].every(
        (x) => typeof x === "string" && x.trim() && x.length <= 90,
      ) ||
      !/^[A-Z]{3}$/.test(currency) ||
      !zones.includes(zone)
    )
      return reply(
        {
          error:
            "Check the workspace fields. Use up to 90 characters per name.",
        },
        400,
      );
    const id = uid(),
      s = initial(day, false);
    Object.assign(s, {
      org: name.trim(),
      locations: [location.trim()],
      departments: [dept.trim()],
      zone,
      currency,
    });
    await db.batch([
      db
        .prepare("INSERT INTO organizations VALUES (?,?,?)")
        .bind(id, user.userId, s.org),
      db
        .prepare("INSERT INTO workspaces VALUES (?,?,1,?)")
        .bind(id, user.userId, JSON.stringify(s)),
    ]);
    return reply({ id });
  }
  const record = await store(db, key, user, day, key === sample);
  if (!record)
    return reply(
      { error: "Organization unavailable. Check your workspace link." },
      404,
    );
  const { s, row, commit } = record,
    owner = row.owner === user.userId;
  if (params.has("careers")) {
    if (s.demo)
      return reply(
        { error: "Create a workspace to open a careers page." },
        400,
      );
    if (post) {
      const data = await req.json();
      try {
        apply(s, { role: "HR Admin", name: "Careers portal" }, "candidate", {
          role: data.role,
          email: user.email,
          name: data.name,
          notes: data.notes,
        });
        await commit();
      } catch (e) {
        return reply({ error: e.message }, 400);
      }
    }
    return reply({
      org: s.org,
      jobs: s.jobs.filter((j) => j.status === "Open"),
      email: user.email,
      applications: s.candidates
        .filter((c) => c.email === user.email.toLowerCase())
        .map((c) => ({
          job: s.jobs.find((j) => j.id === c.role)?.job,
          stage: c.status,
          date: c.date,
        })),
    });
  }
  const orgs = (
    await db
      .prepare("SELECT id,name FROM organizations WHERE owner=? ORDER BY name")
      .bind(user.userId)
      .all()
  ).results;
  let actor = {
    role: "HR Admin",
    name: s.demo ? "Maya Rao" : user.fullName || "Workspace admin",
    emp: null,
  };
  if (!owner) {
    const e = s.people.find(
      (e) =>
        e.status === "Active" &&
        ["Employee", "Manager"].includes(e.role) &&
        e.email === user.email.toLowerCase() &&
        (!e.user || e.user === user.userId),
    );
    if (!e)
      return reply(
        { error: "Your email has no active employee access. Contact HR." },
        403,
      );
    if (!e.user) {
      e.user = user.userId;
      await commit();
    }
    actor = { role: e.role, name: e.name, emp: e.id };
  }
  if (req.method === "POST") {
    if (req.headers.get("x-hr") !== "1")
      return reply({ error: "Invalid request." }, 403);
    let data, file;
    if (req.headers.get("content-type")?.includes("multipart/form-data")) {
      const f = await req.formData();
      data = JSON.parse(f.get("data"));
      file = f.get("file");
    } else data = await req.json();
    if (data.rev !== row.revision)
      return reply(
        {
          error:
            "Records changed since you opened this page. Refresh and review before saving.",
        },
        409,
      );
    const { cmd, p } = data;
    try {
      if (cmd === "upload") {
        assert(
          owner &&
            file?.size > 0 &&
            file.size <= 5000000 &&
            /\.(pdf|jpe?g|png|docx)$/i.test(file.name),
          "Choose a PDF, JPG, PNG or DOCX up to 5 MB.",
        );
        p.name = file.name;
        p.key = uid();
      }
      apply(s, actor, cmd, p);
      if (cmd === "upload")
        await env.BUCKET.put(p.key, await file.arrayBuffer());
      await commit();
    } catch (e) {
      return reply({ error: e.message }, 400);
    }
  }
  if (params.has("file")) {
    const doc = s.docs.find(
      (x) => x.id === params.get("file") && (owner || x.emp === actor.emp),
    );
    if (!doc) return new Response(null, { status: 404 });
    const obj = await env.BUCKET.get(doc.key);
    return obj
      ? new Response(obj.body, {
          headers: {
            "Cache-Control": "private, no-store",
            "Content-Type": "application/octet-stream",
            "Content-Disposition":
              "attachment; filename*=UTF-8''" + encodeURIComponent(doc.name),
          },
        })
      : new Response(null, { status: 404 });
  }
  for (const e of s.people) delete e.user;
  if (!owner) {
    const me = actor.emp;
    s.people = s.people
      .filter(
        (e) => e.id === me || (actor.role === "Manager" && e.manager === me),
      )
      .map((e) =>
        e.id === me
          ? e
          : {
              id: e.id,
              name: e.name,
              manager: e.manager,
              code: e.code,
              job: e.job,
              dept: e.dept,
              location: e.location,
              start: e.start,
              status: e.status,
              end: e.end,
            },
      );
    const ids = s.people.map((e) => e.id);
    for (const k of ["docs", "reviews"])
      s[k] = s[k].filter((x) => x.emp === me);
    s.requests = s.requests.filter((x) => ids.includes(x.emp));
    for (const r of s.runs) r.rows = r.rows.filter((x) => x.emp === me);
    for (const day in s.time)
      s.time[day] = Object.fromEntries(
        Object.entries(s.time[day]).filter(([id]) => ids.includes(id)),
      );
    s.goals = (s.goals || []).filter((g) => g.emp === me);
    s.jobs = [];
    s.candidates = [];
    s.adjust = {};
    s.log = [];
  }
  return reply({ s, actor, rev: row.revision, orgs });
}
