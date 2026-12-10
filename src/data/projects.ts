import { devicon, iconify, skill, type Skill } from "@/data/skills";

// Projects shown on the home page, in this order. Each `slug` needs a matching
// src/content/projects/<slug>.mdx file for its detail page, unless the project sets
// `href`: then the card opens that page (e.g. a tool on this site) and there is no write-up.
// `stack` reuses the icons from src/data/skills.ts via skill("Name"); add one-offs inline.
// `image` is a screenshot in /public/projects; without one the card gets a generated cover.

export type ProjectStatus = "Live" | "Private beta" | "Free tool" | "In progress" | "Archived";

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  status: ProjectStatus; // shown as a badge on the card and the project page
  tags: string[];
  stack: Skill[]; // tech stack, shown as icons on the card and chips on the project page
  repo?: string;
  live?: string;
  href?: string; // open this page instead of /projects/<slug>
  image?: string;
  accent: string; // used for the placeholder cover when there is no image
  usage?: "valorant-checks"; // show a live usage count on the card
};

export const projects: Project[] = [
  {
    slug: "loopimir",
    name: "Loopimir",
    tagline: "Software that runs Bambu Lab print farms on its own: cloud slicing, a job queue and one dashboard.",
    status: "Private beta",
    tags: ["SaaS", "3D printing", "Hardware"],
    stack: [
      skill("TypeScript"),
      skill("React"),
      skill("Vite"),
      skill("Node.js"),
      skill("Express.js"),
      skill("PostgreSQL"),
      skill("Firebase"),
      skill("Stripe"),
      skill("Resend"),
      skill("Python"),
      { name: "ESP32", icon: iconify("simple-icons:espressif"), invertDark: true },
      skill("Docker"),
      skill("Railway"),
    ],
    live: "https://loopimir.ch/en/",
    image: "/projects/loopimir.png",
    accent: "#2563eb",
  },
  {
    slug: "printimir",
    name: "Printimir",
    tagline: "3D-printing shop with an instant price calculator, orders and admin tools.",
    status: "Live",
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
    live: "https://printimir.ch/en/",
    image: "/projects/printimir.png",
    accent: "#f97316",
  },
  {
    slug: "valorant-mmr",
    name: "Valorant MMR Checker",
    tagline: "Free hidden MMR estimate for any Riot ID. No sign-up, no email.",
    status: "Free tool",
    tags: ["Web", "Tool", "Gaming"],
    stack: [skill("TypeScript"), skill("React"), skill("Next.js"), skill("Tailwind CSS"), skill("Railway")],
    href: "/valorant",
    usage: "valorant-checks",
    image: "/projects/valorant-mmr.png",
    accent: "#ff4655",
  },
];
