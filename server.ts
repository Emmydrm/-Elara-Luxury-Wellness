import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { sendContactEmails, ContactRequest } from "./server/email";

const PORT = 3000;

async function startServer() {
  const app = express();

  // Middleware for parsing JSON and urlencoded requests
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Dedicated API endpoint for contact / consultation requests (No Firestore dependency)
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

      // Send emails (Admin alert to info.elarawellness@gmail.com and Customer confirmation)
      const { adminSent, customerSent } = await sendContactEmails(contactData);

      res.status(200).json({
        success: true,
        message: "Your consultation request has been received successfully.",
        delivery: { adminSent, customerSent }
      });
    } catch (err: any) {
      console.error("[ContactAPI] Error handling contact form:", err);
      res.status(500).json({ error: err.message || "Failed to process consultation request." });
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
