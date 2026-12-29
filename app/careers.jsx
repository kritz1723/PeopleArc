"use client";
import React, { useState, useEffect } from "react";
import { BriefcaseBusiness, MapPin, Check } from "lucide-react";
import { Form, Modal } from "./form";
import { pretty } from "./model.mjs";
export default function Careers({ id }) {
  const [data, set] = useState(),
    [job, select] = useState(),
    [busy, working] = useState(false),
    [error, fail] = useState(""),
    [q, search] = useState("");
  async function load(p) {
    working(true);
    fail("");
    try {
      const r = await fetch(
        "/api/hr?careers=1&org=" + encodeURIComponent(id),
        p
          ? {
              method: "POST",
              headers: { "x-hr": "1", "Content-Type": "application/json" },
              body: JSON.stringify({ ...p, role: job.id }),
            }
          : {},
      );
      const result = await r.json();
      if (result.error) throw new Error(result.error);
      set(result);
      select(null);
    } catch (e) {
      fail(e.message);
    } finally {
      working(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  if (!data)
    return <div className="empty">{error || "Loading open roles…"}</div>;
  const jobs = data.jobs.filter((x) =>
    (x.job + " " + x.dept + " " + x.location)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <div className="app careers">
      <header>
        <img src="/favicon.svg" width={34} alt="" />
        <h2>{data.org} · Careers</h2>
      </header>
      <main>
        {data.applications.length > 0 && (
          <>
            <h2>My applications</h2>
            {data.applications.map((x, i) => (
              <div className="panel summary" key={i}>
                <Check />
                {x.job} · {pretty(x.date)}
                <span className="badge">{x.stage}</span>
              </div>
            ))}
          </>
        )}
        <div className="heading">
          <h1>Open positions</h1>
          <input
            type="search"
            aria-label="Search roles"
            placeholder="Role, team or location"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <div className="jobgrid">
          {jobs.map((j) => (
            <section className="panel job" key={j.id}>
              <BriefcaseBusiness />
              <h2>{j.job}</h2>
              <p>
                {j.location} · {j.dept}
              </p>
              <p>{j.notes}</p>
              <button
                className="primary"
                onClick={() => {
                  fail("");
                  select(j);
                }}
              >
                Apply for this role
              </button>
            </section>
          ))}
          {!jobs.length && <p>No matching openings.</p>}
        </div>
      </main>
      {job && (
        <Modal
          title={job.job}
          close={() => select(null)}
          issue={error}
          busy={busy}
        >
          <p>
            Your application uses {data.email}. The hiring team will see your
            name, email and application.
          </p>
          <Form
            fields={[
              { key: "name", label: "Full name", type: "text" },
              {
                key: "notes",
                label: "Experience and résumé link",
                type: "textarea",
              },
            ]}
            busy={busy}
            onChange={() => {}}
            submit={load}
            label="Submit application"
          />
        </Modal>
      )}
    </div>
  );
}
