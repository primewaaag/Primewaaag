import { genericShareImage, playerShareImage, shareSize } from "@/lib/valorant/share-image";
import { lookupPlayer } from "@/lib/valorant/lookup";
import { parsePlayerSlug } from "@/lib/valorant/riot-id";

export const alt = "Estimated Valorant hidden MMR";
export const size = shareSize;
export const contentType = "image/png";

// A player's rank -> estimated MMR. If the lookup fails (unknown name, API busy) the
// general preview is used, so a shared link always shows something.
export default async function Image({ params }: { params: Promise<{ player: string }> }) {
  const id = parsePlayerSlug((await params).player);
  if (!id) return genericShareImage();
  try {
    return await playerShareImage(await lookupPlayer(id.name, id.tag));
  } catch {
    return genericShareImage();
  }
}
