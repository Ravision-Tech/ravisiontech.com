"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, Loader2Icon, SendHorizonalIcon } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from "react-google-recaptcha-v3";

import RecaptchaNotice from "@/components/contact-form/recaptcha-notice";
import ServicePicker from "@/components/contact-form/service-picker";
import LensButton from "@/components/lens-button";
import { Branding } from "@/lib/branding";
import { ContactDraft, ContactField, EMPTY_DRAFT, MAX_LENGTH } from "@/lib/helpers/contact-draft";
import { cn } from "@/lib/utils";
import { inputClass, labelClass } from "../../lib/helpers/contact-form-field-styles";

export interface ContactFormEvents {
  onDraftChange?: (draft: ContactDraft) => void;
  onFieldFocus?: (field: ContactField | null) => void;
  onSent?: () => void;
}

const readDraft = (form: HTMLFormElement): ContactDraft => {
  const data = new FormData(form);
  const read = (field: ContactField) => String(data.get(field) ?? "");
  return {
    name: read("name"),
    business: read("business"),
    email: read("email"),
    service: read("service"),
    details: read("details"),
  };
};

const ContactFormInner = ({ onDraftChange, onFieldFocus, onSent }: ContactFormEvents) => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showV2, setShowV2] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const recaptchaV2Ref = useRef<ReCAPTCHA>(null);
  const { executeRecaptcha } = useGoogleReCaptcha();
  const busy = sent || loading;

  const submit = useCallback(
    async (captchaToken: string, version: "v2" | "v3") => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...readDraft(formRef.current!),
          captchaToken,
          captchaVersion: version,
        }),
      });

      const json = await res.json();

      if (json.requireChallenge) {
        setShowV2(true);
        return;
      }

      if (!res.ok) throw new Error();

      setSent(true);
      onSent?.();
      setError(null);
      setShowV2(false);
      recaptchaV2Ref.current?.reset();
      formRef.current?.reset();
      setTimeout(() => setSent(false), 3500);
    },
    [onSent]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    // Ad blockers and some networks block reCAPTCHA
    if (!executeRecaptcha) {
      setError(
        "The spam check couldn't load, so your message wasn't sent. Try turning off your ad blocker and reloading."
      );
      return;
    }

    setError(null);

    if (showV2) {
      const v2Token = recaptchaV2Ref.current?.getValue();
      if (!v2Token) {
        setError("Please complete the reCAPTCHA.");
        return;
      }
      setLoading(true);
      try {
        await submit(v2Token, "v2");
      } catch {
        setError("Something went wrong. Please try again.");
        recaptchaV2Ref.current?.reset();
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const v3Token = await executeRecaptcha("contact_form");
      await submit(v3Token, "v3");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={(e) => onDraftChange?.(readDraft(e.currentTarget))}
      onFocus={(e) => {
        const field = e.target.getAttribute("name");
        onFieldFocus?.(field && field in EMPTY_DRAFT ? (field as ContactField) : null);
      }}
      onBlur={() => onFieldFocus?.(null)}
      className="flex flex-col gap-5"
    >
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 max-sm:grid-cols-1">
        <div className="flex flex-col gap-[0.45rem]">
          <label htmlFor="name" className={labelClass}>
            Your name
          </label>
          <input
            id="name"
            className={inputClass}
            type="text"
            name="name"
            maxLength={MAX_LENGTH.name}
            placeholder="John Smith"
            autoComplete="name"
            required
          />
        </div>
        <div className="flex flex-col gap-[0.45rem]">
          <label htmlFor="business" className={labelClass}>
            Business (optional)
          </label>
          <input
            id="business"
            className={inputClass}
            type="text"
            name="business"
            maxLength={MAX_LENGTH.business}
            placeholder="Smith & Co."
            autoComplete="organization"
          />
        </div>
      </div>

      <div className="flex flex-col gap-[0.45rem]">
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          className={inputClass}
          type="email"
          name="email"
          maxLength={MAX_LENGTH.email}
          placeholder="john@company.com"
          autoComplete="email"
          required
        />
      </div>

      <ServicePicker />

      <div className="flex flex-col gap-[0.45rem]">
        <label htmlFor="details" className={labelClass}>
          What do you have in mind?
        </label>
        <textarea
          id="details"
          className={cn(inputClass, "min-h-[120px] resize-y")}
          name="details"
          maxLength={MAX_LENGTH.details}
          placeholder="What your business does and what the site should help with. A sentence or two is plenty."
          required
        />
      </div>

      {showV2 && (
        <div className="flex flex-col gap-2">
          <p className="text-[0.8rem] text-muted-foreground">Please confirm you're human to continue.</p>
          <div className="captcha-mask">
            <ReCAPTCHA ref={recaptchaV2Ref} sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY!} theme="dark" />
          </div>
        </div>
      )}

      <LensButton
        type="submit"
        code={busy ? undefined : "sendMessage"}
        // Not `disabled`, which would drop keyboard focus
        aria-disabled={busy}
        onClick={(e: React.MouseEvent) => {
          if (busy) e.preventDefault();
        }}
        className={cn(
          "w-full border-none py-4 text-[0.9rem]",
          sent
            ? "cursor-not-allowed bg-brand-success text-white opacity-100 hover:bg-brand-success active:scale-100"
            : "aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        )}
      >
        {sent ? (
          <span className="flex flex-row items-center justify-center gap-2">
            Message sent
            <CheckIcon className="w-4" />
          </span>
        ) : loading ? (
          <span className="flex flex-row items-center justify-center gap-2">
            Sending...
            <Loader2Icon className="w-4 animate-spin" />
          </span>
        ) : (
          <span className="flex flex-row items-center justify-center gap-2">
            Send Message
            <SendHorizonalIcon className="w-4" />
          </span>
        )}
      </LensButton>

      <div role="alert" className="empty:hidden">
        {error && (
          <p className="text-center font-mono text-[0.85rem] text-red-700 dark:text-red-500">
            {error} You can also{" "}
            <a href={`mailto:${Branding.Email}`} className="underline underline-offset-4">
              email us directly
            </a>
            .
          </p>
        )}
      </div>
      <p role="status" className="sr-only">
        {sent && "Message sent"}
      </p>
      <RecaptchaNotice />
    </form>
  );
};

const ContactForm = ({ onReady, ...events }: ContactFormEvents & { onReady?: () => void }) => {
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <GoogleReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY!}>
      <ContactFormInner {...events} />
    </GoogleReCaptchaProvider>
  );
};

export default ContactForm;
