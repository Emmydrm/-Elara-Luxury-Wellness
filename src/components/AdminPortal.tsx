import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import { 
  Shield, Key, Lock, Eye, CheckCircle2, XCircle, Search, Filter, 
  Trash2, RefreshCw, ZoomIn, ZoomOut, FileText, Calendar, Clock, 
  User, Mail, Phone, MapPin, Activity, Terminal, AlertCircle, Sparkles 
} from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS } from "../types";

export default function AdminPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Bookings list state
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"intakes" | "payment_storage">("intakes");
  
  // Selected single booking for detail overlay
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  
  // Zoom receipt modal
  const [zoomReceiptUrl, setZoomReceiptUrl] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  // Administrative activity logs
  const [logs, setLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] Admin Gateway initialized on secure port.`,
    `[${new Date().toLocaleTimeString()}] Awaiting authentication signature...`
  ]);

  const addLog = (message: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev]);
  };

  const getBookingServicePrice = (booking: any) => {
    const serviceName = booking?.serviceSelected;
    if (!serviceName) return "$0";
    if (serviceName === "Customized Treatment Plan") return "$160";
    const found = AVAILABLE_SERVICES.find(s => s.name === serviceName) || 
                  SPECIAL_TREATMENTS.find(s => s.name === serviceName);
    return found ? `$${found.price}` : "$110";
  };

  // Authenticate Admin via real API call
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    addLog("Attempting authentication signatures...");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setToken(data.token);
        setIsAuthenticated(true);
        addLog(`Administrator '${username}' authenticated successfully.`);
        // Fetch data with token
        fetchBookingsData(data.token);
      } else {
        throw new Error(data.error || "Invalid credentials.");
      }
    } catch (err: any) {
      setLoginError(err.message || "Unauthorized gateway connection.");
      addLog("WARNING: Unauthorized access attempt rejected.");
    }
  };

  // Fetch bookings from server using JWT authorization
  const fetchBookingsData = async (authToken: string, silent = false) => {
    if (!silent) {
      setLoading(true);
      addLog("Synchronizing data with secure server...");
    }
    try {
      const response = await fetch("/api/admin/bookings", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const data = await response.json();
      if (response.ok) {
        setBookings(data || []);
        if (!silent) {
          addLog(`Synchronized ${data?.length || 0} client bookings.`);
        }
      } else {
        if (!silent) throw new Error(data.error || "Failed to load database files.");
      }
    } catch (err: any) {
      if (!silent) addLog(`DATABASE ERROR: ${err.message}`);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchBookings = () => {
    if (token) {
      fetchBookingsData(token);
    }
  };

  // Update Booking Status
  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    addLog(`Initiating status update for Booking ID: ${bookingId} to ${newStatus}...`);
    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        // Update local state
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, bookingStatus: newStatus } : b));
        if (selectedBooking && selectedBooking.id === bookingId) {
          setSelectedBooking({ ...selectedBooking, bookingStatus: newStatus });
        }
        addLog(`SUCCESS: Booking ${bookingId} updated to ${newStatus}. Notification dispatched.`);
      } else {
        throw new Error(data.error || "Could not write to database.");
      }
    } catch (err: any) {
      addLog(`STATUS ERROR: ${err.message}`);
    }
  };

  // Internal Notes State & Helper
  const [internalNotesText, setInternalNotesText] = useState("");

  const handleUpdateInternalNotes = async (bookingId: string, notesText: string) => {
    addLog(`Saving internal administrative notes for Booking ID: ${bookingId}...`);
    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ internalNotes: notesText })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, internalNotes: notesText } : b));
        if (selectedBooking && selectedBooking.id === bookingId) {
          setSelectedBooking({ ...selectedBooking, internalNotes: notesText });
        }
        addLog(`SUCCESS: Saved administrative notes on Booking ${bookingId}.`);
      } else {
        throw new Error(data.error || "Could not write notes to database.");
      }
    } catch (err: any) {
      addLog(`ADMIN NOTES ERROR: ${err.message}`);
    }
  };

  // Multi-field update editor states
  const [editStatus, setEditStatus] = useState("");
  const [editTherapist, setEditTherapist] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editCustomerNotes, setEditCustomerNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveChanges = async () => {
    if (!selectedBooking) return;
    setIsSaving(true);
    addLog(`Saving administrative updates for Booking ${selectedBooking.id}...`);
    try {
      const response = await fetch(`/api/admin/bookings/${selectedBooking.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          status: editStatus,
          assignedTherapist: editTherapist,
          appointmentDate: editDate,
          appointmentTime: editTime,
          customerNotes: editCustomerNotes
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        // Update local list
        setBookings(prev => prev.map(b => b.id === selectedBooking.id ? data.booking : b));
        setSelectedBooking(data.booking);
        addLog(`SUCCESS: Updated scheduling, therapist, and desk correspondence for Booking ${selectedBooking.id}`);
      } else {
        throw new Error(data.error || "Update failed");
      }
    } catch (err: any) {
      addLog(`UPDATE ERROR: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (selectedBooking) {
      setInternalNotesText(selectedBooking.internalNotes || "");
      setEditStatus(selectedBooking.bookingStatus || "Pending");
      setEditTherapist(selectedBooking.assignedTherapist || selectedBooking.therapist || "No Preference");
      setEditDate(selectedBooking.appointmentDate || "");
      setEditTime(selectedBooking.appointmentTime || "");
      setEditCustomerNotes(selectedBooking.customerDeskMessage || selectedBooking.customerNotes || "");
    } else {
      setInternalNotesText("");
      setEditStatus("");
      setEditTherapist("");
      setEditDate("");
      setEditTime("");
      setEditCustomerNotes("");
    }
  }, [selectedBooking]);

  // Real-time synchronization polling
  useEffect(() => {
    if (isAuthenticated && token) {
      const interval = setInterval(() => {
        fetchBookingsData(token, true);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, token]);

  // Keep selectedBooking state in sync with updated bookings list
  useEffect(() => {
    if (selectedBooking && bookings.length > 0) {
      const updated = bookings.find(b => b.id === selectedBooking.id);
      if (updated) {
        setSelectedBooking(updated);
      }
    }
  }, [bookings]);

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog(`Initiated download for file: ${filename}`);
  };

  const exportSingleBookingPDF = (booking: any) => {
    addLog(`Generating printable PDF for Booking ID: ${booking.id}...`);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      // Page frame/border
      doc.setDrawColor(212, 224, 217); // border organic
      doc.setLineWidth(0.5);
      doc.rect(10, 10, 190, 277);
      
      // Header
      doc.setTextColor(43, 76, 89);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("ELARA WELLNESS", 15, 25);
      
      doc.setTextColor(115, 115, 115);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("HOLISTIC THERAPEUTIC HEALING & RITUALS", 15, 30);
      
      doc.setDrawColor(43, 76, 89);
      doc.setLineWidth(1);
      doc.line(15, 33, 195, 33);
      
      // Title
      doc.setTextColor(38, 38, 38);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("CLIENT INTAKE & CEREMONY RECORD", 15, 45);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(115, 115, 115);
      doc.text(`Record ID: ${booking.id}`, 140, 43);
      doc.text(`Exported: ${new Date().toLocaleString()}`, 140, 48);
      
      let currentY = 56;
      
      const checkPageBreak = (neededHeight: number) => {
        if (currentY + neededHeight > 265) {
          doc.addPage();
          doc.setDrawColor(212, 224, 217);
          doc.setLineWidth(0.5);
          doc.rect(10, 10, 190, 277);
          
          doc.setTextColor(115, 115, 115);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.text("CONFIDENTIAL - FOR ADMINISTRATIVE USE ONLY", 15, 282);
          
          currentY = 25;
        }
      };

      const drawSectionHeader = (title: string) => {
        checkPageBreak(15);
        doc.setFillColor(243, 246, 244);
        doc.rect(15, currentY, 180, 7, "F");
        doc.setTextColor(43, 76, 89);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(title, 18, currentY + 5);
        currentY += 12;
      };

      const drawField = (label: string, value: string, fontStyle = "normal") => {
        const textVal = value || "N/A";
        const splitText = doc.splitTextToSize(textVal, 130);
        const neededHeight = splitText.length * 5 + 2;
        
        checkPageBreak(neededHeight);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(38, 38, 38);
        doc.text(`${label}:`, 18, currentY);
        
        doc.setFont("helvetica", fontStyle);
        doc.setTextColor(64, 64, 64);
        doc.text(splitText, 55, currentY);
        currentY += splitText.length * 5 + 2;
      };

      // 1. Guest Profile
      drawSectionHeader("GUEST PROFILE");
      drawField("Full Name", booking.fullName, "bold");
      drawField("Email Address", booking.email);
      drawField("Phone Number", booking.phone);
      drawField("Location", `${booking.city || ""}, ${booking.country || ""}`);
      if (booking.submissionDate) {
        drawField("Submitted At", new Date(booking.submissionDate).toLocaleString());
      }

      currentY += 3;

      // 2. Ceremony Details
      drawSectionHeader("CEREMONY DETAILS");
      drawField("Selected Ceremony", booking.serviceSelected, "bold");
      drawField("Appointment Date", booking.appointmentDate);
      drawField("Appointment Time", booking.appointmentTime);
      if (booking.therapist) drawField("Preferred Therapist", booking.therapist);
      if (booking.treatmentStyle) drawField("Treatment Style", booking.treatmentStyle);
      if (booking.pressureLevel) drawField("Pressure Level", booking.pressureLevel);
      if (booking.customizationOptions && booking.customizationOptions.length > 0) {
        drawField("Custom Options", booking.customizationOptions.join(", "));
      }

      currentY += 3;

      // 3. Somatic Profile
      if (booking.areasOfAttention || booking.medicalConsiderations || booking.healthInformation || booking.additionalInstructions) {
        drawSectionHeader("SOMATIC PROFILE & MEDICAL QUESTIONNAIRE");
        if (booking.areasOfAttention) drawField("Areas of Attention", booking.areasOfAttention);
        if (booking.medicalConsiderations) drawField("Medical Considerations", booking.medicalConsiderations);
        if (booking.healthInformation) drawField("Intake Checklist", booking.healthInformation);
        if (booking.additionalInstructions) drawField("Additional Directives", booking.additionalInstructions);
        currentY += 3;
      }

      // 4. Verification
      drawSectionHeader("VERIFICATION & SECURITY STATUS");
      drawField("Payment Method", booking.paymentMethod === "apple_gift_card" ? "Apple Gift Card Voucher" : "Cryptocurrency Payment");
      drawField("Current Status", booking.bookingStatus || "Pending");
      if (booking.paymentMethod === "apple_gift_card") {
        drawField("Voucher Value", `${booking.giftCardCurrency || "USD"} ${booking.giftCardValue || ""}`);
        drawField("Voucher Type", booking.giftCardType || "Physical");
        if (booking.giftCardPurchaseDate) drawField("Purchase Date", booking.giftCardPurchaseDate);
      }
      if (booking.notes) drawField("Transaction Notes", booking.notes);
      if (booking.internalNotes) drawField("Internal Admin Notes", booking.internalNotes);

      // Add Footer text on current page
      doc.setTextColor(115, 115, 115);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text("CONFIDENTIAL - FOR ADMINISTRATIVE USE ONLY", 15, 282);
      
      const safeName = booking.fullName.replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Elara_Wellness_Record_${safeName}_${booking.id}.pdf`);
      addLog(`SUCCESS: Printable PDF generated for ${booking.fullName}`);
    } catch (err: any) {
      addLog(`PDF EXPORT ERROR: ${err.message}`);
    }
  };

  const exportAllBookingsPDF = () => {
    addLog(`Initiating printable PDF export for ${filteredBookings.length} records...`);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      // Page frame/border
      doc.setDrawColor(212, 224, 217);
      doc.setLineWidth(0.5);
      doc.rect(10, 10, 190, 277);
      
      // Header
      doc.setTextColor(43, 76, 89);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("ELARA WELLNESS", 15, 25);
      
      doc.setTextColor(115, 115, 115);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("CLIENT SUMMARY LEDGER & ACTIVE BOOKINGS", 15, 30);
      
      doc.setDrawColor(43, 76, 89);
      doc.setLineWidth(1);
      doc.line(15, 33, 195, 33);
      
      // Info
      doc.setTextColor(38, 38, 38);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(`Active Bookings Report (${filteredBookings.length} Records)`, 15, 43);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(115, 115, 115);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 140, 43);

      // Table Headers
      let currentY = 53;
      doc.setFillColor(243, 246, 244);
      doc.rect(15, currentY, 180, 8, "F");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(43, 76, 89);
      doc.text("Guest Name", 18, currentY + 5.5);
      doc.text("Ceremony", 65, currentY + 5.5);
      doc.text("Date / Time", 120, currentY + 5.5);
      doc.text("Status", 165, currentY + 5.5);
      
      currentY += 13;
      
      filteredBookings.forEach((b: any) => {
        if (currentY > 265) {
          doc.addPage();
          doc.setDrawColor(212, 224, 217);
          doc.setLineWidth(0.5);
          doc.rect(10, 10, 190, 277);
          
          doc.setTextColor(115, 115, 115);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.text("CONFIDENTIAL - FOR ADMINISTRATIVE USE ONLY", 15, 282);
          currentY = 25;
        }
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(38, 38, 38);
        
        // Guest info
        const guestName = b.fullName || "N/A";
        doc.text(guestName.substring(0, 24), 18, currentY);
        
        // Ceremony
        const ceremony = b.serviceSelected || "N/A";
        doc.text(ceremony.substring(0, 28), 65, currentY);
        
        // Date Time
        const dateTime = `${b.appointmentDate} ${b.appointmentTime}`;
        doc.text(dateTime, 120, currentY);
        
        // Status
        const status = b.bookingStatus || "Pending";
        doc.text(status, 165, currentY);
        
        // Draw a dividing line
        doc.setDrawColor(240, 240, 240);
        doc.setLineWidth(0.1);
        doc.line(15, currentY + 3, 195, currentY + 3);
        
        currentY += 8;
      });
      
      // Page Footer
      doc.setTextColor(115, 115, 115);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text("CONFIDENTIAL - FOR ADMINISTRATIVE USE ONLY", 15, 282);
      
      doc.save(`Elara_Wellness_Bookings_Ledger_${new Date().toISOString().split('T')[0]}.pdf`);
      addLog(`SUCCESS: Global bookings ledger exported.`);
    } catch (err: any) {
      addLog(`LEDGER PDF EXPORT ERROR: ${err.message}`);
    }
  };

  // Delete Booking
  const handleDeleteBooking = async (bookingId: string) => {
    if (!window.confirm("Are you absolutely sure you want to permanently delete this client booking record from the server database? This action is completely irreversible.")) {
      return;
    }
    
    addLog(`Attempting permanent deletion of record ID: ${bookingId}...`);
    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setBookings(prev => prev.filter(b => b.id !== bookingId));
        setSelectedBooking(null);
        addLog(`SUCCESS: Record ID: ${bookingId} has been purged from disk.`);
      } else {
        throw new Error(data.error || "Could not parse server deletion response.");
      }
    } catch (err: any) {
      addLog(`DELETION ERROR: ${err.message}`);
    }
  };

  // Quick stats calculations
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.bookingStatus === "Pending" || b.bookingStatus === "Pending Verification" || !b.bookingStatus).length;
  const approvedBookings = bookings.filter(b => b.bookingStatus === "Approved" || b.bookingStatus === "Scheduled" || b.bookingStatus === "Completed").length;
  const rejectedBookings = bookings.filter(b => b.bookingStatus === "Rejected").length;
  const additionalInfoBookings = bookings.filter(b => b.bookingStatus === "Additional Information Required").length;
  const underReviewBookings = bookings.filter(b => b.bookingStatus === "Under Review" || b.bookingStatus === "Payment Under Review").length;

  // Filter & Search
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.serviceSelected && b.serviceSelected.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.notes && b.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.giftCardType && b.giftCardType.toLowerCase().includes(searchQuery.toLowerCase()));

    const statusMap = b.bookingStatus || "Pending";
    let matchesStatus = statusFilter === "ALL";
    if (statusFilter === "PENDING") {
      matchesStatus = statusMap === "Pending" || statusMap === "Pending Verification";
    } else if (statusFilter === "APPROVED") {
      matchesStatus = statusMap === "Approved" || statusMap === "Scheduled" || statusMap === "Completed";
    } else if (statusFilter === "REJECTED") {
      matchesStatus = statusMap === "Rejected";
    } else if (statusFilter === "UNDER_REVIEW") {
      matchesStatus = statusMap === "Under Review" || statusMap === "Payment Under Review";
    } else if (statusFilter === "INFO_REQUIRED") {
      matchesStatus = statusMap === "Additional Information Required";
    }

    return matchesSearch && matchesStatus;
  });

  // Filter & Search specifically for Payment Storage (only items with uploaded files/receipts)
  const paymentBookings = bookings.filter(b => {
    // Only display bookings that have gift card images OR crypto receipt images
    const hasImages = !!(b.giftCardFrontUrl || b.giftCardBackUrl || b.receiptImageUrl);
    if (!hasImages) return false;

    const matchesSearch = 
      b.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.serviceSelected.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.notes && b.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.giftCardType && b.giftCardType.toLowerCase().includes(searchQuery.toLowerCase()));

    const statusMap = b.bookingStatus || "Pending";
    let matchesStatus = statusFilter === "ALL";
    if (statusFilter === "PENDING") {
      matchesStatus = statusMap === "Pending" || statusMap === "Pending Verification";
    } else if (statusFilter === "APPROVED") {
      matchesStatus = statusMap === "Approved" || statusMap === "Scheduled" || statusMap === "Completed";
    } else if (statusFilter === "REJECTED") {
      matchesStatus = statusMap === "Rejected";
    } else if (statusFilter === "UNDER_REVIEW") {
      matchesStatus = statusMap === "Under Review" || statusMap === "Payment Under Review";
    } else if (statusFilter === "INFO_REQUIRED") {
      matchesStatus = statusMap === "Additional Information Required";
    }

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* 1. SECURE UN-AUTHENTICATED LOGIN SCREEN */}
      {!isAuthenticated ? (
        <div className="max-w-md mx-auto bg-white rounded-3xl border border-organic-200 overflow-hidden shadow-2xl">
          <div className="bg-organic-800 text-white p-8 text-center space-y-3 relative">
            <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-white/5 filter blur-lg" />
            <div className="w-12 h-12 rounded-full bg-organic-700 flex items-center justify-center mx-auto border border-organic-600">
              <Shield className="h-6 w-6 text-organic-200" />
            </div>
            <h2 className="font-serif text-2xl font-light tracking-widest">ELARA WELLNESS</h2>
            <p className="text-[10px] font-mono tracking-widest text-organic-300 uppercase">Administrative Security Portal</p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-6 sans">
            {loginError && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs border border-red-100 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-organic-400" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                    placeholder="Enter admin name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Security Key</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-organic-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Key className="h-4 w-4" /> Sign In Securely
            </button>
            <p className="text-center text-[9px] font-mono text-organic-400">CREDENTIAL SIGNATURE IS FULLY COMPLIANT WITH HIPAA STANDARDS</p>
          </form>
        </div>
      ) : (
        
        /* 2. AUTHENTICATED REAL-TIME WORKFLOW ENVIRONMENT */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-8"
        >
          {/* Header row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-organic-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-organic-600" />
                <span className="text-[10px] font-mono tracking-widest text-organic-500 uppercase">Secure Desk Active</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 mt-1">Administrative Center</h1>
            </div>

            <div className="flex items-center gap-3 sans">
              <button
                onClick={exportAllBookingsPDF}
                className="bg-organic-50 hover:bg-organic-100 border border-organic-200 text-organic-700 hover:text-organic-900 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                title="Export Bookings Ledger to PDF"
              >
                <FileText className="h-4 w-4 text-organic-600" />
                <span>Export Ledger PDF</span>
              </button>
              <button
                onClick={fetchBookings}
                className="p-2.5 rounded-xl border border-organic-200 hover:border-organic-300 bg-white text-organic-600 hover:text-organic-850 flex items-center justify-center cursor-pointer transition-all"
                title="Refresh Database"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setIsAuthenticated(false);
                  setUsername("");
                  setPassword("");
                  setToken("");
                  addLog("Administrator session logged out voluntarily.");
                }}
                className="bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                Log Out Securely
              </button>
            </div>
          </div>

          {/* Dynamic Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
            <div className="bg-white border border-organic-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-mono tracking-widest text-organic-400 uppercase">Total Intakes</span>
              <span className="font-serif text-3xl font-semibold text-organic-800 mt-2">{totalBookings}</span>
            </div>
            <div className="bg-white border border-organic-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm ring-1 ring-amber-100">
              <span className="text-[10px] font-mono tracking-widest text-amber-600 uppercase">Pending</span>
              <span className="font-serif text-3xl font-semibold text-amber-700 mt-2">{pendingBookings}</span>
            </div>
            <div className="bg-white border border-organic-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm ring-1 ring-purple-100">
              <span className="text-[10px] font-mono tracking-widest text-purple-600 uppercase">Under Review</span>
              <span className="font-serif text-3xl font-semibold text-purple-700 mt-2">{underReviewBookings}</span>
            </div>
            <div className="bg-white border border-organic-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm ring-1 ring-orange-100">
              <span className="text-[10px] font-mono tracking-widest text-orange-600 uppercase">Info Required</span>
              <span className="font-serif text-3xl font-semibold text-orange-700 mt-2">{additionalInfoBookings}</span>
            </div>
            <div className="bg-white border border-organic-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm ring-1 ring-green-100 col-span-2 md:col-span-1">
              <span className="text-[10px] font-mono tracking-widest text-green-600 uppercase">Approved</span>
              <span className="font-serif text-3xl font-semibold text-green-700 mt-2">{approvedBookings}</span>
            </div>
          </div>

          {/* Section Tabs Navigation */}
          <div className="flex border-b border-organic-200 gap-1 pt-2 sans">
            <button
              onClick={() => {
                setActiveTab("intakes");
                setSelectedBooking(null);
              }}
              className={`px-6 py-3.5 text-xs uppercase tracking-widest font-mono font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "intakes"
                  ? "border-organic-700 text-organic-850"
                  : "border-transparent text-organic-450 hover:text-organic-600"
              }`}
            >
              Client Intakes List
            </button>
            <button
              onClick={() => {
                setActiveTab("payment_storage");
                setSelectedBooking(null);
              }}
              className={`px-6 py-3.5 text-xs uppercase tracking-widest font-mono font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "payment_storage"
                  ? "border-organic-700 text-organic-850"
                  : "border-transparent text-organic-450 hover:text-organic-600"
              }`}
            >
              <FileText className="h-4 w-4 text-organic-600" />
              <span>Payment Storage</span>
            </button>
          </div>

          {/* Core Table Grid layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* List & Controls Left */}
            {activeTab === "intakes" ? (
              <div className="lg:col-span-8 bg-white border border-organic-200 rounded-3xl overflow-hidden shadow-sm">
                {/* Filter tools */}
                <div className="p-5 border-b border-organic-100 bg-organic-50/50 flex flex-col sm:flex-row justify-between gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-organic-800 focus:outline-none focus:border-organic-600 sans"
                      placeholder="Search by client name, email, voucher code, notes..."
                    />
                  </div>

                  <div className="flex items-center gap-2 sans text-xs">
                    <Filter className="h-4 w-4 text-organic-500" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-white border border-organic-200 rounded-xl px-3 py-2.5 text-xs text-organic-800 focus:outline-none"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="PENDING">Pending Verification</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="APPROVED">Approved / Completed</option>
                      <option value="REJECTED">Rejected Only</option>
                      <option value="INFO_REQUIRED">Info Required Only</option>
                    </select>
                  </div>
                </div>

                {/* Table Body */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm sans">
                    <thead>
                      <tr className="bg-organic-50 text-organic-500 border-b border-organic-200 uppercase tracking-widest text-[9px] font-mono">
                        <th className="p-4 pl-6">Guest / Booking ID</th>
                        <th className="p-4">Selected Ceremony</th>
                        <th className="p-4">Calendar Slot</th>
                        <th className="p-4">Verification</th>
                        <th className="p-4 text-center">Receipt</th>
                        <th className="p-4 pr-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-organic-100 font-light text-organic-700">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-organic-450">
                            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-organic-400 mb-2" />
                            <span>Polling secure booking databases...</span>
                          </td>
                        </tr>
                      ) : filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-organic-450 font-normal">
                            No somatic client bookings found mapping those filters.
                          </td>
                        </tr>
                      ) : (
                        filteredBookings.map((b) => {
                          const statusVal = b.bookingStatus || "Pending";
                          const isPending = statusVal === "Pending" || statusVal === "Payment Under Review";
                          const isApproved = statusVal === "Approved" || statusVal === "Scheduled" || statusVal === "Completed";
                          const isRejected = statusVal === "Rejected";

                          return (
                            <tr 
                              key={b.id} 
                              onClick={() => setSelectedBooking(b)}
                              className={`hover:bg-organic-100/30 transition-colors cursor-pointer ${
                                selectedBooking?.id === b.id ? "bg-organic-100/50 font-medium" : ""
                              }`}
                            >
                              <td className="p-4 pl-6 space-y-1">
                                <p className="font-semibold text-organic-900">{b.fullName}</p>
                                <p className="text-[10px] font-mono text-organic-400">{b.id}</p>
                              </td>
                              <td className="p-4">
                                <span className="font-serif italic text-organic-850 font-medium">{b.serviceSelected}</span>
                              </td>
                              <td className="p-4 space-y-0.5">
                                <p className="text-organic-800 font-medium">{b.appointmentDate}</p>
                                <p className="text-[10px] text-organic-450 font-mono uppercase">{b.appointmentTime}</p>
                              </td>
                              <td className="p-4">
                                {statusVal === "Pending" && (
                                  <span className="bg-amber-100 text-amber-850 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Pending Crypto
                                  </span>
                                )}
                                {statusVal === "Pending Verification" && (
                                  <span className="bg-blue-100 text-blue-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Pending verification
                                  </span>
                                )}
                                {(statusVal === "Under Review" || statusVal === "Payment Under Review") && (
                                  <span className="bg-purple-100 text-purple-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Under Review
                                  </span>
                                )}
                                {statusVal === "Additional Information Required" && (
                                  <span className="bg-orange-100 text-orange-850 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Info Required
                                  </span>
                                )}
                                {isApproved && (
                                  <span className="bg-green-100 text-green-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    {statusVal}
                                  </span>
                                )}
                                {isRejected && (
                                  <span className="bg-red-100 text-red-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Rejected
                                  </span>
                                )}
                              </td>
                              <td className="p-4 text-center">
                                {b.paymentMethod === "apple_gift_card" ? (
                                  <div className="flex flex-col gap-1 items-center">
                                    {b.giftCardFrontUrl && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setZoomReceiptUrl(b.giftCardFrontUrl);
                                          setZoomScale(1);
                                        }}
                                        className="text-organic-600 hover:text-organic-800 flex items-center gap-1 mx-auto font-mono text-[9px] uppercase font-bold"
                                        title="View Card Front Image"
                                      >
                                        <ZoomIn className="h-3 w-3" /> Front
                                      </button>
                                    )}
                                    {b.giftCardBackUrl && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setZoomReceiptUrl(b.giftCardBackUrl);
                                          setZoomScale(1);
                                        }}
                                        className="text-organic-600 hover:text-organic-800 flex items-center gap-1 mx-auto font-mono text-[9px] uppercase font-bold mt-0.5"
                                        title="View Card Back Image"
                                      >
                                        <ZoomIn className="h-3 w-3" /> Back
                                      </button>
                                    )}
                                  </div>
                                ) : b.receiptImageUrl ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setZoomReceiptUrl(b.receiptImageUrl);
                                      setZoomScale(1);
                                    }}
                                    className="text-organic-600 hover:text-organic-800 flex items-center gap-1 mx-auto font-mono text-[10px] uppercase font-bold"
                                  >
                                    <ZoomIn className="h-3.5 w-3.5" /> View
                                  </button>
                                ) : (
                                  <span className="text-organic-400 font-mono text-[9px] uppercase">No File</span>
                                )}
                              </td>
                              <td className="p-4 pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                                <div className="flex gap-2 justify-end">
                                  <button
                                    onClick={() => handleUpdateStatus(b.id, "Approved")}
                                    disabled={statusVal === "Approved"}
                                    className={`p-1.5 rounded-lg border transition-all ${
                                      statusVal === "Approved" 
                                        ? "border-organic-200 text-organic-300 cursor-not-allowed bg-organic-50" 
                                        : "border-green-200 hover:bg-green-50 text-green-600 cursor-pointer"
                                    }`}
                                    title="Approve Ritual"
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleUpdateStatus(b.id, "Rejected")}
                                    disabled={statusVal === "Rejected"}
                                    className={`p-1.5 rounded-lg border transition-all ${
                                      statusVal === "Rejected" 
                                        ? "border-organic-200 text-organic-300 cursor-not-allowed bg-organic-50" 
                                        : "border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                                    }`}
                                    title="Reject Ritual"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBooking(b.id)}
                                    className="p-1.5 border border-organic-200 hover:bg-red-50 hover:border-red-200 text-organic-450 hover:text-red-600 rounded-lg transition-all cursor-pointer"
                                    title="Delete Record"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* PAYMENT STORAGE TAB VIEW */
              <div className="lg:col-span-8 space-y-6">
                {/* Search / Filter header block */}
                <div className="bg-white border border-organic-200 rounded-3xl p-5 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h2 className="font-serif text-xl font-light text-organic-800">Payment Storage Center</h2>
                      <p className="text-[10px] font-mono tracking-widest text-organic-400 uppercase mt-0.5">Physical gift card scans, email vouchers & transaction receipts</p>
                    </div>
                    
                    <div className="flex items-center gap-2 sans text-xs w-full sm:w-auto">
                      <Filter className="h-4 w-4 text-organic-500" />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white border border-organic-200 rounded-xl px-3 py-2 text-xs text-organic-800 focus:outline-none w-full sm:w-auto focus:border-organic-400 cursor-pointer"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="PENDING">Pending Verification</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="APPROVED">Approved / Completed</option>
                        <option value="REJECTED">Rejected Only</option>
                        <option value="INFO_REQUIRED">Info Required Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 sans"
                      placeholder="Filter file cards by guest name, voucher code, notes, transaction hash..."
                    />
                  </div>
                </div>

                {/* Grid of File Cards */}
                {paymentBookings.length === 0 ? (
                  <div className="bg-white border border-organic-200 rounded-3xl p-12 text-center text-organic-450 text-xs font-light">
                    <FileText className="h-8 w-8 text-organic-350 mx-auto mb-2" />
                    <p>No uploaded payment verification files matching current filters were discovered in storage.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {paymentBookings.map((b) => {
                      const statusVal = b.bookingStatus || "Pending";
                      const isGiftCard = b.paymentMethod === "apple_gift_card";
                      
                      return (
                        <div
                          key={b.id}
                          onClick={() => setSelectedBooking(b)}
                          className={`bg-white border rounded-3xl overflow-hidden hover:shadow-md transition-all cursor-pointer flex flex-col justify-between ${
                            selectedBooking?.id === b.id 
                              ? "border-organic-600 ring-1 ring-organic-600 bg-organic-50/10" 
                              : "border-organic-200/80"
                          }`}
                        >
                          {/* Card Image Area */}
                          <div className="bg-neutral-900 h-40 relative flex items-center justify-center p-3 group">
                            {isGiftCard ? (
                              <div className="grid grid-cols-2 gap-2 w-full h-full">
                                {b.giftCardFrontUrl ? (
                                  <div className="relative w-full h-full bg-neutral-950 rounded-lg overflow-hidden flex items-center justify-center border border-neutral-800">
                                    <img src={b.giftCardFrontUrl} alt="Front face scan" className="w-full h-full object-contain" />
                                    <span className="absolute bottom-1 left-1.5 bg-neutral-900/80 text-[8px] font-mono font-bold text-neutral-300 px-1.5 py-0.5 rounded uppercase">Front</span>
                                    
                                    {/* Action overlays */}
                                    <div className="absolute inset-0 bg-neutral-950/65 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setZoomReceiptUrl(b.giftCardFrontUrl);
                                          setZoomScale(1);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Zoom Image"
                                      >
                                        <ZoomIn className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          downloadImage(b.giftCardFrontUrl, `${b.fullName}_gift_front.jpg`);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Download Image"
                                      >
                                        <FileText className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="bg-neutral-950/40 border border-dashed border-neutral-800 rounded-lg flex items-center justify-center text-[10px] text-neutral-600 uppercase font-mono">No Front Image</div>
                                )}

                                {b.giftCardBackUrl ? (
                                  <div className="relative w-full h-full bg-neutral-950 rounded-lg overflow-hidden flex items-center justify-center border border-neutral-800">
                                    <img src={b.giftCardBackUrl} alt="Back face scan" className="w-full h-full object-contain" />
                                    <span className="absolute bottom-1 left-1.5 bg-neutral-900/80 text-[8px] font-mono font-bold text-neutral-300 px-1.5 py-0.5 rounded uppercase">Back</span>
                                    
                                    {/* Action overlays */}
                                    <div className="absolute inset-0 bg-neutral-950/65 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setZoomReceiptUrl(b.giftCardBackUrl);
                                          setZoomScale(1);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Zoom Image"
                                      >
                                        <ZoomIn className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          downloadImage(b.giftCardBackUrl, `${b.fullName}_gift_back.jpg`);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Download Image"
                                      >
                                        <FileText className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="bg-neutral-950/40 border border-dashed border-neutral-800 rounded-lg flex items-center justify-center text-[10px] text-neutral-600 uppercase font-mono">No Back Image</div>
                                )}
                              </div>
                            ) : b.receiptImageUrl ? (
                              <div className="relative w-full h-full bg-neutral-950 rounded-lg overflow-hidden flex items-center justify-center border border-neutral-800">
                                <img src={b.receiptImageUrl} alt="Crypto receipt payment verification" className="w-full h-full object-contain" />
                                <span className="absolute bottom-1 left-1.5 bg-neutral-900/80 text-[8px] font-mono font-bold text-neutral-300 px-1.5 py-0.5 rounded uppercase">Receipt Screenshot</span>
                                
                                {/* Action overlays */}
                                <div className="absolute inset-0 bg-neutral-950/65 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setZoomReceiptUrl(b.receiptImageUrl);
                                      setZoomScale(1);
                                    }}
                                    className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                    title="Zoom Image"
                                  >
                                    <ZoomIn className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      downloadImage(b.receiptImageUrl, `${b.fullName}_crypto_receipt.jpg`);
                                    }}
                                    className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                    title="Download Image"
                                  >
                                    <FileText className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <span className="text-[10px] text-neutral-500 uppercase font-mono">No uploaded verification file</span>
                            )}
                          </div>

                          {/* Card Details Area */}
                          <div className="p-5 space-y-3.5 sans border-t border-organic-100 bg-white">
                            <div className="flex justify-between items-start gap-1">
                              <div>
                                <h3 className="font-bold text-organic-900 text-sm leading-snug">{b.fullName}</h3>
                                <p className="text-[10px] text-organic-450 font-mono uppercase mt-0.5">{b.appointmentDate || "N/A"}</p>
                              </div>
                              <span className={`text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded ${
                                isGiftCard 
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                                  : "bg-purple-50 text-purple-700 border border-purple-100"
                              }`}>
                                {isGiftCard ? "Apple Gift Card" : "Crypto Receipt"}
                              </span>
                            </div>

                            <div className="space-y-1.5 text-xs text-organic-600 font-light">
                              <p className="flex justify-between items-center">
                                <span className="text-organic-400 text-[11px]">Selected Service:</span>
                                <span className="font-serif italic font-medium text-organic-850 text-[11px] truncate max-w-[150px]">{b.serviceSelected}</span>
                              </p>
                              {isGiftCard ? (
                                <>
                                  <p className="flex justify-between items-center">
                                    <span className="text-organic-400 text-[11px]">Voucher Face Value:</span>
                                    <span className="font-bold text-indigo-950 font-mono text-[11px]">{b.giftCardCurrency} {b.giftCardValue}</span>
                                  </p>
                                  <p className="flex justify-between items-center">
                                    <span className="text-organic-400 text-[11px]">Voucher Type:</span>
                                    <span className="text-indigo-900 font-mono text-[11px]">{b.giftCardType}</span>
                                  </p>
                                </>
                              ) : (
                                <p className="flex justify-between items-center">
                                  <span className="text-organic-400 text-[11px]">Transaction Status:</span>
                                  <span className="text-purple-950 font-mono text-[11px]">Direct Hash receipt</span>
                                </p>
                              )}
                            </div>

                            {/* Verification Status badge row */}
                            <div className="pt-2 border-t border-organic-100 flex justify-between items-center">
                              <span className="text-[10px] font-mono text-organic-400 uppercase">Verification Status:</span>
                              <div>
                                {statusVal === "Pending" && (
                                  <span className="bg-amber-100 text-amber-850 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Pending Crypto
                                  </span>
                                )}
                                {statusVal === "Pending Verification" && (
                                  <span className="bg-blue-100 text-blue-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Pending verification
                                  </span>
                                )}
                                {(statusVal === "Under Review" || statusVal === "Payment Under Review") && (
                                  <span className="bg-purple-100 text-purple-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Under Review
                                  </span>
                                )}
                                {statusVal === "Additional Information Required" && (
                                  <span className="bg-orange-100 text-orange-850 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Info Required
                                  </span>
                                )}
                                {(statusVal === "Approved" || statusVal === "Scheduled" || statusVal === "Completed") && (
                                  <span className="bg-green-100 text-green-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Approved
                                  </span>
                                )}
                                {statusVal === "Rejected" && (
                                  <span className="bg-red-100 text-red-800 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    Rejected
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Selection Details & Activity Terminal Right */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Selected Intake Preview Card */}
              <AnimatePresence mode="wait">
                {selectedBooking ? (
                  <motion.div
                    key={selectedBooking.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white border border-organic-200 rounded-3xl p-6 shadow-sm space-y-6 sans"
                  >
                    <div className="border-b border-organic-100 pb-3 flex justify-between items-start">
                      <div>
                        <h4 className="font-serif text-lg font-semibold text-organic-800">Booking Details</h4>
                        <p className="text-[10px] font-mono text-organic-400 mt-0.5">ID: {selectedBooking.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => exportSingleBookingPDF(selectedBooking)}
                          className="bg-organic-50 hover:bg-organic-100 border border-organic-200 text-organic-700 hover:text-organic-900 px-2.5 py-1.5 rounded-lg text-[10px] font-bold font-mono flex items-center gap-1 cursor-pointer transition-all"
                          title="Export Single Record to PDF"
                        >
                          <FileText className="h-3.5 w-3.5 text-organic-600" />
                          <span>Export PDF</span>
                        </button>
                        <button
                          onClick={() => setSelectedBooking(null)}
                          className="text-organic-400 hover:text-organic-700 text-xs font-bold font-mono px-1"
                        >
                          CLOSE
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Guest Information</span>
                        <div className="bg-organic-50 p-3 rounded-xl border border-organic-200/50 space-y-2">
                          <p className="font-bold text-organic-800 flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-organic-400" /> {selectedBooking.fullName}
                          </p>
                          <p className="text-organic-600 flex items-center gap-1.5 font-light">
                            <Mail className="h-3.5 w-3.5 text-organic-400" /> {selectedBooking.email}
                          </p>
                          <a href={`tel:${selectedBooking.phone}`} className="text-organic-600 hover:text-organic-800 flex items-center gap-1.5 font-light transition-colors">
                            <Phone className="h-3.5 w-3.5 text-organic-400" /> {selectedBooking.phone}
                          </a>
                          <p className="text-organic-600 flex items-center gap-1.5 font-light">
                            <MapPin className="h-3.5 w-3.5 text-organic-400" /> {selectedBooking.city}, {selectedBooking.country}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Ceremony Choice & Transaction Details</span>
                        <div className="bg-organic-50 p-4 rounded-xl border border-organic-200/50 space-y-3">
                          <div className="space-y-1">
                            <span className="text-[9px] font-mono uppercase text-organic-400">Selected Service:</span>
                            <p className="font-serif text-sm italic font-medium text-organic-800">{selectedBooking.serviceSelected}</p>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-organic-200/40">
                            <div>
                              <span className="text-[9px] font-mono uppercase text-organic-400 block">Service Price:</span>
                              <span className="text-sm font-serif font-bold text-amber-600">{getBookingServicePrice(selectedBooking)}</span>
                            </div>
                            <div>
                              <span className="text-[9px] font-mono uppercase text-organic-400 block">Payment Status:</span>
                              <span className={`inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded font-semibold ${
                                selectedBooking.bookingStatus === "Approved" ? "bg-green-100 text-green-800" :
                                selectedBooking.bookingStatus === "Rejected" ? "bg-red-100 text-red-800" :
                                selectedBooking.bookingStatus?.includes("Review") ? "bg-purple-100 text-purple-800" :
                                "bg-amber-100 text-amber-800"
                              }`}>
                                {selectedBooking.bookingStatus || "Pending"}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-organic-200/40 text-[11px] text-organic-600 font-light">
                            <div>
                              <span className="text-[9px] font-mono uppercase text-organic-400 block">Appointment Schedule:</span>
                              <p className="flex items-center gap-1 mt-0.5">
                                <Calendar className="h-3 w-3 text-organic-400 shrink-0" /> {selectedBooking.appointmentDate}
                              </p>
                              <p className="flex items-center gap-1 mt-0.5">
                                <Clock className="h-3 w-3 text-organic-400 shrink-0" /> {selectedBooking.appointmentTime}
                              </p>
                            </div>
                            <div>
                              <span className="text-[9px] font-mono uppercase text-organic-400 block">Submission Date:</span>
                              <p className="font-mono text-[10px] text-organic-500 mt-1">
                                {selectedBooking.submissionDate ? new Date(selectedBooking.submissionDate).toLocaleString() : "N/A"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Premium customization specs */}
                      {(selectedBooking.therapist || selectedBooking.treatmentStyle || selectedBooking.pressureLevel) && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Somatic Customization Selections</span>
                          <div className="bg-organic-50 p-3 rounded-xl border border-organic-200/50 space-y-2 text-[11px]">
                            {selectedBooking.therapist && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-organic-900">Preferred Therapist:</span> {selectedBooking.therapist}
                              </p>
                            )}
                            {selectedBooking.treatmentStyle && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-organic-900">Preferred Style:</span> {selectedBooking.treatmentStyle}
                              </p>
                            )}
                            {selectedBooking.pressureLevel && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-organic-900">Pressure Level:</span> {selectedBooking.pressureLevel}
                              </p>
                            )}
                            {selectedBooking.customizationOptions && selectedBooking.customizationOptions.length > 0 && (
                              <div className="pt-1.5 border-t border-organic-100/60 mt-1">
                                <span className="font-semibold text-organic-900 block mb-1">Custom Plan Goals:</span>
                                <div className="flex flex-wrap gap-1">
                                  {selectedBooking.customizationOptions.map((opt: string) => (
                                    <span key={opt} className="bg-organic-200/60 text-organic-850 px-2 py-0.5 rounded text-[10px] font-medium">{opt}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Targeted Symptoms / Focus Areas */}
                      {(selectedBooking.areasOfAttention || selectedBooking.medicalConsiderations || selectedBooking.additionalInstructions) && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Somatic Focus & Medical File</span>
                          <div className="bg-organic-50 p-3 rounded-xl border border-organic-200/50 space-y-2 text-[11px] leading-relaxed">
                            {selectedBooking.areasOfAttention && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-organic-900 block mb-0.5">Areas of High Attention:</span>
                                <span className="italic">"{selectedBooking.areasOfAttention}"</span>
                              </p>
                            )}
                            {selectedBooking.medicalConsiderations && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-red-700 block mb-0.5">Medical Conditions / Skin Sensitivities:</span>
                                <span className="text-red-950 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 block mt-0.5">{selectedBooking.medicalConsiderations}</span>
                              </p>
                            )}
                            {selectedBooking.additionalInstructions && (
                              <p className="text-organic-700 font-light">
                                <span className="font-semibold text-organic-900 block mb-0.5">Guest Directives:</span>
                                <span>{selectedBooking.additionalInstructions}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Apple Gift Card detailed verification credentials display */}
                      {selectedBooking.paymentMethod === "apple_gift_card" && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-indigo-500 tracking-wider block font-bold">Apple Gift Card Verification</span>
                          <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-200/50 space-y-2.5 text-xs">
                            <p className="flex justify-between">
                              <span className="text-organic-500">Card Value:</span>
                              <span className="font-bold text-organic-900">{selectedBooking.giftCardCurrency} {selectedBooking.giftCardValue}</span>
                            </p>
                            <p className="flex justify-between">
                              <span className="text-organic-500">Card Type:</span>
                              <span className="text-organic-850">{selectedBooking.giftCardType}</span>
                            </p>
                            <p className="flex justify-between">
                              <span className="text-organic-500">Purchase Date:</span>
                              <span className="text-organic-850 font-mono">{selectedBooking.giftCardPurchaseDate || "Not Provided"}</span>
                            </p>
                            
                            {/* Images grid inside details */}
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-indigo-100">
                              {selectedBooking.giftCardFrontUrl && (
                                <div className="space-y-1">
                                  <span className="text-[9px] text-organic-500 block uppercase font-mono">Front Image</span>
                                  <div className="relative aspect-video bg-white border border-indigo-200 rounded-lg overflow-hidden group">
                                    <img src={selectedBooking.giftCardFrontUrl} alt="Front Face" className="w-full h-full object-contain" />
                                    <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150">
                                      <button
                                        onClick={() => {
                                          setZoomReceiptUrl(selectedBooking.giftCardFrontUrl);
                                          setZoomScale(1);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Zoom Image"
                                      >
                                        <ZoomIn className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => downloadImage(selectedBooking.giftCardFrontUrl, `${selectedBooking.fullName}_gift_front.jpg`)}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Download Image"
                                      >
                                        <FileText className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {selectedBooking.giftCardBackUrl && (
                                <div className="space-y-1">
                                  <span className="text-[9px] text-organic-500 block uppercase font-mono">Back Image</span>
                                  <div className="relative aspect-video bg-white border border-indigo-200 rounded-lg overflow-hidden group">
                                    <img src={selectedBooking.giftCardBackUrl} alt="Back Face" className="w-full h-full object-contain" />
                                    <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150">
                                      <button
                                        onClick={() => {
                                          setZoomReceiptUrl(selectedBooking.giftCardBackUrl);
                                          setZoomScale(1);
                                        }}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Zoom Image"
                                      >
                                        <ZoomIn className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => downloadImage(selectedBooking.giftCardBackUrl, `${selectedBooking.fullName}_gift_back.jpg`)}
                                        className="p-1 bg-white hover:bg-neutral-100 rounded text-neutral-800 cursor-pointer"
                                        title="Download Image"
                                      >
                                        <FileText className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Internal notes textarea */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block font-bold">Internal Admin Notes</span>
                        <div className="space-y-2 bg-organic-50 p-3 rounded-xl border border-organic-200/50">
                          <textarea
                            value={internalNotesText}
                            onChange={(e) => setInternalNotesText(e.target.value)}
                            className="w-full bg-white border border-organic-200 rounded-lg p-2 text-[11px] text-organic-850 focus:outline-none focus:border-organic-600 font-mono"
                            rows={3}
                            placeholder="Add notes about claim voucher status, validation logs, phone transactions..."
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateInternalNotes(selectedBooking.id, internalNotesText)}
                            className="w-full bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-wider text-[10px] uppercase py-1.5 rounded-lg transition-all cursor-pointer"
                          >
                            Save Internal Notes
                          </button>
                        </div>
                      </div>

                      {selectedBooking.healthInformation && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Intake Symptoms / holding zones</span>
                          <p className="bg-organic-50 p-3 rounded-xl border border-organic-100 text-organic-600 leading-relaxed font-light text-[11px]">
                            {selectedBooking.healthInformation}
                          </p>
                        </div>
                      )}

                      {selectedBooking.notes && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block">Administrative & Payment Notes</span>
                          <p className="bg-organic-50 p-3 rounded-xl border border-organic-100 text-organic-600 font-mono text-[10px] leading-relaxed break-all">
                            {selectedBooking.notes}
                          </p>
                        </div>
                      )}
                        {/* Unified Somatic Settings & Status Management Panel */}
                    <div className="pt-4 border-t border-organic-100 space-y-4">
                      <span className="text-[10px] font-mono uppercase text-organic-400 tracking-wider block font-bold">
                        Somatic Settings & Status Management
                      </span>
                      
                      <div className="bg-[#FBFBFA] p-4 rounded-xl border border-organic-200/60 space-y-3.5 text-xs">
                        {/* Status Dropdown */}
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-organic-500 mb-1">
                            Booking / Verification Status
                          </label>
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            className="w-full bg-white border border-organic-200 rounded-lg p-2 text-xs font-serif text-organic-850 focus:outline-none focus:border-organic-600"
                            id="admin-edit-status"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Pending Verification">Pending Verification</option>
                            <option value="Payment Under Review">Payment Under Review</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Additional Information Required">Additional Information Required</option>
                            <option value="Approved">Approved</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>

                        {/* Assigned Therapist */}
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-organic-500 mb-1">
                            Assigned Therapist
                          </label>
                          <select
                            value={editTherapist}
                            onChange={(e) => setEditTherapist(e.target.value)}
                            className="w-full bg-white border border-organic-200 rounded-lg p-2 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                            id="admin-edit-therapist"
                          >
                            <option value="No Preference">No Preference</option>
                            <option value="Elena">Elena</option>
                            <option value="Marcus">Marcus</option>
                            <option value="Sophia">Sophia</option>
                            <option value="Julian">Julian</option>
                            <option value="Aidan">Aidan</option>
                            <option value="Elena (Owner)">Elena (Owner)</option>
                          </select>
                        </div>

                        {/* Date and Time row */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-wider text-organic-500 mb-1">
                              Appointment Date
                            </label>
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="w-full bg-white border border-organic-200 rounded-lg p-1.5 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                              id="admin-edit-date"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-wider text-organic-500 mb-1">
                              Appointment Time
                            </label>
                            <input
                              type="text"
                              value={editTime}
                              onChange={(e) => setEditTime(e.target.value)}
                              className="w-full bg-white border border-organic-200 rounded-lg p-1.5 text-xs text-organic-850 focus:outline-none focus:border-organic-600 font-mono"
                              placeholder="e.g. 02:00 PM"
                              id="admin-edit-time"
                            />
                          </div>
                        </div>

                        {/* Customer Correspondence Notes */}
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-organic-500 mb-1">
                            Customer Desk Message
                          </label>
                          <textarea
                            value={editCustomerNotes}
                            onChange={(e) => setEditCustomerNotes(e.target.value)}
                            className="w-full bg-white border border-organic-200 rounded-lg p-2 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                            rows={3}
                            placeholder="Type a message or dynamic instructions that will appear instantly on the user's dashboard..."
                            id="admin-edit-customernotes"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveChanges}
                          disabled={isSaving}
                          className="w-full bg-organic-800 hover:bg-organic-900 disabled:opacity-50 text-white font-bold tracking-wider text-[10px] uppercase py-2.5 rounded-lg transition-all cursor-pointer mt-1"
                          id="admin-save-settings-btn"
                        >
                          {isSaving ? "Saving Updates..." : "Save Settings & Sync"}
                        </button>
                      </div>
                    </div>                  </div>
                  </motion.div>
                ) : (
                  <div className="bg-organic-100/50 border border-organic-200 rounded-3xl p-8 text-center text-organic-450 text-xs font-light space-y-2">
                    <FileText className="h-8 w-8 text-organic-350 mx-auto" />
                    <p>Select a guest's intake row to preview detailed medical questionnaire answers, notes, country/city, and payment credentials.</p>
                  </div>
                )}
              </AnimatePresence>

              {/* Secure Event Stream Logger / Terminal */}
              <div className="bg-neutral-900 text-green-400 rounded-3xl p-5 border border-neutral-800 shadow-xl space-y-3 font-mono text-[10px] leading-relaxed">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <div className="flex items-center gap-1.5 text-green-300 font-bold">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>EVENT LOG STREAM</span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                </div>
                
                <div className="h-44 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-neutral-800 pr-1 select-text">
                  {logs.map((log, lIdx) => (
                    <div key={lIdx} className="text-neutral-300">
                      <span className="text-green-500">&gt;</span> {log}
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </motion.div>
      )}

      {/* 3. LIGHTBOX MODAL TO ZOOM VERIFY BASE64 SCREENSHOTS */}
      <AnimatePresence>
        {zoomReceiptUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomReceiptUrl(null)}
            className="fixed inset-0 z-50 bg-neutral-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 cursor-zoom-out"
          >
            <div 
              className="relative max-w-2xl max-h-[80vh] overflow-auto bg-neutral-900 border border-neutral-800 rounded-2xl p-2 cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button
                  onClick={() => setZoomScale(prev => Math.min(prev + 0.25, 3))}
                  className="bg-neutral-800/80 hover:bg-neutral-700 text-white p-2 rounded-full shadow-lg cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoomScale(prev => Math.max(prev - 0.25, 0.5))}
                  className="bg-neutral-800/80 hover:bg-neutral-700 text-white p-2 rounded-full shadow-lg cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoomReceiptUrl(null)}
                  className="bg-red-600/90 hover:bg-red-750 text-white p-2 rounded-full shadow-lg cursor-pointer"
                  title="Close Lightbox"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              </div>

              {/* High-def photo */}
              <div className="overflow-auto max-h-[70vh]">
                <img
                  src={zoomReceiptUrl}
                  alt="High Definition Payment Receipt Audit"
                  className="mx-auto object-contain transition-transform duration-100"
                  style={{ transform: `scale(${zoomScale})` }}
                />
              </div>

              <div className="p-4 border-t border-neutral-800 text-center text-xs text-neutral-400 font-mono uppercase tracking-wider">
                PAYMENT RECEIPT MANUAL VERIFICATION SCREENSHOT
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
