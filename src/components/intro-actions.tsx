"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Mail, NotebookPen } from "lucide-react";
import { site } from "@/data/site";

// "Get in touch" copies the email (falls back to opening the mail app),
// "Read my notes" opens the blog.

const base =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-200";

// the mail icon turns into a checkmark and the label into "Email copied", then both go back
const icon =
  "col-start-1 row-start-1 size-3.5 transition-[opacity,transform] duration-200 ease-out-soft motion-reduce:transition-none";

export function IntroActions() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  }

  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <button type="button" onClick={copyEmail} title={`Copy ${site.email}`} className={`${base} bg-fg text-bg hover:bg-fg/85`}>
        <span className="relative grid size-3.5 place-items-center" aria-hidden>
          <Mail className={`${icon} ${copied ? "scale-50 opacity-0" : "scale-100 opacity-100"}`} />
          <Check
            strokeWidth={2.5}
            className={`${icon} ${copied ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
          />
        </span>
        {/* both labels share one cell, so the button keeps its width while they swap */}
        <span className="grid">
          <span
            className={`col-start-1 row-start-1 transition-opacity duration-200 ${copied ? "opacity-0" : "opacity-100"}`}
            aria-hidden={copied}
          >
            Get in touch
          </span>
          <span
            className={`col-start-1 row-start-1 transition-opacity duration-200 ${copied ? "opacity-100" : "opacity-0"}`}
            aria-hidden
          >
            Email copied
          </span>
        </span>
        <span className="sr-only" aria-live="polite">
          {copied ? "Email address copied" : ""}
        </span>
      </button>

      <Link href="/notes" className={`${base} border border-line text-muted hover:border-fg/25 hover:text-fg`}>
        <NotebookPen className="size-3.5" aria-hidden />
        Read my notes
      </Link>
    </div>
  );
}
