import { devicon, iconify, skill, type Skill } from "@/data/skills";

// Projects shown on the home page. Each `slug` needs a matching
// src/content/projects/<slug>.mdx file for its detail page.
// `stack` reuses the icons from Skills & tools via skill("Name"); add one-offs inline.
// `image` is optional: drop a screenshot in /public/projects and set the path.

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  tags: string[];
  stack: Skill[]; // tech stack, shown as icons on the card and chips on the project page
  repo?: string;
  live?: string;
  image?: string; // also the fallback when the live preview is unavailable
  livePreview?: boolean; // show a daily-refreshed screenshot of `live`
  accent: string; // used for the placeholder cover when there is no image
};

export const projects: Project[] = [
  {
    slug: "printimir",
    name: "Printimir",
    tagline: "3D-printing shop with live price calculator, orders and admin tooling.",
    tags: ["Web", "E-commerce", "3D printing"],
    stack: [
      // frontend
      skill("JavaScript"),
      skill("HTML"),
      skill("CSS"),
      { name: "Three.js", icon: devicon("threejs/threejs-original.svg"), invertDark: true },
      { name: "Babylon.js", icon: devicon("babylonjs/babylonjs-original.svg") },
      // backend & services
      skill("Node.js"),
      skill("Express.js"),
      skill("Firebase"),
      skill("Stripe"),
      skill("Resend"),
      { name: "Claude", icon: iconify("logos:claude-icon") },
      // monitoring & analytics
      skill("Sentry"),
      { name: "PostHog", icon: iconify("logos:posthog-icon") },
      skill("Google Analytics"),
      // hosting
      skill("Docker"),
      skill("Railway"),
      skill("Cloudflare"),
    ],
    live: "https://printimir.ch",
    image: "/projects/printimir.png",
    livePreview: true,
    accent: "#f97316",
  },
];
