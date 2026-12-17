import Image from "next/image";

import NavLink from "@/components/nav-link";
import { Branding } from "@/lib/branding";
import { cn } from "@/lib/utils";
import ClearSpace from "./_components/clear-space";
import ColorStrips from "./_components/color-strips";
import DownloadLinks from "./_components/download-links";
import LogoPreview from "./_components/logo-preview";
import MisuseTiles from "./_components/misuse-tiles";
import StretchyWord from "./_components/stretchy-word";

const { logomarks, wordmarks, combinationmarks } = Branding.BrandAssets;

const JUMP_LINKS = [
  { name: "Colors", id: "color-palette" },
  { name: "Mark", id: "logomark" },
  { name: "Logos", id: "logos" },
  { name: "Rules", id: "usage-notes" },
];

const LOGOS = [
  {
    id: "combinationmarks",
    name: "Combinationmark",
    use: "The mark and the name together. Reach for this one first.",
    assets: combinationmarks,
  },
  {
    name: "Combinationmark, long",
    use: "The same pair on one line, for headers and wide layouts.",
    assets: combinationmarks.long,
  },
  {
    id: "wordmarks",
    name: "Wordmark",
    use: "Just the name, for places where width is limited.",
    assets: wordmarks,
  },
  {
    name: "Wordmark, long",
    use: "The name on one line, for headers and wide layouts.",
    assets: wordmarks.long,
  },
];

const FORMATS = [
  { name: "SVG", use: "For anything digital: websites, apps, and presentations. It stays sharp at any size." },
  { name: "PNG", use: "For places that don't take SVG, like email and social posts." },
  { name: "Print", use: "Get in touch and we'll send you print-ready files." },
];

interface SectionProps {
  id: string;
  title: React.ReactNode;
  intro: string;
  shaded?: boolean;
  children: React.ReactNode;
}

const Section = ({ id, title, intro, shaded, children }: SectionProps) => (
  <section id={id} className={cn("border-t border-border", shaded && "bg-card")}>
    <div className="mx-auto max-w-[1200px] px-12 py-28 max-md:px-6 max-md:py-20">
      <div className="mb-14 flex items-end justify-between gap-x-16 gap-y-4 max-md:mb-10 max-md:flex-col max-md:items-start">
        <h2 className="text-[clamp(2.1rem,4.5vw,4rem)] leading-[1.04] font-extrabold tracking-[-0.035em]">{title}</h2>
        <p className="max-w-[360px] text-[0.95rem] leading-[1.75] text-muted-foreground">{intro}</p>
      </div>
      {children}
    </div>
  </section>
);

const BrandGuidelinesPage = () => {
  return (
    <div className="relative z-[1]">
      <section className="mx-auto max-w-[1200px] px-12 pt-44 pb-28 max-md:px-6 max-md:pt-32 max-md:pb-20">
        <h1 className="text-[clamp(3rem,9vw,7.5rem)] leading-[1.02] font-black tracking-[-0.015em] max-md:tracking-normal">
          Look, but
          <br />
          don&apos;t <StretchyWord>stretch.</StretchyWord>
        </h1>
        <div className="mt-24 flex items-end justify-between gap-x-16 gap-y-10 max-md:mt-20 max-md:flex-col max-md:items-start">
          <p className="max-w-[460px] text-[1.1rem] leading-[1.75] text-muted-foreground">
            These are the {Branding.Name} brand guidelines: our colors, our logos, and the few rules for using them.
            Copy or download anything you need.
          </p>
          <nav aria-label="On this page" className="flex shrink-0 gap-x-9 text-[0.95rem] font-semibold max-md:gap-x-7">
            {JUMP_LINKS.map(({ name, id }) => (
              <NavLink key={id} href={`/brand-guidelines#${id}`}>
                {name}
              </NavLink>
            ))}
          </nav>
        </div>
      </section>

      <Section
        id="color-palette"
        shaded
        title="Our Color Palette"
        intro="Light Blue is our main accent. Click any color to copy its hex code."
      >
        <ColorStrips />
      </Section>

      <Section
        id="logomark"
        title="Our Logomark"
        intro="An eye cut from geometric facets. The brand's colors live inside it, so it works without the name beside it."
      >
        <div className="grid items-center gap-16 max-lg:gap-10 md:grid-cols-[1.1fr_1fr]">
          <ClearSpace />
          <div>
            <dl className="flex flex-col gap-7">
              <div>
                <dt className="text-[1.15rem] font-bold tracking-[-0.01em]">Give it room</dt>
                <dd className="mt-1.5 text-[0.95rem] leading-[1.75] text-muted-foreground">
                  Keep a space as tall as the mark clear on every side. That&apos;s the x in the drawing.
                </dd>
              </div>
              <div>
                <dt className="text-[1.15rem] font-bold tracking-[-0.01em]">Give it contrast</dt>
                <dd className="mt-1.5 text-[0.95rem] leading-[1.75] text-muted-foreground">
                  It works on dark and light backgrounds, as long as it stands out.
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-3 text-[1.15rem] font-bold tracking-[-0.01em]">
                  Keep it 24px or wider
                  <Image
                    src={logomarks.logomark.svg}
                    alt=""
                    width={24}
                    height={18}
                    unoptimized
                    className="select-none"
                  />
                </dt>
                <dd className="mt-1.5 text-[0.95rem] leading-[1.75] text-muted-foreground">
                  That&apos;s it at 24px. Any smaller and it&apos;s just squinting.
                </dd>
              </div>
            </dl>
            <div className="mt-9">
              <DownloadLinks asset={logomarks.logomark} label="Logomark" />
            </div>
          </div>
        </div>
      </Section>

      <Section id="logos" shaded title="Our Logos" intro="Every logo comes in both. Move across one to see it switch.">
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {LOGOS.map(({ id, name, use, assets }) => (
            <div key={name} id={id} className="scroll-mt-24">
              <LogoPreview white={assets.white} black={assets.black} />
              <h3 className="mt-6 text-[1.15rem] font-bold tracking-[-0.01em]">{name}</h3>
              <p className="mt-1.5 mb-5 text-[0.95rem] leading-[1.7] text-muted-foreground">{use}</p>
              <DownloadLinks asset={assets.white} label="White" />
              <DownloadLinks asset={assets.black} label="Black" />
            </div>
          ))}
        </div>
      </Section>

      <Section id="usage-notes" title="Usage Notes" intro="Hover or tap one to put it right.">
        <MisuseTiles />
        <dl className="mt-20 grid gap-x-8 gap-y-8 border-t border-border pt-10 md:grid-cols-3">
          {FORMATS.map(({ name, use }) => (
            <div key={name}>
              <dt className="text-[1.15rem] font-bold tracking-[-0.01em]">{name}</dt>
              <dd className="mt-1.5 max-w-[320px] text-[0.95rem] leading-[1.75] text-muted-foreground">{use}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
};

export default BrandGuidelinesPage;
