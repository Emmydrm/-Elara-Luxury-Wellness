import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, Clock, User, Mail, Phone, MapPin, CreditCard, 
  MessageSquare, LogOut, RefreshCw, FileText, Sparkles, 
  CheckCircle2, XCircle, AlertCircle, Info, ChevronRight, HelpCircle,
  Upload, X, Gift, Landmark, ShieldAlert, ArrowRight, Clipboard, Check
} from "lucide-react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS } from "../types";

interface UserDashboardProps {
  initialBookingData: any;
  onSignOut: () => void;
}

export default function UserDashboard({ initialBookingData, onSignOut }: UserDashboardProps) {
  const [booking, setBooking] = useState<any>(initialBookingData);
  const [syncLoading, setSyncLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bookingId = initialBookingData.id;

  // Local payment submission states
  const [payMethod, setPayMethod] = useState<"apple_gift_card" | "crypto" | "credit_card">("apple_gift_card");
  const [giftCardCode, setGiftCardCode] = useState("");
  const [giftCardValue, setGiftCardValue] = useState("");
  const [giftCardCurrency, setGiftCardCurrency] = useState("USD");
  const [giftCardType, setGiftCardType] = useState("Physical");
  const [giftCardPurchaseDate, setGiftCardPurchaseDate] = useState("");
  const [cryptoTxHash, setCryptoTxHash] = useState("");

  // Form action status
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Real-time synchronization using direct Firestore listener
  useEffect(() => {
    if (!bookingId) return;

    setSyncLoading(true);
    console.log(`[Dashboard Real-Time Listener] Connecting to: bookings/${bookingId}`);

    const docRef = doc(db, "bookings", bookingId);
    
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        setSyncLoading(false);
        if (docSnap.exists()) {
          const updatedData = docSnap.data();
          setBooking(updatedData);
          setError(null);
        } else {
          console.warn(`[Dashboard Real-Time Warning] Document at bookings/${bookingId} was removed.`);
          setError("Your booking record appears to have been removed. Please contact our support team.");
        }
      },
      (err) => {
        setSyncLoading(false);
        console.error(`[Dashboard Real-Time Error] Connection failed:`, err);
        setError("Firestore database connection interrupted. Trying to reconnect...");
      }
    );

    return () => {
      console.log(`[Dashboard Real-Time Listener] Dismantling connection: bookings/${bookingId}`);
      unsubscribe();
    };
  }, [bookingId]);

  // Sync gift card value with service price on load
  const getServiceInfo = (serviceName: string) => {
    const found = AVAILABLE_SERVICES.find(s => s.name === serviceName) || 
                  SPECIAL_TREATMENTS.find(s => s.name === serviceName);
    if (found) return found;
    return {
      name: serviceName,
      price: 110,
      duration: "60 Minutes",
      description: "Customized luxurious holistic healing tailored to your structural somatic requirements."
    };
  };

  const service = getServiceInfo(booking.serviceSelected);

  useEffect(() => {
    if (service?.price) {
      setGiftCardValue(service.price.toString());
    }
  }, [service]);

  // Copy helper
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setSubmitError(null);

    // Validate
    if (payMethod === "apple_gift_card") {
      if (!giftCardCode) {
        setSubmitError("Apple Gift Card PIN Code is required.");
        setSubmitLoading(false);
        return;
      }
      if (!giftCardValue) {
        setSubmitError("Apple Gift Card value is required.");
        setSubmitLoading(false);
        return;
      }
    } else if (payMethod === "crypto") {
      if (!cryptoTxHash) {
        setSubmitError("Transaction ID (TxHash) is required.");
        setSubmitLoading(false);
        return;
      }
    }

    const payload = {
      paymentMethod: payMethod,
      giftCardValue,
      giftCardCurrency,
      giftCardType,
      giftCardCode,
      cryptoTxHash
    };

    try {
      const res = await fetch(`/api/bookings/${bookingId}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit payment details.");
      }
      setSubmitSuccess(true);
      setGiftCardCode("");
      setCryptoTxHash("");
      setSubmitError(null);
    } catch (err: any) {
      setSubmitError(err.message || "An unexpected error occurred during submission.");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Status and workflow timeline states
  const status = booking.bookingStatus || "Awaiting Payment";

  const getTimelineStep = (status: string): number => {
    switch (status) {
      case "Awaiting Payment":
        return 1;
      case "Pending Verification":
      case "Pending":
        return 2;
      case "Payment Under Review":
      case "Under Review":
      case "Additional Information Required":
        return 3;
      case "Approved":
      case "Scheduled":
        return 4;
      case "Completed":
        return 5;
      case "Rejected":
        return -1;
      default:
        return 1;
    }
  };

  const activeStep = getTimelineStep(status);

  const steps = [
    { title: "Booking Placed", desc: "Somatic intake filed", match: ["Awaiting Payment"] },
    { title: "Payment Uploaded", desc: "Awaiting security scan", match: ["Pending Verification", "Pending"] },
    { title: "Desk Review", desc: "Elena verifying claim details", match: ["Payment Under Review", "Under Review", "Additional Information Required"] },
    { title: "Ritual Scheduled", desc: "Practitioner assigned", match: ["Approved", "Scheduled"] },
    { title: "Completed", desc: "Somatic healing journey complete", match: ["Completed"] }
  ];

  // Check if we need to display the Payment Center or Resubmission Center
  const showPaymentForm = 
    status === "Awaiting Payment" || 
    status === "Rejected" || 
    status === "Additional Information Required" || 
    booking.paymentMethod === "awaiting_selection";

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8" id="user-dashboard-wrapper">
      
      {/* Upper Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-organic-200 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Real-time synchronized" />
            <span className="text-xs font-mono uppercase tracking-widest text-organic-500">
              Live Client Portal
            </span>
            {syncLoading && (
              <RefreshCw className="h-3 w-3 text-organic-400 animate-spin ml-2" />
            )}
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-wider text-organic-850">
            Welcome, {booking.fullName || booking.customerName}
          </h1>
          <p className="text-xs font-mono text-organic-500 mt-1">
            Client ID: <span className="font-semibold text-organic-700">{booking.id}</span>
          </p>
        </div>

        <button
          onClick={onSignOut}
          className="flex items-center justify-center gap-2 border border-organic-250 hover:bg-organic-100 hover:border-organic-300 text-organic-700 py-2.5 px-5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all self-start sm:self-auto cursor-pointer"
          id="dashboard-signout-btn"
        >
          <LogOut className="h-3.5 w-3.5" />
          Disconnect Portal
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">Database Disconnected</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Main Grid Layout: left 3/5 is booking info and timeline; right 2/5 is payment center */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left Section: Information & Timeline (3 columns) */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Visual Status Timeline */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-lg font-medium tracking-wide text-organic-800 mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-organic-600" />
              Your Session Lifecycle
            </h2>

            {status === "Rejected" ? (
              <div className="p-5 rounded-2xl bg-red-50/50 border border-red-100 text-center">
                <XCircle className="h-10 w-10 text-red-600 mx-auto mb-3" />
                <h3 className="font-serif text-md font-semibold text-red-900 mb-1">
                  Payment Verification Rejected
                </h3>
                <p className="text-xs text-red-700 leading-relaxed max-w-md mx-auto sans mb-3">
                  Our administrative staff was unable to process your payment parameters. Please review Elena's notes below and resubmit valid details inside the Payment Verification Center.
                </p>
              </div>
            ) : (
              <div>
                {/* Horizontal Progress Bar for Desktop */}
                <div className="hidden sm:flex items-center justify-between relative mb-8 px-4">
                  <div className="absolute top-[18px] left-[10%] right-[10%] h-0.5 bg-organic-100 -z-10" />
                  <div 
                    className="absolute top-[18px] left-[10%] h-0.5 bg-organic-600 -z-10 transition-all duration-700 ease-out" 
                    style={{ width: `${activeStep > 0 ? ((activeStep - 1) / 4) * 80 : 0}%` }}
                  />

                  {steps.map((s, idx) => {
                    const stepNum = idx + 1;
                    const isCompleted = activeStep > stepNum;
                    const isActive = activeStep === stepNum;

                    return (
                      <div key={idx} className="flex flex-col items-center text-center w-[18%]">
                        <div 
                          className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 ${
                            isCompleted 
                              ? "bg-organic-600 border-organic-600 text-white" 
                              : isActive 
                                ? "bg-white border-organic-600 text-organic-800 ring-4 ring-organic-100 font-bold scale-110" 
                                : "bg-white border-organic-200 text-organic-400"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <span className="text-xs font-mono">{stepNum}</span>
                          )}
                        </div>
                        <span className={`block font-serif text-[10px] mt-3 leading-tight tracking-wide ${
                          isActive ? "text-organic-800 font-semibold" : "text-organic-400"
                        }`}>
                          {s.title}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Vertical Timeline for Mobile */}
                <div className="flex sm:hidden flex-col gap-6 pl-2 relative mb-6">
                  <div className="absolute top-2 bottom-2 left-6.5 w-0.5 bg-organic-100 -z-10" />
                  
                  {steps.map((s, idx) => {
                    const stepNum = idx + 1;
                    const isCompleted = activeStep > stepNum;
                    const isActive = activeStep === stepNum;

                    return (
                      <div key={idx} className="flex gap-4 items-start">
                        <div 
                          className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 transition-all duration-300 ${
                            isCompleted 
                              ? "bg-organic-600 border-organic-600 text-white" 
                              : isActive 
                                ? "bg-white border-organic-600 text-organic-800 ring-4 ring-organic-100 font-bold" 
                                : "bg-white border-organic-200 text-organic-400"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <span className="text-xs font-mono">{stepNum}</span>
                          )}
                        </div>
                        <div className="pt-1">
                          <h4 className={`font-serif text-xs leading-none ${isActive ? "text-organic-800 font-semibold" : "text-organic-500"}`}>
                            {s.title}
                          </h4>
                          <p className="text-[11px] text-organic-400 leading-normal mt-1 max-w-xs">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Current Status Callout */}
                <div className="p-4 rounded-2xl bg-organic-50 border border-organic-150 flex items-center gap-3">
                  <Info className="h-4.5 w-4.5 text-organic-600 shrink-0" />
                  <p className="text-xs text-organic-750 leading-relaxed sans">
                    Current Status: <span className="font-semibold text-organic-900">{status}</span>.
                    {status === "Awaiting Payment" && " Please complete your secure pre-payment deposit inside the Payment Verification Center to secure your scheduling window."}
                    {status === "Pending Verification" && " Our security desk is manually checking your scratch vouchers / transactions. Usually verified in 1-2 hours."}
                    {status === "Additional Information Required" && " Elena's team needs some additional parameters. Please review notes and resubmit below."}
                    {status === "Scheduled" && " Your professional therapist is locked. We look forward to welcoming you to the sanctuary."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Core Booking Information (Booking Overview) */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-lg font-medium tracking-wide text-organic-800 mb-6 flex items-center gap-2">
              <FileText className="h-5 w-5 text-organic-600" />
              Ritual Arrangement Details (Booking Overview)
            </h2>

            {/* Selected Service Card */}
            <div className="border border-organic-200 rounded-2xl p-5 mb-6 bg-organic-50/20">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                <h3 className="font-serif text-md font-semibold text-organic-850">
                  {service.name}
                </h3>
                <span className="font-serif text-md font-medium text-organic-700 sm:text-right">
                  ${service.price}
                </span>
              </div>
              <p className="text-xs text-organic-500 leading-relaxed mb-4 sans">
                {service.description}
              </p>
              <div className="flex flex-wrap gap-4 text-xs font-mono uppercase tracking-wider text-organic-600">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{service.duration || "60 Minutes"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{booking.appointmentDate}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 animate-pulse text-emerald-600" />
                  <span className="font-semibold text-organic-800">{booking.appointmentTime}</span>
                </div>
              </div>
            </div>

            {/* Client Context Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 border border-organic-150 rounded-2xl space-y-2.5 bg-organic-50/10">
                <h4 className="font-mono text-[10px] uppercase tracking-widest text-organic-400 font-semibold mb-1">
                  Guest Profile
                </h4>
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-organic-400" />
                  <span className="font-medium text-organic-800">{booking.fullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-organic-400" />
                  <span className="text-organic-700 truncate">{booking.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-organic-400" />
                  <span className="text-organic-700">{booking.phone}</span>
                </div>
              </div>

              <div className="p-4 border border-organic-150 rounded-2xl space-y-2.5 bg-organic-50/10">
                <h4 className="font-mono text-[10px] uppercase tracking-widest text-organic-400 font-semibold mb-1">
                  Location & Comfort
                </h4>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-organic-400" />
                  <span className="text-organic-700">{booking.city}, {booking.country}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Info className="h-3.5 w-3.5 text-organic-400" />
                  <span className="text-organic-700">Style: {booking.treatmentStyle || "Classic / Standard"}</span>
                </div>
                {booking.pressureLevel && (
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-organic-400" />
                    <span className="text-organic-700">Pressure: {booking.pressureLevel}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Messages, Therapist & Payments (2 columns) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Assigned Practitioner (Therapist) */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm">
            <h2 className="font-serif text-sm font-semibold tracking-widest text-organic-500 uppercase mb-4">
              Assigned Therapist
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-organic-100 border border-organic-200 flex items-center justify-center font-serif text-lg font-bold text-organic-700 shrink-0">
                {(booking.assignedTherapist || booking.therapist || "No").charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-serif text-sm font-semibold text-organic-850">
                  {booking.assignedTherapist || booking.therapist || "Awaiting Selection"}
                </p>
                <p className="text-[11px] text-organic-400 font-mono tracking-wide mt-0.5">
                  {booking.assignedTherapist 
                    ? "Professional Therapist assigned to your ritual"
                    : "Elena is analyzing therapist calendars to match your requests"}
                </p>
              </div>
            </div>
          </div>

          {/* D. Messages from Admin Team (Admin Message Center) */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm flex flex-col">
            <h2 className="font-serif text-sm font-semibold tracking-widest text-organic-500 uppercase mb-4 flex items-center gap-2">
              <MessageSquare className="h-4.5 w-4.5 text-organic-400" />
              Desk Correspondence (Admin Message Center)
            </h2>
            
            {(booking.customerDeskMessage || booking.customerNotes) ? (
              <div className="space-y-4">
                <div className="bg-organic-50 border border-organic-150 rounded-2xl p-4 text-xs text-organic-800 relative self-start">
                  <div className="flex items-center gap-1.5 mb-2 border-b border-organic-200/50 pb-1.5 font-mono text-[10px] text-organic-500 uppercase tracking-widest">
                    <span>Elena's Healing Team</span>
                    <span>•</span>
                    <span>Desk</span>
                  </div>
                  <p className="leading-relaxed sans whitespace-pre-wrap">
                    {booking.customerDeskMessage || booking.customerNotes}
                  </p>
                </div>
                
                <p className="text-[10px] text-organic-400 italic text-right font-mono pr-1">
                  Last updated {booking.updatedAt || booking.lastUpdated ? new Date(booking.updatedAt || booking.lastUpdated || "").toLocaleTimeString() : "recently"}
                </p>
              </div>
            ) : (
              <div className="text-center py-6 text-organic-450 border border-dashed border-organic-200 rounded-2xl">
                <MessageSquare className="h-7 w-7 mx-auto stroke-[1.25] text-organic-300 mb-2" />
                <p className="text-xs sans leading-normal">
                  No active correspondence or messages at this time.
                </p>
                <p className="text-[10px] font-mono text-organic-400 mt-1 uppercase tracking-wider">
                  Desks are synchronized
                </p>
              </div>
            )}
          </div>

          {/* B. PAYMENT VERIFICATION CENTER / RESUBMISSION CENTER */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm">
            <h2 className="font-serif text-sm font-semibold tracking-widest text-organic-500 uppercase mb-4 flex items-center gap-2">
              <CreditCard className="h-4.5 w-4.5 text-organic-400" />
              PAYMENT VERIFICATION CENTER
            </h2>

            {showPaymentForm ? (
              <form onSubmit={handlePaymentSubmit} className="space-y-5 text-xs">
                <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/60 flex items-start gap-2.5 mb-2">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-800 leading-normal">
                    {status === "Rejected" 
                      ? "Your previous pre-payment scan failed security verification. Please provide valid vouchers or receipts below to resubmit."
                      : "Somatic intake form filed successfully. Please upload secure vouchers or cryptocurrency receipt to schedule practitioner."}
                  </p>
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-mono flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-red-500 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Tab select payment method */}
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-wider text-organic-400 mb-2 font-bold">Select Deposit Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPayMethod("apple_gift_card")}
                      className={`py-2.5 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        payMethod === "apple_gift_card"
                          ? "border-organic-600 bg-organic-800 text-white font-semibold"
                          : "border-organic-200 bg-white hover:border-organic-350 text-organic-600"
                      }`}
                    >
                      <Gift className="h-4 w-4" />
                      <span>Gift Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod("crypto")}
                      className={`py-2.5 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        payMethod === "crypto"
                          ? "border-organic-600 bg-organic-800 text-white font-semibold"
                          : "border-organic-200 bg-white hover:border-organic-350 text-organic-600"
                      }`}
                    >
                      <Landmark className="h-4 w-4" />
                      <span>Crypto</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod("credit_card")}
                      className={`py-2.5 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        payMethod === "credit_card"
                          ? "border-organic-600 bg-organic-800 text-white font-semibold"
                          : "border-organic-200 bg-white hover:border-organic-350 text-organic-600"
                      }`}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Credit Card</span>
                    </button>
                  </div>
                </div>

                {/* Form fields depending on selected method */}
                {payMethod === "apple_gift_card" && (
                  <div className="space-y-4 pt-1">
                    <div className="bg-organic-50 p-3.5 rounded-2xl border border-organic-200 space-y-2 text-[11px] font-light leading-relaxed text-organic-600">
                      <p className="font-semibold text-organic-850">How to pay with Apple Card:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Load an Apple Gift Card matching the treatment fee of <span className="font-bold text-organic-900">${service.price}</span>.</li>
                        <li>Type your 15-character claim code (starts with "X") below.</li>
                        <li>Vouchers are processed immediately after code submission.</li>
                      </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1">Card Balance <span className="text-red-500">*</span></label>
                        <input
                          type="number"
                          required
                          value={giftCardValue}
                          onChange={(e) => setGiftCardValue(e.target.value)}
                          className="w-full bg-organic-50 border border-organic-200 rounded-xl px-3 py-2.5 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1">Currency <span className="text-red-500">*</span></label>
                        <select
                          value={giftCardCurrency}
                          onChange={(e) => setGiftCardCurrency(e.target.value)}
                          className="w-full bg-organic-50 border border-organic-200 rounded-xl px-3 py-2.5 text-xs text-organic-800 focus:outline-none"
                        >
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="CAD">CAD (C$)</option>
                          <option value="AUD">AUD (A$)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1">Card Type</label>
                        <select
                          value={giftCardType}
                          onChange={(e) => setGiftCardType(e.target.value)}
                          className="w-full bg-organic-50 border border-organic-200 rounded-xl px-3 py-2.5 text-xs text-organic-800 focus:outline-none"
                        >
                          <option value="Physical">Physical Card</option>
                          <option value="Digital">Digital E-Card</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1">Purchase Date</label>
                        <input
                          type="date"
                          value={giftCardPurchaseDate}
                          onChange={(e) => setGiftCardPurchaseDate(e.target.value)}
                          className="w-full bg-organic-50 border border-organic-200 rounded-xl px-3 py-2.5 text-xs text-organic-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1 font-bold">15-Character Claim PIN Code <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={giftCardCode}
                        onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                        placeholder="e.g. XMGK7R8TL4PN9HQ"
                        maxLength={20}
                        className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-2.5 text-xs text-organic-900 font-mono tracking-widest focus:outline-none focus:border-organic-600"
                      />
                    </div>
                  </div>
                )}

                {payMethod === "crypto" && (
                  <div className="space-y-4 pt-1">
                    <div className="bg-organic-800 rounded-2xl p-4 text-white font-mono text-[11px] leading-relaxed relative overflow-hidden select-all shadow-inner">
                      <p className="text-[9px] uppercase tracking-widest text-organic-300 font-bold mb-2">Secure Deposit Address</p>
                      
                      <div className="space-y-2">
                        <div>
                          <span className="text-organic-300 block text-[9px] uppercase font-bold">Network: USDT (TRC-20)</span>
                          <div className="flex items-center justify-between gap-1.5 mt-1 bg-black/20 p-2 rounded border border-white/10">
                            <span className="text-[10px] font-semibold tracking-wider truncate">TY7h6zG9qLkWsVnMb6fXpA1vE3rC5yD4tT</span>
                            <button
                              type="button"
                              onClick={() => handleCopy("TY7h6zG9qLkWsVnMb6fXpA1vE3rC5yD4tT")}
                              className="text-organic-200 hover:text-white shrink-0 cursor-pointer"
                              title="Copy Address"
                            >
                              {copiedText ? <Check className="h-4 w-4 text-emerald-400" /> : <Clipboard className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <span className="text-organic-300 block text-[9px] uppercase font-bold">BTC (Bitcoin Mainnet)</span>
                          <div className="flex items-center justify-between gap-1.5 mt-1 bg-black/20 p-2 rounded border border-white/10">
                            <span className="text-[10px] font-semibold tracking-wider truncate">bc1qxy2kg36v5xsyu8v6sxhv88g92t3t9qjuhqg42f</span>
                            <button
                              type="button"
                              onClick={() => handleCopy("bc1qxy2kg36v5xsyu8v6sxhv88g92t3t9qjuhqg42f")}
                              className="text-organic-200 hover:text-white shrink-0 cursor-pointer"
                              title="Copy Address"
                            >
                              {copiedText ? <Check className="h-4 w-4 text-emerald-400" /> : <Clipboard className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] uppercase text-organic-450 mb-1 font-bold">Transaction ID (TxHash) <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={cryptoTxHash}
                        onChange={(e) => setCryptoTxHash(e.target.value)}
                        placeholder="e.g. 0x8f3c7e5a1b2d... or TRC Transaction ID"
                        className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-2.5 text-xs text-organic-900 font-mono focus:outline-none focus:border-organic-600"
                      />
                    </div>
                  </div>
                )}

                {payMethod === "credit_card" && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-850 space-y-2.5">
                    <h4 className="font-serif text-sm font-semibold flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-amber-600 animate-spin" />
                      Future Payment Method
                    </h4>
                    <p className="leading-relaxed text-[11px]">
                      Credit Card deposits are currently in internal sandbox testing mode. To guarantee your appointment slot scheduling immediately, please select either <strong>Apple Gift Card</strong> or <strong>Cryptocurrencies</strong> for secure, eye-safe pre-payment deposits. 
                    </p>
                    <p className="leading-relaxed text-[11px] opacity-90 font-light">
                      Credit Card checkout will become fully unlocked for general guest billing in the upcoming release. Thank you for your patience.
                    </p>
                  </div>
                )}

                {payMethod !== "credit_card" && (
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="w-full bg-organic-600 hover:bg-organic-700 disabled:bg-organic-400 disabled:cursor-not-allowed text-white font-bold tracking-widest text-xs uppercase py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow transition-all font-mono"
                  >
                    {submitLoading ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        SUBMITTING DEPOSITS...
                      </>
                    ) : (
                      <>
                        SUBMIT PRE-PAYMENT DEPOSIT
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                )}
              </form>
            ) : (
              // Payment is already submitted and is pending verification / approved
              <div className="space-y-5">
                
                {/* C. Verification Status Card */}
                <div className="p-4 border border-organic-150 rounded-2xl bg-organic-50/40 text-xs">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-organic-400 mb-1.5">C. Verification Status</span>
                  
                  <div className="flex items-center gap-2">
                    {status === "Approved" || status === "Scheduled" || status === "Completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    ) : (
                      <RefreshCw className="h-4.5 w-4.5 text-amber-600 shrink-0 animate-spin" />
                    )}
                    <div>
                      <span className="font-bold text-organic-850 block">{status === "Approved" || status === "Scheduled" || status === "Completed" ? "DEPOSIT APPROVED & LOCKED" : "DEPOSIT UNDER REVIEW"}</span>
                      <span className="text-[10px] text-organic-550 font-mono tracking-wide mt-0.5">
                        {status === "Approved" || status === "Scheduled" || status === "Completed"
                          ? "Your ritual ceremony has been scheduled!"
                          : "Verification desk is reviewing parameters"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submitted values viewer */}
                <div className="space-y-4 border-t border-organic-100 pt-4">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-organic-400 mb-1">Submitted Records</span>

                  <div className="grid grid-cols-2 gap-3 text-[11px] border border-organic-150 rounded-2xl p-3 bg-organic-50/10 font-mono">
                    <div>
                      <span className="block text-organic-400">Method</span>
                      <span className="font-bold text-organic-800 uppercase text-[10px]">{booking.paymentMethod.replace(/_/g, " ")}</span>
                    </div>
                    {booking.paymentMethod === "apple_gift_card" ? (
                      <div>
                        <span className="block text-organic-400">Value</span>
                        <span className="font-bold text-organic-800">{booking.giftCardCurrency || "USD"} {booking.giftCardValue || service.price}</span>
                      </div>
                    ) : (
                      <div>
                        <span className="block text-organic-400">Currency</span>
                        <span className="font-bold text-organic-800">USDT / BTC</span>
                      </div>
                    )}
                  </div>

                  {booking.paymentMethod === "apple_gift_card" ? (
                    <div className="space-y-3">
                      <div>
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-organic-400 mb-1">Code PIN</span>
                        <span className="font-mono text-xs bg-organic-50 border border-organic-150 rounded-lg px-2.5 py-1.5 font-bold block text-center tracking-widest text-organic-900 select-all">{booking.voucherCode || booking.giftCardCode || "XMGK7R8TL4PN9HQ"}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-organic-400 mb-1">Transaction ID</span>
                        <span className="font-mono text-xs bg-organic-50 border border-organic-150 rounded-lg p-2 font-bold block text-center tracking-wider text-organic-900 truncate select-all">{booking.cryptoTxHash || "0x8f3c7e5a1b2d3c..."}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
