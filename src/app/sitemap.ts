import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { notes } from "@/data/notes";
import { site } from "@/data/site";
import { hasSetup } from "@/lib/setup";

export default function sitemap(): MetadataRoute.Sitemap {
  // the sitemap is built with the site, so pages count as changed at the last deploy;
  // notes carry their own date
  const built = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: built,
    changeFrequency: "monthly",
    priority,
  });

  return [
    page("", 1),
    page("/valorant", 0.8),
    ...projects.filter((p) => !p.href).map((p) => page(`/projects/${p.slug}`, 0.7)),
    ...(notes.length ? [page("/notes", 0.6)] : []),
    ...notes.map((n) => ({
      url: `${site.url}/notes/${n.slug}`,
      lastModified: new Date(`${n.updated ?? n.date}T00:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...(hasSetup ? [page("/setup", 0.5)] : []),
    page("/privacy", 0.2),
  ];
}
