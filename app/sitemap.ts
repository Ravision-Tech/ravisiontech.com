import type { MetadataRoute } from "next";

import { DomainURL } from "@/lib/links";

const Sitemap = (): MetadataRoute.Sitemap => {
  return [{ url: DomainURL }, { url: `${DomainURL}/brand-guidelines` }, { url: `${DomainURL}/privacy-policy` }];
};

export default Sitemap;
