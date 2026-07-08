import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { sendConfirmationEmail, sendReminderEmail, parseAppointmentDateTime } from "./server/email";
import { initializeApp, getApps } from "firebase/app";
import { initializeFirestore, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, orderBy, limit } from "firebase/firestore";

const PORT = 3000;

// Load Firebase Client Configuration
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")
);

// Initialize Firebase Client SDK (Node.js compatible) with support for ignoring undefined properties
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true
}, firebaseConfig.firestoreDatabaseId);

// Interfaces and Service Definitions imported from single source of truth
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS, Booking, AdminLog } from "./src/types";

// Cloud Database Helper Functions using Client SDK - Direct & Primary Persistence
async function getBookings(): Promise<Booking[]> {
  const querySnapshot = await getDocs(query(collection(db, "bookings"), orderBy("submissionDate", "desc")));
  const bookings: Booking[] = [];
  querySnapshot.forEach(docSnap => {
    bookings.push(docSnap.data() as Booking);
  });
  return bookings;
}

async function saveBooking(booking: Booking): Promise<void> {
  await setDoc(doc(db, "bookings", booking.id), booking);
  console.log(`[Firestore] Saved booking record for ${booking.id}`);
}

async function getLogs(): Promise<AdminLog[]> {
  const querySnapshot = await getDocs(query(collection(db, "logs"), orderBy("timestamp", "desc"), limit(100)));
  const logs: AdminLog[] = [];
  querySnapshot.forEach(docSnap => {
    logs.push(docSnap.data() as AdminLog);
  });
  return logs;
}

async function addLog(message: string, type: "info" | "success" | "warning" | "danger" = "info"): Promise<void> {
  const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
  const newLog: AdminLog = {
    id: logId,
    timestamp: new Date().toISOString(),
    message,
    type,
  };
  await setDoc(doc(db, "logs", logId), newLog);
  console.log(`[FirestoreLog] Log saved: [${type.toUpperCase()}] ${message}`);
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

  // Create booking request (Public Onboarding Phase)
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
        
        // Premium fields
        therapist,
        treatmentStyle,
        pressureLevel,
        areasOfAttention,
        medicalConsiderations,
        additionalInstructions,
        customizationOptions
      } = req.body;

      if (!fullName || !email || !phone || !country || !city || !serviceSelected || !appointmentDate || !appointmentTime) {
        return res.status(400).json({ error: "Missing required booking details." });
      }

      // Generate clean IDs
      const bookingId = `book_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      const customerId = `cust_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      const cleanName = fullName.toLowerCase().replace(/[^a-z0-9]/g, "").substring(0, 10);
      const randomNum = Math.floor(100 + Math.random() * 900);
      const username = cleanName ? `${cleanName}${randomNum}` : `user${randomNum}`;
      const temporaryPassword = Math.random().toString(36).substring(2, 8).toUpperCase();

      console.log(`[ApiBooking] Processing new onboarding booking request for guest: ${fullName}, ID: ${bookingId}, Username: ${username}`);

      // Extract service price and duration
      const selectedServiceObj = AVAILABLE_SERVICES.find(s => s.name === serviceSelected) || 
                                  SPECIAL_TREATMENTS.find(s => s.name === serviceSelected);
      const servicePrice = serviceSelected === "Customized Treatment Plan" ? 160 : (selectedServiceObj?.price || 110);
      const serviceDuration = serviceSelected === "Customized Treatment Plan" ? "90 Minutes" : (selectedServiceObj?.duration || "60 Minutes");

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
        paymentMethod: "awaiting_selection",
        receiptImageUrl: "",
        bookingStatus: "Awaiting Payment",
        submissionDate: new Date().toISOString(),
        username,
        temporaryPassword,
        customerId,
        bookingId,
        
        // Premium Fields Mapping
        therapist: therapist || "No Preference",
        treatmentStyle: treatmentStyle || "No Preference",
        pressureLevel: pressureLevel || "Medium",
        areasOfAttention: areasOfAttention || "",
        medicalConsiderations: medicalConsiderations || "",
        additionalInstructions: additionalInstructions || "",
        customizationOptions: customizationOptions || [],
        internalNotes: "",

        // Explicit legacy fields for production project compatibility
        customerName: fullName,

        // Nested schema mapping
        bookingDetails: {
          serviceSelected,
          duration: serviceDuration,
          price: servicePrice
        },
        customerDetails: {
          fullName,
          email,
          phone,
          country,
          city,
          healthInformation: healthInformation || "",
          notes: notes || ""
        },
        appointmentDetails: {
          appointmentDate,
          appointmentTime,
          therapist: therapist || "No Preference",
          treatmentStyle: treatmentStyle || "No Preference",
          pressureLevel: pressureLevel || "Medium",
          areasOfAttention: areasOfAttention || "",
          medicalConsiderations: medicalConsiderations || "",
          additionalInstructions: additionalInstructions || "",
          customizationOptions: customizationOptions || []
        },
        paymentVerification: {
          paymentMethod: "awaiting_selection",
          verificationStatus: "Awaiting Payment"
        }
      };

      await saveBooking(newBooking);

      // Log activity (which triggers admin notification)
      await addLog(`New intake booking created for guest ${fullName} (${serviceSelected}) - Awaiting Payment`, "info");

      // Send confirmation email asynchronously and update sent state
      sendConfirmationEmail(newBooking, addLog).then(async (success) => {
        if (success) {
          try {
            const currentBookingSnap = await getDoc(doc(db, "bookings", newBooking.id));
            if (currentBookingSnap.exists()) {
              const currentBooking = currentBookingSnap.data() as Booking;
              currentBooking.confirmationEmailSent = true;
              await setDoc(doc(db, "bookings", newBooking.id), currentBooking);
              console.log(`[EmailAsync] Confirmation email sent state updated in Firestore for booking ${newBooking.id}`);
            }
          } catch (err) {
            console.error("[EmailAsync] Error updating confirmation sent flag in Firestore:", err);
          }
        }
      }).catch(err => {
        console.error("Error sending confirmation email in background:", err);
      });

      res.status(201).json({ success: true, booking: newBooking, customerId, secureAccessToken: bookingId });
    } catch (err: any) {
      console.error("Booking error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Submit/Update Payment Verification details (Public / User Dashboard Phase)
  app.post("/api/bookings/:id/payment", async (req, res) => {
    const { id } = req.params;
    try {
      const {
        paymentMethod,
        // Apple Gift Card details
        giftCardValue,
        giftCardCurrency,
        giftCardType,
        giftCardCode,
        // Crypto details
        cryptoTxHash,
        walletUsed,
        cryptoNetwork
      } = req.body;

      if (!paymentMethod || (paymentMethod !== "apple_gift_card" && paymentMethod !== "crypto")) {
        return res.status(400).json({ error: "Invalid payment method selected." });
      }

      const docRef = doc(db, "bookings", id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        return res.status(404).json({ error: "Booking record not found." });
      }

      const booking = docSnap.data() as Booking;

      if (paymentMethod === "apple_gift_card") {
        if (!giftCardValue) {
          return res.status(400).json({ error: "Apple Gift Card value is required." });
        }
        if (!giftCardCode) {
          return res.status(400).json({ error: "Apple Gift Card Code is required." });
        }
      } else if (paymentMethod === "crypto") {
        if (!cryptoTxHash) {
          return res.status(400).json({ error: "Cryptocurrency transaction hash (TxHash) is required." });
        }
      }

      const now = new Date().toISOString();
      const updatedFields: any = {
        paymentMethod,
        bookingStatus: "Pending Verification",
        lastUpdated: now,
        updatedAt: now,
        verificationStatus: "Pending",

        // Apple Gift Card flat fields
        giftCardValue: paymentMethod === "apple_gift_card" ? Number(giftCardValue) : undefined,
        giftCardCurrency: paymentMethod === "apple_gift_card" ? giftCardCurrency : undefined,
        giftCardType: paymentMethod === "apple_gift_card" ? giftCardType : undefined,
        giftCardCode: paymentMethod === "apple_gift_card" ? giftCardCode : undefined,
        cryptoTxHash: paymentMethod === "crypto" ? cryptoTxHash : undefined,
        walletUsed: paymentMethod === "crypto" ? walletUsed : undefined,
        cryptoNetwork: paymentMethod === "crypto" ? cryptoNetwork : undefined,

        // Update nested structures for backward compatibility
        paymentVerification: {
          paymentMethod,
          giftCardValue: paymentMethod === "apple_gift_card" ? Number(giftCardValue) : undefined,
          giftCardCurrency: paymentMethod === "apple_gift_card" ? giftCardCurrency : undefined,
          giftCardType: paymentMethod === "apple_gift_card" ? giftCardType : undefined,
          voucherCode: paymentMethod === "apple_gift_card" ? giftCardCode : undefined,
          cryptoTxHash: paymentMethod === "crypto" ? cryptoTxHash : undefined,
          walletUsed: paymentMethod === "crypto" ? walletUsed : undefined,
          cryptoNetwork: paymentMethod === "crypto" ? cryptoNetwork : undefined,
          verificationStatus: "Pending"
        }
      };

      await updateDoc(docRef, updatedFields);

      // Log activity
      await addLog(`User ${booking.fullName || booking.customerName || "Guest"} submitted payment details for booking ${id} (${paymentMethod})`, "success");

      res.json({ success: true, booking: { ...booking, ...updatedFields } });
    } catch (err: any) {
      console.error("[ApiBookingPayment] Update payment details error:", err);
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
      const docSnap = await getDoc(doc(db, "bookings", id));
      if (!docSnap.exists()) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const booking = docSnap.data() as Booking;

      await deleteDoc(doc(db, "bookings", id));
      await addLog(`Booking record for ${booking.fullName} was permanently deleted by admin`, "warning");
      res.json({ success: true });
    } catch (err: any) {
      console.error("Admin delete error:", err);
      res.status(500).json({ error: err.message || "Failed to delete booking" });
    }
  });

  app.patch("/api/admin/bookings/:id", requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { 
      status, 
      internalNotes, 
      assignedTherapist, 
      appointmentDate, 
      appointmentTime, 
      customerNotes 
    } = req.body;

    const validStatuses = [
      "Pending", "Payment Under Review", "Approved", "Scheduled", "Completed", "Rejected",
      "Pending Verification", "Under Review", "Additional Information Required",
      "Pending Review", "Pending Payment", "Payment Verification"
    ];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid booking status" });
    }

    try {
      const docRef = doc(db, "bookings", id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const booking = docSnap.data() as Booking;
      const updateData: Partial<Booking> = {};

      if (status) {
        const oldStatus = booking.bookingStatus;
        updateData.bookingStatus = status as any;
        await addLog(
          `Booking for ${booking.fullName} status updated from ${oldStatus} to ${status}`,
          status === "Approved" || status === "Completed" ? "success" : status === "Rejected" ? "danger" : "warning"
        );
      }

      if (internalNotes !== undefined) {
        updateData.internalNotes = internalNotes;
        await addLog(`Internal notes updated for Booking ID: ${id}`);
      }

      if (assignedTherapist !== undefined) {
        updateData.assignedTherapist = assignedTherapist;
        updateData.therapist = assignedTherapist; // support both legacy and new therapist key
        await addLog(`Assigned therapist for Booking ID: ${id} updated to ${assignedTherapist}`);
      }

      if (appointmentDate !== undefined) {
        updateData.appointmentDate = appointmentDate;
        await addLog(`Appointment date for Booking ID: ${id} updated to ${appointmentDate}`);
      }

      if (appointmentTime !== undefined) {
        updateData.appointmentTime = appointmentTime;
        await addLog(`Appointment time for Booking ID: ${id} updated to ${appointmentTime}`);
      }

      if (customerNotes !== undefined) {
        updateData.customerNotes = customerNotes;
        updateData.customerDeskMessage = customerNotes; // Keep customerNotes and customerDeskMessage in sync
        await addLog(`Customer correspondence updated for Booking ID: ${id}`);
      }

      // Track administrative update stamp (supporting both lastUpdated and updatedAt)
      const now = new Date().toISOString();
      updateData.lastUpdated = now;
      updateData.updatedAt = now;

      const docPath = `bookings/${id}`;
      console.log(`[Firestore Write Initiated] Path: ${docPath}, Document ID: ${id}, Payload:`, JSON.stringify(updateData, null, 2));

      await updateDoc(docRef, updateData);

      console.log(`[Firestore Write Success] Successfully updated document at path: ${docPath}, ID: ${id}`);

      const updatedBooking = { ...booking, ...updateData };
      res.json({ success: true, booking: updatedBooking });
    } catch (err: any) {
      console.error("[Firestore Write Error] Admin update exception:", err);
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
            await setDoc(doc(db, "bookings", booking.id), booking);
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
