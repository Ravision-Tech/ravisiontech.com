"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { Branding } from "@/lib/branding";
import { cn } from "@/lib/utils";
import LensButton from "./lens-button";
import MobileMenu from "./mobile-menu";
import MouseTrackedLogo from "./mouse-tracked-logo";
import NavLink from "./nav-link";

const { white, black } = Branding.BrandAssets.wordmarks.long;

const barClass =
  "absolute h-[2px] w-5 rounded-full bg-current transition-[translate,rotate,opacity] duration-300 ease-in-out";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      menuButtonRef.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => setMobileOpen(false);

    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[100] border-b transition-colors duration-300",
          mobileOpen
            ? "border-transparent"
            : scrolled
              ? "border-border-scrolled bg-[var(--navbar-bg-scrolled)] backdrop-blur-sm"
              : "border-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-12 max-md:px-6">
          <Link
            href="/"
            onClick={() => {
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="group flex items-center gap-2.5"
          >
            <MouseTrackedLogo className="motion-safe:group-hover:animate-[blink_0.3s_ease-in-out]" />
            {[
              { src: white.svg, className: "hidden dark:block" },
              { src: black.svg, className: "block dark:hidden" },
            ].map(({ src, className }) => (
              <Image
                key={src}
                src={src}
                alt={`${Branding.Name} home`}
                width={0}
                height={0}
                unoptimized
                priority
                className={cn("h-4 w-full", className)}
              />
            ))}
          </Link>

          <div className="flex items-center gap-9">
            <NavLink href="/#services" className="hidden text-[0.85rem] font-semibold md:block">
              Services
            </NavLink>
            <LensButton
              href="/#contact"
              code="sayHi"
              className="hidden rounded-[6px] px-5 py-2 text-[0.8rem] md:inline-flex"
            >
              Get in Touch
            </LensButton>
            <button
              ref={menuButtonRef}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="-mr-2 block cursor-pointer rounded-[6px] p-2 text-foreground md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className={cn(barClass, mobileOpen ? "rotate-45" : "-translate-y-1.5")} />
                <span className={cn(barClass, mobileOpen && "opacity-0")} />
                <span className={cn(barClass, mobileOpen ? "-rotate-45" : "translate-y-1.5")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
};

export default Navbar;
