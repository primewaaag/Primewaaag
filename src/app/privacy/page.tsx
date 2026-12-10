import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Privacy from "@/content/pages/privacy.mdx";

// Change this date whenever the text in src/content/pages/privacy.mdx changes.
const UPDATED = "December 10, 2026";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What primewaaag.com stores, what stays in your browser and which outside services are involved.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="px-6 pt-10 pb-12 sm:px-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Home
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Privacy</h1>
      <p className="mt-2 font-mono text-[11px] text-muted">Last updated {UPDATED}</p>
      <div className="prose-mdx mt-8 text-[15px]">
        <Privacy />
      </div>
    </main>
  );
}
