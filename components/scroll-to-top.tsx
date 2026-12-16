"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

import Pull from "./pull";

const SCROLL_THRESHOLD = 400;
const GAP = 24;
const NAVBAR_HEIGHT = 64;

// The lines of the iris, drawn from the top clockwise. Uneven lengths make them look grown instead of measured.
const FIBERS = Array.from({ length: 54 }, (_, i) => ({ angle: (i * 360) / 54, inner: 15.5 + ((i * 7) % 5) * 0.8 }));

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const Iris = ({ className }: { className: string }) => (
  <svg viewBox="-28 -28 56 56" aria-hidden className={`absolute inset-0 h-full w-full ${className}`}>
    {FIBERS.map(({ angle, inner }) => (
      <line
        key={angle}
        y1={-inner}
        y2={-24}
        transform={`rotate(${angle})`}
        stroke="currentColor"
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    ))}
  </svg>
);

/** An eye that leads back to the top. Its iris fills with color as the page is read. */
const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const eyeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD);

      const wrapper = wrapperRef.current;
      const footer = document.querySelector("footer");
      if (!wrapper || !footer) return;
      const overlap = window.innerHeight - footer.getBoundingClientRect().top;
      const highest = window.innerHeight - NAVBAR_HEIGHT - GAP - wrapper.offsetHeight;
      wrapper.style.bottom = `${clamp(overlap + GAP, GAP, highest)}px`;

      // The iris is full once the footer comes into view
      const scrollable = window.scrollY - overlap;
      wrapper.style.setProperty("--read", `${clamp(window.scrollY / Math.max(scrollable, 1), 0, 1) * 360}deg`);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      eyeRef.current?.animate({ transform: ["scaleY(1)", "scaleY(0.08)", "scaleY(1)"] }, 260);
    }
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <Pull
      ref={wrapperRef}
      distance={3}
      inert={!visible}
      style={{ bottom: GAP }}
      className={`fixed right-6 z-50 h-14 w-14 transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none ${
        visible ? "opacity-100" : "scale-75 opacity-0"
      }`}
    >
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className="group h-full w-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span
          ref={eyeRef}
          className="relative flex h-full w-full items-center justify-center rounded-full border border-border-strong bg-background"
        >
          <span className="absolute -inset-px transition-[rotate] duration-500 ease-out group-hover:rotate-[20deg] motion-reduce:transition-none">
            <Iris className="text-border-strong" />
            <Iris className="[mask-image:conic-gradient(from_-3deg,#000_var(--read),transparent_calc(var(--read)+12deg))] text-primary" />
          </span>
          <span className="relative flex h-[26px] w-[26px] translate-x-(--pull-x,0px) translate-y-(--pull-y,0px) items-center justify-center overflow-hidden rounded-full bg-[#0a0a0a] text-brand-light transition-[translate,scale] duration-300 ease-out group-hover:scale-[1.18] motion-reduce:transition-none">
            {/* On hover one arrow leaves through the top while the other follows from below */}
            <span className="flex h-[26px] flex-col transition-[translate] duration-300 ease-out group-hover:-translate-y-full motion-reduce:transition-none">
              {[0, 1].map((i) => (
                <span key={i} className="flex h-[26px] w-[26px] shrink-0 items-center justify-center">
                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.75} />
                </span>
              ))}
            </span>
          </span>
        </span>
      </button>
    </Pull>
  );
};

export default ScrollToTop;
