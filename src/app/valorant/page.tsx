import type { Metadata } from "next";
import { ValorantPage, faq } from "@/components/valorant/valorant-page";

export const metadata: Metadata = {
  title: "Valorant hidden MMR checker",
  description:
    "Free Valorant hidden MMR estimate from your recent ranked games. No sign-up, no email: just enter your Riot ID.",
  alternates: { canonical: "/valorant" },
};

// lets search engines show the questions straight in results
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
      />
      <ValorantPage />
    </>
  );
}
