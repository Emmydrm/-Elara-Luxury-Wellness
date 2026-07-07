import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, Clock, User, Mail, Phone, MapPin, Sparkles, FileText, 
  ChevronRight, ChevronLeft, CreditCard, Gift, Landmark, CheckCircle2, 
  Upload, X, Clipboard, ArrowRight, RefreshCw, Activity, ShieldAlert, Printer
} from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS, Service } from "../types";

interface BookingWizardProps {
  initialServiceId?: string;
  onSuccessClose: () => void;
}

export default function BookingWizard({ initialServiceId, onSuccessClose }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State - Contact & Booking
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("United States");
  const [city, setCity] = useState("");
  const [serviceSelected, setServiceSelected] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [healthInformation, setHealthInformation] = useState("");
  const [notes, setNotes] = useState("");

  // Premium Special Requests Form
  const [therapist, setTherapist] = useState("No Preference");
  const [treatmentStyle, setTreatmentStyle] = useState("No Preference");
  const [pressureLevel, setPressureLevel] = useState("Medium");
  const [areasOfAttention, setAreasOfAttention] = useState("");
  const [medicalConsiderations, setMedicalConsiderations] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [customizationOptions, setCustomizationOptions] = useState<string[]>([]);
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<"apple_gift_card" | "crypto">("apple_gift_card");
  const [giftCardCode, setGiftCardCode] = useState("");
  const [cryptoTxHash, setCryptoTxHash] = useState("");
  const [copiedText, setCopiedText] = useState(false);

  // Apple Gift Card detailed state variables
  const [giftCardValue, setGiftCardValue] = useState("");
  const [giftCardCurrency, setGiftCardCurrency] = useState("USD");
  const [giftCardType, setGiftCardType] = useState("Physical");
  const [giftCardPurchaseDate, setGiftCardPurchaseDate] = useState("");
  
  // Apple Gift Card image uploads
  const [giftCardFrontFile, setGiftCardFrontFile] = useState<{ name: string; type: string; base64: string } | null>(null);
  const [giftCardBackFile, setGiftCardBackFile] = useState<{ name: string; type: string; base64: string } | null>(null);
  
  // Upload & compression progress indicators (simulated beautifully)
  const [frontUploadProgress, setFrontUploadProgress] = useState<number | null>(null);
  const [backUploadProgress, setBackUploadProgress] = useState<number | null>(null);
  const [receiptUploadProgress, setReceiptUploadProgress] = useState<number | null>(null);

  // File Upload State
  const [fileObject, setFileObject] = useState<{ name: string; type: string; base64: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Success State
  const [successBooking, setSuccessBooking] = useState<any>(null);

  // Helper function to compress images using HTML5 Canvas on client side
  const compressImage = (base64Str: string, maxWidth = 500, maxHeight = 500, quality = 0.65): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", quality));
          } else {
            resolve(base64Str);
          }
        } catch (err) {
          console.error("[compressImage] Error in image compression onload callback. Falling back to original string:", err);
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  // Process selected files with progress indicators and compression (Max Width/Height: 500px, Quality: 0.65)
  const validateAndProcessFile = (file: File, type: "front" | "back" | "receipt") => {
    console.log(`[FileUpload] Started validation for ${type} image:`, { name: file.name, type: file.type, size: file.size });
    
    // Validate file extension and MIME type
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const validExts = ["jpg", "jpeg", "png", "webp"];
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    
    if (!validTypes.includes(file.type) && (!fileExt || !validExts.includes(fileExt))) {
      const formatError = `Unsupported file format: ${file.type || "unknown"}. Please upload a JPG, JPEG, PNG, or WEBP image.`;
      console.error(`[FileUpload] Error: ${formatError}`);
      setError(formatError);
      return;
    }
    
    // 10MB file limit validation
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      const sizeError = `File size (${(file.size / (1024 * 1024)).toFixed(2)}MB) exceeds the 10MB limit. Please upload a smaller image.`;
      console.error(`[FileUpload] Error: ${sizeError}`);
      setError(sizeError);
      return;
    }
    
    const setProgress = type === "front" 
      ? setFrontUploadProgress 
      : type === "back" 
        ? setBackUploadProgress 
        : setReceiptUploadProgress;

    setProgress(15);
    console.log(`[FileUpload] File is valid. Reading file contents into memory...`);
    
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 35) + 15;
        setProgress(percent);
        console.log(`[FileUpload] FileReader loading progress for ${type}: ${percent}%`);
      }
    };
    
    reader.onloadend = async () => {
      try {
        console.log(`[FileUpload] FileReader finished loading ${type} image. Initiating client-side compression to 500x500 (Quality: 0.65)...`);
        const base64Data = reader.result as string;
        setProgress(60);
        
        // Compress image to Max Width/Height: 500px, Quality: 0.65
        const compressedBase64 = await compressImage(base64Data, 500, 500, 0.65);
        setProgress(100);
        console.log(`[FileUpload] Client-side compression completed for ${type} image.`);
        
        const fileObj = {
          name: file.name,
          type: "image/jpeg",
          base64: compressedBase64
        };
        
        if (type === "front") {
          setGiftCardFrontFile(fileObj);
        } else if (type === "back") {
          setGiftCardBackFile(fileObj);
        } else {
          setFileObject(fileObj);
        }
        
        setTimeout(() => setProgress(null), 600);
        setError(null);
        console.log(`[FileUpload] ${type.toUpperCase()} image successfully prepared and compressed in client state.`);
      } catch (err: any) {
        console.error(`[FileUpload] Image processing/compression failed:`, err);
        setError(`Error processing and compressing the ${type} image. Please try again with another image.`);
        setProgress(null);
      }
    };
    
    reader.onerror = (err) => {
      console.error(`[FileUpload] FileReader failed for ${type}:`, err);
      setError(`Network/file read error: Failed to load ${type} image.`);
      setProgress(null);
    };

    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (initialServiceId) {
      if (initialServiceId === "customized-plan") {
        setServiceSelected("Customized Treatment Plan");
      } else {
        const s = AVAILABLE_SERVICES.find((serv) => serv.id === initialServiceId) || 
                  SPECIAL_TREATMENTS.find((serv) => serv.id === initialServiceId);
        if (s) {
          setServiceSelected(s.name);
        }
      }
    } else if (AVAILABLE_SERVICES.length > 0) {
      setServiceSelected(AVAILABLE_SERVICES[0].name);
    }
  }, [initialServiceId]);

  // Selected Service Details
  const selectedServiceObj = AVAILABLE_SERVICES.find(s => s.name === serviceSelected) || 
                              SPECIAL_TREATMENTS.find(s => s.name === serviceSelected);
  
  const servicePrice = serviceSelected === "Customized Treatment Plan" ? 160 : (selectedServiceObj?.price || 110);
  const serviceDuration = serviceSelected === "Customized Treatment Plan" ? "90 Minutes" : (selectedServiceObj?.duration || "60 Minutes");

  useEffect(() => {
    if (servicePrice) {
      setGiftCardValue(servicePrice.toString());
    }
  }, [servicePrice]);

  // Copy helper
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Base64 file converter and compressor
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0], "receipt");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0], "receipt");
    }
  };

  const validateStep1 = () => {
    if (!fullName || !email || !phone || !city || !serviceSelected || !appointmentDate || !appointmentTime) {
      setError("Please complete all required contact, ceremony selection, and calendar slot fields.");
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    if (serviceSelected === "Customized Treatment Plan" && customizationOptions.length === 0) {
      setError("Please select at least one therapy goal for your Customized Treatment Plan.");
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep3 = () => {
    if (paymentMethod === "apple_gift_card" && !giftCardCode) {
      setError("Please input your 15-character Apple Gift Card code.");
      return false;
    }
    if (paymentMethod === "crypto" && !cryptoTxHash) {
      setError("Please input your Cryptocurrency transaction hash / TXID.");
      return false;
    }
    setError(null);
    return true;
  };

  const toggleCustomOption = (option: string) => {
    setCustomizationOptions(prev => 
      prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
    );
  };

  const handleSubmit = async () => {
    // Basic validation of required wizard fields
    if (!fullName || !fullName.trim()) {
      setError("Please complete your Full Name on Step 2 before submitting.");
      return;
    }
    if (!email || !email.trim()) {
      setError("Please complete your Email Address on Step 2 before submitting.");
      return;
    }
    if (!phone || !phone.trim()) {
      setError("Please complete your Phone Number on Step 2 before submitting.");
      return;
    }
    if (!serviceSelected) {
      setError("Please select a Service on Step 1 before submitting.");
      return;
    }

    if (paymentMethod === "apple_gift_card") {
      if (!giftCardValue || isNaN(Number(giftCardValue)) || Number(giftCardValue) <= 0) {
        setError("Please enter a valid gift card value.");
        return;
      }
      if (!giftCardCurrency) {
        setError("Please select your gift card currency.");
        return;
      }
      if (!giftCardType) {
        setError("Please select your gift card type.");
        return;
      }
      if (!giftCardFrontFile && !giftCardBackFile) {
        setError("At least one gift card image (Front or Back) is required for payment verification.");
        return;
      }
    } else {
      if (!fileObject) {
        setError("Please upload a picture or screenshot of your payment receipt.");
        return;
      }
    }

    setLoading(true);
    setError(null);

    const bookingPayload = {
      fullName,
      email,
      phone,
      country,
      city,
      serviceSelected,
      appointmentDate,
      appointmentTime,
      healthInformation,
      notes: notes + (paymentMethod === "apple_gift_card" 
        ? `\nClaim Code: ${giftCardCode}\nCard Value: ${giftCardCurrency} ${giftCardValue}\nCard Type: ${giftCardType}\nPurchase Date: ${giftCardPurchaseDate || 'N/A'}` 
        : `\nTxID: ${cryptoTxHash}`),
      paymentMethod,
      receiptFile: paymentMethod === "crypto" ? fileObject : undefined,
      
      // Apple Gift Card detailed fields
      giftCardValue: paymentMethod === "apple_gift_card" ? Number(giftCardValue) : undefined,
      giftCardCurrency: paymentMethod === "apple_gift_card" ? giftCardCurrency : undefined,
      giftCardType: paymentMethod === "apple_gift_card" ? giftCardType : undefined,
      giftCardPurchaseDate: paymentMethod === "apple_gift_card" ? giftCardPurchaseDate : undefined,
      giftCardFrontFile: paymentMethod === "apple_gift_card" ? giftCardFrontFile : undefined,
      giftCardBackFile: paymentMethod === "apple_gift_card" ? giftCardBackFile : undefined,
      
      // Premium fields
      therapist,
      treatmentStyle,
      pressureLevel,
      areasOfAttention,
      medicalConsiderations,
      additionalInstructions,
      customizationOptions
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit booking request.");
      }

      setSuccessBooking(data.booking);
      setStep(5); // Now Step 5 is Success screen
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const customPlanGoals = [
    "Relaxation",
    "Stress Relief",
    "Muscle Recovery",
    "Pain Management",
    "Wellness Maintenance",
    "Sports Recovery",
    "Sleep Improvement",
    "Customized Treatment Plan"
  ];

  const therapists = [
    { name: "No Preference", desc: "Assign best available therapist for selection" },
    { name: "Elena Rostova", desc: "Master Somatic Therapist — 12+ yrs experience" },
    { name: "Marcus Sterling", desc: "Deep Tissue & Sports Recovery Specialist" },
    { name: "Clara Vance", desc: "Aromatherapy & Rhythmic Cranial Specialist" }
  ];

  const treatmentStyles = [
    { name: "No Preference", desc: "Intuitive blending based on muscle demand" },
    { name: "Slow & Grounded", desc: "Long, restorative flows to calm the nervous system" },
    { name: "Dynamic & Clinical", desc: "Focused posture releases and athletic recovery stretching" },
    { name: "Light & Flowing", desc: "Rhythmic and delicate touch for deep mind deceleration" }
  ];

  const pressureLevels = ["Light", "Medium", "Deep", "Variable (Custom)"];

  return (
    <div className="bg-white rounded-3xl border border-organic-200 overflow-hidden shadow-2xl max-w-3xl mx-auto">
      {/* Progress Header */}
      <div className="bg-organic-800 text-white p-6 sm:p-8 relative">
        <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/5 filter blur-xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-organic-300">Intake Process</span>
            <h2 className="font-serif text-3xl font-light">Schedule Ritual</h2>
          </div>
          {step <= 4 && (
            <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs font-mono tracking-widest text-organic-200 uppercase">
              <span className={step === 1 ? "text-white font-bold" : "opacity-40"}>01. Intake</span>
              <span>/</span>
              <span className={step === 2 ? "text-white font-bold" : "opacity-40"}>02. Customization</span>
              <span>/</span>
              <span className={step === 3 ? "text-white font-bold" : "opacity-40"}>03. Deposit</span>
              <span>/</span>
              <span className={step === 4 ? "text-white font-bold" : "opacity-40"}>04. Receipt</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs border border-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sans">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
            {step === 4 && (
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold font-mono px-3.5 py-1.5 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm hover:shadow transition-all"
              >
                <RefreshCw className="h-3 w-3 animate-pulse" />
                Retry Submission
              </button>
            )}
          </div>
        )}

        {/* STEP 1: CONTACT AND APPOINTMENT INTAKE */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="border-b border-organic-100 pb-4">
              <h3 className="font-serif text-2xl font-light text-organic-800">Somatic Intake & Schedule</h3>
              <p className="text-xs text-organic-500 font-light mt-1">Specify your contact details, select your therapy ceremony, and pick your preferred calendar slot.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sans">
              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                    placeholder="Your legal full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                    placeholder="+1 (201) 744 1637"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  City & State <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                    placeholder="e.g. New York, NY"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Country
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                >
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Europe">Europe</option>
                  <option value="Australia">Australia</option>
                  <option value="Asia">Asia</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Healing Ritual Ceremony <span className="text-red-500">*</span>
                </label>
                <select
                  value={serviceSelected}
                  onChange={(e) => setServiceSelected(e.target.value)}
                  className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                >
                  <optgroup label="VIP Special Treatments & Packages">
                    {SPECIAL_TREATMENTS.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.duration} — ${s.price})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Massage Therapy Services">
                    {AVAILABLE_SERVICES.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.duration} — ${s.price})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Custom Plan Configuration">
                    <option value="Customized Treatment Plan">
                      Customized Treatment Plan (90 Min — $160)
                    </option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Preferred Appointment Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <input
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  Preferred Appointment Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-organic-400" />
                  <select
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl pl-10 pr-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all"
                  >
                    <option value="">Select Time Window</option>
                    <option value="08:00 AM">08:00 AM — Morning Quiet</option>
                    <option value="10:00 AM">10:00 AM — Solar Light</option>
                    <option value="12:00 PM">12:00 PM — Midday Centered</option>
                    <option value="02:30 PM">02:30 PM — Afternoon Rest</option>
                    <option value="04:30 PM">04:30 PM — Golden Hour</option>
                    <option value="06:30 PM">06:30 PM — Evening Twilight</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4 sans">
              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  General Health History Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={healthInformation}
                  onChange={(e) => setHealthInformation(e.target.value)}
                  className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all resize-none"
                  placeholder="Specify any high blood pressure, physical fractures, pregnancy, muscle adhesions, or general health disclosures..."
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) {
                    setStep(2);
                  }
                }}
                className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-sm transition-all"
              >
                Continue to Options
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: TREATMENT CUSTOMIZATION & SPECIAL REQUESTS */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="border-b border-organic-100 pb-4">
              <h3 className="font-serif text-2xl font-light text-organic-800">Customize Treatment Experience</h3>
              <p className="text-xs text-organic-500 font-light mt-1">Refine your session with special requests to craft a personalized high-end somatic therapy ritual.</p>
            </div>

            {/* DYNAMICIZED: Personalized Treatment Plan goals display if "Customized Treatment Plan" is selected */}
            {serviceSelected === "Customized Treatment Plan" && (
              <div className="bg-organic-50 p-5 rounded-2xl border border-organic-200/60 space-y-4 sans">
                <div className="flex items-center gap-2 text-organic-800">
                  <Sparkles className="h-5 w-5 text-organic-600" />
                  <h4 className="font-serif text-lg font-semibold">Select Therapy Pillars & Goals</h4>
                </div>
                <p className="text-xs text-organic-600 font-light">Choose one or more wellness domains to dynamically structure your custom treatment program:</p>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {customPlanGoals.map((goal) => {
                    const isSelected = customizationOptions.includes(goal);
                    return (
                      <button
                        type="button"
                        key={goal}
                        onClick={() => toggleCustomOption(goal)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected 
                            ? "border-organic-600 bg-organic-100/40 text-organic-900 font-medium shadow-sm"
                            : "border-organic-200 bg-white hover:border-organic-350 text-organic-650"
                        }`}
                      >
                        <span className="text-xs">{goal}</span>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? "border-organic-600 bg-organic-600 text-white" : "border-organic-300 bg-white"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* General Special Requests Form */}
            <div className="space-y-6 sans text-xs">
              
              {/* Preferred Therapist & Style row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Preferred Therapist</label>
                  <select
                    value={therapist}
                    onChange={(e) => setTherapist(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                  >
                    {therapists.map((t) => (
                      <option key={t.name} value={t.name}>{t.name} — {t.desc}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Preferred Treatment Style</label>
                  <select
                    value={treatmentStyle}
                    onChange={(e) => setTreatmentStyle(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                  >
                    {treatmentStyles.map((s) => (
                      <option key={s.name} value={s.name}>{s.name} — {s.desc}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preferred Pressure Level */}
              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-3">Preferred Pressure Level</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {pressureLevels.map((p) => {
                    const isSelected = pressureLevel === p;
                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setPressureLevel(p)}
                        className={`py-3.5 px-2 rounded-xl border text-center font-bold tracking-wider text-[10px] uppercase transition-all cursor-pointer ${
                          isSelected 
                            ? "border-organic-600 bg-organic-800 text-white ring-1 ring-organic-650"
                            : "border-organic-200 bg-white hover:border-organic-350 text-organic-600"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deep custom questionnaire inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Areas Requiring Attention</label>
                  <textarea
                    rows={2}
                    value={areasOfAttention}
                    onChange={(e) => setAreasOfAttention(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 resize-none"
                    placeholder="e.g. Lower back stiffness, left shoulder blades knot, tension headaches..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Medical Considerations / Allergies</label>
                  <textarea
                    rows={2}
                    value={medicalConsiderations}
                    onChange={(e) => setMedicalConsiderations(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 resize-none"
                    placeholder="e.g. Nut allergies (oil check), sensitive skin, surgical scar areas..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Additional Instructions</label>
                <textarea
                  rows={2}
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 resize-none"
                  placeholder="e.g. Please leave room cold, extra linen weights, minimal conversation during massage..."
                />
              </div>

            </div>

            <div className="flex justify-between items-center pt-4 border-t border-organic-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-organic-600 hover:text-organic-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) {
                    setStep(3);
                  }
                }}
                className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-sm transition-all"
              >
                Continue to Payment
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT TYPE SELECTION & DETAIL VIEW */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="border-b border-organic-100 pb-4 flex justify-between items-end">
              <div>
                <h3 className="font-serif text-2xl font-light text-organic-800">Verify Payment</h3>
                <p className="text-xs text-organic-500 font-light mt-1">To finalize scheduling, please deposit the exact treatment balance using secure vouchers or cryptocurrency.</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-widest text-organic-450 block">Ceremony Total</span>
                <span className="font-serif text-2xl font-bold text-organic-600">${servicePrice}</span>
              </div>
            </div>

            {/* Select Buttons */}
            <div className="grid grid-cols-2 gap-4 sans">
              <button
                type="button"
                onClick={() => { setPaymentMethod("apple_gift_card"); setError(null); }}
                className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between h-36 cursor-pointer ${
                  paymentMethod === "apple_gift_card"
                    ? "border-organic-600 bg-organic-100/40 text-organic-800 ring-1 ring-organic-600"
                    : "border-organic-200 hover:border-organic-350 text-organic-500 bg-white"
                }`}
              >
                <div className="bg-white p-2.5 rounded-xl border border-organic-200 w-11 h-11 flex items-center justify-center">
                  <Gift className="h-5 w-5 text-organic-600" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">Apple Gift Card</h4>
                  <p className="text-[10px] font-light mt-0.5 opacity-80">Instant retail codes</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { setPaymentMethod("crypto"); setError(null); }}
                className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between h-36 cursor-pointer ${
                  paymentMethod === "crypto"
                    ? "border-organic-600 bg-organic-100/40 text-organic-800 ring-1 ring-organic-600"
                    : "border-organic-200 hover:border-organic-350 text-organic-500 bg-white"
                }`}
              >
                <div className="bg-white p-2.5 rounded-xl border border-organic-200 w-11 h-11 flex items-center justify-center">
                  <Landmark className="h-5 w-5 text-organic-600" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">Cryptocurrency</h4>
                  <p className="text-[10px] font-light mt-0.5 opacity-80">BTC/ETH Direct</p>
                </div>
              </button>
            </div>

            {/* Render selected channel instructions */}
            <AnimatePresence mode="wait">
              {paymentMethod === "apple_gift_card" ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-organic-50 p-6 rounded-2xl border border-organic-200 space-y-4 sans text-xs"
                >
                  <h4 className="font-serif text-lg font-semibold text-organic-800">Apple Gift Card Instructions</h4>
                  <ul className="space-y-2 text-organic-600 list-disc list-inside font-light leading-relaxed">
                    <li>Purchase an official Apple Gift Card online or at any local retail partner (Target, Amazon, Best Buy).</li>
                    <li>Ensure the loaded voucher balance matches or exceeds your ritual ceremony price of <strong className="text-organic-800">${servicePrice} USD</strong>.</li>
                    <li>Enter your 15-character physical or digital gift card claim code below.</li>
                  </ul>

                  <div className="pt-2">
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-1.5">
                      Apple Gift Card Claim Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={giftCardCode}
                      onChange={(e) => setGiftCardCode(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 font-mono"
                      placeholder="e.g. XXXXXXXXXXXXXXX (15 Characters)"
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-organic-50 p-6 rounded-2xl border border-organic-200 space-y-4 sans text-xs"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-serif text-lg font-semibold text-organic-800">Cryptocurrency Address</h4>
                    <span className="text-[10px] font-mono tracking-wider uppercase bg-organic-200 text-organic-700 px-2 py-0.5 rounded">Secure Wallets</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* Wallet QR and Address copy */}
                    <div className="md:col-span-8 space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-organic-500">Bitcoin Address (BTC)</span>
                          <button
                            type="button"
                            onClick={() => handleCopy("bc1q7y7r8f9e6d4c3b2a1a0s9d8f7g6h5j4k3l2")}
                            className="text-organic-600 hover:text-organic-800 flex items-center gap-1 font-semibold text-[10px] uppercase cursor-pointer"
                          >
                            <Clipboard className="h-3 w-3" /> {copiedText ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <div className="p-3 bg-white border border-organic-200 rounded-lg text-[10px] font-mono text-organic-700 break-all select-all">
                          bc1q7y7r8f9e6d4c3b2a1a0s9d8f7g6h5j4k3l2
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-organic-500">Ethereum Address (ETH)</span>
                          <button
                            type="button"
                            onClick={() => handleCopy("0x71C7656EC7ab88b098defB751B7401B5f6d8976F")}
                            className="text-organic-600 hover:text-organic-800 flex items-center gap-1 font-semibold text-[10px] uppercase cursor-pointer"
                          >
                            <Clipboard className="h-3 w-3" /> {copiedText ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <div className="p-3 bg-white border border-organic-200 rounded-lg text-[10px] font-mono text-organic-700 break-all select-all">
                          0x71C7656EC7ab88b098defB751B7401B5f6d8976F
                        </div>
                      </div>
                    </div>

                    {/* QR Code Graphic Placeholder */}
                    <div className="md:col-span-4 flex justify-center flex-col items-center">
                      <div className="w-24 h-24 bg-white p-1 border border-organic-200 rounded-lg shadow-inner flex items-center justify-center relative">
                        <img
                          src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=bc1q7y7r8f9e6d4c3b2a1a0s9d8f7g6h5j4k3l2"
                          alt="Crypto Wallet QR"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[9px] font-mono text-organic-450 mt-1 uppercase tracking-wider">Scan Wallet QR</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-1.5">
                      Transaction Hash / TXID / Sender Wallet Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={cryptoTxHash}
                      onChange={(e) => setCryptoTxHash(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 font-mono"
                      placeholder="e.g. 0xabcdef0123456789... or Sender Wallet Address"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between items-center pt-4 border-t border-organic-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-organic-600 hover:text-organic-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep3()) {
                    setStep(4);
                  }
                }}
                className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-sm transition-all"
              >
                Proceed to Receipt
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: FILE RECEIPT UPLOADER AND CONFIRMATION */}
        {step === 4 && (
          <div className="space-y-6">
            {paymentMethod === "crypto" ? (
              <div className="space-y-6">
                <div className="border-b border-organic-100 pb-4">
                  <h3 className="font-serif text-2xl font-light text-organic-800">Upload Payment Receipt</h3>
                  <p className="text-xs text-organic-500 font-light mt-1">To ensure fast confirmation, please upload a picture or screenshot verifying your wallet transaction.</p>
                </div>

                {/* Drag & Drop Zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center space-y-4 cursor-pointer ${
                    dragActive ? "border-organic-600 bg-organic-100/40" : "border-organic-200 bg-organic-50/50 hover:bg-organic-50"
                  }`}
                >
                  <input
                    type="file"
                    id="receipt-file-uploader"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  
                  {fileObject ? (
                    <div className="space-y-4 w-full max-w-xs">
                       <div className="relative aspect-video rounded-xl border border-organic-200 overflow-hidden bg-white shadow-md mx-auto">
                        <img
                          src={fileObject.base64}
                          alt="Uploaded receipt preview"
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setFileObject(null)}
                          className="absolute top-2 right-2 bg-organic-800/80 hover:bg-organic-900 text-white p-1 rounded-full shadow-md cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="text-xs sans font-light">
                        <p className="text-organic-800 font-medium truncate">{fileObject.name}</p>
                        <p className="text-organic-400 mt-0.5">Image file loaded correctly</p>
                      </div>
                    </div>
                  ) : (
                    <label htmlFor="receipt-file-uploader" className="w-full cursor-pointer flex flex-col items-center">
                      {receiptUploadProgress !== null ? (
                        <div className="space-y-2">
                          <RefreshCw className="h-6 w-6 animate-spin text-organic-600 mx-auto" />
                          <span className="text-[10px] font-mono font-bold text-organic-700 block">{receiptUploadProgress}% Processing...</span>
                        </div>
                      ) : (
                        <>
                          <div className="w-16 h-16 rounded-full bg-organic-100 text-organic-600 border border-organic-200/50 flex items-center justify-center mb-3">
                            <Upload className="h-6 w-6" />
                          </div>
                          <h4 className="font-serif text-lg font-semibold text-organic-800">Drag & Drop Receipt</h4>
                          <p className="text-[11px] text-organic-450 sans font-light max-w-sm mt-1 leading-relaxed">
                            Or <span className="text-organic-600 font-semibold underline">browse local files</span>. Supports .png, .jpg, and .jpeg screenshots up to 10MB.
                          </p>
                        </>
                      )}
                    </label>
                  )}
                </div>

                {/* Warnings and policies */}
                <div className="bg-organic-100 p-4 rounded-xl text-[11px] text-organic-600 leading-relaxed font-light sans border border-organic-200/50">
                  <span className="font-semibold text-organic-800 uppercase tracking-wider block mb-1">Administrative Note</span>
                  Our scheduling desk operates daily from 8:00 AM to 8:00 PM. Uploaded transaction receipt logs are reviewed and finalized within 1 to 2 hours. A scheduled notification slip will follow via your email.
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-organic-100">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="text-organic-600 hover:text-organic-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={loading || !fileObject || receiptUploadProgress !== null}
                    onClick={handleSubmit}
                    className="bg-organic-600 hover:bg-organic-700 disabled:bg-organic-400 disabled:cursor-not-allowed text-white font-bold tracking-widest text-xs uppercase px-10 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-sm transition-all animate-pulse"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Intake Form
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border-b border-organic-100 pb-4">
                  <h3 className="font-serif text-2xl font-light text-organic-800">Apple Gift Card Verification</h3>
                  <p className="text-xs text-organic-500 font-light mt-1">Please fill in your gift card credentials and upload high-resolution images of the physical card or digital voucher to initiate verification.</p>
                </div>

                {/* Card information inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-organic-50 p-5 rounded-2xl border border-organic-200/50 sans text-xs">
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Card Value (Balance) <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3.5 text-organic-400 font-bold">{giftCardCurrency === "EUR" ? "€" : giftCardCurrency === "GBP" ? "£" : "$"}</span>
                      <input
                        type="number"
                        min="1"
                        required
                        value={giftCardValue}
                        onChange={(e) => setGiftCardValue(e.target.value)}
                        className="w-full bg-white border border-organic-200 rounded-xl pl-8 pr-4 py-3 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                        placeholder="e.g. 150"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Card Currency <span className="text-red-500">*</span></label>
                    <select
                      value={giftCardCurrency}
                      onChange={(e) => setGiftCardCurrency(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                    >
                      <option value="USD">USD — US Dollar</option>
                      <option value="EUR">EUR — Euro</option>
                      <option value="GBP">GBP — British Pound</option>
                      <option value="CAD">CAD — Canadian Dollar</option>
                      <option value="AUD">AUD — Australian Dollar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Card Type <span className="text-red-500">*</span></label>
                    <select
                      value={giftCardType}
                      onChange={(e) => setGiftCardType(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-850 focus:outline-none focus:border-organic-600"
                    >
                      <option value="Physical">Physical Card (Scratched Back)</option>
                      <option value="Digital">Digital / E-Gift Card (Email Voucher)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Purchase Date (Optional)</label>
                    <input
                      type="date"
                      value={giftCardPurchaseDate}
                      onChange={(e) => setGiftCardPurchaseDate(e.target.value)}
                      className="w-full bg-white border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-850 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Dual Image Uploaders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sans text-xs">
                  {/* FRONT IMAGE UPLOADER */}
                  <div className="border border-organic-200 rounded-2xl p-4 bg-white flex flex-col justify-between space-y-3 shadow-sm">
                    <div>
                      <h4 className="font-semibold text-organic-800 text-xs flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-organic-600" />
                        Front Image of Gift Card <span className="text-red-500">*</span>
                      </h4>
                      <p className="text-[10px] text-organic-400 mt-0.5 leading-relaxed">Required. Showing card face clearly.</p>
                    </div>

                    {giftCardFrontFile ? (
                      <div className="relative aspect-video rounded-lg border border-organic-200 overflow-hidden bg-organic-50 flex items-center justify-center">
                        <img src={giftCardFrontFile.base64} alt="Front Card Preview" className="w-full h-full object-contain" />
                        <button
                          type="button"
                          onClick={() => setGiftCardFrontFile(null)}
                          className="absolute top-1.5 right-1.5 bg-neutral-900/80 hover:bg-neutral-950 text-white p-1 rounded-full shadow-md cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative border-2 border-dashed border-organic-200 hover:border-organic-350 rounded-xl p-4 text-center cursor-pointer bg-organic-50/30 flex flex-col items-center justify-center aspect-video">
                        <input
                          type="file"
                          id="gift-front-uploader"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              validateAndProcessFile(e.target.files[0], "front");
                            }
                          }}
                        />
                        <label htmlFor="gift-front-uploader" className="cursor-pointer flex flex-col items-center">
                          {frontUploadProgress !== null ? (
                            <div className="space-y-2">
                              <RefreshCw className="h-6 w-6 animate-spin text-organic-600 mx-auto" />
                              <span className="text-[10px] font-mono font-bold text-organic-700 block">{frontUploadProgress}% Processing...</span>
                            </div>
                          ) : (
                            <>
                              <Upload className="h-5 w-5 text-organic-450 mb-1" />
                              <span className="text-[11px] font-medium text-organic-700">Choose Front Photo</span>
                              <span className="text-[9px] text-organic-400 block mt-0.5">JPG, JPEG, PNG, WEBP (Max 10MB)</span>
                            </>
                          )}
                        </label>
                      </div>
                    )}
                  </div>

                  {/* BACK IMAGE UPLOADER */}
                  <div className="border border-organic-200 rounded-2xl p-4 bg-white flex flex-col justify-between space-y-3 shadow-sm">
                    <div>
                      <h4 className="font-semibold text-organic-800 text-xs flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-organic-400" />
                        Back Image of Gift Card (if applicable)
                      </h4>
                      <p className="text-[10px] text-organic-400 mt-0.5 leading-relaxed">Optional. Recommended for physical scratched cards.</p>
                    </div>

                    {giftCardBackFile ? (
                      <div className="relative aspect-video rounded-lg border border-organic-200 overflow-hidden bg-organic-50 flex items-center justify-center">
                        <img src={giftCardBackFile.base64} alt="Back Card Preview" className="w-full h-full object-contain" />
                        <button
                          type="button"
                          onClick={() => setGiftCardBackFile(null)}
                          className="absolute top-1.5 right-1.5 bg-neutral-900/80 hover:bg-neutral-950 text-white p-1 rounded-full shadow-md cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative border-2 border-dashed border-organic-200 hover:border-organic-350 rounded-xl p-4 text-center cursor-pointer bg-organic-50/30 flex flex-col items-center justify-center aspect-video">
                        <input
                          type="file"
                          id="gift-back-uploader"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              validateAndProcessFile(e.target.files[0], "back");
                            }
                          }}
                        />
                        <label htmlFor="gift-back-uploader" className="cursor-pointer flex flex-col items-center">
                          {backUploadProgress !== null ? (
                            <div className="space-y-2">
                              <RefreshCw className="h-6 w-6 animate-spin text-organic-600 mx-auto" />
                              <span className="text-[10px] font-mono font-bold text-organic-700 block">{backUploadProgress}% Processing...</span>
                            </div>
                          ) : (
                            <>
                              <Upload className="h-5 w-5 text-organic-450 mb-1" />
                              <span className="text-[11px] font-medium text-organic-700">Choose Back Photo</span>
                              <span className="text-[9px] text-organic-400 block mt-0.5">JPG, JPEG, PNG, WEBP (Max 10MB)</span>
                            </>
                          )}
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submissions Review Summary Card */}
                <div className="bg-organic-100 p-5 rounded-2xl border border-organic-200/65 sans text-xs space-y-3 shadow-inner">
                  <h4 className="font-semibold text-organic-800 text-xs uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-organic-600" />
                    Review Submitted Verification Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 font-light text-organic-750">
                    <p><strong>Customer Name:</strong> {fullName}</p>
                    <p><strong>Selected Ceremony:</strong> {serviceSelected}</p>
                    <p><strong>Contact Email:</strong> {email}</p>
                    <p><strong>Contact Phone:</strong> {phone}</p>
                    <p><strong>Apple Voucher Code:</strong> <span className="font-mono text-organic-900 bg-white px-1.5 py-0.5 rounded border border-organic-200">{giftCardCode}</span></p>
                    <p><strong>Card Value:</strong> <span className="font-semibold text-organic-900">{giftCardCurrency} {giftCardValue}</span></p>
                    <p><strong>Card Type:</strong> {giftCardType}</p>
                    <p><strong>Purchase Date:</strong> {giftCardPurchaseDate || "Not Provided"}</p>
                  </div>
                  <p className="text-[10px] text-organic-500 font-light italic leading-relaxed pt-1.5 border-t border-organic-200/50">
                    Please confirm that all fields are correct. Your gift card front image is fully loaded. Tap the verification button below to initiate manual security verification.
                  </p>
                </div>

                {/* Control Action Buttons */}
                <div className="flex justify-between items-center pt-4 border-t border-organic-100">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="text-organic-600 hover:text-organic-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={loading || (!giftCardFrontFile && !giftCardBackFile) || frontUploadProgress !== null || backUploadProgress !== null}
                    onClick={handleSubmit}
                    className="bg-organic-800 hover:bg-organic-900 disabled:bg-organic-400 disabled:cursor-not-allowed text-white font-bold tracking-widest text-xs uppercase px-10 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-md transition-all font-mono"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Submit Payment Verification
                        <ArrowRight className="h-4 w-4 animate-pulse" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: SUCCESS CONFIRMATION PANEL */}
        {step === 5 && successBooking && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 space-y-6"
          >
            <div className="w-16 h-16 rounded-full bg-organic-600/10 text-organic-600 border border-organic-600/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-widest text-organic-500 uppercase block">Submission Confirmed</span>
              <h3 className="font-serif text-3xl font-light text-organic-800">Your Intake is Submitted</h3>
              {successBooking.paymentMethod === "apple_gift_card" ? (
                <div className="bg-organic-100 text-organic-850 p-4 rounded-xl border border-organic-200 text-xs font-semibold max-w-md mx-auto leading-relaxed sans">
                  "Your payment verification has been submitted successfully and is awaiting review."
                </div>
              ) : (
                <p className="text-xs text-organic-500 font-light max-w-md mx-auto sans">
                  Thank you for choosing Elara Wellness. Our administrator has received your health profile and payment receipt. Your booking details are summarized below:
                </p>
              )}
            </div>

            {/* Printable Slip Card */}
            <div className="bg-organic-50 rounded-2xl border border-organic-200 p-6 text-left max-w-md mx-auto space-y-4 font-mono text-xs text-organic-700 shadow-sm">
              <div className="border-b border-organic-200/60 pb-3 flex justify-between items-center">
                <span className="font-bold text-organic-800">ELARA WELLNESS</span>
                <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Pending Review</span>
              </div>
              <div className="space-y-1.5 leading-relaxed">
                <div className="flex justify-between">
                  <span>Booking ID:</span>
                  <span className="text-organic-900 font-bold">{successBooking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Guest Name:</span>
                  <span className="text-organic-900">{successBooking.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Selected Ceremony:</span>
                  <span className="text-organic-900 truncate max-w-[200px]">{successBooking.serviceSelected}</span>
                </div>
                {successBooking.therapist && (
                  <div className="flex justify-between">
                    <span>Preferred Therapist:</span>
                    <span className="text-organic-900">{successBooking.therapist}</span>
                  </div>
                )}
                {successBooking.pressureLevel && (
                  <div className="flex justify-between">
                    <span>Pressure Grade:</span>
                    <span className="text-organic-900">{successBooking.pressureLevel}</span>
                  </div>
                )}
                {successBooking.customizationOptions && successBooking.customizationOptions.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <span>Selected Pillars:</span>
                    <span className="text-organic-900 text-[10px] bg-white p-1.5 rounded border border-organic-200/50 flex flex-wrap gap-1">
                      {successBooking.customizationOptions.map((opt: string) => (
                        <span key={opt} className="bg-organic-100 px-1 rounded">{opt}</span>
                      ))}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Calendar Slot:</span>
                  <span className="text-organic-900">{successBooking.appointmentDate} @ {successBooking.appointmentTime}</span>
                </div>
                <div className="flex justify-between">
                  <span>Treatment Fee:</span>
                  <span className="text-organic-900 font-bold">${servicePrice}.00</span>
                </div>
              </div>
              <div className="border-t border-organic-200/60 pt-3 text-[10px] text-organic-450 leading-relaxed text-center font-sans font-light">
                Our team reviews voucher codes and transaction hashes within 1-2 hours. You will receive scheduling emails at {successBooking.email}.
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
              <button
                type="button"
                onClick={onSuccessClose}
                className="w-full sm:w-auto bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full cursor-pointer shadow-sm transition-all"
              >
                Close & Return
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto bg-white hover:bg-organic-100 text-organic-700 border border-organic-300 font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print Appointment Summary
              </button>
            </div>

            {/* Elegant Portrait Print Slip (hidden on screen, visible only when printing) */}
            <div className="print-section hidden print:block bg-white text-black font-sans p-8 space-y-8 max-w-2xl mx-auto text-left border border-stone-200">
              <div className="text-center border-b-2 border-stone-800 pb-6">
                <p className="text-xs font-mono tracking-widest uppercase text-stone-500">Bespoke Therapeutic Bodywork</p>
                <h1 className="text-3xl font-serif tracking-tight text-stone-900 mt-1">ELARA SOMATIC SANCTUARY</h1>
                <p className="text-xs text-stone-500 font-mono mt-1">Elite Springs, NY • Tel: +1 (201) 744 1637</p>
              </div>

              <div className="flex justify-between items-center bg-stone-100 p-4 border border-stone-200 rounded">
                <div>
                  <p className="text-xs font-mono uppercase text-stone-500">Booking Reference</p>
                  <p className="text-lg font-mono font-bold text-stone-900">{successBooking.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono uppercase text-stone-500">Status</p>
                  <p className="text-sm font-bold uppercase tracking-wider text-amber-700">Pending Review</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1 mb-3">1. GUEST INTEL & LOGISTICS</h3>
                  <table className="w-full text-xs">
                    <tbody>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500 w-1/3">Full Name</td><td className="py-2 text-stone-900 font-medium">{successBooking.fullName}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Email Address</td><td className="py-2 text-stone-900 font-mono">{successBooking.email}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Phone Number</td><td className="py-2 text-stone-900 font-mono">{successBooking.phone}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Location</td><td className="py-2 text-stone-900">{successBooking.city}, {successBooking.country}</td></tr>
                    </tbody>
                  </table>
                </div>

                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1 mb-3">2. RITUAL & TREATMENT CRITERIA</h3>
                  <table className="w-full text-xs">
                    <tbody>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500 w-1/3">Selected Ceremony</td><td className="py-2 text-stone-900 font-medium">{successBooking.serviceSelected}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Scheduled Date</td><td className="py-2 text-stone-900 font-medium">{successBooking.appointmentDate}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Arrival Window</td><td className="py-2 text-stone-900 font-medium">{successBooking.appointmentTime}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Therapist Profile</td><td className="py-2 text-stone-900">{successBooking.therapist || "No Preference"}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Pressure Preference</td><td className="py-2 text-stone-900">{successBooking.pressureLevel || "Medium"}</td></tr>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Treatment Fee</td><td className="py-2 text-stone-900 font-bold">${servicePrice}.00 USD</td></tr>
                    </tbody>
                  </table>
                </div>

                {(successBooking.areasOfAttention || successBooking.healthInformation || successBooking.medicalConsiderations || (successBooking.customizationOptions && successBooking.customizationOptions.length > 0)) && (
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1 mb-3">3. SOMATIC PROFILE & INTAKE</h3>
                    <div className="space-y-3 text-xs leading-relaxed">
                      {successBooking.customizationOptions && successBooking.customizationOptions.length > 0 && (
                        <div>
                          <p className="text-[10px] font-mono uppercase text-stone-500">Wellness Focus Areas:</p>
                          <p className="text-stone-900 font-medium mt-0.5">{successBooking.customizationOptions.join(" • ")}</p>
                        </div>
                      )}
                      {successBooking.areasOfAttention && (
                        <div>
                          <p className="text-[10px] font-mono uppercase text-stone-500">Primary Areas of Attention:</p>
                          <p className="text-stone-800 italic mt-0.5">"{successBooking.areasOfAttention}"</p>
                        </div>
                      )}
                      {successBooking.healthInformation && (
                        <div>
                          <p className="text-[10px] font-mono uppercase text-stone-500">Somatic Sensitivities & Medical History:</p>
                          <p className="text-stone-800 italic mt-0.5">"{successBooking.healthInformation}"</p>
                        </div>
                      )}
                      {successBooking.medicalConsiderations && (
                        <div>
                          <p className="text-[10px] font-mono uppercase text-stone-500">Medical Considerations:</p>
                          <p className="text-stone-800 italic mt-0.5">"{successBooking.medicalConsiderations}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1 mb-3">4. BILLING & PRE-PAYMENT AUDIT</h3>
                  <table className="w-full text-xs">
                    <tbody>
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500 w-1/3">Payment Method</td><td className="py-2 text-stone-900 uppercase font-mono">{successBooking.paymentMethod.replace(/_/g, " ")}</td></tr>
                      {successBooking.paymentMethod === "apple_gift_card" && (
                        <>
                          <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Voucher Currency</td><td className="py-2 text-stone-900">{successBooking.giftCardCurrency || "USD"}</td></tr>
                          <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Voucher Declared Value</td><td className="py-2 text-stone-900">${successBooking.giftCardValue || servicePrice}.00</td></tr>
                        </>
                      )}
                      <tr className="border-b border-stone-100"><td className="py-2 text-stone-500">Submission Timestamp</td><td className="py-2 text-stone-900 font-mono">{new Date(successBooking.submissionDate || Date.now()).toLocaleString()}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t border-stone-300 pt-6 text-center space-y-2">
                <p className="text-[11px] text-stone-600 leading-relaxed max-w-md mx-auto">
                  A verification confirmation code and digital entry badge will be dispatched to your registered email address (<span className="font-semibold">{successBooking.email}</span>) within 1-2 hours upon manual review of the loaded pre-payment voucher or transaction signature.
                </p>
                <p className="text-[10px] text-stone-400 font-mono uppercase">
                  ELARA WELLNESS SANCTUARY © 2026 • SECURITY INTAKE RECORD
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
