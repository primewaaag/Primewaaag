import { Quote } from "lucide-react";

export function QuoteBlock({ text, author }: { text: string; author: string }) {
  return (
    <figure className="flex flex-col items-center py-6 text-center">
      <Quote aria-hidden className="size-10 rotate-180 fill-line text-line" strokeWidth={1} />
      <blockquote className="mt-6 max-w-xl text-2xl leading-snug font-bold tracking-tight text-balance italic sm:text-[28px]">
        &ldquo;{text}&rdquo;
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-4 text-xs font-semibold tracking-[0.18em] text-muted uppercase">
        <span aria-hidden className="h-px w-12 bg-line" />
        {author}
        <span aria-hidden className="h-px w-12 bg-line" />
      </figcaption>
    </figure>
  );
}
