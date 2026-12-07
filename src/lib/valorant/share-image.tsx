import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { MmrResult } from "./estimate";
import { isRanked } from "./ranks";

// Link previews for the checker (Discord, X, iMessage...): a player's rank -> estimated MMR,
// or, without a player, the row of rank icons.

export const shareSize = { width: 1200, height: 630 };

const BG = "#0b0b0c";
const FG = "#ececec";
const MUTED = "#8b8b93";
const RED = "#ff4655";
const WIN = "#4ade80";
const LOSS = "#e5484d";

async function icon(tier: number) {
  const t = isRanked(tier) ? tier : 0;
  const png = await readFile(join(process.cwd(), "public/ranks", `${t}.png`));
  return `data:image/png;base64,${png.toString("base64")}`;
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: BG,
        color: FG,
      }}
    >
      {children}
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: MUTED }}>
        <span style={{ color: RED, fontWeight: 700 }}>Valorant hidden MMR checker</span>
        <span>primewaaag.com/valorant</span>
      </div>
    </div>
  );
}

function RankBlock({ src, label, name }: { src: string; label: string; name: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img */}
      <img src={src} alt="" width={130} height={130} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 24, color: MUTED }}>{label}</span>
        <span style={{ fontSize: 54, fontWeight: 700 }}>{name}</span>
      </div>
    </div>
  );
}

export async function genericShareImage() {
  const tiers = [5, 8, 11, 14, 17, 20, 23, 26, 27];
  const icons = await Promise.all(tiers.map(icon));
  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>Is your MMR</div>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>above your rank?</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          {icons.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img
            <img key={i} src={src} alt="" width={104} height={104} style={{ marginBottom: i * 14 }} />
          ))}
        </div>
      </Frame>
    ),
    shareSize,
  );
}

export async function playerShareImage(r: MmrResult) {
  if (!r.current) return genericShareImage();
  const est = r.estimate;
  const [now, mmr] = await Promise.all([icon(r.current.tier), icon(est?.tier ?? 0)]);
  const tone = !est || Math.abs(est.diff) < 35 ? MUTED : est.diff > 0 ? WIN : LOSS;
  const pct = est ? `${est.percent > 0 ? "+" : est.percent < 0 ? "−" : ""}${Math.abs(est.percent)}%` : "";

  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", fontSize: 56, fontWeight: 700, letterSpacing: -1.5 }}>
          {r.player.name}
          <span style={{ color: MUTED, fontWeight: 400 }}>#{r.player.tag}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <RankBlock src={now} label="Rank" name={r.current.name} />
          {est && <span style={{ fontSize: 64, color: tone }}>→</span>}
          {est && <RankBlock src={mmr} label="Hidden MMR" name={est.name} />}
        </div>

        {est ? (
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontSize: 84, fontWeight: 700, color: tone, letterSpacing: -2 }}>{pct}</span>
            <span style={{ fontSize: 32, color: MUTED }}>
              {Math.abs(est.diff) < 35 ? "right at their rank" : est.diff > 0 ? "better than their rank" : "below their rank"}
            </span>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 32, color: MUTED }}>Not enough recent ranked games for an estimate</div>
        )}
      </Frame>
    ),
    shareSize,
  );
}
