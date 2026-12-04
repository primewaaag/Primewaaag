import { Suspense } from "react";
import { HeaderCard } from "@/components/header-card";
import { Intro } from "@/components/intro";
import { Section } from "@/components/section";
import { GitHubGraph } from "@/components/github-graph";
import { ProjectsGrid } from "@/components/projects-grid";
import { Journey } from "@/components/journey";
import { Skills } from "@/components/skills";
import { Supporters, SupportersSkeleton } from "@/components/support";
import { QuoteBlock } from "@/components/quote";
import { Reveal } from "@/components/reveal";
import { site, socials } from "@/data/site";

// Structured data so search engines know who the site is about.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: site.url,
  mainEntity: {
    "@type": "Person",
    name: site.name,
    alternateName: site.handle,
    jobTitle: site.role,
    description: site.bio[0],
    image: site.avatar,
    url: site.url,
    email: `mailto:${site.email}`,
    sameAs: socials.filter((s) => !s.href.startsWith("mailto:")).map((s) => s.href),
  },
};

function GraphSkeleton() {
  return <div className="h-[110px] animate-pulse rounded-md bg-line/40" />;
}

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
      />
      {/* gentle staggered entrance for the top of the page */}
      <Reveal>
        <HeaderCard />
      </Reveal>
      <Reveal delay={0.08}>
        <Intro />
      </Reveal>

      <Section id="github" title="GitHub activity">
        <Suspense fallback={<GraphSkeleton />}>
          <GitHubGraph />
        </Suspense>
      </Section>

      <Section id="projects" title="Projects">
        <ProjectsGrid />
      </Section>

      <Section id="journey" title="Journey">
        <Journey />
      </Section>

      <Section id="skills" title="Skills & tools">
        <Skills />
      </Section>

      <Section id="support" title="Supporters">
        <Suspense fallback={<SupportersSkeleton />}>
          <Supporters />
        </Suspense>
      </Section>

      <Section id="quote">
        <QuoteBlock
          text="The present is theirs; the future, for which I really worked, is mine."
          author="Nikola Tesla"
        />
      </Section>
    </main>
  );
}
