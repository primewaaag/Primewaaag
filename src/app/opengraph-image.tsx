import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

// Link preview card shown when the site is shared (Discord, X, iMessage, ...).
export const alt = `${site.name} · ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const avatar = await readFile(join(process.cwd(), "src/assets/avatar.png"));
const avatarSrc = `data:image/png;base64,${avatar.toString("base64")}`;
// the first title ("Indie hacker") is already in the big line under the name
const roles = site.roles.slice(1, 4);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0b0b0c",
          backgroundImage: "radial-gradient(#1d1d21 2px, transparent 2px)",
          backgroundSize: "28px 28px",
          color: "#ececec",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img */}
          <img src={avatarSrc} alt="" width={168} height={168} style={{ borderRadius: 36, border: "2px solid #222226" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>{site.name}</div>
            <div style={{ fontSize: 36, color: "#8b8b93" }}>{site.role}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {roles.map((r) => (
              <div
                key={r}
                style={{
                  display: "flex",
                  fontSize: 24,
                  color: "#ececec",
                  background: "#121214",
                  border: "1px solid #222226",
                  borderRadius: 12,
                  padding: "10px 20px",
                }}
              >
                {r}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 28, color: "#8b8b93" }}>{new URL(site.url).host}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
