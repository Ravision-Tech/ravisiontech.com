import ContactBuilder from "@/components/contact-form/contact-builder";
import CopyEmail from "@/components/copy-email";

const ContactSection = () => {
  return (
    <section id="contact" className="relative z-[1] border-t border-border bg-card">
      <div className="mx-auto max-w-[1200px] px-12 py-28 max-md:px-6 max-md:py-20">
        <div className="mb-16 grid items-end gap-x-16 gap-y-4 max-md:mb-10 md:grid-cols-2 md:max-lg:gap-x-10 lg:grid-cols-[1.1fr_1fr]">
          <h2 className="text-[clamp(2.1rem,4.5vw,4rem)] leading-[1.04] font-extrabold tracking-[-0.035em]">
            Your new site
            <br />
            starts <em className="text-highlight not-italic">right here.</em>
          </h2>
          <div className="flex flex-col gap-2">
            <p className="max-w-[340px] text-[0.95rem] leading-[1.75] text-muted-foreground">
              Tell us what you have in mind. We&apos;ll reply within 48 hours with honest advice.
            </p>
            <CopyEmail />
          </div>
        </div>

        <ContactBuilder />
      </div>
    </section>
  );
};

export default ContactSection;
