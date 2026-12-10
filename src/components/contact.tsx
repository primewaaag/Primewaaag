import { Mail } from "lucide-react";
import { BrandIcon } from "@/components/brand-icons";
import { site, socials } from "@/data/site";

const discord = socials.find((s) => s.name === "Discord")?.href;

/** The page's closing invitation: no pitch, just a way to talk. */
export function Contact() {
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-[28px]">
        Want to chat, swap ideas or collab?
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        I&apos;m always happy to talk about building products, side projects or games. Send me an email or come
        say hi on Discord.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <a
          href={`mailto:${site.email}`}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-fg/85"
        >
          <Mail className="size-4" aria-hidden />
          Email me
        </a>
        {discord && (
          <a
            href={discord}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-card px-4 text-sm font-medium transition hover:border-muted/60"
          >
            <BrandIcon name="Discord" className="size-4" />
            Join the Discord
          </a>
        )}
      </div>
    </div>
  );
}
