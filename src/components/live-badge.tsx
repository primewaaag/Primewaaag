import { getLiveStream } from "@/lib/twitch-live";
import { site } from "@/data/site";

/** A red "Live" pill next to the name while the Twitch channel is streaming; nothing otherwise. */
export async function LiveBadge() {
  const live = await getLiveStream();
  if (!live) return null;
  return (
    <a
      href={`https://www.twitch.tv/${site.twitchLogin}`}
      target="_blank"
      rel="noreferrer"
      title={live.title}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#e91916]/12 px-2 py-0.5 text-[11px] font-semibold text-[#e91916] transition hover:bg-[#e91916]/20 dark:text-[#ff5a57]"
    >
      <span className="relative flex size-1.5" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-75 motion-reduce:hidden" />
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      Live on Twitch
      {live.game && <span className="hidden font-normal opacity-80 sm:inline">· {live.game}</span>}
    </a>
  );
}
