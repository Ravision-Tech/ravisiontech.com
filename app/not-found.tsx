import type { Metadata } from "next";

import EyeChart from "@/components/eye-chart";
import LensButton from "@/components/lens-button";
import { Branding } from "@/lib/branding";

export const metadata: Metadata = {
  title: `${Branding.Name} – Page Not Found`,
};

const NotFound = () => {
  return (
    <section className="relative z-[1] mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-12 pt-32 pb-24 max-md:px-6 max-md:pt-28 max-md:pb-20">
      <div className="flex w-full items-center justify-between gap-16 max-md:flex-col max-md:items-start max-md:gap-12">
        <EyeChart className="w-[42vw] max-w-[460px] shrink-0 max-md:w-full max-md:max-w-[400px] max-md:self-center" />

        <div className="flex max-w-[520px] flex-1 flex-col items-start">
          <h1 className="mb-6 text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[0.98] font-black tracking-[-0.04em]">
            Nothing to
            <br />
            <em className="text-highlight not-italic">see here.</em>
          </h1>
          <p className="mb-10 max-w-[400px] text-[1.05rem] leading-[1.75] text-muted-foreground">
            This page doesn&apos;t exist, but your next great website could.
          </p>
          <LensButton href="/" code="goHome">
            Back to Home
          </LensButton>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
