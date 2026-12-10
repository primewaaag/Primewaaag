import Link from "next/link";
import type { MDXComponents } from "mdx/types";

const components: MDXComponents = {
  // links to this site stay in the app (no full reload); everything else opens in a new tab
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} {...props} />
    ) : (
      <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} {...props} />
    ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
