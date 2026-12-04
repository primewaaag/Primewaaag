import { journey } from "@/data/journey";

export function Journey() {
  return (
    <ol className="relative space-y-6 border-l border-dashed border-line pl-5">
      {journey.map((j) => (
        <li key={j.title + j.place} className="relative">
          <span className="absolute top-1.5 -left-[24.5px] size-2 rounded-full border border-bg bg-muted" />
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="text-sm font-medium">
              {j.title}
              {j.place && (
              <span className="text-muted">
                {" "}
                @{" "}
                {j.href ? (
                  <a href={j.href} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-fg hover:underline">
                    {j.place}
                  </a>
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
