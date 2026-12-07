import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { valorantSettings } from "@/data/setup";
import { filledSections, hasSetup, hasValorantSettings } from "@/lib/setup";
import { CopyCode } from "@/components/copy-code";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Setup",
  description: `The PC, gear and Valorant settings ${site.name} uses for gaming and streaming.`,
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[10rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

export default function SetupPage() {
  if (!hasSetup) notFound(); // nothing filled in yet in src/data/setup.ts

  const v = valorantSettings;
  const edpi = v.dpi && v.sensitivity ? Math.round(v.dpi * v.sensitivity) : undefined;

  return (
    <main className="px-6 pt-10 pb-12 sm:px-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Home
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Setup</h1>
      <p className="mt-1.5 text-sm text-muted">What I game and stream on.</p>

      {filledSections.map((s) => (
        <section key={s.title} className="mt-10">
          <h2 className="text-sm font-semibold tracking-tight">{s.title}</h2>
          <dl className="mt-2 divide-y divide-line border-y border-line">
            {s.rows.map((r) => (
              <Row key={r.label} label={r.label}>
                {r.link ? (
                  <a
                    href={r.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline decoration-line underline-offset-[3px] hover:decoration-fg"
                  >
                    {r.value}
                    <ArrowUpRight className="size-3.5 text-muted" aria-hidden />
                  </a>
                ) : (
                  r.value
                )}
              </Row>
            ))}
          </dl>
        </section>
      ))}

      {hasValorantSettings && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold tracking-tight">Valorant settings</h2>
          <dl className="mt-2 divide-y divide-line border-y border-line">
            {v.dpi > 0 && <Row label="DPI">{v.dpi}</Row>}
            {v.sensitivity > 0 && <Row label="Sensitivity">{v.sensitivity}</Row>}
            {edpi && <Row label="eDPI">{edpi}</Row>}
            {v.resolution.trim() && <Row label="Resolution">{v.resolution}</Row>}
          </dl>
          {v.crosshair.trim() && (
            <div className="mt-4">
              <p className="mb-2 text-xs text-muted">Crosshair code</p>
              <CopyCode code={v.crosshair.trim()} label="crosshair code" />
            </div>
          )}
          <p className="mt-4 text-xs text-muted">
            Curious how your rank holds up?{" "}
            <Link
              href="/valorant"
              className="text-fg underline decoration-line underline-offset-[3px] hover:decoration-fg"
            >
              Check your hidden MMR
            </Link>
            .
          </p>
        </section>
      )}
    </main>
  );
}
