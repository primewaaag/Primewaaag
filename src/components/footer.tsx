import Link from "next/link";
import { site } from "@/data/site";
import { hasSetup } from "@/lib/setup";
import { notes } from "@/data/notes";

const repo = `https://github.com/${site.githubUser}/${site.githubUser}`;

const links = [
  ...(notes.length ? [{ href: "/notes", label: "Notes" }] : []),
  { href: "/valorant", label: "Valorant checker" },
  ...(hasSetup ? [{ href: "/setup", label: "Setup" }] : []),
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  return (
    <footer className="dashed-top flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-6 text-[11px] text-muted sm:px-10">
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span>© {site.name}</span>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="hover:text-fg">
            {l.label}
          </Link>
        ))}
        <a href={repo} target="_blank" rel="noreferrer" className="hover:text-fg">
          Source
        </a>
      </nav>
      <a href={`mailto:${site.email}`} className="hover:text-fg">
        {site.email}
      </a>
    </footer>
  );
}
