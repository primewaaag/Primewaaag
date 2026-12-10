import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatNoteDate, notes, type Note } from "@/data/notes";
import { Section } from "@/components/section";

const SHOWN = 3;

/** Notes as a list of title, date and one-line description. */
export function NoteList({ list }: { list: Note[] }) {
  return (
    <ul className="-mx-3 space-y-1">
      {list.map((n) => (
        <li key={n.slug}>
          <Link href={`/notes/${n.slug}`} className="group block rounded-lg px-3 py-2.5 transition hover:bg-line/40">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3 className="text-sm font-medium group-hover:underline group-hover:decoration-line group-hover:underline-offset-[3px]">
                {n.title}
              </h3>
              <time dateTime={n.date} className="font-mono text-[11px] text-muted">
                {formatNoteDate(n.date)}
              </time>
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{n.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The newest notes on the home page; the whole section is left out until there is one. */
export function LatestNotes() {
  if (!notes.length) return null;
  return (
    <Section
      id="notes"
      title="Notes"
      action={
        notes.length > SHOWN ? (
          <Link href="/notes" className="inline-flex items-center gap-0.5 text-xs text-muted hover:text-fg">
            All notes <ArrowUpRight className="size-3" aria-hidden />
          </Link>
        ) : undefined
      }
    >
      <NoteList list={notes.slice(0, SHOWN)} />
    </Section>
  );
}
