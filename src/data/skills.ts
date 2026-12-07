// Skills & tools shown on the home page, grouped by category.
// Icons: devicon first (same set as the GitHub profile README); brands devicon lacks come from
// Simple Icons or Iconify. `invertDark` flips black logos to white in dark mode; `iconDark` swaps
// in a separate official variant for logos that would disappear on the dark background.

export const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`;
export const simple = (slug: string) => `https://cdn.simpleicons.org/${slug}`;
export const iconify = (name: string) => {
  const [set, icon] = name.split(":");
  return `https://api.iconify.design/${set}/${icon}.svg`;
};

export type Skill = { name: string; icon: string; iconDark?: string; invertDark?: boolean };

export const skillGroups: { label: string; skills: Skill[] }[] = [
  {
    label: "Programming & Markup Languages",
    skills: [
      // general purpose
      { name: "C#", icon: devicon("csharp/csharp-original.svg") },
      { name: "Java", icon: devicon("java/java-original.svg"), iconDark: iconify("selfhst:java-light") },
      { name: "Python", icon: devicon("python/python-original.svg") },
      { name: "JavaScript", icon: devicon("javascript/javascript-original.svg") },
      { name: "TypeScript", icon: devicon("typescript/typescript-original.svg") },
      // query & shell
      { name: "SQL", icon: devicon("azuresqldatabase/azuresqldatabase-original.svg") },
      { name: "Bash", icon: simple("gnubash") },
      { name: "PowerShell", icon: devicon("powershell/powershell-original.svg") },
      // markup
      { name: "HTML", icon: devicon("html5/html5-original.svg") },
      { name: "CSS", icon: devicon("css3/css3-original.svg") },
    ],
  },
  {
    label: "Frameworks, Libraries & Engines",
    skills: [
      // .NET
      { name: ".NET", icon: iconify("logos:dotnet") },
      { name: "Blazor", icon: devicon("blazor/blazor-original.svg") },
      { name: "Fluent UI", icon: iconify("fluent-color:design-ideas-24") },
      // JavaScript
      { name: "React", icon: devicon("react/react-original.svg") },
      { name: "Next.js", icon: devicon("nextjs/nextjs-original.svg"), invertDark: true },
      { name: "Express.js", icon: devicon("express/express-original.svg"), invertDark: true },
      // styling
      { name: "Tailwind CSS", icon: devicon("tailwindcss/tailwindcss-original.svg") },
      // game engine
      { name: "Unity", icon: devicon("unity/unity-original.svg"), invertDark: true },
    ],
  },
  {
    label: "Backend, Databases & Services",
    skills: [
      // runtime & databases
      { name: "Node.js", icon: devicon("nodejs/nodejs-original.svg") },
      { name: "Firebase", icon: devicon("firebase/firebase-plain.svg") },
      // payments, email, analytics
      { name: "Stripe", icon: simple("stripe") },
      { name: "Resend", icon: iconify("logos:resend-icon"), invertDark: true },
      { name: "Google Analytics", icon: iconify("logos:google-analytics") },
    ],
  },
  {
    label: "Cloud & DevOps",
    skills: [
      // source control & CI/CD
      { name: "Git", icon: devicon("git/git-original.svg") },
      { name: "GitHub", icon: devicon("github/github-original.svg"), invertDark: true },
      { name: "Azure DevOps", icon: devicon("azuredevops/azuredevops-original.svg") },
      // containers & hosting
      { name: "Docker", icon: devicon("docker/docker-original.svg") },
      { name: "Railway", icon: simple("railway"), invertDark: true },
      { name: "Cloudflare", icon: devicon("cloudflare/cloudflare-original.svg") },
      // monitoring & security
      { name: "Sentry", icon: devicon("sentry/sentry-original.svg"), invertDark: true },
      { name: "Mend", icon: iconify("selfhst:mend-io"), iconDark: iconify("selfhst:mend-io-light") },
    ],
  },
  {
    label: "Development Tools",
    skills: [
      // editors & design
      { name: "Visual Studio", icon: devicon("visualstudio/visualstudio-original.svg") },
      { name: "VS Code", icon: devicon("vscode/vscode-original.svg") },
      { name: "Figma", icon: devicon("figma/figma-original.svg") },
      // package managers & build
      { name: "npm", icon: iconify("logos:npm-icon") },
      { name: "NuGet", icon: devicon("nuget/nuget-original.svg") },
      { name: "Vite", icon: devicon("vitejs/vitejs-original.svg") },
      // platforms & hardware
      { name: "Linux", icon: devicon("linux/linux-original.svg") },
      { name: "Arduino", icon: devicon("arduino/arduino-original.svg") },
      { name: "Raspberry Pi", icon: devicon("raspberrypi/raspberrypi-original.svg") },
    ],
  },
];

/** Look up a skill (and its icon) by name, so other sections reuse the same icons. */
// The short list shown first under Skills & tools; everything else sits behind "Show all".
export const featuredSkills = [
  "C#",
  ".NET",
  "Blazor",
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Tailwind CSS",
  "SQL",
  "Docker",
  "Stripe",
];

export function skill(name: string): Skill {
  for (const g of skillGroups) {
    const s = g.skills.find((x) => x.name === name);
    if (s) return s;
  }
  throw new Error(`Unknown skill "${name}": add it to skillGroups or define its icon inline`);
}
