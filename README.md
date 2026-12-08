# Hi, I'm Waaag 👋

I build web apps and tools, like a 3D-printing shop with an instant price calculator and a free Valorant hidden MMR checker. By day I write C# and .NET as a software engineer. After hours I'm gaming and streaming as **@primewaaag**.

🌐 **[primewaaag.com](https://primewaaag.com)**

## 🚀 What I've built

- **[Printimir](https://printimir.ch)**: a 3D-printing shop with a live price calculator, orders and admin tooling.
- **[Valorant hidden MMR checker](https://primewaaag.com/valorant)**: a free MMR estimate for any Riot ID, with no sign-up and no email.
- **[primewaaag.com](https://primewaaag.com)**: my personal site. Its source code is in this repo.

## 🛠️ Tech I use

<p align="left">
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg" alt="C#" title="C#" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" alt="Java" title="Java" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" alt="TypeScript" title="TypeScript" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" alt="HTML" title="HTML" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" alt="CSS" title="CSS" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dot-net/dot-net-original.svg" alt=".NET" title=".NET" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" alt="React" title="React" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg" alt="Next.js" title="Next.js" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" alt="Node.js" title="Node.js" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" alt="Tailwind CSS" title="Tailwind CSS" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuresqldatabase/azuresqldatabase-original.svg" alt="SQL" title="SQL" width="40" height="40"/>&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" alt="Docker" title="Docker" width="40" height="40"/>
</p>

My full list of skills and tools is on [primewaaag.com](https://primewaaag.com/#skills).

## 🎮 Find me

[Website](https://primewaaag.com) · [YouTube](https://www.youtube.com/@primewaaag) · [Twitch](https://www.twitch.tv/primewaaag) · [TikTok](https://www.tiktok.com/@primewaaag) · [X](https://x.com/primewaaag) · [Discord](https://discord.gg/N5T4SXfE2N) · [Email](mailto:primewaaag@gmail.com)

Got an idea or a project? I'm always up for building something new. Email me or come say hi on Discord.

## ☕ Support me

If you like what I make, you can support me on [GitHub Sponsors](https://github.com/sponsors/primewaaag), on [Twitch](https://www.twitch.tv/subs/primewaaag) or here:

<a href="https://www.buymeacoffee.com/primewaaag"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="50" width="210" alt="Buy Me A Coffee" /></a>

---

<details>
<summary><b>About this repo: the source of primewaaag.com</b></summary>

<br>

This repo is my GitHub profile README and also the code for [primewaaag.com](https://primewaaag.com). The site is built with Next.js, React, TypeScript and Tailwind CSS, and it is hosted on Railway. Every push to `main` deploys it.

### Run it locally

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. The site runs without any keys. The live parts are simply hidden until their keys are set.

### Environment variables

| Variable | What it's for |
|---|---|
| `GITHUB_TOKEN` | The GitHub contribution graph and the GitHub Sponsors list |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | The "Live on Twitch" badge |
| `TWITCH_REFRESH_TOKEN` | The Twitch subscribers list (get it once with `npm run twitch:auth`) |
| `BMC_WEBHOOK_SECRET` | Buy Me a Coffee supporters, sent by their webhook |
| `HENRIK_API_KEY` | The Valorant MMR checker (HenrikDev API) |
| `DATA_DIR` | Where the visit and check counters are stored (a volume on Railway) |

### Where to edit things

- `src/data/site.ts`: name, bio and social links
- `src/data/projects.ts`: the project cards
- `src/data/skills.ts`: skills and tools, plus the short list shown first
- `src/data/journey.ts`: the Journey timeline
- `src/data/setup.ts`: the [/setup](https://primewaaag.com/setup) page

</details>
