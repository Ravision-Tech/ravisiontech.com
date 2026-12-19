import type { NextConfig } from "next";

import { GitHubURL, InstagramURL, LinkedInURL, YouTubeURL } from "./lib/links";

const securityHeaders = [
  // Stops other sites from showing this one in a frame
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: "/contact",
        destination: "/#contact",
        permanent: true,
      },
      {
        source: "/linkedin",
        destination: LinkedInURL,
        permanent: true,
      },
      {
        source: "/github",
        destination: GitHubURL,
        permanent: true,
      },
      {
        source: "/youtube",
        destination: YouTubeURL,
        permanent: true,
      },
      {
        source: "/instagram",
        destination: InstagramURL,
        permanent: true,
      },
    ];
  },
  allowedDevOrigins: ["10.5.0.2"],
};

export default nextConfig;
