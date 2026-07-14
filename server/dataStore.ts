import fs from "fs";
import path from "path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { Firestore, getFirestore } from "firebase-admin/firestore";
import firebaseConfig from "../firebase-applet-config.json";

export type SubmissionStatus = "New" | "Contacted" | "Scheduled" | "Completed";

export interface StoredConsultationRequest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
  source: "contact_form";
}

export interface StoredBookingSubmission {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  serviceSelected?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  paymentMethod?: string;
  bookingStatus?: string;
  status?: SubmissionStatus;
  submissionDate?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

interface LocalDataShape {
  consultations: StoredConsultationRequest[];
  bookings: StoredBookingSubmission[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_DATA_FILE = path.join(DATA_DIR, "submissions.json");

let firestore: Firestore | null | undefined;

function getDatabase(): Firestore | null {
  if (firestore !== undefined) {
    return firestore;
  }

  try {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const hasApplicationCredentials = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.K_SERVICE || serviceAccountJson);

    if (!hasApplicationCredentials) {
      firestore = null;
      console.warn("[DataStore] Firebase Admin credentials not detected. Using local JSON store.");
      return firestore;
    }

    if (!getApps().length) {
      initializeApp({
        projectId: firebaseConfig.projectId,
        ...(serviceAccountJson ? { credential: cert(JSON.parse(serviceAccountJson)) } : {}),
      });
    }

    firestore = getFirestore(firebaseConfig.firestoreDatabaseId || undefined);
    console.log(`[DataStore] Firestore initialized for project ${firebaseConfig.projectId}`);
  } catch (error: any) {
    firestore = null;
    console.warn(`[DataStore] Firestore unavailable. Falling back to local JSON store: ${error?.message || error}`);
  }

  return firestore;
}

function ensureLocalData(): LocalDataShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(LOCAL_DATA_FILE)) {
    const initialData: LocalDataShape = { consultations: [], bookings: [] };
    fs.writeFileSync(LOCAL_DATA_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_DATA_FILE, "utf8"));
    return {
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return { consultations: [], bookings: [] };
  }
}

function writeLocalData(data: LocalDataShape) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DATA_FILE, JSON.stringify(data, null, 2));
}

export function normalizeStatus(status: unknown): SubmissionStatus {
  const allowed: SubmissionStatus[] = ["New", "Contacted", "Scheduled", "Completed"];
  return allowed.includes(status as SubmissionStatus) ? (status as SubmissionStatus) : "New";
}

export async function saveConsultationRequest(
  request: Omit<StoredConsultationRequest, "id" | "status" | "createdAt" | "updatedAt" | "source">
): Promise<StoredConsultationRequest> {
  const now = new Date().toISOString();
  const consultation: StoredConsultationRequest = {
    ...request,
    id: `consultation_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    status: "New",
    createdAt: now,
    updatedAt: now,
    source: "contact_form",
  };

  const db = getDatabase();
  if (db) {
    try {
      await db.collection("consultationRequests").doc(consultation.id).set(consultation);
      return consultation;
    } catch (error: any) {
      firestore = null;
      console.warn(`[DataStore] Firestore write failed. Persisting consultation locally: ${error?.message || error}`);
    }
  }

  const data = ensureLocalData();
  data.consultations.unshift(consultation);
  writeLocalData(data);
  return consultation;
}

export async function listConsultationRequests(): Promise<StoredConsultationRequest[]> {
  const db = getDatabase();
  if (db) {
    try {
      const snapshot = await db.collection("consultationRequests").orderBy("createdAt", "desc").get();
      return snapshot.docs.map((doc) => doc.data() as StoredConsultationRequest);
    } catch (error: any) {
      firestore = null;
      console.warn(`[DataStore] Firestore consultation read failed. Using local JSON store: ${error?.message || error}`);
    }
  }

  return ensureLocalData().consultations.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listBookingSubmissions(): Promise<StoredBookingSubmission[]> {
  const db = getDatabase();
  if (db) {
    try {
      const snapshot = await db.collection("bookings").get();
      return snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }) as StoredBookingSubmission)
        .sort((a, b) => String(b.submissionDate || b.createdAt || "").localeCompare(String(a.submissionDate || a.createdAt || "")));
    } catch (error: any) {
      firestore = null;
      console.warn(`[DataStore] Firestore booking read failed. Using local JSON store: ${error?.message || error}`);
    }
  }

  return ensureLocalData().bookings;
}

export async function updateSubmissionStatus(
  collectionName: "consultationRequests" | "bookings",
  id: string,
  status: SubmissionStatus
): Promise<void> {
  const normalized = normalizeStatus(status);
  const updatedAt = new Date().toISOString();
  const db = getDatabase();

  if (db) {
    const updatePayload = collectionName === "bookings"
      ? { status: normalized, bookingStatus: normalized, updatedAt, lastUpdated: updatedAt }
      : { status: normalized, updatedAt };
    try {
      await db.collection(collectionName).doc(id).set(updatePayload, { merge: true });
      return;
    } catch (error: any) {
      firestore = null;
      console.warn(`[DataStore] Firestore status update failed. Updating local JSON store: ${error?.message || error}`);
    }
  }

  const data = ensureLocalData();
  const list = collectionName === "bookings" ? data.bookings : data.consultations;
  const record = list.find((item) => item.id === id);
  if (record) {
    record.status = normalized;
    record.updatedAt = updatedAt;
    if (collectionName === "bookings") {
      (record as StoredBookingSubmission).bookingStatus = normalized;
    }
  }
  writeLocalData(data);
}

export async function deleteSubmission(collectionName: "consultationRequests" | "bookings", id: string): Promise<void> {
  const db = getDatabase();
  if (db) {
    try {
      await db.collection(collectionName).doc(id).delete();
      return;
    } catch (error: any) {
      firestore = null;
      console.warn(`[DataStore] Firestore delete failed. Deleting from local JSON store: ${error?.message || error}`);
    }
  }

  const data = ensureLocalData();
  if (collectionName === "bookings") {
    data.bookings = data.bookings.filter((item) => item.id !== id);
  } else {
    data.consultations = data.consultations.filter((item) => item.id !== id);
  }
  writeLocalData(data);
}
