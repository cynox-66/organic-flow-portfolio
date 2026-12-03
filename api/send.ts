import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

/** Escape HTML entities to prevent XSS in the email template */
function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow only POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { name, email, message, website } = req.body;

    // 🛑 Honeypot — bots fill hidden fields, humans don't
    if (website) {
      return res.status(400).json({ error: "Spam detected" });
    }

    // 🛑 Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (typeof name !== "string" || name.length > 100) {
      return res.status(400).json({ error: "Invalid name." });
    }

    if (typeof email !== "string" || email.length > 255 || !email.includes("@")) {
      return res.status(400).json({ error: "Invalid email." });
    }

    if (typeof message !== "string" || message.length > 2000) {
      return res.status(400).json({ error: "Message too long" });
    }

    const safeName = esc(name);
    const safeEmail = esc(email);
    const safeMessage = esc(message);

    const { error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: ["devj2311@gmail.com"],
      replyTo: email,
      subject: `New Portfolio Contact — ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px;">
          <h2 style="font-size: 18px; color: #1a1a1a; margin-bottom: 24px;">New Portfolio Message</h2>
          <div style="background: #f9f9f9; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <p style="margin: 0 0 12px; font-size: 13px; color: #666;">From</p>
            <p style="margin: 0 0 20px; font-size: 15px; color: #1a1a1a; font-weight: 500;">${safeName} &lt;${safeEmail}&gt;</p>
            <p style="margin: 0 0 12px; font-size: 13px; color: #666;">Message</p>
            <p style="margin: 0; font-size: 15px; color: #1a1a1a; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</p>
          </div>
          <p style="font-size: 11px; color: #999;">Sent from the devjaiswal.me contact form</p>
        </div>
      `,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(500).json({ error: "Failed to send message" });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Email error:", err);
    return res.status(500).json({ error: "Failed to send message" });
  }
}
