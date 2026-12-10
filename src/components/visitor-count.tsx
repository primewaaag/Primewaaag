"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

const KEY = "pw-visited";
// Shown once the number means something; a small count looks emptier than none.
const MIN = 100;

// Total visitors, counted once per browser (see src/app/api/visits/route.ts).
export function VisitorCount() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let first = false;
    try {
      first = !localStorage.getItem(KEY);
    } catch {
      // storage blocked: just show the number without counting
    }

    fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new: first }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { total: number } | null) => {
        if (!d) return;
        setTotal(d.total);
        if (first) {
          try {
            localStorage.setItem(KEY, "1");
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  if (total !== null && total < MIN) return null;

  const label = total === null ? "" : `${total.toLocaleString("en-US")} visitor${total === 1 ? "" : "s"}`;

  return (
    <span
      title={label}
      aria-label={label || undefined}
      className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-muted tabular-nums transition-opacity duration-500 ${
        total === null ? "opacity-0" : "opacity-100"
      }`}
    >
      <Eye className="size-3.5" aria-hidden />
      {total === null ? "0" : total.toLocaleString("en-US")}
    </span>
  );
}
