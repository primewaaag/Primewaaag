import { genericShareImage, shareSize } from "@/lib/valorant/share-image";

export const alt = "Valorant hidden MMR checker: is your MMR above your rank?";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return genericShareImage();
}
