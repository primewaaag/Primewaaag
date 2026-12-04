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
    title: "Support & Helper",
    place: "Printimir",
    period: "Aug 2026 – Present",
    text: "Helping out at a 3D-printing shop with customer support and day-to-day work.",
    href: "https://printimir.ch",
  },
  {
    title: "Software Engineer",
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
