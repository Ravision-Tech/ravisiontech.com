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

export const getSiteAddress = ({ name, business }: ContactDraft) => {
  const slug = (business.trim() || name)
    .normalize("NFD")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
  return slug ? `${slug}.com` : null;
};
