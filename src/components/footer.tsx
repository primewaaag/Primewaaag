import Link from "next/link";
import { site } from "@/data/site";
import { hasSetup } from "@/lib/setup";

export function Footer() {
  return (
    <footer className="dashed-top flex flex-wrap items-center justify-between gap-2 px-6 py-6 text-[11px] text-muted sm:px-10">
      <span className="flex items-center gap-4">
        © {site.name}
        {hasSetup && (
          <Link href="/setup" className="hover:text-fg">
            Setup
          </Link>
        )}
      </span>
      <a href={`mailto:${site.email}`} className="hover:text-fg">
        {site.email}
      </a>
    </footer>
  );
}
