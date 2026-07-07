import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { sendConfirmationEmail, sendReminderEmail, parseAppointmentDateTime } from "../server/email.js";
import { initializeApp, getApps } from "firebase/app";
import { initializeFirestore, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, orderBy, limit } from "firebase/firestore";

// Load Firebase Client Configuration
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")
);
const firebaseConfig = {
  projectId: "gen-lang-client-0302807451",
  appId: "1:239816819705:web:670101797e0d5ac4c3f328",
  apiKey: "AIzaSyCJTzsjzMTKe0ywb-BgcLkHz60Mi1lORog",
  authDomain: "gen-lang-client-0302807451.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-massagetherapywe-21e2f08c-4a10-4c04-b2cc-d58ea639f195",
  storageBucket: "gen-lang-client-0302807451.appspot.com",
  messagingSenderId: "239816819705"
};
// Initialize Firebase Client SDK
const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = initializeFirestore(firebaseApp, {
  ignoreUndefinedProperties: true
}, firebaseConfig.firestoreDatabaseId);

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
  therapist?: string;
  treatmentStyle?: string;
  pressureLevel?: string;
  areasOfAttention?: string;
  medicalConsiderations?: string;
  additionalInstructions?: string;
  customizationOptions?: string[];
  giftCardValue?: number;
  giftCardCurrency?: string;
  giftCardType?: string;
  giftCardPurchaseDate?: string;
  giftCardFrontUrl?: string;
  giftCardBackUrl?: string;
  internalNotes?: string;
  bookingId?: string;
  customerName?: string;
  giftCardFrontBase64?: string;
  giftCardBackBase64?: string;
  cryptoReceiptBase64?: string;
  confirmationEmailSent?: boolean;
  reminderEmailSent?: boolean;
  assignedTherapist?: string;
  customerNotes?: string;
  customerDeskMessage?: string;
  lastUpdated?: string;
  updatedAt?: string;
}

interface AdminLog {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "danger";
}

// Cloud Database Helper Functions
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

// Initialize Express App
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
      receiptFile,
      giftCardValue,
      giftCardCurrency,
      giftCardType,
      giftCardPurchaseDate,
      giftCardFrontFile,
      giftCardBackFile,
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

    const bookingId = `book_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    console.log(`[ApiBooking] Processing new booking request for guest: ${fullName}, ID: ${bookingId}, Method: ${paymentMethod}`);
    
    let receiptImageUrl = "";
    let giftCardFrontUrl = "";
    let giftCardBackUrl = "";
    let giftCardFrontBase64 = "";
    let giftCardBackBase64 = "";
    let cryptoReceiptBase64 = "";

    if (paymentMethod === "apple_gift_card") {
      if (!giftCardFrontFile || !giftCardFrontFile.base64) {
        console.error('[ApiBooking] Error: Missing front face of the Apple Gift Card.');
        return res.status(400).json({ error: "Front Image of Gift Card is required." });
      }
      console.log('[ApiBooking] Processing front image of gift card as direct compressed Base64...');
      giftCardFrontUrl = giftCardFrontFile.base64;
      giftCardFrontBase64 = giftCardFrontFile.base64;
      receiptImageUrl = giftCardFrontUrl;

      if (giftCardBackFile && giftCardBackFile.base64) {
        console.log('[ApiBooking] Processing back image of gift card as direct compressed Base64...');
        giftCardBackUrl = giftCardBackFile.base64;
        giftCardBackBase64 = giftCardBackFile.base64;
      }
    } else {
      if (!receiptFile || !receiptFile.base64) {
        console.error(`[ApiBooking] Error: Missing crypto payment receipt.`);
        return res.status(400).json({ error: "Payment receipt image is required." });
      }
      console.log('[ApiBooking] Processing cryptocurrency receipt image as direct compressed Base64...');
      receiptImageUrl = receiptFile.base64;
      cryptoReceiptBase64 = receiptFile.base64;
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
      therapist: therapist || "",
      treatmentStyle: treatmentStyle || "",
      pressureLevel: pressureLevel || "",
      areasOfAttention: areasOfAttention || "",
      medicalConsiderations: medicalConsiderations || "",
      additionalInstructions: additionalInstructions || "",
      customizationOptions: customizationOptions || [],
      giftCardValue: paymentMethod === "apple_gift_card" ? Number(giftCardValue) : undefined,
      giftCardCurrency: paymentMethod === "apple_gift_card" ? giftCardCurrency : undefined,
      giftCardType: paymentMethod === "apple_gift_card" ? giftCardType : undefined,
      giftCardPurchaseDate: paymentMethod === "apple_gift_card" ? giftCardPurchaseDate : undefined,
      giftCardFrontUrl: giftCardFrontUrl || undefined,
      giftCardBackUrl: giftCardBackUrl || undefined,
      internalNotes: "",
      bookingId,
      customerName: fullName,
      giftCardFrontBase64: giftCardFrontBase64 || undefined,
      giftCardBackBase64: giftCardBackBase64 || undefined,
      cryptoReceiptBase64: cryptoReceiptBase64 || undefined
    };

    await saveBooking(newBooking);
    await addLog(`New booking request submitted by ${fullName} for ${serviceSelected}`, "info");
    
    if (paymentMethod === "apple_gift_card") {
      await addLog(`Apple Gift Card verification details submitted for booking ${bookingId}. Value: ${giftCardCurrency} ${giftCardValue}`, "success");
    } else {
      await addLog(`Payment receipt uploaded for booking ${bookingId} (Cryptocurrency)`, "success");
    }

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

    res.status(201).json({ success: true, booking: newBooking });
  } catch (err: any) {
    console.error("Booking error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// Admin Authentication
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "wellness2026") {
    res.json({ success: true, token: "admin_jwt_mock_token_wellness_therapy" });
  } else {
    res.status(401).json({ error: "Invalid admin credentials" });
  }
});

// Admin middleware check
const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader === "Bearer admin_jwt_mock_token_wellness_therapy") {
    next();
  } else {
    res.status(403).json({ error: "Unauthorized admin access." });
  }
};

// Admin APIs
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
  const { status, internalNotes, assignedTherapist, appointmentDate, appointmentTime, customerNotes } = req.body;
  
  const validStatuses = ["Pending", "Payment Under Review", "Approved", "Scheduled", "Completed", "Rejected", "Pending Verification", "Under Review", "Additional Information Required"];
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
      updateData.therapist = assignedTherapist;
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
      updateData.customerDeskMessage = customerNotes;
      await addLog(`Customer correspondence updated for Booking ID: ${id}`);
    }

    const now = new Date().toISOString();
    updateData.lastUpdated = now;
    updateData.updatedAt = now;

    const docPath = `bookings/${id}`;
    console.log(`[Firestore Write Initiated] Path: ${docPath}, Document ID: ${id}`);
    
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

app.post("/api/admin/trigger-reminders", requireAdmin, async (req, res) => {
  await runReminderScheduler();
  res.json({ success: true, message: "Reminder scheduler manually triggered successfully." });
});

// Scheduler Function
async function runReminderScheduler(): Promise<void> {
  try {
    const bookings = await getBookings();
    const now = new Date();
    console.log(`[Scheduler] Checking for upcoming appointments (Current time: ${now.toISOString()})...`);
    
    for (const booking of bookings) {
      const invalidStatuses = ["Rejected", "Completed"];
      if (invalidStatuses.includes(booking.bookingStatus)) continue;
      if (booking.reminderEmailSent) continue;

      try {
        const appointmentDate = parseAppointmentDateTime(booking.appointmentDate, booking.appointmentTime);
        const diffMs = appointmentDate.getTime() - now.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        if (diffHours > 0 && diffHours <= 26) {
          console.log(`[Scheduler] Booking ${booking.id} for ${booking.fullName} is scheduled in ${diffHours.toFixed(1)} hours. Triggering 24h reminder...`);
          booking.reminderEmailSent = true;
          await setDoc(doc(db, "bookings", booking.id), booking);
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

// Background scheduler initialization (safe for serverless platform cold starts)
setTimeout(() => {
  runReminderScheduler().catch(console.error);
}, 5000);

// Export for Vercel Serverless environment
export default app;