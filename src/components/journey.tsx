import Link from "next/link";
import { journey } from "@/data/journey";

const placeLink = "underline-offset-2 hover:text-fg hover:underline";

export function Journey() {
  return (
    <ol className="relative space-y-6 border-l border-dashed border-line pl-5">
      {journey.map((j) => (
        <li key={`${j.title}|${j.place ?? ""}|${j.period}`} className="relative">
          <span className="absolute top-1.5 -left-[24.5px] size-2 rounded-full border border-bg bg-muted" />
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="text-sm font-medium">
              {j.title}
              {j.place && (
                <span className="text-muted">
                  {" "}
                  {j.href ? (
                    j.href.startsWith("/") ? (
                      <Link href={j.href} className={placeLink}>
                        {j.place}
                      </Link>
                    ) : (
                      <a href={j.href} target="_blank" rel="noreferrer" className={placeLink}>
                        {j.place}
                      </a>
                    )
                  ) : (
                    j.place
                  )}
                </span>
              )}
            </h3>
            <span className="font-mono text-[11px] text-muted">{j.period}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">{j.text}</p>
        </li>
      ))}
    </ol>
  );
}
