type Mail = { to: string; subject: string; text: string; replyTo: string };

// Resend en production ; sans clé, Mailpit local (http://127.0.0.1:54324) pour le développement.
export async function sendMail({ to, subject, text, replyTo }: Mail) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM ?? "Alumni Sigma <no-reply@alumni-sigma.local>";
  if (!key && process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY manquante");

  const res = key
    ? await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], subject, text, reply_to: replyTo }),
      })
    : await fetch(`${process.env.MAILPIT_URL ?? "http://127.0.0.1:54324"}/api/v1/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          From: { Email: "no-reply@alumni-sigma.local", Name: "Alumni Sigma" },
          To: [{ Email: to }], ReplyTo: [{ Email: replyTo }], Subject: subject, Text: text,
        }),
      });
  if (!res.ok) throw new Error(`envoi de l'email impossible (${res.status})`);
}
