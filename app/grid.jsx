"use client";
import React, { useState as state } from "react";
import {
  Search,
  SlidersHorizontal,
  Download,
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Inbox,
  X,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { pretty, money } from "./model.mjs";
import { inScope } from "./insights.mjs";
import { Person } from "./hr";
export function download(name, rows) {
  const link = document.createElement("a");
  const data = rows
    .map((r) =>
      r
        .map(
          (x) =>
            '"' +
            String(x ?? "")
              .replace(/^([=+@\-\t\r])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff" + data], { type: "text/csv;charset=utf-8" }),
  );
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
}
export default function Grid({
  rows,
  cols,
  show,
  title,
  person,
  filter,
  setExact,
  vacancyName,
  currency,
  scope,
}) {
  const names = Object.keys(cols),
    [q, Q] = state(typeof filter === "string" ? filter : ""),
    exact = typeof filter === "object" ? filter : {},
    [sort, S] = state(""),
    [dir, D] = state(1),
    [page, P] = state(0),
    [filters, F] = state({}),
    [panel, O] = state(false),
    [visible, V] = state(names),
    [size, Z] = state(10);
  const key = "view:" + scope + ":" + title,
    [saved, H] = state(() => JSON.parse(localStorage.getItem(key) || "{}"));
  const get = (r, k) =>
    typeof cols[k] === "function" ? cols[k](r) : r[cols[k]];
  const value = (r, k) => String(get(r, k) ?? "");
  const result = rows.filter(
    (r) =>
      inScope((k) => (k === "Vacancy" ? r.role : value(r, k)), exact) &&
      names.some((k) => value(r, k).toLowerCase().includes(q.toLowerCase())) &&
      Object.entries(filters).every(([k, v]) =>
        value(r, k).toLowerCase().includes(v.toLowerCase()),
      ),
  );
  if (sort)
    result.sort(
      (a, b) =>
        dir *
        value(a, sort).localeCompare(value(b, sort), "en", { numeric: true }),
    );
  const i = Math.min(page, Math.max(0, Math.ceil(result.length / size) - 1)),
    start = i * size;
  const numeric = (k) =>
    [
      "paid",
      "bonus",
      "gross",
      "net",
      "expense",
      "deduction",
      "n",
      "p",
      "l",
      "allowance",
    ].includes(cols[k]) || k === "Amount";
  const display = (r, k) => {
    const v = get(r, k);
    if (k === names[0] && person) return <Person e={person(r)} />;
    if (v == null || v === "") return "—";
    if (["Status", "Stage"].includes(k))
      return <span className={"badge " + String(v).split(" ")[0]}>{v}</span>;
    if (
      ["bonus", "gross", "net", "expense", "deduction"].includes(cols[k]) ||
      k === "Amount"
    )
      return money(v, currency);
    return /^\d{4}-\d\d-\d\d$/.test(v) ? pretty(v) : v;
  };
  function clear() {
    Q("");
    F({});
    setExact({});
    P(0);
  }
  const count =
    Object.keys(exact).length + Object.values(filters).filter(Boolean).length;
  return (
    <div className="panel tablepanel">
      <div className="bar">
        <label className="find">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search records"
            placeholder="Search records"
            value={q}
            onChange={(e) => {
              Q(e.target.value);
              P(0);
            }}
          />
        </label>
        <button className="outline" onClick={() => O(!panel)}>
          <SlidersHorizontal size={16} />
          Filters {count || ""}
        </button>
        <button
          className="outline"
          onClick={() =>
            download(title, [
              visible,
              ...result.map((r) => visible.map((k) => get(r, k))),
            ])
          }
        >
          <Download size={16} />
          Export
        </button>
      </div>
      {panel && (
        <div className="filters">
          {names.map((k) => (
            <div key={k}>
              <label>
                <input
                  type="checkbox"
                  aria-label={"Show " + k}
                  checked={visible.includes(k)}
                  disabled={visible.includes(k) && visible.length === 1}
                  onChange={() =>
                    V(
                      names.filter((x) =>
                        x === k ? !visible.includes(k) : visible.includes(x),
                      ),
                    )
                  }
                />
                {k}
              </label>
              <input
                aria-label={"Filter " + k}
                value={filters[k] || ""}
                placeholder="Contains…"
                onChange={(e) => {
                  F({ ...filters, [k]: e.target.value });
                  P(0);
                }}
              />
            </div>
          ))}
          <div className="actions">
            <button className="link" onClick={clear}>
              Clear all
            </button>
            <button
              className="link"
              onClick={() => {
                const name = prompt("Save view on this device");
                if (name?.trim()) {
                  const v = {
                    ...saved,
                    [name]: { q, sort, dir, visible, filters, exact },
                  };
                  H(v);
                  localStorage.setItem(key, JSON.stringify(v));
                }
              }}
            >
              Save view
            </button>
            {Object.keys(saved).map((v) => (
              <button
                className="outline"
                key={v}
                onClick={() => {
                  const a = saved[v];
                  Q(a.q);
                  S(a.sort);
                  D(a.dir);
                  V(a.visible);
                  F(a.filters);
                  setExact(a.exact || {});
                  P(0);
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}
      {count > 0 && (
        <div className="bar">
          {Object.entries(exact).map(([k, v]) => (
            <button
              className="scope"
              key={"scope" + k}
              onClick={() => {
                const next = { ...exact };
                delete next[k];
                setExact(next);
                P(0);
              }}
            >
              {k} ·{" "}
              {Array.isArray(v)
                ? v[0] + " + shared"
                : k === "Vacancy"
                  ? vacancyName?.(v) || "Closed role"
                  : v}
              <X size={14} />
            </button>
          ))}
          {Object.entries(filters).map(
            ([k, v]) =>
              v && (
                <button key={k} onClick={() => F({ ...filters, [k]: "" })}>
                  {k} · {v}
                  <X size={14} />
                </button>
              ),
          )}
        </div>
      )}
      <div className="scroll" tabIndex={0} role="region" aria-label={title}>
        <table aria-label={title}>
          <thead>
            <tr>
              {visible.map((k) => (
                <th
                  key={k}
                  scope="col"
                  className={numeric(k) ? "num" : ""}
                  aria-sort={
                    sort !== k ? "none" : dir === 1 ? "ascending" : "descending"
                  }
                >
                  <button
                    onClick={() => {
                      D(sort === k ? -dir : 1);
                      S(k);
                      P(0);
                    }}
                  >
                    {k}
                    {sort !== k ? (
                      <ArrowDownUp size={13} />
                    ) : dir === 1 ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    )}
                  </button>
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {result.slice(start, start + size).map((r, j) => (
              <tr
                key={j}
                onClick={() => show(r)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") show(r);
                }}
              >
                {visible.map((k, x) =>
                  x ? (
                    <td className={numeric(k) ? "num" : ""} key={k}>
                      {display(r, k)}
                    </td>
                  ) : (
                    <th scope="row" key={k}>
                      {display(r, k)}
                    </th>
                  ),
                )}
                <td>
                  <ChevronRight size={16} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!result.length && (
        <div className="empty">
          <Inbox />
          {rows.length ? "No matching records." : "No records yet."}
          {(q || count > 0) && (
            <button className="link" onClick={clear}>
              Clear search and filters
            </button>
          )}
        </div>
      )}
      <div className="pager">
        {result.length ? start + 1 : 0}–{Math.min(start + size, result.length)}{" "}
        of {result.length}{" "}
        <select
          aria-label="Rows per page"
          value={size}
          onChange={(e) => {
            Z(+e.target.value);
            P(0);
          }}
        >
          {[5, 10, 20, 50].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <button
          className="icon"
          aria-label="Previous"
          disabled={!i}
          onClick={() => P(i - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon"
          aria-label="Next"
          disabled={start + size >= result.length}
          onClick={() => P(i + 1)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
