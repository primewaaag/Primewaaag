// Everything personal about the site lives here. Edit freely.

export const site = {
  name: "Primewaaag",
  handle: "primewaaag",
  role: "Software Engineer", // used in the page title / SEO
  // titles that fade in and out under the name in the header
  roles: ["Software Engineer", "Full-Stack Developer", "Marketing & Growth", "Streamer", "Content Creator"],
  url: "https://primewaaag.com",
  email: "primewaaag@gmail.com",
  githubUser: "primewaaag",
  avatar: "https://github.com/primewaaag.png",
  bio: [
    "Hey, I'm Waaag, a developer with a passion for building digital products, exploring new technologies and turning ideas into reality. I value clean code, thoughtful design and creating things that are both useful and enjoyable to use.",
    "I spend most of my time developing web applications, building tools and experimenting with new projects. I'm always looking for opportunities to learn, improve and challenge myself.",
    "Outside of development, you'll usually find me gaming, streaming or exploring new ideas for my next project.",
  ],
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
