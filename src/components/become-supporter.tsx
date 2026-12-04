"use client";

import { useRef } from "react";
import { ArrowUpRight, Heart, X } from "lucide-react";
import { supportPlatforms } from "@/data/site";
import { PlatformIcon } from "@/components/platform-icon";

/** "Become a supporter" button that opens a popup with every platform people can support on. */
export function BecomeSupporter() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-fg px-3.5 py-2 text-xs font-semibold text-bg transition hover:opacity-90"
      >
        <Heart className="size-3.5" />
        Become a supporter
      </button>

      {/* native <dialog>: focus trap, Esc to close and inert background for free */}
      <dialog
        ref={dialog}
        aria-labelledby="support-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()} // click on the backdrop
        className="support-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-bg p-0 text-fg shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)]"
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="support-title" className="text-base font-semibold tracking-tight">
                Become a supporter
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Pick whatever fits you best. Your name shows up in the supporters list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-line/60 hover:text-fg"
            >
              <X className="size-4" />
            </button>
          </div>

          <ul className="mt-4 space-y-2">
            {supportPlatforms.map((p) => (
              <li key={p.id}>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 rounded-xl border border-line bg-card p-3 transition hover:border-muted/50"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-bg/50">
                    <PlatformIcon id={p.id} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{p.name}</span>
                    <span className="block text-xs leading-relaxed text-muted">{p.description}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
