import type { MetadataRoute } from "next";

import { Branding } from "@/lib/branding";
import { SiteDescription } from "@/lib/seo";

export const manifest = (): MetadataRoute.Manifest => {
  return {
    name: Branding.Name,
    short_name: "RavisionTech",
    description: SiteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#131313",
    theme_color: "#131313",
    icons: [
      {
        src: "/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
};

export default manifest;
