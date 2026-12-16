import { cn } from "@/lib/utils";
import Pull from "./pull";

// Sizes are in cqw, a share of the chart's width, so it scales as one drawing
const ROWS = [
  { text: "404", vision: "20/200", size: "text-[34cqw] leading-[0.95]" },
  { text: "PAGE", vision: "20/100", size: "text-[17cqw] leading-[1.15]" },
  { text: "MISSING", vision: "20/70", size: "text-[9.5cqw] leading-[1.45]" },
  { text: "YOUR EYES ARE FINE", vision: "20/40", size: "text-[4.8cqw] leading-[2]" },
  { text: "THE LINK NEEDS GLASSES", vision: "20/20", size: "text-[2.9cqw] leading-[2.6]" },
];

/** An optician's eye chart. Hovering a row brings it into focus and blurs the others. */
const EyeChart = ({ className }: { className?: string }) => {
  return (
    <Pull distance={6} aria-hidden className={className}>
      <div className="[translate:var(--pull-x,0px)_var(--pull-y,0px)] -rotate-2 rounded-2xl border border-border-strong bg-card p-6 pb-7 shadow-[0_24px_56px_var(--window-shadow)] transition-[translate] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
        <div className="group/chart @container select-none">
          {ROWS.map(({ text, vision, size }, i) => (
            <div
              key={text}
              className={cn(
                "animate-focus relative text-center font-extrabold whitespace-nowrap text-foreground transition-[filter,color] duration-300 ease-out motion-reduce:transition-none",
                "group-hover/chart:blur-[2.5px] group-hover/chart:hover:text-primary group-hover/chart:hover:blur-none",
                i === 2 && "mb-[3cqw] border-b-2 border-primary pb-[2cqw]",
                size
              )}
              style={{ animationDelay: `${0.2 + i * 0.16}s` }}
            >
              {/* The margin cancels the space after the last letter */}
              <span className="-mr-[0.1em] tracking-[0.1em]">{text}</span>
              <span className="font-mono-brand absolute right-0 bottom-[0.5em] text-[max(2.4cqw,8px)] leading-none font-medium text-dim">
                {vision}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Pull>
  );
};

export default EyeChart;
