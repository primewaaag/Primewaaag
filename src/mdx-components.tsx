import type { MDXComponents } from "mdx/types";

const components: MDXComponents = {
  a: ({ href = "", ...props }) => (
    <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} {...props} />
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
