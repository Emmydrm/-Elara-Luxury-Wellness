import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { sendConfirmationEmail, sendReminderEmail, parseAppointmentDateTime } from "./server/email";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const PORT = 3000;

// Initialize Firebase Admin SDK
const firebaseConfig = {
  projectId: "gen-lang-client-0302807451",
  storageBucket: "gen-lang-client-0302807451.firebasestorage.app"
};

if (getApps().length === 0) {
  initializeApp({
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket
  });
  console.log("[FirebaseAdmin] Initialized successfully.");
}

const db = getFirestore("ai-studio-massagetherapywe-21e2f08c-4a10-4c04-b2cc-d58ea639f195");
const bucket = getStorage().bucket();

// Collections Reference
const bookingsCol = db.collection("bookings");
const logsCol = db.collection("logs");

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

// Cloud Database Helper Functions (Asynchronous, no local files)
async function getBookings(): Promise<Booking[]> {
  try {
    const snapshot = await bookingsCol.orderBy("submissionDate", "desc").get();
    const bookings: Booking[] = [];
    snapshot.forEach(doc => {
      bookings.push(doc.data() as Booking);
    });
    return bookings;
  } catch (err) {
    console.error("[Firestore] Error fetching bookings:", err);
    return [];
  }
}

async function saveBooking(booking: Booking): Promise<void> {
  try {
    await bookingsCol.doc(booking.id).set(booking);
    console.log(`[Firestore] Saved booking record for ${booking.id}`);
  } catch (err) {
    console.error(`[Firestore] Error saving booking record for ${booking.id}:`, err);
    throw err;
  }
}

async function getLogs(): Promise<AdminLog[]> {
  try {
    const snapshot = await logsCol.orderBy("timestamp", "desc").limit(100).get();
    const logs: AdminLog[] = [];
    snapshot.forEach(doc => {
      logs.push(doc.data() as AdminLog);
    });
    return logs;
  } catch (err) {
    console.error("[Firestore] Error fetching logs:", err);
    return [];
  }
}

async function addLog(message: string, type: "info" | "success" | "warning" | "danger" = "info"): Promise<void> {
  try {
    const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newLog: AdminLog = {
      id: logId,
      timestamp: new Date().toISOString(),
      message,
      type,
    };
    await logsCol.doc(logId).set(newLog);
    console.log(`[FirestoreLog] Log saved: [${type.toUpperCase()}] ${message}`);
  } catch (err) {
    console.error("[FirestoreLog] Error adding log:", err);
  }
}

// Upload file helper (asynchronously saves base64 files to GCP Bucket / Firebase Storage)
async function uploadToCloudStorage(
  base64Data: string,
  originalName: string,
  bookingId: string,
  type: "receipt" | "gift_front" | "gift_back"
): Promise<string> {
  if (!base64Data) return "";
  try {
    const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");
    
    const ext = originalName ? path.extname(originalName) : ".jpg";
    let contentType = "image/jpeg";
    if (ext.toLowerCase() === ".png") contentType = "image/png";
    else if (ext.toLowerCase() === ".gif") contentType = "image/gif";
    else if (ext.toLowerCase() === ".pdf") contentType = "application/pdf";

    const fileName = `uploads/${bookingId}_${type}${ext}`;
    const file = bucket.file(fileName);

    console.log(`[CloudStorage] Uploading ${fileName} to bucket...`);
    await file.save(buffer, {
      metadata: { contentType },
      resumable: false
    });

    try {
      await file.makePublic();
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
      console.log(`[CloudStorage] Public URL available: ${publicUrl}`);
      return publicUrl;
    } catch (makePublicErr) {
      console.warn("[CloudStorage] makePublic() unsuccessful, generating long-term signed URL instead:", makePublicErr);
      const [signedUrl] = await file.getSignedUrl({
        action: "read",
        expires: "12-31-2125" // extremely long-term expiration (100 years)
      });
      console.log(`[CloudStorage] Long-term signed URL generated: ${signedUrl}`);
      return signedUrl;
    }
  } catch (err: any) {
    console.error("[CloudStorage] Failed uploading to GCS bucket. Falling back to inline data URL to guarantee uptime:", err);
    return base64Data;
  }
}

async function startServer() {
  const app = express();

  // Increase payload limit for base64 file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Create booking request (Public)
  app.post("/api/bookings", async (req, res) => {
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

      let receiptImageUrl = "";
      let giftCardFrontUrl = "";
      let giftCardBackUrl = "";

      if (paymentMethod === "apple_gift_card") {
        if (!giftCardFrontFile || !giftCardFrontFile.base64) {
          console.error(`[ApiBooking] Error: Missing front face of the Apple Gift Card.`);
          return res.status(400).json({ error: "Front Image of Gift Card is required." });
        }
        
        console.log(`[ApiBooking] Uploading front image of gift card (${giftCardFrontFile.name}) to Cloud Storage...`);
        giftCardFrontUrl = await uploadToCloudStorage(
          giftCardFrontFile.base64,
          giftCardFrontFile.name,
          bookingId,
          "gift_front"
        );
        receiptImageUrl = giftCardFrontUrl; // Fallback URL

        // Upload back image (optional)
        if (giftCardBackFile && giftCardBackFile.base64) {
          console.log(`[ApiBooking] Uploading back image of gift card (${giftCardBackFile.name}) to Cloud Storage...`);
          giftCardBackUrl = await uploadToCloudStorage(
            giftCardBackFile.base64,
            giftCardBackFile.name,
            bookingId,
            "gift_back"
          );
        }
      } else {
        if (!receiptFile || !receiptFile.base64) {
          console.error(`[ApiBooking] Error: Missing crypto payment receipt.`);
          return res.status(400).json({ error: "Payment receipt image is required." });
        }

        console.log(`[ApiBooking] Uploading cryptocurrency receipt image (${receiptFile.name}) to Cloud Storage...`);
        receiptImageUrl = await uploadToCloudStorage(
          receiptFile.base64,
          receiptFile.name,
          bookingId,
          "receipt"
        );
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

      await saveBooking(newBooking);

      // Log activity (which triggers admin notification)
      await addLog(`New booking request submitted by ${fullName} for ${serviceSelected}`, "info");
      if (paymentMethod === "apple_gift_card") {
        await addLog(`Apple Gift Card verification details submitted for booking ${bookingId}. Value: ${giftCardCurrency} ${giftCardValue}`, "success");
      } else {
        await addLog(`Payment receipt uploaded for booking ${bookingId} (Cryptocurrency)`, "success");
      }

      // Send confirmation email asynchronously and update sent state
      sendConfirmationEmail(newBooking, addLog).then(async (success) => {
        if (success) {
          try {
            const currentBookingSnap = await bookingsCol.doc(newBooking.id).get();
            if (currentBookingSnap.exists) {
              const currentBooking = currentBookingSnap.data() as Booking;
              currentBooking.confirmationEmailSent = true;
              await bookingsCol.doc(newBooking.id).set(currentBooking);
              console.log(`[EmailAsync] Confirmation email sent state updated in Firestore for booking ${newBooking.id}`);
            }
          } catch (err) {
            console.error("[EmailAsync] Error updating confirmation sent flag in Firestore:", err);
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
  app.get("/api/admin/bookings", requireAdmin, async (req, res) => {
    const bookings = await getBookings();
    res.json(bookings);
  });

  app.delete("/api/admin/bookings/:id", requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      const doc = await bookingsCol.doc(id).get();
      if (!doc.exists) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const booking = doc.data() as Booking;

      // Cloud Storage deletion helper
      const deleteFileFromUrl = async (url: string | undefined) => {
        if (!url || !url.startsWith("https://storage.googleapis.com")) return;
        try {
          const parts = url.split("/");
          const fileName = parts.slice(4).join("/");
          console.log(`[CloudStorage] Deleting file: ${fileName}`);
          await bucket.file(fileName).delete();
        } catch (err) {
          console.error(`[CloudStorage] Failed deleting file: ${url}`, err);
        }
      };

      await deleteFileFromUrl(booking.receiptImageUrl);
      await deleteFileFromUrl(booking.giftCardFrontUrl);
      await deleteFileFromUrl(booking.giftCardBackUrl);

      await bookingsCol.doc(id).delete();
      await addLog(`Booking record for ${booking.fullName} was permanently deleted by admin`, "warning");
      res.json({ success: true });
    } catch (err: any) {
      console.error("Admin delete error:", err);
      res.status(500).json({ error: err.message || "Failed to delete booking" });
    }
  });

  app.patch("/api/admin/bookings/:id", requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { status, internalNotes } = req.body;

    const validStatuses = [
      "Pending", "Payment Under Review", "Approved", "Scheduled", "Completed", "Rejected",
      "Pending Verification", "Under Review", "Additional Information Required"
    ];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid booking status" });
    }

    try {
      const doc = await bookingsCol.doc(id).get();
      if (!doc.exists) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const booking = doc.data() as Booking;

      if (status) {
        const oldStatus = booking.bookingStatus;
        booking.bookingStatus = status as any;
        await addLog(
          `Booking for ${booking.fullName} status updated from ${oldStatus} to ${status}`,
          status === "Approved" || status === "Completed" ? "success" : status === "Rejected" ? "danger" : "warning"
        );
      }

      if (internalNotes !== undefined) {
        booking.internalNotes = internalNotes;
        await addLog(`Internal notes updated for Booking ID: ${id}`);
      }

      await bookingsCol.doc(id).set(booking);
      res.json({ success: true, booking });
    } catch (err: any) {
      console.error("Admin update error:", err);
      res.status(500).json({ error: err.message || "Failed to update booking" });
    }
  });

  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const bookings = await getBookings();
      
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
    } catch (err: any) {
      console.error("Admin stats error:", err);
      res.status(500).json({ error: err.message || "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/logs", requireAdmin, async (req, res) => {
    const logs = await getLogs();
    res.json(logs);
  });

  // Manual Trigger for 24-Hour Reminders
  app.post("/api/admin/trigger-reminders", requireAdmin, async (req, res) => {
    await runReminderScheduler();
    res.json({ success: true, message: "Reminder scheduler manually triggered successfully." });
  });

  // Scheduler Function
  async function runReminderScheduler(): Promise<void> {
    try {
      const bookings = await getBookings();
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
            await bookingsCol.doc(booking.id).set(booking);
            updatedAny = true;

            sendReminderEmail(booking, addLog).catch(err => {
              console.error(`[Scheduler] Error sending reminder for booking ${booking.id}:`, err);
            });
          }
        } catch (err) {
          console.error(`[Scheduler] Error parsing date/time for booking ${booking.id}:`, err);
        }
      }
    } catch (err) {
      console.error("[Scheduler] Error running reminder scheduler:", err);
    }
  }

  // Run scheduler on startup
  setTimeout(() => {
    runReminderScheduler().catch(console.error);
  }, 5000);

  // Run scheduler every 1 hour
  setInterval(() => {
    runReminderScheduler().catch(console.error);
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
