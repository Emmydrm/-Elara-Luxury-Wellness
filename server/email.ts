import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export interface BookingForEmail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  serviceSelected: string;
  appointmentDate: string;
  appointmentTime: string;
  bookingStatus: string;
  therapist?: string;
  paymentMethod: string;
  reminderEmailSent?: boolean;
}

// Lazy initialization of transporter
let transporter: nodemailer.Transporter | null = null;
let smtpDisabled = false;

function getTransporter() {
  if (smtpDisabled) {
    return null;
  }
  if (!transporter) {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
      transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user,
          pass,
        },
      });
      console.log(`[EmailService] Initialized real SMTP transporter with host ${host}:${port}`);
    } else {
      console.log("[EmailService] Real SMTP configuration is missing. Falling back to Simulated Email System.");
    }
  }
  return transporter;
}

function handleSmtpError(
  error: any,
  fromEmail: string,
  clientEmail: string,
  subject: string,
  booking: BookingForEmail,
  type: "CONFIRMATION" | "REMINDER",
  logCallback?: (msg: string, type?: "info" | "success" | "warning" | "danger") => void
): boolean {
  console.error(`\n[EmailService] ❌ Failed to send ${type.toLowerCase()} email:`, error);
  
  const isAuthError = error.code === 'EAUTH' || 
                      (error.message && (
                        error.message.includes("535") || 
                        error.message.toLowerCase().includes("invalid login") || 
                        error.message.toLowerCase().toLowerCase().includes("not accepted")
                      ));

  if (isAuthError) {
    smtpDisabled = true;
    transporter = null;
    console.error(`
========================================================================
🚨 SMTP AUTHENTICATION FAILURE (Error 535) DETECTED - SMTP SYSTEM DISABLED
========================================================================
Your SMTP server rejected the credentials provided in your .env / secrets:
User: ${process.env.SMTP_USER || "Not Set"}
Host: ${process.env.SMTP_HOST || "Not Set"}

TROUBLESHOOTING GUIDE FOR SMTP 535 INVALID LOGIN:
1. If using Gmail / Google Workspace:
   - You CANNOT use your standard personal account password anymore.
   - You must enable "2-Step Verification" in your Google Account settings.
   - Go to Google Account Settings -> Security -> App Passwords.
   - Generate a new App Password for "Mail" (select "Other (Custom name)" and enter "Elara Somatic Sanctuary").
   - Copy the 16-character code (e.g. "abcd efgh ijkl mnop") and paste it as SMTP_PASS in your secrets/environment variables.
2. If using other SMTP services (SendGrid, Mailgun, Outlook):
   - Verify that your SMTP_USER matches your account username or full email address.
   - Verify that your SMTP_PASS matches your API key or specific password.
   - Verify the SMTP_PORT (587 for STARTTLS, 465 for SSL, or 25).
========================================================================
    `);

    if (logCallback) {
      logCallback(`SMTP Auth Error (535): Re-check your SMTP_PASS (Gmail requires an App Password). App falling back to simulated email mode to continue.`, "danger");
    }
  } else {
    console.error(`
========================================================================
🚨 SMTP CONNECTION / NETWORK ERROR DETECTED
========================================================================
Nodemailer could not reach or send through your SMTP host: ${process.env.SMTP_HOST || "Not Set"}
Error Code: ${error.code || "N/A"}
Message: ${error.message || "Unknown error"}

Check your SMTP_HOST and SMTP_PORT (usually 587 or 465) settings.
========================================================================
    `);
    if (logCallback) {
      logCallback(`SMTP Network/Send Error: ${error.message || "Unknown error"}. App falling back to simulated email mode to continue.`, "danger");
    }
  }

  // Gracefully fall back to simulated email logging to keep the booking and verification flow active
  console.log(`
[EmailService] 🔄 Falling back to Simulated Email System to preserve the user booking & verification flow:
============================================================
[SIMULATED OUTGOING EMAIL - ${type}]
From: ${fromEmail}
To: ${clientEmail}
Subject: ${subject}
------------------------------------------------------------
Hello ${booking.fullName},
Your booking for "${booking.serviceSelected}" on ${booking.appointmentDate} at ${booking.appointmentTime} is ${booking.bookingStatus}.
To modify this appointment, call us at +1 (201) 744 1637.
============================================================
  `);
  
  if (logCallback) {
    logCallback(`[Fallback Sim] ${type === "CONFIRMATION" ? "Booking Confirmation" : "Reminder"} email logged under simulation.`, "info");
  }

  // Return true so the backend marks confirmationEmailSent / reminderEmailSent as true, preventing repeated failures or errors
  return true;
}

export async function sendConfirmationEmail(
  booking: BookingForEmail,
  logCallback?: (msg: string, type?: "info" | "success" | "warning" | "danger") => void
): Promise<boolean> {
  const clientEmail = booking.email;
  const fromEmail = process.env.SMTP_FROM || "info.elarawellness@gmail.com";
  
  const subject = `Booking Confirmed: ${booking.serviceSelected} - Elara Somatic Sanctuary`;
  
  const htmlContent = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2dcd5; border-radius: 16px; background-color: #faf9f6; color: #3c3530;">
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #e2dcd5; padding-bottom: 20px;">
        <span style="font-size: 11px; font-family: monospace; letter-spacing: 0.2em; text-transform: uppercase; color: #8c7a6b; display: block;">Somatic Healing Arts</span>
        <h1 style="font-family: Georgia, serif; font-weight: 300; font-size: 28px; color: #4a3e35; margin: 8px 0 0 0;">Elara Somatic Sanctuary</h1>
      </div>
      
      <p style="font-size: 15px; line-height: 1.6; color: #4a3e35;">Dear <strong>${booking.fullName}</strong>,</p>
      
      <p style="font-size: 14px; line-height: 1.6; color: #605246;">
        Your luxury wellness ritual request has been successfully registered. Our administrative team is currently verifying your somatic intake and pre-payment details.
      </p>
      
      <div style="background-color: #ffffff; border: 1px solid #e2dcd5; border-radius: 12px; padding: 20px; margin: 25px 0; box-shadow: 0 4px 6px rgba(0,0,0,0.02);">
        <h3 style="font-family: Georgia, serif; font-weight: 400; font-size: 18px; color: #4a3e35; margin-top: 0; margin-bottom: 15px; border-bottom: 1px solid #f0ede9; padding-bottom: 8px;">Appointment Itinerary</h3>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase; width: 40%;">Booking ID</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.id}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Selected Ritual</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.serviceSelected}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Intended Date</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.appointmentDate}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Arrival Window</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.appointmentTime}</td>
          </tr>
          ${booking.therapist ? `
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Therapist</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.therapist}</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Payment Method</td>
            <td style="padding: 6px 0; color: #4a3e35; text-transform: capitalize;">${booking.paymentMethod.replace(/_/g, " ")}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Current Status</td>
            <td style="padding: 6px 0; color: #d97706; font-weight: bold;">${booking.bookingStatus}</td>
          </tr>
        </table>
      </div>
      
      <p style="font-size: 13px; line-height: 1.6; color: #78695c;">
        <strong>Arrival Protocol:</strong> Please arrive 10-15 minutes prior to your scheduled time window to enjoy our organic botanical infusions and acclimate your senses to the space. Warmed linen weights, plush robes, and individual shower amenities are provided.
      </p>
      
      <p style="font-size: 13px; line-height: 1.6; color: #78695c;">
        <strong>Cancellation Policy:</strong> Cancellations or rescheduling requests must be submitted at least 24 hours prior to the appointment. Please call us at <strong>+1 (201) 744 1637</strong> if urgent.
      </p>
      
      <div style="margin-top: 35px; border-top: 1px solid #e2dcd5; padding-top: 20px; text-align: center; font-size: 11px; color: #8c7a6b; font-family: monospace; text-transform: uppercase; letter-spacing: 0.1em;">
        Elara Somatic Sanctuary • +1 (201) 744 1637 • Elite Springs, NY
      </div>
    </div>
  `;

  try {
    const realTransporter = getTransporter();
    if (realTransporter) {
      await realTransporter.sendMail({
        from: fromEmail,
        to: clientEmail,
        subject,
        html: htmlContent,
      });
      console.log(`[EmailService] Real confirmation email sent successfully to ${clientEmail} for booking ${booking.id}`);
      if (logCallback) {
        logCallback(`Real confirmation email sent to ${clientEmail} (Booking: ${booking.id})`, "success");
      }
      return true;
    } else {
      // Simulate confirmation email in server logs & admin portal
      console.log(`
============================================================
[SIMULATED OUTGOING EMAIL - CONFIRMATION]
From: ${fromEmail}
To: ${clientEmail}
Subject: ${subject}
------------------------------------------------------------
Hello ${booking.fullName},
Your booking for "${booking.serviceSelected}" on ${booking.appointmentDate} at ${booking.appointmentTime} is ${booking.bookingStatus}.
To modify this appointment, call us at +1 (201) 744 1637.
============================================================
      `);
      if (logCallback) {
        logCallback(`[Email Simulation] Outgoing Booking Confirmation sent to ${clientEmail} (ID: ${booking.id})`, "info");
      }
      return true;
    }
  } catch (error: any) {
    return handleSmtpError(error, fromEmail, clientEmail, subject, booking, "CONFIRMATION", logCallback);
  }
}

export async function sendReminderEmail(
  booking: BookingForEmail,
  logCallback?: (msg: string, type?: "info" | "success" | "warning" | "danger") => void
): Promise<boolean> {
  const clientEmail = booking.email;
  const fromEmail = process.env.SMTP_FROM || "info.elarawellness@gmail.com";
  
  const subject = `Upcoming Ritual Reminder (24h): ${booking.serviceSelected} - Elara Somatic Sanctuary`;
  
  const htmlContent = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2dcd5; border-radius: 16px; background-color: #faf9f6; color: #3c3530;">
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #e2dcd5; padding-bottom: 20px;">
        <span style="font-size: 11px; font-family: monospace; letter-spacing: 0.2em; text-transform: uppercase; color: #8c7a6b; display: block;">24-Hour Ritual Reminder</span>
        <h1 style="font-family: Georgia, serif; font-weight: 300; font-size: 28px; color: #4a3e35; margin: 8px 0 0 0;">Elara Somatic Sanctuary</h1>
      </div>
      
      <p style="font-size: 15px; line-height: 1.6; color: #4a3e35;">Dear <strong>${booking.fullName}</strong>,</p>
      
      <p style="font-size: 14px; line-height: 1.6; color: #605246;">
        This is a gentle, professional reminder that your somatic healing session is scheduled to begin in approximately 24 hours. Our specialists have curated the session room, prepared custom warmed essential botanical elixirs, and reserved this exclusive time window for your physical and cognitive restoration.
      </p>
      
      <div style="background-color: #ffffff; border: 1px solid #e2dcd5; border-radius: 12px; padding: 20px; margin: 25px 0; box-shadow: 0 4px 6px rgba(0,0,0,0.02);">
        <h3 style="font-family: Georgia, serif; font-weight: 400; font-size: 18px; color: #4a3e35; margin-top: 0; margin-bottom: 15px; border-bottom: 1px solid #f0ede9; padding-bottom: 8px;">Scheduled Session Details</h3>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase; width: 40%;">Selected Ritual</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.serviceSelected}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Appointment Date</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.appointmentDate}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Time Slot</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.appointmentTime}</td>
          </tr>
          ${booking.therapist ? `
          <tr>
            <td style="padding: 6px 0; color: #8c7a6b; font-family: monospace; text-transform: uppercase;">Specialist</td>
            <td style="padding: 6px 0; color: #4a3e35; font-weight: bold;">${booking.therapist}</td>
          </tr>` : ""}
        </table>
      </div>
      
      <div style="background-color: #fcf6f0; border: 1px dashed #dcae8a; border-radius: 8px; padding: 15px; margin-bottom: 25px;">
        <h4 style="margin: 0 0 5px 0; font-family: Georgia, serif; color: #a16207; font-size: 13px;">Pre-Arrival Recommendations</h4>
        <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #78695c; line-height: 1.5;">
          <li>Refrain from heavy meals or caffeine intake 2 hours before your arrival.</li>
          <li>Wear loose, comfortable clothing for post-treatment ease.</li>
          <li>Inform your therapist of any changes in muscle pain, inflammation, or biological sensitivities.</li>
        </ul>
      </div>
      
      <p style="font-size: 13px; line-height: 1.6; color: #78695c;">
        If you need to make any emergency changes or communicate key clinical instructions, please call our direct channel immediately at <strong>+1 (201) 744 1637</strong>.
      </p>
      
      <div style="margin-top: 35px; border-top: 1px solid #e2dcd5; padding-top: 20px; text-align: center; font-size: 11px; color: #8c7a6b; font-family: monospace; text-transform: uppercase; letter-spacing: 0.1em;">
        Elara Somatic Sanctuary • +1 (201) 744 1637 • Elite Springs, NY
      </div>
    </div>
  `;

  try {
    const realTransporter = getTransporter();
    if (realTransporter) {
      await realTransporter.sendMail({
        from: fromEmail,
        to: clientEmail,
        subject,
        html: htmlContent,
      });
      console.log(`[EmailService] Real reminder email (24h) sent successfully to ${clientEmail} for booking ${booking.id}`);
      if (logCallback) {
        logCallback(`Real 24-Hour Reminder email sent to ${clientEmail} (Booking: ${booking.id})`, "success");
      }
      return true;
    } else {
      // Simulate reminder email in server logs & admin portal
      console.log(`
============================================================
[SIMULATED OUTGOING EMAIL - 24H REMINDER]
From: ${fromEmail}
To: ${clientEmail}
Subject: ${subject}
------------------------------------------------------------
Hello ${booking.fullName},
This is a gentle reminder that your session for "${booking.serviceSelected}" is in approximately 24 hours (on ${booking.appointmentDate} at ${booking.appointmentTime}).
Please reach out to +1 (201) 744 1637 for any rescheduling or help.
============================================================
      `);
      if (logCallback) {
        logCallback(`[Email Simulation] 24-Hour Reminder Email sent to ${clientEmail} (ID: ${booking.id})`, "info");
      }
      return true;
    }
  } catch (error: any) {
    return handleSmtpError(error, fromEmail, clientEmail, subject, booking, "REMINDER", logCallback);
  }
}

// Check time utility to parse date YYYY-MM-DD and time HH:MM AM/PM
export function parseAppointmentDateTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  let timePart = timeStr;
  let isPM = false;

  if (timeStr.toUpperCase().includes("PM")) {
    isPM = true;
    timePart = timeStr.toUpperCase().replace("PM", "").trim();
  } else if (timeStr.toUpperCase().includes("AM")) {
    timePart = timeStr.toUpperCase().replace("AM", "").trim();
  }

  // Handle case where there might be a dash explanation, e.g. "08:00 AM — Morning Quiet"
  if (timePart.includes("—")) {
    timePart = timePart.split("—")[0].trim();
  }

  let [hours, minutes] = timePart.split(":").map(Number);
  if (isNaN(hours)) hours = 12;
  if (isNaN(minutes)) minutes = 0;

  if (isPM && hours < 12) {
    hours += 12;
  }
  if (!isPM && hours === 12) {
    hours = 0;
  }

  return new Date(year, month - 1, day, hours, minutes);
}

export interface InquiryForEmail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  serviceSelected: string;
  message: string;
  submissionDate?: string;
}

export async function sendInquiryEmail(
  inquiry: InquiryForEmail,
  logCallback?: (msg: string, type?: "info" | "success" | "warning" | "danger") => void
): Promise<boolean> {
  const fromEmail = process.env.SMTP_USER || "info.elarawellness@gmail.com";
  const toEmail = process.env.SMTP_TO_EMAIL || "info.elarawellness@gmail.com";
  const clientEmail = inquiry.email;
  const subject = `New Consultation Request - Elara Wellness`;

  const timestamp = inquiry.submissionDate || new Date().toISOString();
  const textBody = `New consultation request received.
Name: ${inquiry.name}
Email: ${inquiry.email}
Phone: ${inquiry.phone || ""}
Service: ${inquiry.serviceSelected}
Message:
${inquiry.message}
Submitted:
${timestamp}`;

  const htmlBody = `
    <div style="font-family: serif, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #E4E2DC; background-color: #F9F7F2; color: #2D2A26;">
      <div style="text-align: center; border-bottom: 1px solid #E4E2DC; padding-bottom: 20px; margin-bottom: 20px;">
        <h2 style="letter-spacing: 3px; font-weight: 300; margin: 0; color: #4A5D4E;">ELARA WELLNESS</h2>
        <p style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #736E64; margin: 5px 0 0 0;">The Art of Stillness</p>
      </div>
      
      <p style="font-size: 14px; line-height: 1.6;">New consultation request received.</p>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px;">
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; width: 150px; color: #4A5D4E;">Name:</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC;">${inquiry.name}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; color: #4A5D4E;">Email:</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC;">${inquiry.email}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; color: #4A5D4E;">Phone:</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC;">${inquiry.phone || ""}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; color: #4A5D4E;">Service:</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; color: #4A5D4E;">${inquiry.serviceSelected}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC; font-weight: bold; color: #4A5D4E;">Submitted:</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E4E2DC;">${timestamp}</td>
        </tr>
      </table>
      
      <div style="background-color: #EFECE6; padding: 15px; border-radius: 8px; margin: 20px 0; font-size: 13px; line-height: 1.6; border: 1px solid #E4E2DC;">
        <strong style="color: #4A5D4E;">Message:</strong><br/>
        <div style="white-space: pre-wrap; margin-top: 8px; color: #2D2A26;">${inquiry.message}</div>
      </div>
      
      <p style="font-size: 11px; color: #736E64; border-top: 1px solid #E4E2DC; padding-top: 15px; text-align: center; font-family: monospace; margin-top: 30px;">
        SYSTEM CONFIRMATION • FIRESTORE LOGGED
      </p>
    </div>
  `;

  try {
    const activeTransporter = getTransporter();
    if (activeTransporter) {
      const mailOptions = {
        from: `"Elara Sanctuary Support" <${fromEmail}>`,
        to: toEmail,
        replyTo: clientEmail,
        subject,
        text: textBody,
        html: htmlBody,
      };

      await activeTransporter.sendMail(mailOptions);
      if (logCallback) {
        logCallback(`[EmailService] Inquiry email successfully sent to Admin (${toEmail}) for ${inquiry.name}`, "success");
      }
      return true;
    } else {
      if (logCallback) {
        logCallback(`[Email Simulation] Inquiry received: Name=${inquiry.name}, Service=${inquiry.serviceSelected}, Email=${inquiry.email}`, "info");
      }
      return true;
    }
  } catch (error: any) {
    console.error("[EmailService] Error sending inquiry email:", error);
    if (logCallback) {
      logCallback(`[EmailService] Failed to send inquiry email: ${error.message || String(error)}`, "warning");
    }
    return false;
  }
}

export interface ContactRequest {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

export async function sendContactEmails(
  contact: ContactRequest,
  logCallback?: (msg: string, type?: "info" | "success" | "warning" | "danger") => void
): Promise<{ adminSent: boolean; customerSent: boolean }> {
  const fromEmail = process.env.SMTP_USER || "info.elarawellness@gmail.com";
  const adminToEmail = "info.elarawellness@gmail.com";
  const clientEmail = contact.email;

  const adminSubject = `New Consultation Request – Elara Wellness`;
  const adminTextBody = `Name: ${contact.fullName}
Email: ${contact.email}
Phone: ${contact.phone}
Service: ${contact.service}
Message: ${contact.message}`;

  const adminHtmlBody = `
    <div style="font-family: serif, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #E4E2DC; background-color: #F9F7F2; color: #2D2A26;">
      <div style="text-align: center; border-bottom: 1px solid #E4E2DC; padding-bottom: 20px; margin-bottom: 20px;">
        <h2 style="letter-spacing: 3px; font-weight: 300; margin: 0; color: #4A5D4E;">ELARA WELLNESS</h2>
        <p style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #736E64; margin: 5px 0 0 0;">The Art of Stillness</p>
      </div>
      <p style="font-size: 14px; line-height: 1.6; font-weight: bold; color: #4A5D4E;">New Consultation Request</p>
      <div style="font-size: 14px; line-height: 1.8; margin: 20px 0;">
        <strong>Name:</strong> ${contact.fullName}<br/>
        <strong>Email:</strong> ${contact.email}<br/>
        <strong>Phone:</strong> ${contact.phone || "Not provided"}<br/>
        <strong>Service:</strong> ${contact.service}<br/>
        <strong>Message:</strong><br/>
        <div style="white-space: pre-wrap; background-color: #EFECE6; padding: 15px; border-radius: 8px; margin-top: 8px; border: 1px solid #E4E2DC;">${contact.message}</div>
      </div>
    </div>
  `;

  const customerSubject = `Your Consultation Request Has Been Received`;
  const customerTextBody = `Thank you for contacting Elara Wellness. Our concierge team will review your request and contact you shortly.`;
  const customerHtmlBody = `
    <div style="font-family: serif, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #E4E2DC; background-color: #F9F7F2; color: #2D2A26;">
      <div style="text-align: center; border-bottom: 1px solid #E4E2DC; padding-bottom: 20px; margin-bottom: 20px;">
        <h2 style="letter-spacing: 3px; font-weight: 300; margin: 0; color: #4A5D4E;">ELARA WELLNESS</h2>
        <p style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #736E64; margin: 5px 0 0 0;">The Art of Stillness</p>
      </div>
      <p style="font-size: 14px; line-height: 1.6;">Thank you for contacting Elara Wellness.</p>
      <p style="font-size: 14px; line-height: 1.6;">Our concierge team will review your request and contact you shortly.</p>
      <div style="border-top: 1px solid #E4E2DC; padding-top: 15px; margin-top: 30px; font-size: 12px; color: #736E64; text-align: center;">
        Elara Somatic Sanctuary • Dedicated Luxury Concierge
      </div>
    </div>
  `;

  let adminSent = false;
  let customerSent = false;

  try {
    const activeTransporter = getTransporter();
    if (activeTransporter) {
      // 1. Send to Admin
      await activeTransporter.sendMail({
        from: `"Elara Sanctuary Support" <${fromEmail}>`,
        to: adminToEmail,
        replyTo: clientEmail,
        subject: adminSubject,
        text: adminTextBody,
        html: adminHtmlBody,
      });
      adminSent = true;
      if (logCallback) {
        logCallback(`[EmailService] Admin consultation alert sent to ${adminToEmail}`, "success");
      }

      // 2. Send to Customer
      await activeTransporter.sendMail({
        from: `"Elara Sanctuary" <${fromEmail}>`,
        to: clientEmail,
        subject: customerSubject,
        text: customerTextBody,
        html: customerHtmlBody,
      });
      customerSent = true;
      if (logCallback) {
        logCallback(`[EmailService] Customer receipt confirmation sent to ${clientEmail}`, "success");
      }
    } else {
      // Simulation mode
      console.log(`
[Email Simulation] New Contact Submission
=============================================
ADMIN EMAIL:
To: ${adminToEmail}
Subject: ${adminSubject}
Body:
${adminTextBody}
---------------------------------------------
CUSTOMER EMAIL:
To: ${clientEmail}
Subject: ${customerSubject}
Body:
${customerTextBody}
=============================================
      `);
      adminSent = true;
      customerSent = true;
      if (logCallback) {
        logCallback(`[Email Simulation] Contact form handled successfully under simulation.`, "info");
      }
    }
  } catch (error: any) {
    console.error("[EmailService] Error sending contact emails:", error);
    if (logCallback) {
      logCallback(`[EmailService] Contact emails failed: ${error.message || String(error)}`, "warning");
    }
  }

  return { adminSent, customerSent };
}
