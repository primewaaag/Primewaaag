import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Page not found" };

// Places worth going instead of a dead end.
const places = [
  { href: "/#projects", label: "Projects", note: "What I've built" },
  { href: "/valorant", label: "Valorant MMR checker", note: "See where matchmaking really puts you" },
  { href: "/#contact", label: "Get in touch", note: "Email or Discord" },
];

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-mono text-xs text-muted">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Whiffed that one</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        This page doesn&apos;t exist. The link might be broken, or the page was moved.
      </p>

      <ul className="mt-8 w-full max-w-sm divide-y divide-line overflow-hidden rounded-xl border border-line text-left">
        {places.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="group flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-line/40"
            >
              <span>
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-xs text-muted">{p.note}</span>
              </span>
              <ArrowUpRight className="size-4 text-muted transition group-hover:text-fg" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Back to home
      </Link>
    </main>
  );
}
