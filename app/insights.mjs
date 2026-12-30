import { attendance, isActive, mark, present } from "./model.mjs";

export function canReview(actor, employee, request) {
  return (
    actor.role === "HR Admin" ||
    (actor.role === "Manager" &&
      employee?.manager === actor.emp &&
      employee.id !== actor.emp &&
      request.type !== "Site transfer")
  );
}

export function inScope(row, filters) {
  return Object.entries(filters).every(([key, wanted]) =>
    Array.isArray(wanted) ? wanted.includes(row(key)) : row(key) === wanted,
  );
}

export function dayStats(s, selected, day) {
  const active = selected.filter((e) => isActive(e, day));
  const ids = new Set(active.map((e) => e.id));
  const hasData =
    active.some((e) => {
      const record = s.time[day]?.[e.id];
      return record?.status && record.status !== "Unmarked";
    }) ||
    s.requests.some(
      (r) =>
        ids.has(r.emp) &&
        r.status === "Approved" &&
        attendance(r.type) &&
        r.from <= day &&
        day <= r.to,
    );
  const marks = active.map((e) => mark(s, e.id, day));
  const here = marks.filter(present).length;
  return {
    active,
    here,
    on: marks.filter((m) => m === "On leave").length,
    rate:
      active.length && hasData
        ? Math.round((100 * here) / active.length)
        : null,
  };
}

// A missing day breaks the line. An observed 0% still gets a point.
export function segments(values) {
  const lines = [];
  values.forEach((value, i) => {
    if (!Number.isFinite(value)) return;
    if (!Number.isFinite(values[i - 1])) lines.push([]);
    lines.at(-1).push({ i, value });
  });
  return lines;
}
