import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Calendar, Clock, User, Mail, Phone, MapPin, CreditCard, 
  MessageSquare, LogOut, RefreshCw, FileText, Sparkles, 
  CheckCircle2, XCircle, AlertCircle, Info, ChevronRight, HelpCircle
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

  // Real-time synchronization using direct Firestore listener
  useEffect(() => {
    if (!bookingId) return;

    setSyncLoading(true);
    console.log(`[Dashboard Real-Time Listener] Attempting connection to: bookings/${bookingId}`);

    const docRef = doc(db, "bookings", bookingId);
    
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        setSyncLoading(false);
        if (docSnap.exists()) {
          const updatedData = docSnap.data();
          console.log(`[Dashboard Real-Time Update Received] Path: bookings/${bookingId}, Document ID: ${bookingId}, Fields:`, {
            bookingStatus: updatedData.bookingStatus,
            assignedTherapist: updatedData.assignedTherapist,
            appointmentDate: updatedData.appointmentDate,
            appointmentTime: updatedData.appointmentTime,
            customerDeskMessage: updatedData.customerDeskMessage || updatedData.customerNotes,
            updatedAt: updatedData.updatedAt || updatedData.lastUpdated
          });
          setBooking(updatedData);
          setError(null);
        } else {
          console.warn(`[Dashboard Real-Time Warning] Document at bookings/${bookingId} was removed/deleted from the database.`);
          setError("Your booking record appears to have been removed. Please contact our support team.");
        }
      },
      (err) => {
        setSyncLoading(false);
        console.error(`[Dashboard Real-Time Permission/Fetch Error] Connection failed for path bookings/${bookingId}:`, err);
        try {
          handleFirestoreError(err, OperationType.GET, `bookings/${bookingId}`);
        } catch (wrappedErr: any) {
          setError(`Firestore database permission/security rules blocked accessing this record (Path: bookings/${bookingId}). Please verify authentication.`);
        }
      }
    );

    // Clean up snapshot listener on component unmount
    return () => {
      console.log(`[Dashboard Real-Time Listener] Dismantling connection for path: bookings/${bookingId}`);
      unsubscribe();
    };
  }, [bookingId]);

  // Map service detailed info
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

  // Status mapping and timeline progress calculations
  const status = booking.bookingStatus || "Pending";

  // Helper to determine active step
  const getTimelineStep = (status: string): number => {
    switch (status) {
      case "Pending":
      case "Pending Verification":
        return 1;
      case "Payment Under Review":
      case "Under Review":
      case "Additional Information Required":
        return 2;
      case "Approved":
      case "Scheduled":
        return 3;
      case "Completed":
        return 4;
      case "Rejected":
        return -1; // special case
      default:
        return 1;
    }
  };

  const activeStep = getTimelineStep(status);

  // Steps configuration
  const steps = [
    { title: "Booking Received", desc: "Awaiting baseline confirmation", match: ["Pending", "Pending Verification"] },
    { title: "Payment Review", desc: "Vouching receipts & verification", match: ["Payment Under Review", "Under Review", "Additional Information Required"] },
    { title: "Ritual Scheduled", desc: "Assigned therapist & time slot locked", match: ["Approved", "Scheduled"] },
    { title: "Journey Completed", desc: "Healing session successfully complete", match: ["Completed"] }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8" id="user-dashboard-wrapper">
      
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
            Booking Signature: <span className="font-semibold text-organic-700">{booking.id}</span>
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
            <span className="font-semibold block mb-0.5">Synchronization Disrupted</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Main Grid Layout: left 3/5 is booking info and timeline; right 2/5 is payment, therapist and messages */}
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
                  Ritual Cancelled / Rejected
                </h3>
                <p className="text-xs text-red-700 leading-relaxed max-w-md mx-auto sans">
                  Our administrative staff was unable to process your booking parameters or payment method. Please review any notes below or contact our desk.
                </p>
              </div>
            ) : (
              <div>
                {/* Horizontal Progress Bar for Desktop */}
                <div className="hidden sm:flex items-center justify-between relative mb-8 px-4">
                  <div className="absolute top-[18px] left-[10%] right-[10%] h-0.5 bg-organic-100 -z-10" />
                  <div 
                    className="absolute top-[18px] left-[10%] h-0.5 bg-organic-600 -z-10 transition-all duration-700 ease-out" 
                    style={{ width: `${((activeStep - 1) / 3) * 80}%` }}
                  />

                  {steps.map((s, idx) => {
                    const stepNum = idx + 1;
                    const isCompleted = activeStep > stepNum;
                    const isActive = activeStep === stepNum;
                    const isPending = activeStep < stepNum;

                    return (
                      <div key={idx} className="flex flex-col items-center text-center w-[22%]">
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
                        <span className={`block font-serif text-xs mt-3 leading-tight tracking-wide ${
                          isActive ? "text-organic-800 font-semibold" : "text-organic-500"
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
                    {status === "Pending Verification" && " Our team is actively reviewing your Apple Gift Card face scans for validity."}
                    {status === "Additional Information Required" && " Elena's team requires additional validation. Please view messages below."}
                    {status === "Scheduled" && " Your professional therapist is locked. We look forward to welcome you to the sanctuary."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Core Booking Information */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-lg font-medium tracking-wide text-organic-800 mb-6 flex items-center gap-2">
              <FileText className="h-5 w-5 text-organic-600" />
              Ritual Arrangement Details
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
                  Guest Profiles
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

          {/* Messages from Admin Team */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm flex flex-col">
            <h2 className="font-serif text-sm font-semibold tracking-widest text-organic-500 uppercase mb-4 flex items-center gap-2">
              <MessageSquare className="h-4.5 w-4.5 text-organic-400" />
              Desk Correspondence
            </h2>
            
            {(booking.customerDeskMessage || booking.customerNotes) ? (
              <div className="space-y-4">
                {/* Admin Message Bubble */}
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

          {/* Payment Document Viewer */}
          <div className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm">
            <h2 className="font-serif text-sm font-semibold tracking-widest text-organic-500 uppercase mb-4 flex items-center gap-2">
              <CreditCard className="h-4.5 w-4.5 text-organic-400" />
              Payment Records
            </h2>

            {booking.paymentMethod === "apple_gift_card" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-[11px] border border-organic-150 rounded-2xl p-3 bg-organic-50/10 font-mono">
                  <div>
                    <span className="block text-organic-400">Card Value</span>
                    <span className="font-bold text-organic-800">{booking.giftCardCurrency || "USD"} {booking.giftCardValue || "200"}</span>
                  </div>
                  <div>
                    <span className="block text-organic-400">Card Classification</span>
                    <span className="font-bold text-organic-800">{booking.giftCardType || "Physical"}</span>
                  </div>
                </div>

                {/* Front face of Gift Card */}
                {(booking.giftCardFrontBase64 || booking.giftCardFrontUrl) && (
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-organic-400 mb-1.5">
                      Card Front Face Scan
                    </span>
                    <div className="relative rounded-xl overflow-hidden border border-organic-200 max-h-48 flex items-center justify-center bg-black/5 select-none">
                      <img 
                        src={booking.giftCardFrontBase64 || booking.giftCardFrontUrl} 
                        alt="Gift card front face scan"
                        className="object-contain w-full h-full max-h-44 hover:scale-102 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                )}

                {/* Back face of Gift Card */}
                {(booking.giftCardBackBase64 || booking.giftCardBackUrl) && (
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-organic-400 mb-1.5">
                      Card Back PIN Scan
                    </span>
                    <div className="relative rounded-xl overflow-hidden border border-organic-200 max-h-48 flex items-center justify-center bg-black/5 select-none">
                      <img 
                        src={booking.giftCardBackBase64 || booking.giftCardBackUrl} 
                        alt="Gift card back face scan"
                        className="object-contain w-full h-full max-h-44 hover:scale-102 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 border border-organic-150 rounded-2xl bg-organic-50/10 text-[11px] font-mono text-center">
                  <span className="text-organic-400 block uppercase mb-0.5">Method</span>
                  <span className="font-bold text-organic-800 text-xs">CRYPTOCURRENCY TRANSFER</span>
                </div>

                {/* Receipt Image */}
                {(booking.cryptoReceiptBase64 || booking.receiptImageUrl) && (
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-organic-400 mb-1.5">
                      Transaction Receipt
                    </span>
                    <div className="relative rounded-xl overflow-hidden border border-organic-200 max-h-56 flex items-center justify-center bg-black/5">
                      <img 
                        src={booking.cryptoReceiptBase64 || booking.receiptImageUrl} 
                        alt="Crypto payment receipt transfer"
                        className="object-contain w-full h-full max-h-52 hover:scale-102 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
