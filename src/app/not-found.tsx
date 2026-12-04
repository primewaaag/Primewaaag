import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-mono text-xs text-muted">404</p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">This page doesn&apos;t exist</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        The link might be broken, or the page was moved. Let&apos;s get you back home.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-3 py-1.5 text-xs font-medium hover:bg-line/60"
      >
        <ArrowLeft className="size-3.5" />
        Back to home
      </Link>
    </main>
  );
}
