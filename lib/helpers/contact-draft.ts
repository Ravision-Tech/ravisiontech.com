export interface ContactDraft {
  name: string;
  business: string;
  email: string;
  service: string;
  details: string;
}

export type ContactField = keyof ContactDraft;

export const EMPTY_DRAFT: ContactDraft = { name: "", business: "", email: "", service: "", details: "" };

export const MAX_LENGTH: Record<ContactField, number> = {
  name: 100,
  business: 100,
  email: 254,
  service: 100,
  details: 5000,
};

const PERSONAL_EMAIL =
  /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|comcast)\./i;

export const getWorkDomain = (email: string) => {
  const domain = email.trim().match(/@([^\s@]+\.[^\s@.]{2,})$/)?.[1];
  return domain && !PERSONAL_EMAIL.test(domain) ? domain.toLowerCase() : null;
};

export const getSiteAddress = ({ email, name, business }: ContactDraft) => {
  const domain = getWorkDomain(email);
  if (domain) return domain;

  const slug = (business.trim() || name)
    .normalize("NFD")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
  return slug ? `${slug}.com` : null;
};
