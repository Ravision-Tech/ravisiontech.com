import { LucideIcon } from "lucide-react";

import Pull from "@/components/pull";
import { Service, SERVICES } from "@/lib/services";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  num: number;
  className?: string;
}

const ServiceCard = ({ service, num, className }: ServiceCardProps) => {
  const ServiceIconComponent = service.icon as LucideIcon;

  return (
    // Kept under the distance the card grows by, so it never uncovers the gap behind it
    <Pull distance={5} className={className}>
      <div
        className={cn(
          "group relative flex h-full flex-col rounded-[inherit] bg-background p-10",
          // Pops out over its neighbours. z-index jumps up at once but eases back down, so a card stays on
          // top until it and its icon have settled, yet under the next one being hovered.
          "z-0 [transition:scale_350ms_cubic-bezier(0.34,1.4,0.64,1),translate_600ms_cubic-bezier(0.22,1,0.36,1),box-shadow_250ms_ease,background-color_250ms_ease,z-index_600ms_linear]",
          "hover:z-20 hover:scale-[1.04] hover:bg-muted hover:shadow-[0_0_0_1px_var(--border-bolder),0_24px_56px_var(--window-shadow)] hover:[transition-duration:350ms,600ms,250ms,250ms,0s]",
          "[translate:var(--pull-x,0px)_var(--pull-y,0px)] motion-reduce:hover:scale-100"
        )}
      >
        {/* This box clips the icon, and grows past the corner on hover so the icon breaks out of the card. The
            icon's own top and right change by the same amount, with the same timing, so it stays put.
            Animating clip-path here instead made it flicker. */}
        <div className="pointer-events-none absolute top-0 right-0 bottom-0 left-0 -z-10 overflow-hidden rounded-[inherit] transition-[top,right] duration-[350ms] ease-out select-none group-hover:-top-24 group-hover:-right-24 motion-reduce:group-hover:top-0 motion-reduce:group-hover:right-0">
          <ServiceIconComponent
            className={cn(
              "absolute -top-8 -right-8 h-44 w-44 [mask-image:linear-gradient(to_top_right,rgba(0,0,0,0.25)_0%,black_65%)] stroke-2 text-primary opacity-[0.35] dark:opacity-[0.18]",
              "group-hover:top-16 group-hover:right-16 motion-reduce:group-hover:-top-8 motion-reduce:group-hover:-right-8",
              "[transition:top_350ms_var(--ease-out),right_350ms_var(--ease-out),scale_450ms_cubic-bezier(0.34,1.56,0.64,1),rotate_450ms_cubic-bezier(0.34,1.56,0.64,1),translate_1000ms_cubic-bezier(0.22,1,0.36,1),opacity_250ms_ease,color_250ms_ease]",
              // Over twice the card's pull on top of its own, and slower, so the icon floats in front of it
              "[translate:calc(var(--pull-x,0px)*2.2)_calc(var(--pull-y,0px)*2.2)]",
              // Narrower windows have less room beside the cards, so the icon stays clear of the page edge
              "max-xl:group-hover:[translate:calc(var(--pull-x,0px)*2.2-16px)_calc(var(--pull-y,0px)*2.2)]",
              // Solid rather than see-through while it's out, so the card's edge doesn't show through it
              "group-hover:scale-105 group-hover:rotate-6 group-hover:text-[color-mix(in_srgb,var(--primary)_55%,var(--muted))] group-hover:opacity-100 dark:group-hover:opacity-100",
              "motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0"
            )}
          />
        </div>

        <div className="font-mono-brand mb-6 text-[0.75rem] text-dim transition-colors duration-[250ms] select-none group-hover:text-muted-foreground">
          {num.toString().padStart(2, "0")} / {SERVICES.length.toString().padStart(2, "0")}
        </div>
        <h3 className="mb-3 text-[1.15rem] font-bold tracking-[-0.01em] text-foreground">{service.name}</h3>
        <p className="mr-20 text-[0.88rem] leading-[1.72] text-muted-foreground">{service.desc}</p>
        <div className="mt-auto flex flex-wrap gap-[0.45rem] pt-6 select-none">
          {service.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono-brand rounded border border-border px-2 py-1 text-[0.72rem] text-dim transition-colors duration-[250ms] group-hover:border-dim group-hover:text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Pull>
  );
};

export default ServiceCard;
