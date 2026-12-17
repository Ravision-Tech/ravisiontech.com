import type { Graph } from "schema-dts";

import { Branding } from "./branding";
import { DomainURL, GitHubURL, InstagramURL, LinkedInURL, YouTubeURL } from "./links";
import { SERVICES } from "./services";

export const SiteTitle = `Custom Web Design & Development | ${Branding.Name}`;
export const SiteDescription = `${Branding.Name} designs and develops custom websites and online stores with SEO and performance built in.`;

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
