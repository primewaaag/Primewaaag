import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const isDev = process.env.NODE_ENV === "development";

// Images loaded straight by the browser: tech icons, supporter avatars, the GitHub avatar.
const imageHosts = [
  "https://cdn.jsdelivr.net",
  "https://cdn.simpleicons.org",
  "https://api.iconify.design",
  "https://github.com",
  "https://avatars.githubusercontent.com",
  "https://static-cdn.jtvnw.net",
];

// No nonces, so pages stay static. Next.js and the theme script need inline scripts.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${imageHosts.join(" ")}`,
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  images: {
    // live project screenshots from Microlink (served from regional hosts like iad.microlink.io)
    remotePatterns: [
      { protocol: "https", hostname: "*.microlink.io" },
      // Valorant agent portraits and player cards for the MMR checker
      { protocol: "https", hostname: "media.valorant-api.com", pathname: "/agents/**" },
      { protocol: "https", hostname: "media.valorant-api.com", pathname: "/playercards/**" },
    ],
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
