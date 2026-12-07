import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Home
      </Link>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Valorant hidden MMR checker</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted">
        See whether your hidden MMR is above or below your rank. Free, no sign-up, no email: just your Riot ID.
      </p>

      <MmrChecker />

      <section className="dashed-top mt-10 pt-8 text-sm leading-relaxed text-muted">
        <h2 className="mb-2 text-sm font-semibold tracking-tight text-fg">How it works</h2>
        <p>
          Riot never shows your MMR, so this estimates it from two things that give it away. Matchmaking builds lobbies
          around MMR, so the <span className="text-fg">average rank of the other players</span> in your recent games
          points straight at it. And when your MMR is above your rank, <span className="text-fg">wins give more RR
          than losses take</span>; below it, the other way round. Both are blended into one estimate. More recent ranked
          games mean a more reliable result.
        </p>
        <p className="mt-3">
          It&apos;s an estimate, not Riot&apos;s real number. Data from the{" "}
          <a href="https://docs.henrikdev.xyz" target="_blank" rel="noreferrer" className="underline hover:text-fg">
            HenrikDev API
          </a>
          ; nothing you enter is stored.
        </p>
        <p className="mt-3 text-xs">
          Primewaaag isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or
          anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated
          properties are trademarks or registered trademarks of Riot Games, Inc.
        </p>
      </section>
    </main>
  );
}
