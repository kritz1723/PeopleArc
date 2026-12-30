"use client";
import React, { useState, useRef, useEffect } from "react";
import { X, TriangleAlert } from "lucide-react";
export function Modal({ title, children, close, busy, issue }) {
  const ref = useRef(),
    dirty = useRef(false),
    [warn, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  function exit() {
    if (busy) return;
    if (dirty.current) set(true);
    else close();
  }
  return (
    <dialog
      ref={ref}
      className={
        [
          "Add employee",
          "Edit employee",
          "Hire applicant",
          "Employee profile",
          "Request details",
          "New request",
          "New claim",
          "Application",
          "Attendance record",
          "Salary calculation",
          "Payslip",
        ].includes(title)
          ? "drawer"
          : ""
      }
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (warn) set(false);
        else exit();
      }}
      onClick={(e) => {
        if (e.target === ref.current) exit();
      }}
    >
      <div className="inside">
        <div className="modalhead">
          <h2>{title}</h2>
          <button className="icon" onClick={exit} aria-label="Close">
            <X />
          </button>
        </div>
        {warn && (
          <div className="warning">
            <p>Discard your unsaved changes?</p>
            <div className="actions">
              <button className="primary" autoFocus onClick={() => set(false)}>
                Keep editing
              </button>
              <button className="outline" onClick={close}>
                Discard
              </button>
            </div>
          </div>
        )}
        <div
          className="content"
          hidden={warn}
          onChange={(e) => {
            if (e.target.closest("form")) dirty.current = true;
          }}
        >
          {children}
        </div>
        {issue && (
          <div role="alert" className="issue">
            <TriangleAlert size={18} />
            {issue}
          </div>
        )}
      </div>
    </dialog>
  );
}
export function Form({ fields, submit, label, busy, onChange }) {
  const [errors, S] = useState({});
  function validate(el) {
    return el.validity.valueMissing ||
      (el.type !== "file" && !el.value.trim() && el.required)
      ? "Complete this field."
      : !el.validity.valid
        ? el.validationMessage
        : "";
  }
  function send(e) {
    e.preventDefault();
    const els = Array.from(e.currentTarget.elements).filter((i) => i.name),
      err = Object.fromEntries(els.map((i) => [i.name, validate(i)]));
    S(err);
    const bad = els.find((i) => err[i.name]);
    if (bad) {
      bad.focus();
      return;
    }
    submit(Object.fromEntries(new FormData(e.currentTarget)));
  }
  return (
    <form noValidate onSubmit={send}>
      <small>
        <b className="star">*</b> Mandatory field
      </small>
      {fields.map(({ key, label, type, value, optional }) => {
        const props = {
          name: key,
          defaultValue: type === "file" ? undefined : value,
          required: !optional,
          "aria-invalid": !!errors[key],
          onBlur: (e) => {
            if (e.target.value) S({ ...errors, [key]: validate(e.target) });
          },
          onChange: (e) => {
            S({ ...errors, [key]: "" });
            onChange(key, e.target.value);
          },
        };
        return (
          <label className="field" key={key}>
            <span>
              {!optional && <b className="star">* </b>}
              {label}
              {optional ? " (optional)" : ""}
            </span>
            {Array.isArray(type) ? (
              <select {...props}>
                <option value="">Choose…</option>
                {type.map((o) =>
                  Array.isArray(o) ? (
                    <option key={o[0]} value={o[0]}>
                      {o[1]}
                    </option>
                  ) : (
                    <option key={o}>{o}</option>
                  ),
                )}
              </select>
            ) : type === "textarea" ? (
              <textarea {...props} rows="3" maxLength={240} />
            ) : (
              <input
                {...props}
                type={type}
                maxLength={240}
                min={type === "number" ? 0 : undefined}
                accept={
                  type === "file" ? ".pdf,.jpg,.jpeg,.docx,.png" : undefined
                }
              />
            )}
            {errors[key] && (
              <small role="alert" className="star">
                {errors[key]}
              </small>
            )}
          </label>
        );
      })}
      <footer>
        <button
          type="button"
          className="outline"
          onClick={(e) =>
            e.target
              .closest("dialog")
              .querySelector(".modalhead button")
              .click()
          }
        >
          Cancel
        </button>
        <button className="primary" disabled={busy}>
          {busy ? "Saving…" : label}
        </button>
      </footer>
    </form>
  );
}
