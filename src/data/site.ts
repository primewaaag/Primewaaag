// Everything personal about the site lives here. Edit freely.

export const site = {
  name: "Primewaaag",
  handle: "primewaaag",
  role: "Indie hacker & developer", // used in the page title / SEO
  // titles that fade in and out under the name in the header
  roles: ["Indie hacker", "Full-stack developer", "Software developer apprentice", "Streamer"],
  url: "https://primewaaag.com",
  email: "primewaaag@gmail.com",
  githubUser: "primewaaag",
  avatar: "/avatar.png", // served from public/, so no outside service sees visitors
  // plain text for search engines and link previews; the page shows the version in intro.tsx, with links
  bio: [
    "Hey, I'm Waaag. I build products on the internet: Loopimir, software that runs 3D-print farms on its own, Printimir, a 3D-printing shop with an instant price calculator, and a free Valorant hidden MMR checker.",
    "By day I'm a software developer apprentice working with C# and .NET. After hours I stream as @primewaaag.",
  ],
  twitchLogin: "primewaaag",
  supportUrl: "https://www.buymeacoffee.com/primewaaag",
} as const;

export type Social = {
  name: "GitHub" | "YouTube" | "Twitch" | "TikTok" | "X" | "Discord" | "Buy Me a Coffee" | "Email";
  href: string;
};

export const socials: Social[] = [
  { name: "GitHub", href: "https://github.com/primewaaag" },
  { name: "YouTube", href: "https://www.youtube.com/@primewaaag" },
  { name: "Twitch", href: "https://www.twitch.tv/primewaaag" },
  { name: "TikTok", href: "https://www.tiktok.com/@primewaaag" },
  { name: "X", href: "https://x.com/primewaaag" },
  { name: "Discord", href: "https://discord.gg/N5T4SXfE2N" },
  { name: "Buy Me a Coffee", href: site.supportUrl },
  { name: "Email", href: `mailto:${site.email}` },
];

// Where people can support you, shown under "Become a supporter". Remove or comment out
// any you don't use; supporters from GitHub, Twitch and Buy Me a Coffee are loaded automatically.
export type SupportPlatform = {
  id: "github" | "twitch" | "bmc" | "youtube";
  name: string;
  description: string;
  href: string;
};

export const supportPlatforms: SupportPlatform[] = [
  {
    id: "github",
    name: "GitHub Sponsors",
    description: "Monthly or one-time sponsorship for my open source work.",
    href: "https://github.com/sponsors/primewaaag",
  },
  {
    id: "twitch",
    name: "Twitch",
    description: "Subscribe to the channel and get emotes and perks.",
    href: "https://www.twitch.tv/subs/primewaaag",
  },
  {
    id: "bmc",
    name: "Buy Me a Coffee",
    description: "A quick one-time thank you, no account needed.",
    href: site.supportUrl,
  },
  // Only if channel memberships are enabled on YouTube:
  // { id: "youtube", name: "YouTube", description: "Join the channel as a member.", href: "https://www.youtube.com/@primewaaag/join" },
];
