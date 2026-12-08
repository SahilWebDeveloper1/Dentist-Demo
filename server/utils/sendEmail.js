// utils/sendEmail.js (Brevo HTTP API — no SMTP port needed)
import NotificationLog from "../models/NotificationLog.js";

export const sendEmail = async ({
  to,
  recipientName = "",
  subject,
  html,
  text,
  notificationType,
  appointmentId = null,
  contactMessageId = null,
  triggeredBy = null,
}) => {
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: process.env.MAIL_FROM_NAME || "Serene Dental Studio",
          email: process.env.MAIL_FROM_EMAIL,
        },
        to: [{ email: to, name: recipientName || to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Brevo API ${res.status}: ${errBody}`);
    }

    if (notificationType) {
      await NotificationLog.create({
        appointment: appointmentId,
        contactMessage: contactMessageId,
        recipientEmail: to,
        recipientName,
        notificationType,
        subject,
        status: "sent",
        sentAt: new Date(),
        triggeredBy,
      });
    }

    return true;
  } catch (err) {
    console.error("Email send failed:", err.message);

    if (notificationType) {
      await NotificationLog.create({
        appointment: appointmentId,
        contactMessage: contactMessageId,
        recipientEmail: to,
        recipientName,
        notificationType,
        subject,
        status: "failed",
        errorMessage: err.message,
        triggeredBy,
      }).catch(() => {});
    }

    return false;
  }
};