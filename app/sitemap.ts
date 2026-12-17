import type { MetadataRoute } from "next";

import { DomainURL } from "@/lib/links";

const Sitemap = (): MetadataRoute.Sitemap => {
  return [
    {
      url: DomainURL,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${DomainURL}/brand-guidelines`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
};

export default Sitemap;
