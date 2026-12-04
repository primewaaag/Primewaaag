import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  images: {
    // live project screenshots from Microlink (served from regional hosts like iad.microlink.io)
    remotePatterns: [{ protocol: "https", hostname: "*.microlink.io" }],
  },
  // one canonical address: www.primewaaag.com -> primewaaag.com (same path)
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.primewaaag.com" }],
        destination: "https://primewaaag.com/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
