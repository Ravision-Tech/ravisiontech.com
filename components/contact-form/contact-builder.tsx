"use client";

import { useState } from "react";

import ContactForm from "@/components/contact-form/contact-form-lazy";
import SitePreview from "@/components/contact-form/site-preview";
import { ContactField, EMPTY_DRAFT } from "@/lib/helpers/contact-draft";

const ContactBuilder = () => {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [focusedField, setFocusedField] = useState<ContactField | null>(null);
  const [live, setLive] = useState(false);

  return (
    <div className="grid gap-x-16 md:grid-cols-2 md:max-lg:gap-x-10 lg:grid-cols-[1.1fr_1fr]">
      <div className="max-md:hidden">
        <div className="sticky top-28">
          <SitePreview draft={draft} focusedField={focusedField} live={live} />
        </div>
      </div>

      <ContactForm
        onDraftChange={(next) => {
          setDraft(next);
          setLive(false);
        }}
        onFieldFocus={setFocusedField}
        onSent={() => setLive(true)}
      />
    </div>
  );
};

export default ContactBuilder;
