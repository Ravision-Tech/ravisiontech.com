import { SiGithub, SiInstagram } from "@icons-pack/react-simple-icons";

import { Branding } from "@/lib/branding";
import { GitHubURL, InstagramURL, LinkedInURL } from "@/lib/links";
import LinkedInIcon from "../lucide-custom/linkedin-icon";
import MouseTrackedLogo from "../mouse-tracked-logo";
import NavLink from "../nav-link";
import ThemeToggle from "../theme-toggle";
import FooterIconLink from "./footer-icon-link";

const LINKS = [
  { name: "Services", href: "/#services" },
  { name: "Contact", href: "/#contact" },
  { name: "Brand Guidelines", href: "/brand-guidelines" },
  // { name: "Terms", href: "/terms-and-conditions" },
  // { name: "Privacy", href: "/privacy-policy" },
];

const Footer = () => {
  return (
    <footer className="relative z-[1] border-t border-border">
      <div className="mx-auto max-w-[1200px] px-12 max-md:px-6">
        <div className="flex items-center justify-between gap-4 py-16 max-md:py-12">
          <div>
            <p className="text-[clamp(2.1rem,4.5vw,4rem)] leading-[1.04] font-extrabold tracking-[-0.035em] whitespace-nowrap max-[400px]:text-[9vw]">
              Thanks for
              <br />
              <em className="text-primary not-italic">staring.</em>
            </p>
            <nav
              aria-label="Footer"
              className="mt-8 flex flex-wrap gap-x-9 gap-y-4 text-[0.85rem] font-semibold max-md:flex-col"
            >
              {LINKS.map(({ name, href }) => (
                <NavLink key={name} href={href} className="w-fit">
                  {name}
                </NavLink>
              ))}
            </nav>
          </div>
          <MouseTrackedLogo className="animate-blink-idle h-60 w-60 max-md:h-40 max-md:w-40 max-sm:h-[28vw] max-sm:w-[28vw]" />
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-border py-6 max-md:flex-col-reverse max-md:items-start">
          <span className="text-[0.8rem] text-dim">{Branding.LegalCopyright}</span>
          <div className="flex items-center gap-4 max-md:w-full max-md:justify-between">
            <div className="flex items-center gap-1 max-md:-ml-3">
              <FooterIconLink linkName="Instagram" link={InstagramURL} icon={SiInstagram} />
              <FooterIconLink linkName="LinkedIn" link={LinkedInURL} icon={LinkedInIcon} iconClassName="w-5 h-5" />
              <FooterIconLink linkName="GitHub" link={GitHubURL} icon={SiGithub} />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
