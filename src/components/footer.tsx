import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="dashed-top flex flex-wrap items-center justify-between gap-2 px-6 py-6 text-[11px] text-muted sm:px-10">
      <span>© {site.name}</span>
      <a href={`mailto:${site.email}`} className="hover:text-fg">
        {site.email}
      </a>
    </footer>
  );
}
