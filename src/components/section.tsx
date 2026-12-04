import { Reveal } from "@/components/reveal";

export function Section({
  id,
  title,
  action,
  children,
}: {
  id?: string;
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="dashed-top scroll-mt-6 px-6 py-8 sm:px-10">
      <Reveal>
        {title && (
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
            {action}
          </div>
        )}
        {children}
      </Reveal>
    </section>
  );
}
