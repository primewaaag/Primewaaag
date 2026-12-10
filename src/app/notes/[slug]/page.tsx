import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatNoteDate, notes } from "@/data/notes";
import { site } from "@/data/site";

// Every note is prerendered via generateStaticParams; only unknown slugs (which 404)
// render at request time, so blocking there is fine.
export const instant = false;

export function generateStaticParams() {
  return notes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const note = notes.find((n) => n.slug === slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.description,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: {
      type: "article",
      title: note.title,
      description: note.description,
      publishedTime: note.date,
      modifiedTime: note.updated,
    },
  };
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const note = notes.find((n) => n.slug === slug);
  if (!note) notFound();

  const { default: Content } = await import(`@/content/notes/${slug}.mdx`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: note.title,
    description: note.description,
    datePublished: note.date,
    dateModified: note.updated ?? note.date,
    url: `${site.url}/notes/${note.slug}`,
    author: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <article className="px-6 pt-10 pb-12 sm:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
      />
      <Link href="/notes" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> All notes
      </Link>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-balance">{note.title}</h1>
      <p className="mt-2 font-mono text-[11px] text-muted">
        <time dateTime={note.date}>{formatNoteDate(note.date)}</time>
        {note.updated && (
          <>
            {" · updated "}
            <time dateTime={note.updated}>{formatNoteDate(note.updated)}</time>
          </>
        )}
      </p>

      <div className="prose-mdx mt-8 text-[15px]">
        <Content />
      </div>
    </article>
  );
}
