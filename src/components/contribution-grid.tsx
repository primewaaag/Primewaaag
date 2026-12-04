"use client";

import { useRef, useState } from "react";
import type { Day } from "@/lib/github";

const FILL = ["var(--g0)", "var(--g1)", "var(--g2)", "var(--g3)", "var(--g4)"];
const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;

type Tip = { day: Day; x: number; y: number; align: "left" | "center" | "right" };

const EDGE = 110; // roughly half a tooltip's width

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function ContributionGrid({
  weeks,
  labels,
  user,
}: {
  weeks: (Day | null)[][];
  labels: { x: number; text: string }[];
  user: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  const width = weeks.length * STEP - GAP;
  const height = 7 * STEP - GAP;

  const show = (day: Day, el: SVGRectElement) => {
    const box = wrap.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!box) return;
    const x = r.left - box.left + r.width / 2;
    // keep the tooltip inside the column near the edges
    const align = x < EDGE ? "left" : x > box.width - EDGE ? "right" : "center";
    setTip({ day, x, y: r.top - box.top, align });
  };

  return (
    <div ref={wrap} className="relative" onMouseLeave={() => setTip(null)}>
      {/* rtl container so narrow screens start scrolled to the most recent weeks */}
      <div
        className="overflow-x-auto pb-1 [direction:rtl] [scrollbar-width:thin]"
        onScroll={() => setTip(null)}
      >
        <svg
          direction="ltr"
          viewBox={`0 -16 ${width} ${height + 16}`}
          className="block h-auto w-full min-w-[520px]"
          role="img"
          aria-label="GitHub contributions in the last year"
        >
          {labels.map((l) => (
            <text key={l.x} x={l.x} y={-5} fontSize={9} fill="var(--muted)">
              {l.text}
            </text>
          ))}
          {weeks.map((w, x) =>
            w.map((d, y) =>
              d ? (
                <a
                  key={d.date}
                  href={`https://github.com/${user}?tab=overview&from=${d.date}&to=${d.date}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${d.count} contributions on ${d.date}`}
                >
                  <rect
                    x={x * STEP}
                    y={y * STEP}
                    width={CELL}
                    height={CELL}
                    rx={2}
                    fill={FILL[d.level]}
                    className="cursor-pointer outline-none transition-[stroke] duration-100"
                    stroke={tip?.day.date === d.date ? "var(--fg)" : "transparent"}
                    strokeWidth={1}
                    onMouseEnter={(e) => show(d, e.currentTarget)}
                    onFocus={(e) => show(d, e.currentTarget)}
                    onBlur={() => setTip(null)}
                  />
                </a>
              ) : null,
            ),
          )}
        </svg>
      </div>

      {tip && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute z-10 -translate-y-full pb-2 ${
            tip.align === "center" ? "-translate-x-1/2" : tip.align === "right" ? "-translate-x-full" : ""
          }`}
          style={{ left: tip.x, top: tip.y }}
        >
          <div
            key={tip.day.date}
            className="animate-[tip-in_140ms_cubic-bezier(0.22,1,0.36,1)] rounded-md border border-line bg-card px-2.5 py-1.5 text-[11px] whitespace-nowrap shadow-lg"
          >
            <span className="font-medium text-fg">
              {tip.day.count === 0 ? "No" : tip.day.count} contribution{tip.day.count === 1 ? "" : "s"}
            </span>
            <span className="text-muted"> · {formatDate(tip.day.date)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
