import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import CopyEmail from "./copy-email";
import LensButton from "./lens-button";
import ScrollLink from "./scroll-link";

export const MENU_ID = "mobile-menu";

const LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/#services" },
  { name: "Contact", href: "/#contact" },
  { name: "Brand Guidelines", href: "/brand-guidelines" },
];

const MobileMenu = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  return (
    <div
      id={MENU_ID}
      inert={!open}
      className={cn(
        // The circle is centered on the menu button
        "fixed inset-0 z-[99] flex flex-col overflow-y-auto bg-card px-6 pt-24 pb-8 transition-[clip-path,visibility] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none md:hidden",
        open
          ? "visible duration-500 [clip-path:circle(150vmax_at_calc(100%-42px)_32px)]"
          : "invisible duration-400 [clip-path:circle(0px_at_calc(100%-42px)_32px)]"
      )}
    >
      <nav aria-label="Menu" className="flex flex-col">
        {LINKS.map(({ name, href }, i) => (
          <ScrollLink
            key={name}
            href={href}
            onClick={onClose}
            className={cn(
              "py-2.5 text-[2rem] leading-tight font-extrabold tracking-[-0.03em] text-foreground transition-[opacity,translate,color] duration-500 active:text-highlight motion-reduce:transition-none",
              open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            )}
            style={{ transitionDelay: open ? `${150 + i * 60}ms` : "0ms" }}
          >
            {name}
          </ScrollLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-3 pt-10">
        <LensButton href="/#contact" code="getInTouch" onClick={onClose} className="w-full py-4 text-[1rem]">
          Get in Touch
          <ArrowRightIcon className="h-4 w-4" />
        </LensButton>
        <CopyEmail />
      </div>
    </div>
  );
};

export default MobileMenu;
