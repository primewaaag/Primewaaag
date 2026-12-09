import { MmrChecker } from "@/components/valorant/mmr-checker";

// Questions people actually search for. Shown as a list and, on /valorant, as FAQ structured data.
export const faq: { q: string; a: string }[] = [
  {
    q: "Is this my real hidden MMR?",
    a: "No one outside Riot can see the real number. This is an estimate built from things Riot does show: who you get matched with, how much RR you win and lose, and how well you play.",
  },
  {
    q: "How is the estimate worked out?",
    a: "Three signals are blended. Matchmaking builds lobbies around MMR, so the typical rank of the other players in your recent games points straight at it. When your MMR is above your rank, wins give more RR than losses take, and the other way round. And out-scoring your lobbies nudges the estimate up a little, since Riot says strong play can raise MMR even in a loss.",
  },
  {
    q: "Why do I lose more RR than I gain?",
    a: "Riot gives smaller gains and bigger losses when your MMR is below your rank. Winning more and playing well raises your MMR, and your RR gains grow with it.",
  },
  {
    q: "How many games does it need?",
    a: "At least 3 recent ranked games, and it gets reliable from about 8. It reads up to your last 30 RR changes and the full details of your last 20 matches. Newer games count more, games from an earlier act are left out, and lobbies where you queued with someone a full rank above or below you are skipped.",
  },
  {
    q: "Do I need to log in or give an email?",
    a: "No. Enter a Riot name and tag and that's it. Nothing you enter is stored on the server; recent searches are kept only in your own browser.",
  },
  {
    q: "Does it work for Immortal, Radiant and console?",
    a: "It works at every rank, but from Immortal up RR depends on the leaderboard, so the estimate leans on lobby ranks there. It covers PC ranked only for now.",
  },
];

export function ValorantPage({ initialId }: { initialId?: string }) {
  return (
    <main className="valorant px-6 pt-10 pb-12 sm:px-10">
      {/* keyed so following a link to another player starts a fresh lookup */}
      <MmrChecker key={initialId ?? ""} initialId={initialId} />

      <section className="dashed-top mt-12 pt-6">
        <h2 className="text-sm font-semibold tracking-tight">Questions</h2>
        <div className="mt-2 divide-y divide-line text-sm">
          {faq.map(({ q, a }) => (
            <details key={q} className="group py-3">
              <summary className="flex list-none items-center justify-between gap-4 font-medium marker:hidden">
                {q}
                <span className="text-muted transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-2 max-w-prose leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">
          Data from the{" "}
          <a href="https://docs.henrikdev.xyz" target="_blank" rel="noreferrer" className="underline hover:text-fg">
            HenrikDev API
          </a>
          .
        </p>
      </section>

      <p className="mt-8 text-[11px] leading-relaxed text-muted/80">
        Primewaaag isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or
        anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated
        properties are trademarks or registered trademarks of Riot Games, Inc.
      </p>
    </main>
  );
}
