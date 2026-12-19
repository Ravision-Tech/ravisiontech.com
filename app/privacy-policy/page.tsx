import type { Metadata } from "next";

import { Branding } from "@/lib/branding";
import { DomainURL } from "@/lib/links";

const title = `${Branding.Name} – Privacy Policy`;
const description = `What information ${Branding.Name} collects on this website, why, and which services process it.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy-policy" },
  openGraph: { type: "website", url: `${DomainURL}/privacy-policy`, siteName: Branding.Name, title },
  twitter: { card: "summary_large_image", title },
};

const linkClass =
  "text-foreground underline decoration-border-bolder underline-offset-4 transition-colors duration-200 hover:decoration-highlight";

const ExternalLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
    {children}
  </a>
);

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "When you contact us",
    body: (
      <>
        The contact form asks for your name, your email address, what you need, and a message. Your business name is
        optional. We use this to reply to you. The message reaches our inbox through{" "}
        <ExternalLink href="https://resend.com/legal/privacy-policy">Resend</ExternalLink>, an email delivery service.
      </>
    ),
  },
  {
    title: "Spam protection",
    body: (
      <>
        The contact form uses Google reCAPTCHA to tell people from bots. It collects information about your device and
        how you use the page, and sends it to Google. Google&apos;s{" "}
        <ExternalLink href="https://policies.google.com/privacy">Privacy Policy</ExternalLink> and{" "}
        <ExternalLink href="https://policies.google.com/terms">Terms of Service</ExternalLink> apply.
      </>
    ),
  },
  {
    title: "Analytics",
    body: (
      <>
        We use Google Analytics to see how the site is used, such as which pages are visited. It sets cookies in your
        browser. You can block them in your browser settings or with Google&apos;s{" "}
        <ExternalLink href="https://tools.google.com/dlpage/gaoptout">opt-out add-on</ExternalLink>.
      </>
    ),
  },
  {
    title: "Hosting",
    body: (
      <>
        The site is delivered by <ExternalLink href="https://www.netlify.com/privacy/">Netlify</ExternalLink> and{" "}
        <ExternalLink href="https://www.cloudflare.com/privacypolicy/">Cloudflare</ExternalLink>. Like any web host,
        they process technical information such as your IP address to do that.
      </>
    ),
  },
  {
    title: "Your theme setting",
    body: "If you switch between light and dark mode, your choice is saved in your own browser.",
  },
  {
    title: "Questions and requests",
    body: (
      <>
        To ask what we have about you, or to have it corrected or deleted, email{" "}
        <a href={`mailto:${Branding.Email}`} className={linkClass}>
          {Branding.Email}
        </a>
        .
      </>
    ),
  },
];

const PrivacyPolicyPage = () => {
  return (
    <article className="relative z-[1] mx-auto w-full max-w-[1200px] px-12 pt-44 pb-28 max-md:px-6 max-md:pt-32 max-md:pb-20">
      <h1 className="text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.02] font-black tracking-[-0.035em]">
        Privacy policy.
      </h1>
      <p className="mt-8 max-w-[560px] text-[1.1rem] leading-[1.75] text-muted-foreground">
        This is what {Branding.LegalName} collects when you use this website, and why. Last updated December 19, 2026.
      </p>
      <div className="mt-16 flex max-w-[680px] flex-col gap-10">
        {SECTIONS.map(({ title, body }) => (
          <section key={title}>
            <h2 className="text-[1.35rem] font-bold tracking-[-0.01em]">{title}</h2>
            <p className="mt-2 text-[1rem] leading-[1.75] text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
    </article>
  );
};

export default PrivacyPolicyPage;
