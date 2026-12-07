import Link from "next/link";
import { IntroActions } from "@/components/intro-actions";

const link = "text-fg underline decoration-line underline-offset-[3px] transition hover:decoration-fg";

// Same words as site.bio (used for SEO), with the projects linked.
export function Intro() {
  return (
    <div className="px-6 pb-8 sm:px-10">
      <div className="space-y-3 text-[15px] leading-relaxed text-muted">
        <p>
          Hey, I&apos;m Waaag. I build web apps and tools, like{" "}
          <a href="https://printimir.ch" target="_blank" rel="noreferrer" className={link}>
            Printimir
          </a>
          , a 3D-printing shop with an instant price calculator, and a free{" "}
          <Link href="/valorant" className={link}>
            Valorant hidden MMR checker
          </Link>
          .
        </p>
        <p>
          By day I write C# and .NET as a software engineer. After hours I&apos;m gaming and streaming as @primewaaag.
        </p>
      </div>

      <IntroActions />
    </div>
  );
}
