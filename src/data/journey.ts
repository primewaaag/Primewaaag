// Timeline entries, newest first.

export type JourneyItem = {
  title: string;
  place?: string;
  period: string;
  text: string;
  href?: string;
};

export const journey: JourneyItem[] = [
  {
    title: "Co-building",
    place: "Loopimir",
    period: "Nov 2026 – Present",
    text: "Software that runs 3D-print farms on its own, built together with Daniel. I build the website, accounts, Stripe payments, the dashboard and the admin panel.",
    href: "/projects/loopimir",
  },
  {
    title: "Built",
    place: "Printimir",
    period: "Aug 2026 – Present",
    text: "Designed and built the whole 3D-printing shop on my own: website, instant price calculator, orders and admin tools. The shop is run by Daniel.",
    href: "/projects/printimir",
  },
  {
    title: "Software developer apprentice",
    period: "Aug 2025 – Present",
    text: "Building applications with C#, .NET, Blazor and Fluent UI, with Azure DevOps for source control, pipelines and work tracking.",
  },
  {
    title: "Creator",
    place: "YouTube · Twitch · TikTok",
    period: "Aug 2023 – Present",
    text: "Streaming games and making videos as @primewaaag.",
  },
];
