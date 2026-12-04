import { site } from "@/data/site";
import { IntroActions } from "@/components/intro-actions";

export function Intro() {
  return (
    <div className="px-6 pb-8 sm:px-10">
      <div className="space-y-3 text-[15px] leading-relaxed text-muted">
        {site.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <IntroActions />
    </div>
  );
}
