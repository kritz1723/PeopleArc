"use client";
import React, { useState } from "react";
import { offset, pretty } from "./model.mjs";
import { segments } from "./insights.mjs";

const percent = (n) => (Number.isFinite(n) ? n + "%" : "No data");

export default function Attendance({ week, current, previous, select }) {
  const [focus, setFocus] = useState(null);
  const values = [...current, ...previous].filter(Number.isFinite);
  const min = Math.max(0, Math.floor((Math.min(...values) - 4) / 20) * 20);
  const y = (value) => (200 * (100 - value)) / (100 - min);
  function series(data, main) {
    return segments(data).map((line) => {
      const path = line
        .map(
          ({ i, value }, index) =>
            (index ? "L" : "M") + i * 100 + "," + y(value),
        )
        .join(" ");
      return (
        <g
          key={line[0].i}
          stroke={main ? "var(--accent)" : "var(--compare)"}
          fill="none"
        >
          {main && line.length > 1 && (
            <path
              d={path + " V200 H" + line[0].i * 100 + " Z"}
              fill="url(#area)"
              stroke="none"
            />
          )}
          <path
            d={path}
            vectorEffect="non-scaling-stroke"
            style={{
              strokeWidth: main ? 2.75 : 2,
              strokeDasharray: main ? "none" : "5 5",
            }}
            strokeLinejoin="round"
          />
        </g>
      );
    });
  }
  const highlight = focus ?? current.findLastIndex(Number.isFinite);
  return (
    <>
      <div className="legend">
        <i /> Selected week <i /> Prior week
      </div>
      <div className="plot">
        {[0, 1, 2, 3, 4].map((t) => (
          <div className="guide" key={t} style={{ top: t * 25 + "%" }}>
            <span>{100 - ((100 - min) * t) / 4}%</span>
          </div>
        ))}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="var(--accent)" stopOpacity=".16" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          {series(previous, false)}
          {series(current, true)}
        </svg>
        {week.map((date, i) => {
          const label =
            pretty(date) +
            ", " +
            percent(current[i]) +
            ". " +
            pretty(offset(date, -7)) +
            ", " +
            percent(previous[i]);
          return (
            <button
              key={date}
              className="sample"
              aria-label={"View attendance for " + label}
              style={{ left: (i * 100) / 6 + "%" }}
              onClick={() => select(date)}
              onMouseEnter={() => setFocus(i)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(null)}
            >
              {[previous, current].map(
                (series, j) =>
                  Number.isFinite(series[i]) && (
                    <i
                      key={j}
                      className={
                        (j ? "now" : "prior") +
                        (j && highlight === i ? " lit" : "")
                      }
                      style={{ top: y(series[i]) / 2 + "%" }}
                    />
                  ),
              )}
              <span>{pretty(date, false)}</span>
              {focus === i && (
                <span
                  className={"tip " + (i < 2 ? "left" : i > 4 ? "right" : "")}
                >
                  {pretty(date, false)} · {percent(current[i])}
                  <br />
                  {pretty(offset(date, -7), false)} · {percent(previous[i])}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
