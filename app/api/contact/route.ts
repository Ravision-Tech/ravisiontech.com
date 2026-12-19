import { NextResponse } from "next/server";
import { Resend } from "resend";

import { MAX_LENGTH } from "@/lib/helpers/contact-draft";
import { escapeHtml, isEmail, splitHtml, toSingleLine } from "@/lib/helpers/email-safety";

const TEMPLATE = "contact-form-submission";

// Resend rejects template variables over 2,000 characters, so the template has DETAILS_1 to DETAILS_5 in a row
const VARIABLE_LENGTH = 2000;
const DETAILS_PARTS = 5;

export async function POST(req: Request) {
  try {
    const { captchaToken, captchaVersion, ...fields } = await req.json();
    const name = toSingleLine(fields.name);
    const business = toSingleLine(fields.business);
    const email = toSingleLine(fields.email);
    const service = toSingleLine(fields.service);
    const details = String(fields.details ?? "")
      .replace(/\r\n?/g, "\n")
      .trim();

    if (!name || !email || !service || !details) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    if (!isEmail(email)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    const detailsParts = splitHtml(escapeHtml(details).replace(/\n/g, "<br>"), VARIABLE_LENGTH);

    if (
      name.length > MAX_LENGTH.name ||
      business.length > MAX_LENGTH.business ||
      email.length > MAX_LENGTH.email ||
      service.length > MAX_LENGTH.service ||
      details.length > MAX_LENGTH.details ||
      detailsParts.length > DETAILS_PARTS
    ) {
      return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    }

    const secretKey =
      captchaVersion === "v2" ? process.env.RECAPTCHA_V2_SECRET_KEY : process.env.RECAPTCHA_V3_SECRET_KEY;

    const captchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      // Encodes the token, so it can't add parameters of its own to the request
      body: new URLSearchParams({ secret: secretKey!, response: String(captchaToken ?? "") }),
    });
    const captchaData = await captchaRes.json();

    if (!captchaData.success) {
      return NextResponse.json({ error: "CAPTCHA verification failed." }, { status: 400 });
    }

    if (captchaVersion === "v3" && captchaData.score < 0.5) {
      return NextResponse.json({ requireChallenge: true });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error } = await resend.emails.send({
      to: process.env.CONTACT_EMAIL_TO!,
      replyTo: email,
      subject: `New inquiry: ${business ? `${name} (${business})` : name} - ${service}`,
      template: {
        id: TEMPLATE,
        // Resend puts these into the HTML as they are, so they have to be escaped here
        variables: {
          NAME: escapeHtml(name),
          SENDER_EMAIL: escapeHtml(email),
          SERVICE: escapeHtml(service),
          ...(business && { BUSINESS: escapeHtml(business) }),
          ...Object.fromEntries(detailsParts.map((part, i) => [`DETAILS_${i + 1}`, part])),
        },
      },
    });

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
