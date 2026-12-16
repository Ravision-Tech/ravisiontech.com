"use client";

import { useEffect, useState } from "react";

import BrowserBar from "@/components/browser-bar";
import Pull from "@/components/pull";
import { ContactDraft, ContactField, getSiteAddress, getWorkDomain } from "@/lib/helpers/contact-draft";
import { cn } from "@/lib/utils";
import { Block, Blocks, Chart, Code, Landscape, Product, QuestionMark, SearchResults } from "./site-visuals";

interface SitePreviewProps {
  draft: ContactDraft;
  focusedField: ContactField | null;
  live: boolean;
}

const UNDECIDED = "Not Sure Yet";

/** Index of the card showing an example instead of a question mark, or null when none is */
const useRevealedCard = (service: string) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (service !== UNDECIDED || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((current) => current + 1), 1600);
    return () => {
      clearInterval(timer);
      setStep(0);
    };
  }, [service]);

  return service === UNDECIDED && step > 0 ? (step - 1) % 4 : null;
};

const CALL_TO_ACTION: Record<string, string> = {
  "E-Commerce": "Shop now",
  "Web Design": "See our work",
  "SEO & Performance": "Visit us",
  Other: "Let's build it",
  [UNDECIDED]: "Let's figure it out",
};

const Picture = ({ service, address }: { service: string; address: string }) => {
  switch (service) {
    case "Web Development":
      return <Code large />;
    case "SEO & Performance":
      return <SearchResults address={address} />;
    case "E-Commerce":
      return (
        <>
          <Product />
          <div className="absolute inset-x-[1.2em] bottom-[1.2em] flex items-center justify-between">
            <span className="text-[1.8em] font-extrabold text-white">$48</span>
            <span className="rounded-[0.6em] bg-white px-[1em] py-[0.5em] font-bold text-[#0a0a0a]">Add to cart</span>
          </div>
        </>
      );
    case "Other":
      return <Blocks />;
    case UNDECIDED:
      return <QuestionMark />;
    default:
      return <Landscape />;
  }
};

const MIXED_CARDS = [
  <Code key={0} />,
  <Landscape key={1} variant={2} />,
  <Product key={2} variant={3} />,
  <Chart key={3} />,
];

const Card = ({ service, index }: { service: string; index: number }) => {
  switch (service) {
    case "Web Development":
      return <Code variant={index} />;
    case "E-Commerce":
      return <Product variant={index + 1} />;
    case "SEO & Performance":
      return <Chart variant={index} />;
    case "Full Package":
      return MIXED_CARDS[index];
    case "Other":
      return <Block variant={index} />;
    case UNDECIDED:
      return <QuestionMark variant={index + 1} />;
    default:
      return <Landscape variant={index + 1} />;
  }
};

const CARD_PRICES = ["$18", "$64", "$32", "$48"];

const APPEAR = "animate-in fade-in zoom-in-95 fill-mode-both duration-300 motion-reduce:animate-none";

/** Corner brackets that lock onto the part of the site the focused field controls */
const Part = ({ active, className, ...props }: { active: boolean } & React.ComponentProps<"div">) => (
  <div {...props} className={cn("relative", className)}>
    {props.children}
    <div
      className={cn(
        "pointer-events-none absolute transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
        active ? "-inset-[0.7em] opacity-100" : "-inset-[1.8em] opacity-0"
      )}
    >
      {["top-0 left-0 border-t-2 border-l-2", "top-0 right-0 border-t-2 border-r-2"].map((corner) => (
        <span key={corner} className={cn("absolute h-[1em] w-[1em] border-primary", corner)} />
      ))}
      {["bottom-0 left-0 border-b-2 border-l-2", "right-0 bottom-0 border-r-2 border-b-2"].map((corner) => (
        <span key={corner} className={cn("absolute h-[1em] w-[1em] border-primary", corner)} />
      ))}
    </div>
  </div>
);

const Lines = ({ widths, className }: { widths: string[]; className: string }) => (
  <div className="flex flex-col gap-[0.6em]">
    {widths.map((width, i) => (
      <span key={i} className={cn("rounded-[0.3em] bg-border-bolder", className)} style={{ width }} />
    ))}
  </div>
);

const SitePreview = ({ draft, focusedField, live }: SitePreviewProps) => {
  const service = draft.service;
  const revealedCard = useRevealedCard(service);
  const business = draft.business.trim();
  const name = draft.name.trim();
  const siteName = business || name;
  const details = draft.details.trim();
  const address = getSiteAddress(draft);

  return (
    <Pull distance={6} aria-hidden className="relative">
      <div
        className={cn(
          "[translate:var(--pull-x,0px)_var(--pull-y,0px)] rounded-[10px] border border-border-strong bg-surface-window",
          "[transition:translate_600ms_cubic-bezier(0.22,1,0.36,1),rotate_600ms_cubic-bezier(0.34,1.56,0.64,1),box-shadow_600ms_ease]",
          live
            ? "rotate-0 shadow-[0_32px_72px_var(--window-shadow),0_0_0_1px_var(--brand),0_0_70px_var(--brand-glow-lg)]"
            : "-rotate-2 shadow-[0_24px_56px_var(--window-shadow)]"
        )}
      >
        <BrowserBar
          address={address ?? "your-business.com"}
          addressClassName={cn(
            "transition-colors duration-300",
            address && "text-foreground",
            focusedField === "email" && getWorkDomain(draft.email) && "border-primary"
          )}
        >
          {live && (
            <span className={cn("ml-auto flex items-center gap-1 text-[9px] font-bold text-foreground", APPEAR)}>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--dot-green)]" />
              Live
            </span>
          )}
        </BrowserBar>

        {/* Everything inside is sized in em, where 1em is 2% of the window's width, so it scales as one drawing */}
        <div className="@container relative aspect-[500/390] overflow-hidden rounded-b-[9px]">
          <div className="absolute inset-0 flex flex-col bg-surface-page text-[length:2cqw] leading-tight select-none">
            <div className="flex h-[3.9em] shrink-0 items-center gap-[0.7em] border-b border-border-subtle px-[2.2em]">
              <span
                className={cn(
                  "flex h-[1.7em] w-[1.7em] shrink-0 items-center justify-center rounded-full font-bold transition-colors duration-300",
                  siteName ? "bg-primary text-[#0a0a0a]" : "border border-dashed border-dim/60"
                )}
              >
                {siteName.charAt(0).toUpperCase()}
              </span>
              {siteName ? (
                <span className="max-w-[16em] truncate text-[1.1em] font-bold text-foreground">{siteName}</span>
              ) : (
                <span className="h-[0.6em] w-[5em] rounded-[0.2em] bg-border-bolder" />
              )}
              <span className="ml-auto h-[0.4em] w-[2.4em] rounded-full bg-border-bolder" />
              <span className="ml-[0.6em] h-[0.4em] w-[3em] rounded-full bg-border-bolder" />
              <span className="ml-[0.6em] h-[0.4em] w-[2.2em] rounded-full bg-border-bolder" />
            </div>

            <div className="grid shrink-0 grid-cols-[17em_minmax(0,1fr)] gap-[1.8em] px-[2.2em] pt-[1.8em]">
              <div className="flex flex-col items-start gap-[1.5em]">
                <Part active={focusedField === "name" || focusedField === "business"} className="w-full">
                  {siteName ? (
                    <p className="line-clamp-3 text-[2.3em] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance wrap-anywhere text-foreground">
                      {business ? `Welcome to ${business}` : `${name.split(/\s+/)[0]}'s new website`}
                    </p>
                  ) : (
                    <Lines widths={["80%", "95%", "60%"]} className="h-[1.6em]" />
                  )}
                </Part>
                <Part active={focusedField === "details"} className="w-full">
                  {details ? (
                    <p className="line-clamp-4 leading-[1.5] wrap-anywhere text-muted-foreground">{details}</p>
                  ) : (
                    <Lines widths={["90%", "100%", "55%"]} className="h-[0.5em]" />
                  )}
                </Part>
                {service ? (
                  <span
                    key={service}
                    className={cn("rounded-[0.6em] bg-primary px-[1.3em] py-[0.6em] font-bold text-[#0a0a0a]", APPEAR)}
                  >
                    {CALL_TO_ACTION[service] ?? "Get started"}
                  </span>
                ) : (
                  <span className="h-[2.4em] w-[7.5em] rounded-[0.6em] border border-dashed border-dim/60" />
                )}
              </div>

              <Part active={focusedField === "service"} className="h-[17.2em]">
                {service ? (
                  <div key={service} className={cn("relative h-full overflow-hidden rounded-[0.8em]", APPEAR)}>
                    <Picture service={service} address={address ?? "your-business.com"} />
                  </div>
                ) : (
                  <div className="h-full rounded-[0.8em] border border-dashed border-dim/60" />
                )}
              </Part>
            </div>

            <div className="grid grid-cols-4 gap-[0.8em] px-[2.2em] pt-[1.8em]">
              {[0, 1, 2, 3].map((index) =>
                service ? (
                  <div
                    key={`${service}-${index}`}
                    className={APPEAR}
                    style={{ animationDelay: `${0.1 + index * 0.07}s` }}
                  >
                    <div className="h-[6.6em] overflow-hidden rounded-[0.6em]">
                      <div key={String(revealedCard === index)} className={cn("h-full", APPEAR)}>
                        {revealedCard === index ? MIXED_CARDS[index] : <Card service={service} index={index} />}
                      </div>
                    </div>
                    {service === "E-Commerce" ? (
                      <p className="mt-[0.5em] text-[1.1em] font-bold text-foreground">{CARD_PRICES[index]}</p>
                    ) : (
                      <span className="mt-[0.9em] block h-[0.5em] w-1/2 rounded-full bg-foreground" />
                    )}
                  </div>
                ) : (
                  <div key={index} className="h-[6.6em] rounded-[0.6em] border border-dashed border-dim/60" />
                )
              )}
            </div>

            <div className="mt-auto flex h-[3.4em] shrink-0 items-center justify-between border-t border-border-subtle px-[2.2em]">
              <span className="h-[0.4em] w-[6.4em] rounded-full bg-border-bolder" />
              <span className="h-[0.4em] w-[4em] rounded-full bg-border-bolder" />
            </div>
          </div>

          {live && (
            <div className="animate-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          )}
        </div>
      </div>
    </Pull>
  );
};

export default SitePreview;
