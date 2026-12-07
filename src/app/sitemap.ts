import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { hasSetup } from "@/lib/setup";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/valorant`, changeFrequency: "monthly", priority: 0.8 },
    ...(hasSetup ? [{ url: `${site.url}/setup`, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
    ...projects
      .filter((p) => !p.href)
      .map((p) => ({
        url: `${site.url}/projects/${p.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
  ];
}
