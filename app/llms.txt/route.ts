import { Branding } from "@/lib/branding";
import { DomainURL, GitHubURL, InstagramURL, LinkedInURL, YouTubeURL } from "@/lib/links";
import { SiteDescription } from "@/lib/seo";
import { SERVICES } from "@/lib/services";

export const dynamic = "force-static";

const content = `# ${Branding.Name}

> ${SiteDescription}

${Branding.LegalName} works with clients worldwide. To start a project, use the contact form or email ${Branding.Email}. We reply within 48 hours.

## Services

${SERVICES.map(({ name, desc, tags }) => `- [${name}](${DomainURL}/#services): ${desc} (${tags.join(", ")})`).join("\n")}

## Pages

- [Home](${DomainURL}): Services and contact form
- [Contact](${DomainURL}/#contact): Tell us about your project
- [Brand Guidelines](${DomainURL}/brand-guidelines): Official logos, colors, and usage rules

## Profiles

- [LinkedIn](${LinkedInURL})
- [GitHub](${GitHubURL})
- [Instagram](${InstagramURL})
- [YouTube](${YouTubeURL})
`;

export const GET = () => {
  return new Response(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
