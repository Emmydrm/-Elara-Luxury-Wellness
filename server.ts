import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { sendContactEmails, ContactRequest } from "./server/email";
import { deleteSubmission, listBookingSubmissions, listConsultationRequests, normalizeStatus, saveConsultationRequest, updateSubmissionStatus } from "./server/dataStore";

const PORT = 3000;
const ADMIN_TOKEN_HEADER = "x-admin-token";

function getAdminPassword() {
  if (process.env.ADMIN_PASSWORD) {
    return process.env.ADMIN_PASSWORD;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_PASSWORD must be configured in production.");
  }

  return "elara-admin";
}

function createAdminToken() {
  return Buffer.from(`${getAdminPassword()}:${new Date().toISOString().slice(0, 10)}`).toString("base64");
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.header(ADMIN_TOKEN_HEADER) || req.header("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || token !== createAdminToken()) {
    return res.status(401).json({ error: "Administrator authorization is required." });
  }
  next();
}

async function startServer() {
  const app = express();

  // Middleware for parsing JSON and urlencoded requests
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Dedicated API endpoint for contact / consultation requests
  app.post("/api/contact", async (req, res) => {
    try {
      const { fullName, email, phone, service, message } = req.body;

      if (!fullName || !email || !service || !message) {
        return res.status(400).json({ error: "Missing required contact fields." });
      }

      const contactData: ContactRequest = {
        fullName,
        email,
        phone: phone || "",
        service,
        message
      };

      console.log(`[ContactAPI] Received new contact inquiry from ${fullName} for service "${service}"`);

      const savedRequest = await saveConsultationRequest(contactData);

      // Send emails (Admin alert to info.elarawellness@gmail.com and Customer confirmation)
      const { adminSent, customerSent } = await sendContactEmails(contactData);

      res.status(200).json({
        success: true,
        message: "Your consultation request has been received successfully.",
        requestId: savedRequest.id,
        delivery: { adminSent, customerSent }
      });
    } catch (err: any) {
      console.error("[ContactAPI] Error handling contact form:", err);
      res.status(500).json({ error: err.message || "Failed to process consultation request." });
    }
  });



  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;

    if (!password || password !== getAdminPassword()) {
      return res.status(401).json({ error: "Invalid administrator password." });
    }

    res.json({ token: createAdminToken() });
  });

  app.get("/api/admin/submissions", requireAdmin, async (req, res) => {
    try {
      const [consultations, bookings] = await Promise.all([
        listConsultationRequests(),
        listBookingSubmissions(),
      ]);

      res.json({ consultations, bookings });
    } catch (err: any) {
      console.error("[AdminAPI] Failed to list submissions:", err);
      res.status(500).json({ error: err.message || "Failed to load admin submissions." });
    }
  });

  app.patch("/api/admin/submissions/:collection/:id/status", requireAdmin, async (req, res) => {
    try {
      const collection = req.params.collection === "bookings" ? "bookings" : "consultationRequests";
      const status = normalizeStatus(req.body.status);
      await updateSubmissionStatus(collection, req.params.id, status);
      res.json({ success: true, status });
    } catch (err: any) {
      console.error("[AdminAPI] Failed to update submission status:", err);
      res.status(500).json({ error: err.message || "Failed to update status." });
    }
  });

  app.delete("/api/admin/submissions/:collection/:id", requireAdmin, async (req, res) => {
    try {
      const collection = req.params.collection === "bookings" ? "bookings" : "consultationRequests";
      await deleteSubmission(collection, req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[AdminAPI] Failed to delete submission:", err);
      res.status(500).json({ error: err.message || "Failed to delete submission." });
    }
  });

  // Serve Frontend
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
