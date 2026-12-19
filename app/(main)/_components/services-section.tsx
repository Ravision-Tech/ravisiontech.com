import ServiceCard from "@/components/service-card";
import { SERVICES } from "@/lib/services";

const ServicesSection = () => {
  return (
    <section id="services" className="relative z-[1] mx-auto max-w-[1200px] px-12 py-28 max-md:px-6 max-md:py-20">
      <div className="mb-14 grid grid-cols-2 items-end gap-4 max-md:grid-cols-1">
        <h2 className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.025em]">
          Everything your
          <br />
          online presence
          <br />
          <em className="text-highlight not-italic">needs.</em>
        </h2>
        <p className="max-w-[340px] self-end text-[0.95rem] leading-[1.75] text-muted-foreground">
          From concept to launch, we handle the full stack, so you can focus on running your business.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-px rounded-[14px] border border-border bg-border max-md:grid-cols-1">
        {SERVICES.map((service, i) => (
          <ServiceCard
            key={i + 1}
            num={i + 1}
            service={service}
            // The grid can't use overflow-hidden because cards grow past its edge, so the corner cards are rounded instead
            className="max-md:first:rounded-t-[13px] max-md:last:rounded-b-[13px] md:first:rounded-tl-[13px] md:last:rounded-br-[13px] md:nth-2:rounded-tr-[13px] md:nth-[3]:rounded-bl-[13px]"
          />
        ))}
      </div>
    </section>
  );
};

export default ServicesSection;
