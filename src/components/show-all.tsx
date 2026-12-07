"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

/** Shows `short` with a button that swaps in the full `children`. */
export function ShowAll({
  short,
  label,
  children,
}: {
  short: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {open ? children : short}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-3 inline-flex items-center gap-1 text-xs text-muted transition hover:text-fg"
      >
        {open ? "Show less" : label}
        <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
    </div>
  );
}
