"use client";
import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { pretty, checklists } from "./model.mjs";
const themes = [
  ["lagoon", "Lagoon", "Teal and slate on cool white"],
  ["iris", "Iris", "Indigo and copper on soft lilac"],
  ["midnight", "Midnight", "Mint and amber on deep blue"],
];
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved =
      typeof window === "undefined"
        ? null
        : localStorage.getItem("peoplearc-theme");
    return themes.some(([id]) => saved === id) ? saved : "lagoon";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return [
    theme,
    (id) => {
      setTheme(id);
      localStorage.setItem("peoplearc-theme", id);
    },
  ];
}
export function Appearance({ theme, choose }) {
  return (
    <div className="themes">
      {themes.map(([id, name, desc]) => (
        <button key={id} onClick={() => choose(id)} aria-pressed={theme === id}>
          <span className="swatches" data-theme={id}>
            <i />
            <i />
            <i />
          </span>
          <span>
            <b>{name}</b>
            <small>{desc}</small>
          </span>
          {theme === id && <Check size={19} />}
        </button>
      ))}
      <small>Saved on this device for all your workspaces.</small>
    </div>
  );
}
export function Journey({ employee: e }) {
  const stages = ["Onboarding", "Active", "Offboarding", "Exited"];
  const current = stages.indexOf(e.status);
  const tasks = checklists[e.status];
  return (
    <section className="journey" aria-label="Employment timeline">
      <ol>
        {stages.map((label, i) => (
          <li
            key={label}
            aria-current={i === current ? "step" : undefined}
            className={i <= current ? "reached" : ""}
          >
            <i />
            {label}
          </li>
        ))}
      </ol>
      <small>
        {e.end ? "Last day " + pretty(e.end) : "Start date " + pretty(e.start)}
        {tasks &&
          " · " +
            (e.checks?.length || 0) +
            " of " +
            tasks.length +
            " tasks complete"}
      </small>
    </section>
  );
}

export function BrandMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="var(--accent)" />
      <g fill="var(--on-accent)">
        <circle cx="15" cy="12" r="4.7" />
        <circle cx="27" cy="15" r="3.8" opacity=".72" />
        <path opacity=".72" d="M19 31c0-7 5-11 13-11v3c0 5-6 8-13 8Z" />
        <path d="M8 31V20c8 0 12 3 12 11Z" />
      </g>
    </svg>
  );
}
