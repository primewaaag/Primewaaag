// Notes (the blog), newest first. Each `slug` needs a matching src/content/notes/<slug>.mdx.
// `draft: true` keeps a note off the site (no list entry, no page, not in the sitemap).

export type Note = {
  slug: string;
  title: string;
  description: string; // one or two sentences: shown in the list and in link previews
  date: string; // YYYY-MM-DD
  updated?: string; // YYYY-MM-DD
  draft?: boolean;
};

const all: Note[] = [
  {
    slug: "valorant-hidden-mmr",
    title: "How my Valorant hidden MMR checker works",
    description:
      "Riot never shows your MMR, but it leaks it in three places: who you get matched with, how much RR you win and lose, and how you play. Here's how the checker reads them.",
    date: "2026-12-10",
  },
];

export const notes = all.filter((n) => !n.draft);

/** "Dec 10, 2026", the same in every time zone. */
export function formatNoteDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
