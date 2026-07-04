import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { sendConfirmationEmail, sendReminderEmail, parseAppointmentDateTime } from "./server/email";

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads", "receipts");
const PAYMENT_STORAGE_DIR = path.join(process.cwd(), "payment-storage");
const APPLE_GIFT_CARDS_DIR = path.join(PAYMENT_STORAGE_DIR, "apple-gift-cards");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const LOGS_FILE = path.join(DATA_DIR, "logs.json");

// Initialize storage directories
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(PAYMENT_STORAGE_DIR)) {
  fs.mkdirSync(PAYMENT_STORAGE_DIR, { recursive: true });
}
if (!fs.existsSync(APPLE_GIFT_CARDS_DIR)) {
  fs.mkdirSync(APPLE_GIFT_CARDS_DIR, { recursive: true });
}
if (!fs.existsSync(BOOKINGS_FILE)) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2), "utf8");
}
if (!fs.existsSync(LOGS_FILE)) {
  fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2), "utf8");
}

// Interfaces
interface Booking {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  serviceSelected: string;
  appointmentDate: string;
  appointmentTime: string;
  healthInformation?: string;
  notes?: string;
  paymentMethod: "apple_gift_card" | "crypto";
  receiptImageUrl: string;
  bookingStatus: "Pending" | "Payment Under Review" | "Approved" | "Scheduled" | "Completed" | "Rejected" | "Pending Verification" | "Under Review" | "Additional Information Required";
  submissionDate: string;
  
  // Premium Special Requests
  therapist?: string;
  treatmentStyle?: string;
  pressureLevel?: string;
  areasOfAttention?: string;
  medicalConsiderations?: string;
  additionalInstructions?: string;
  customizationOptions?: string[];

  // Apple Gift Card detailed fields
  giftCardValue?: number;
  giftCardCurrency?: string;
  giftCardType?: string;
  giftCardPurchaseDate?: string;
  giftCardFrontUrl?: string;
  giftCardBackUrl?: string;
  internalNotes?: string;

  // Notification Statuses
  confirmationEmailSent?: boolean;
  reminderEmailSent?: boolean;
}

interface AdminLog {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "danger";
}

// Helper functions for Database
function getBookings(): Booking[] {
  try {
    const data = fs.readFileSync(BOOKINGS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveBookings(bookings: Booking[]): void {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf8");
}

function getLogs(): AdminLog[] {
  try {
    const data = fs.readFileSync(LOGS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function addLog(message: string, type: "info" | "success" | "warning" | "danger" = "info"): void {
  const logs = getLogs();
  const newLog: AdminLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    message,
    type,
  };
  logs.unshift(newLog); // Newest first
  fs.writeFileSync(LOGS_FILE, JSON.stringify(logs.slice(0, 100), null, 2), "utf8"); // Keep last 100 logs
}

async function startServer() {
  const app = express();

  // Increase payload limit for base64 file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Static route to serve uploaded receipts
  app.use("/uploads/receipts", express.static(UPLOADS_DIR));
  app.use("/payment-storage", express.static(PAYMENT_STORAGE_DIR));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Create booking request (Public)
  app.post("/api/bookings", (req, res) => {
    try {
      const {
        fullName,
        email,
        phone,
        country,
        city,
        serviceSelected,
        appointmentDate,
        appointmentTime,
        healthInformation,
        notes,
        paymentMethod,
        receiptFile, // Expecting { name: string, type: string, base64: string } for crypto
        
        // Apple Gift Card detailed fields
        giftCardValue,
        giftCardCurrency,
        giftCardType,
        giftCardPurchaseDate,
        giftCardFrontFile,
        giftCardBackFile,
        
        // Premium fields
        therapist,
        treatmentStyle,
        pressureLevel,
        areasOfAttention,
        medicalConsiderations,
        additionalInstructions,
        customizationOptions
      } = req.body;

      if (!fullName || !email || !phone || !country || !city || !serviceSelected || !appointmentDate || !appointmentTime || !paymentMethod) {
        return res.status(400).json({ error: "Missing required booking details." });
      }

      // Generate clean ID
      const bookingId = `book_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      console.log(`[ApiBooking] Processing new booking request for guest: ${fullName}, ID: ${bookingId}, Method: ${paymentMethod}`);

      // 13. Verify storage permissions allow uploads (W_OK)
      try {
        fs.accessSync(PAYMENT_STORAGE_DIR, fs.constants.W_OK);
        fs.accessSync(APPLE_GIFT_CARDS_DIR, fs.constants.W_OK);
        console.log(`[StoragePermissionCheck] STORAGE DIRECTORY VERIFIED: Write permission granted on ${PAYMENT_STORAGE_DIR}`);
      } catch (err: any) {
        console.error(`[StoragePermissionCheck] STORAGE ERROR: Storage folder is currently read-only or inaccessible.`, err);
        return res.status(500).json({ 
          error: "Storage is currently unavailable. Please verify directory write permissions on payment-storage/." 
        });
      }

      // 14. Verify database permissions allow record creation (W_OK)
      try {
        fs.accessSync(BOOKINGS_FILE, fs.constants.W_OK);
        console.log(`[DatabaseCheck] DATABASE VERIFIED: Write permission granted on ${BOOKINGS_FILE}`);
      } catch (err: any) {
        console.error(`[DatabaseCheck] DATABASE ERROR: Bookings record database is not writable.`, err);
        return res.status(500).json({ 
          error: "Database error: unable to write booking record. Check write permissions for bookings.json." 
        });
      }

      let receiptImageUrl = "";
      let giftCardFrontUrl = "";
      let giftCardBackUrl = "";

      if (paymentMethod === "apple_gift_card") {
        if (!giftCardFrontFile || !giftCardFrontFile.base64) {
          console.error(`[ApiBooking] Error: Missing front face of the Apple Gift Card.`);
          return res.status(400).json({ error: "Front Image of Gift Card is required." });
        }
        
        try {
          // Decode and save front image
          console.log(`[ApiBooking] Decoding front image of gift card (${giftCardFrontFile.name})...`);
          const frontData = giftCardFrontFile.base64.replace(/^data:image\/\w+;base64,/, "");
          const frontBuffer = Buffer.from(frontData, "base64");
          const frontExt = giftCardFrontFile.name ? path.extname(giftCardFrontFile.name) : ".jpg";
          const frontFileName = `${bookingId}_gift_front${frontExt}`;
          const frontFilePath = path.join(APPLE_GIFT_CARDS_DIR, frontFileName);
          
          fs.writeFileSync(frontFilePath, frontBuffer);
          console.log(`[ApiBooking] Front image successfully saved to disk: ${frontFilePath}`);
          
          giftCardFrontUrl = `/payment-storage/apple-gift-cards/${frontFileName}`;
          receiptImageUrl = giftCardFrontUrl; // Fallback URL
        } catch (err: any) {
          console.error(`[ApiBooking] Front image write failure:`, err);
          return res.status(500).json({ error: "Upload failed: unable to write front gift card image to storage." });
        }

        // Decode and save back image (optional)
        if (giftCardBackFile && giftCardBackFile.base64) {
          try {
            console.log(`[ApiBooking] Decoding back image of gift card (${giftCardBackFile.name})...`);
            const backData = giftCardBackFile.base64.replace(/^data:image\/\w+;base64,/, "");
            const backBuffer = Buffer.from(backData, "base64");
            const backExt = giftCardBackFile.name ? path.extname(giftCardBackFile.name) : ".jpg";
            const backFileName = `${bookingId}_gift_back${backExt}`;
            const backFilePath = path.join(APPLE_GIFT_CARDS_DIR, backFileName);
            
            fs.writeFileSync(backFilePath, backBuffer);
            console.log(`[ApiBooking] Back image successfully saved to disk: ${backFilePath}`);
            
            giftCardBackUrl = `/payment-storage/apple-gift-cards/${backFileName}`;
          } catch (err: any) {
            console.error(`[ApiBooking] Back image write failure:`, err);
            return res.status(500).json({ error: "Upload failed: unable to write back gift card image to storage." });
          }
        }
      } else {
        if (!receiptFile || !receiptFile.base64) {
          console.error(`[ApiBooking] Error: Missing crypto payment receipt.`);
          return res.status(400).json({ error: "Payment receipt image is required." });
        }

        try {
          // Decode base64 receipt and save it to disk
          console.log(`[ApiBooking] Decoding cryptocurrency receipt image (${receiptFile.name})...`);
          const fileData = receiptFile.base64.replace(/^data:image\/\w+;base64,/, "");
          const buffer = Buffer.from(fileData, "base64");
          
          const fileExtension = receiptFile.name ? path.extname(receiptFile.name) : ".jpg";
          const sanitizedFileName = `${bookingId}_receipt${fileExtension}`;
          const filePath = path.join(UPLOADS_DIR, sanitizedFileName);

          fs.writeFileSync(filePath, buffer);
          console.log(`[ApiBooking] Crypto receipt successfully saved to disk: ${filePath}`);
          
          receiptImageUrl = `/uploads/receipts/${sanitizedFileName}`;
        } catch (err: any) {
          console.error(`[ApiBooking] Crypto receipt write failure:`, err);
          return res.status(500).json({ error: "Upload failed: unable to write receipt image to storage." });
        }
      }

      const newBooking: Booking = {
        id: bookingId,
        fullName,
        email,
        phone,
        country,
        city,
        serviceSelected,
        appointmentDate,
        appointmentTime,
        healthInformation: healthInformation || "",
        notes: notes || "",
        paymentMethod,
        receiptImageUrl,
        bookingStatus: paymentMethod === "apple_gift_card" ? "Pending Verification" : "Pending",
        submissionDate: new Date().toISOString(),
        
        // Premium Fields Mapping
        therapist: therapist || "",
        treatmentStyle: treatmentStyle || "",
        pressureLevel: pressureLevel || "",
        areasOfAttention: areasOfAttention || "",
        medicalConsiderations: medicalConsiderations || "",
        additionalInstructions: additionalInstructions || "",
        customizationOptions: customizationOptions || [],

        // Apple Gift Card detailed fields mapping
        giftCardValue: paymentMethod === "apple_gift_card" ? Number(giftCardValue) : undefined,
        giftCardCurrency: paymentMethod === "apple_gift_card" ? giftCardCurrency : undefined,
        giftCardType: paymentMethod === "apple_gift_card" ? giftCardType : undefined,
        giftCardPurchaseDate: paymentMethod === "apple_gift_card" ? giftCardPurchaseDate : undefined,
        giftCardFrontUrl: giftCardFrontUrl || undefined,
        giftCardBackUrl: giftCardBackUrl || undefined,
        internalNotes: ""
      };

      const bookings = getBookings();
      bookings.unshift(newBooking); // Add to beginning of array
      saveBookings(bookings);

      // Log activity (which triggers admin notification)
      addLog(`New booking request submitted by ${fullName} for ${serviceSelected}`, "info");
      if (paymentMethod === "apple_gift_card") {
        addLog(`Apple Gift Card verification details submitted for booking ${bookingId}. Value: ${giftCardCurrency} ${giftCardValue}`, "success");
      } else {
        addLog(`Payment receipt uploaded for booking ${bookingId} (Cryptocurrency)`, "success");
      }

      // Send confirmation email asynchronously and update sent state
      sendConfirmationEmail(newBooking, addLog).then((success) => {
        if (success) {
          const currentBookings = getBookings();
          const savedIdx = currentBookings.findIndex(b => b.id === newBooking.id);
          if (savedIdx !== -1) {
            currentBookings[savedIdx].confirmationEmailSent = true;
            saveBookings(currentBookings);
          }
        }
      }).catch(err => {
        console.error("Error sending confirmation email in background:", err);
      });

      res.status(201).json({ success: true, booking: newBooking });
    } catch (err: any) {
      console.error("Booking error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Admin Authentication (Simple and secure)
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "wellness2026") {
      res.json({ success: true, token: "admin_jwt_mock_token_wellness_therapy" });
    } else {
      res.status(401).json({ error: "Invalid admin credentials" });
    }
  });

  // Admin middleware check (Simple for safety)
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader === "Bearer admin_jwt_mock_token_wellness_therapy") {
      next();
    } else {
      res.status(403).json({ error: "Unauthorized admin access." });
    }
  };

  // Admin APIs (Protected)
  app.get("/api/admin/bookings", requireAdmin, (req, res) => {
    res.json(getBookings());
  });

  app.delete("/api/admin/bookings/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const bookings = getBookings();
    const index = bookings.findIndex((b) => b.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // Delete corresponding receipt image on disk if it exists
    const booking = bookings[index];
    if (booking.receiptImageUrl) {
      const fileName = path.basename(booking.receiptImageUrl);
      const imageFilePath = path.join(UPLOADS_DIR, fileName);
      const giftCardFrontPath = path.join(APPLE_GIFT_CARDS_DIR, fileName);
      if (fs.existsSync(imageFilePath)) {
        try {
          fs.unlinkSync(imageFilePath);
        } catch (err) {
          console.error("Failed to delete receipt file:", err);
        }
      } else if (fs.existsSync(giftCardFrontPath)) {
        try {
          fs.unlinkSync(giftCardFrontPath);
        } catch (err) {
          console.error("Failed to delete gift card front file:", err);
        }
      }
    }

    if (booking.giftCardBackUrl) {
      const fileName = path.basename(booking.giftCardBackUrl);
      const giftCardBackPath = path.join(APPLE_GIFT_CARDS_DIR, fileName);
      if (fs.existsSync(giftCardBackPath)) {
        try {
          fs.unlinkSync(giftCardBackPath);
        } catch (err) {
          console.error("Failed to delete gift card back file:", err);
        }
      }
    }

    bookings.splice(index, 1);
    saveBookings(bookings);
    addLog(`Booking record for ${booking.fullName} was permanently deleted by admin`, "warning");
    res.json({ success: true });
  });

  app.patch("/api/admin/bookings/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status, internalNotes } = req.body;

    const validStatuses = [
      "Pending", "Payment Under Review", "Approved", "Scheduled", "Completed", "Rejected",
      "Pending Verification", "Under Review", "Additional Information Required"
    ];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid booking status" });
    }

    const bookings = getBookings();
    const index = bookings.findIndex((b) => b.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const booking = bookings[index];
    if (status) {
      const oldStatus = booking.bookingStatus;
      booking.bookingStatus = status as any;
      addLog(
        `Booking for ${booking.fullName} status updated from ${oldStatus} to ${status}`,
        status === "Approved" || status === "Completed" ? "success" : status === "Rejected" ? "danger" : "warning"
      );
    }

    if (internalNotes !== undefined) {
      booking.internalNotes = internalNotes;
      addLog(`Internal notes updated for Booking ID: ${id}`);
    }

    saveBookings(bookings);
    res.json({ success: true, booking });
  });

  app.get("/api/admin/stats", requireAdmin, (req, res) => {
    const bookings = getBookings();
    
    const stats = {
      total: bookings.length,
      pending: bookings.filter((b) => b.bookingStatus === "Pending" || b.bookingStatus === "Pending Verification").length,
      underReview: bookings.filter((b) => b.bookingStatus === "Payment Under Review" || b.bookingStatus === "Under Review").length,
      approved: bookings.filter((b) => b.bookingStatus === "Approved" || b.bookingStatus === "Scheduled").length,
      scheduled: bookings.filter((b) => b.bookingStatus === "Scheduled").length,
      completed: bookings.filter((b) => b.bookingStatus === "Completed").length,
      rejected: bookings.filter((b) => b.bookingStatus === "Rejected").length,
      additionalInfo: bookings.filter((b) => b.bookingStatus === "Additional Information Required").length,
    };

    res.json(stats);
  });

  app.get("/api/admin/logs", requireAdmin, (req, res) => {
    res.json(getLogs());
  });

  // Manual Trigger for 24-Hour Reminders
  app.post("/api/admin/trigger-reminders", requireAdmin, (req, res) => {
    runReminderScheduler();
    res.json({ success: true, message: "Reminder scheduler manually triggered successfully." });
  });

  // Scheduler Function
  function runReminderScheduler(): void {
    try {
      const bookings = getBookings();
      const now = new Date();
      let updatedAny = false;

      console.log(`[Scheduler] Checking for upcoming appointments (Current time: ${now.toISOString()})...`);

      for (const booking of bookings) {
        // Only send reminders for active/approved/scheduled/pending bookings
        const invalidStatuses = ["Rejected", "Completed"];
        if (invalidStatuses.includes(booking.bookingStatus)) {
          continue;
        }

        if (booking.reminderEmailSent) {
          continue;
        }

        try {
          const appointmentDate = parseAppointmentDateTime(booking.appointmentDate, booking.appointmentTime);
          const diffMs = appointmentDate.getTime() - now.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);

          // If the appointment is in the next 24 hours (we use a window of 0 to 26 hours to ensure we don't miss any)
          if (diffHours > 0 && diffHours <= 26) {
            console.log(`[Scheduler] Booking ${booking.id} for ${booking.fullName} is scheduled in ${diffHours.toFixed(1)} hours. Triggering 24h reminder...`);
            
            // Mark as sent
            booking.reminderEmailSent = true;
            updatedAny = true;

            sendReminderEmail(booking, addLog).catch(err => {
              console.error(`[Scheduler] Error sending reminder for booking ${booking.id}:`, err);
            });
          }
        } catch (err) {
          console.error(`[Scheduler] Error parsing date/time for booking ${booking.id}:`, err);
        }
      }

      if (updatedAny) {
        saveBookings(bookings);
      }
    } catch (err) {
      console.error("[Scheduler] Error running reminder scheduler:", err);
    }
  }

  // Run scheduler on startup
  setTimeout(() => {
    runReminderScheduler();
  }, 5000);

  // Run scheduler every 1 hour
  setInterval(() => {
    runReminderScheduler();
  }, 60 * 60 * 1000);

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
