// The same pattern browsers use for <input type="email">
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)*$/i;

export const isEmail = (value: string) => EMAIL.test(value);

/** Replaces line breaks and other control characters, which don't belong in an email subject or address */
export const toSingleLine = (value: unknown) =>
  String(value ?? "")
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ")
    .trim();

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Splits escaped HTML into parts of limited length, without cutting through a tag or an entity like &amp; */
export const splitHtml = (html: string, maxLength: number) => {
  const parts = [""];
  for (const [piece] of html.matchAll(/<[^>]*>|&\w+;|[\s\S]/gu)) {
    if (parts[parts.length - 1].length + piece.length > maxLength) parts.push("");
    parts[parts.length - 1] += piece;
  }
  return parts;
};
