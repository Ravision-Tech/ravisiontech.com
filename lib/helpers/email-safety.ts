// The same pattern browsers use for <input type="email">
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)*$/i;

export const isEmail = (value: string) => EMAIL.test(value);

/** Replaces line breaks and other control characters, which could otherwise start a new email header */
export const toSingleLine = (value: unknown) =>
  String(value ?? "")
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ")
    .trim();

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Encodes text for an email header, so characters like < and , can't be read as addresses. Encoded words are limited to 75 characters, so long text is split. */
export const encodeHeader = (text: string) => {
  const chunks = [""];
  for (const char of text) {
    if (Buffer.byteLength(chunks[chunks.length - 1] + char) > 45) chunks.push("");
    chunks[chunks.length - 1] += char;
  }
  return chunks.map((chunk) => `=?UTF-8?B?${Buffer.from(chunk).toString("base64")}?=`).join("\n ");
};
