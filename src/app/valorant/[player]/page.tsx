import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ValorantPage } from "@/components/valorant/valorant-page";
import { parsePlayerSlug } from "@/lib/valorant/riot-id";

// /valorant/Name-TAG: the checker opened on one player, with its own link preview.
// Any name can be looked up, so nothing is prerendered.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/valorant/[player]">): Promise<Metadata> {
  const id = parsePlayerSlug((await params).player);
  if (!id) return {};
  const title = `${id.name}#${id.tag} hidden MMR`;
  return {
    title,
    description: `${id.name}#${id.tag}'s estimated Valorant hidden MMR, rank and recent ranked games.`,
    openGraph: { title },
    // one page per player would flood search results; the checker itself is what should rank
    robots: { index: false, follow: true },
  };
}

export default async function PlayerPage({ params }: PageProps<"/valorant/[player]">) {
  const id = parsePlayerSlug((await params).player);
  if (!id) notFound();
  return <ValorantPage initialId={`${id.name}#${id.tag}`} />;
}
