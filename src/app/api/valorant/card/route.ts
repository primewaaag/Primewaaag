import { HenrikError } from "@/lib/valorant/henrik";
import { lookupPlayer } from "@/lib/valorant/lookup";
import { limited } from "@/lib/valorant/rate-limit";
import { parseRiotId } from "@/lib/valorant/riot-id";
import { playerShareImage } from "@/lib/valorant/share-image";

// GET /api/valorant/card?id=Name%23TAG: the result as a PNG to save or post (Discord, stories).
export async function GET(req: Request) {
  const id = parseRiotId(new URL(req.url).searchParams.get("id"));
  if (!id) return new Response("Enter a Riot ID like Name#TAG.", { status: 400 });
  if (limited(req)) return new Response("Try again in a minute.", { status: 429 });
  try {
    const image = await playerShareImage(await lookupPlayer(id.name, id.tag));
    const file = `${id.name}-${id.tag}-mmr.png`.replace(/[^A-Za-z0-9._-]/g, "_"); // headers only take plain ASCII
    return new Response(image.body, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${file}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    const status = e instanceof HenrikError ? e.status : 500;
    return new Response("Couldn't make the image.", { status });
  }
}
