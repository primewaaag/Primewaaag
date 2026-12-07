"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** A code in a monospace box with a copy button, e.g. a Valorant crosshair code. */
export function CopyCode({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  return (
    <div className="flex items-stretch overflow-hidden rounded-md border border-line bg-card">
      <code className="min-w-0 flex-1 truncate px-3 py-2 font-mono text-xs" title={code}>
        {code}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="inline-flex shrink-0 items-center gap-1.5 border-l border-line px-3 text-xs text-muted transition hover:text-fg"
      >
        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
