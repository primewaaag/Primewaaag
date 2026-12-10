import Link from "next/link";
import { IntroActions } from "@/components/intro-actions";

const link = "text-fg underline decoration-line underline-offset-[3px] transition hover:decoration-fg";

// Same words as site.bio (used for SEO), with the projects linked.
export function Intro() {
  return (
    <div className="px-6 pb-8 sm:px-10">
      <div className="space-y-3 text-[15px] leading-relaxed text-muted">
        <p>
          Hey, I&apos;m Waaag. I build products on the internet:{" "}
          <Link href="/projects/loopimir" className={link}>
            Loopimir
          </Link>
          , software that runs 3D-print farms on its own,{" "}
          <Link href="/projects/printimir" className={link}>
            Printimir
          </Link>
          , a 3D-printing shop with an instant price calculator, and a free{" "}
          <Link href="/valorant" className={link}>
            Valorant hidden MMR checker
          </Link>
          .
        </p>
        <p>
          By day I&apos;m a software developer apprentice working with C# and .NET. After hours I stream as
          @primewaaag.
        </p>
      </div>

      <IntroActions />
    </div>
  );
}
