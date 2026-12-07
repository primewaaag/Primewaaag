import type { Metadata } from "next";
import { MmrChecker } from "@/components/valorant/mmr-checker";

export const metadata: Metadata = {
  title: "Valorant hidden MMR checker",
  description:
    "Free Valorant hidden MMR estimate from your recent ranked games. No sign-up, no email: just enter your Riot ID.",
  alternates: { canonical: "/valorant" },
};

export default function ValorantPage() {
  return (
    <main className="px-6 pt-10 pb-12 sm:px-10">
      <MmrChecker />

      <details className="group dashed-top mt-12 pt-6 text-sm leading-relaxed text-muted">
        <summary className="list-none font-medium text-fg marker:hidden">
          How the estimate works
          <span className="ml-1.5 inline-block text-muted transition group-open:rotate-45">+</span>
        </summary>
        <div className="mt-3 max-w-prose space-y-3">
          <p>
            Riot never shows your MMR, but two things give it away. Matchmaking builds lobbies around MMR, so the
            average rank of the other players in your recent games points straight at it. And when your MMR is above
            your rank, wins give more RR than losses take; below it, the other way round. Both are blended into one
            estimate, and more recent ranked games make it more reliable.
          </p>
          <p>
            It&apos;s an estimate, not Riot&apos;s own number. Data comes from the{" "}
            <a href="https://docs.henrikdev.xyz" target="_blank" rel="noreferrer" className="underline hover:text-fg">
              HenrikDev API
            </a>
            , and nothing you enter is stored.
          </p>
        </div>
      </details>

      <p className="mt-8 text-[11px] leading-relaxed text-muted/80">
        Primewaaag isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or
        anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated
        properties are trademarks or registered trademarks of Riot Games, Inc.
      </p>
    </main>
  );
}
