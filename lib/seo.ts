import type { Graph } from "schema-dts";

import { Branding } from "./branding";
import { DomainURL, GitHubURL, InstagramURL, LinkedInURL, YouTubeURL } from "./links";
import { SERVICES } from "./services";

export const SiteDescription = `${Branding.Name} builds high-performance websites that rank in search and keep people looking. Custom web development, design, e-commerce, and SEO.`;

const organizationId = `${DomainURL}/#organization`;

export const StructuredData: Graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: Branding.Name,
      legalName: Branding.LegalName,
      description: SiteDescription,
      url: DomainURL,
      email: Branding.Email,
      logo: `${DomainURL}${Branding.BrandAssets.logomarks.logomark.png}`,
      areaServed: "Worldwide",
      sameAs: [InstagramURL, LinkedInURL, GitHubURL, YouTubeURL],
      makesOffer: SERVICES.map(({ name, desc }) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
          description: desc,
          provider: { "@id": organizationId },
        },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${DomainURL}/#website`,
      name: Branding.Name,
      url: DomainURL,
      publisher: { "@id": organizationId },
    },
  ],
};
