import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notes } from "@/data/notes";
import { NoteList } from "@/components/latest-notes";

export const metadata: Metadata = {
  title: "Notes",
  description: "Notes on building products, side projects and games.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <main className="px-6 pt-10 pb-12 sm:px-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Home
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Notes</h1>
      <p className="mt-1.5 text-sm text-muted">What I&apos;m building, how it works and what I learn on the way.</p>

      <div className="mt-8">
        {notes.length ? <NoteList list={notes} /> : <p className="text-sm text-muted">Nothing here yet.</p>}
      </div>
    </main>
  );
}
