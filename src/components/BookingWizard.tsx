import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, Clock, User, Mail, Phone, MapPin, Sparkles, FileText, 
  ChevronRight, ChevronLeft, CheckCircle2, ArrowRight, RefreshCw, ShieldAlert, Key, Clipboard
} from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS, Service } from "../types";

interface BookingWizardProps {
  initialServiceId?: string;
  onSuccessClose: (booking?: any) => void;
}

export default function BookingWizard({ initialServiceId, onSuccessClose }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Generated Account details on success
  const [createdBooking, setCreatedBooking] = useState<any | null>(null);
  const [copiedText, setCopiedText] = useState(false);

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

  // Premium Special Requests Form
  const [therapist, setTherapist] = useState("No Preference");
  const [treatmentStyle, setTreatmentStyle] = useState("No Preference");
  const [pressureLevel, setPressureLevel] = useState("Medium");
  const [areasOfAttention, setAreasOfAttention] = useState("");
  const [medicalConsiderations, setMedicalConsiderations] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [customizationOptions, setCustomizationOptions] = useState<string[]>([]);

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

  const customPlanGoals = [
    "Relaxation",
    "Stress Relief",
    "Muscle Recovery",
    "Pain Management",
    "Wellness Maintenance",
    "Sports Recovery",
    "Sleep Improvement"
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

  const toggleCustomOption = (option: string) => {
    setCustomizationOptions(prev => 
      prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const validateStep1 = () => {
    if (!fullName || !email || !phone || !city) {
      setError("Please complete all required fields (Name, Email, Phone, City).");
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    if (!serviceSelected) {
      setError("Please select a healing ritual ceremony.");
      return false;
    }
    if (serviceSelected === "Customized Treatment Plan" && customizationOptions.length === 0) {
      setError("Please select at least one wellness goal for your Customized Treatment Plan.");
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep3 = () => {
    if (!appointmentDate || !appointmentTime) {
      setError("Please select preferred date and time.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2() || !validateStep3()) return;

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
      notes: additionalInstructions,
      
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

      console.log("[BookingWizard] Booking intake registered successfully!", data);
      
      // Store generated booking to show details on step 4 (Booking Confirmation)
      setCreatedBooking(data.booking);
      setStep(4);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-organic-200 overflow-hidden shadow-2xl max-w-3xl mx-auto" id="booking-wizard-layout">
      {/* Progress Header */}
      <div className="bg-organic-800 text-white p-6 sm:p-8 relative">
        <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/5 filter blur-xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-organic-300">Sanctuary Intake & Onboarding</span>
            <h2 className="font-serif text-3xl font-light">Schedule Ritual Ceremony</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs font-mono tracking-widest text-organic-200 uppercase">
            <span className={step === 1 ? "text-white font-bold" : "opacity-45"}>01. Profile</span>
            <span>/</span>
            <span className={step === 2 ? "text-white font-bold" : "opacity-45"}>02. Ceremony</span>
            <span>/</span>
            <span className={step === 3 ? "text-white font-bold" : "opacity-45"}>03. Appointment</span>
            <span>/</span>
            <span className={step === 4 ? "text-white font-bold" : "opacity-45"}>04. Confirmation</span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {error && step !== 4 && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs border border-red-200 flex items-center gap-2 sans">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1: PERSONAL INFORMATION */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-6"
            >
              <div className="border-b border-organic-100 pb-4">
                <h3 className="font-serif text-2xl font-light text-organic-800">1. Personal Information</h3>
                <p className="text-xs text-organic-500 font-light mt-1">Specify your identity details, contact information, and medical disclosures.</p>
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
              </div>

              <div className="space-y-4 sans">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    General Health History Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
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
                  Continue to Ceremony Selection
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: SERVICE & CEREMONY SELECTION */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-organic-100 pb-4">
                <h3 className="font-serif text-2xl font-light text-organic-800">2. Service & Experience</h3>
                <p className="text-xs text-organic-500 font-light mt-1">Refine your ritual settings, select ceremonies, and specify personalized somatic preferences.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sans">
                <div className="sm:col-span-2">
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
                          className={`py-3 px-2 rounded-xl border text-center font-bold tracking-wider text-[10px] uppercase transition-all cursor-pointer ${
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
                      placeholder="e.g. Lower back stiffness, tension headaches..."
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Medical Considerations / Allergies</label>
                    <textarea
                      rows={2}
                      value={medicalConsiderations}
                      onChange={(e) => setMedicalConsiderations(e.target.value)}
                      className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 resize-none"
                      placeholder="e.g. Nut allergies, skin sensitivity, surgical scars..."
                    />
                  </div>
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
                  Continue to Schedule
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: APPOINTMENT SELECTION & SUBMISSION */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-organic-100 pb-4">
                <h3 className="font-serif text-2xl font-light text-organic-800">3. Preferred Appointment Slot</h3>
                <p className="text-xs text-organic-500 font-light mt-1">Select your preferred calendar date and specific daily light block window.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sans">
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
                    Additional Session Instructions
                  </label>
                  <textarea
                    rows={3}
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all resize-none"
                    placeholder="e.g. Please leave room cold, extra linen weights, minimal conversation during massage..."
                  />
                </div>
              </div>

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
                  disabled={loading}
                  onClick={handleSubmit}
                  className="bg-organic-600 hover:bg-organic-700 disabled:bg-organic-400 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-sm transition-all"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Confirm Booking & Register
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: BOOKING CONFIRMATION */}
          {step === 4 && createdBooking && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6 text-center py-4"
            >
              <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center border border-green-200 mx-auto mb-2">
                <CheckCircle2 className="h-10 w-10 text-green-600 stroke-[1.5]" />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-3xl font-light text-organic-800">Ceremony Scheduled!</h3>
                <p className="text-xs text-organic-500 max-w-md mx-auto font-light leading-relaxed">
                  Your ritual slot has been tentatively reserved in our sanctuary. We have automatically provisioned your secure client dashboard. Please save your login credentials below.
                </p>
              </div>

              {/* Credentials Box */}
              <div className="max-w-md mx-auto bg-organic-50 border border-organic-200 rounded-2xl p-6 text-left space-y-4 shadow-inner">
                <h4 className="font-serif text-sm font-semibold text-organic-800 tracking-wider uppercase border-b border-organic-200/60 pb-2">Your Dashboard Credentials</h4>
                
                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <span className="block text-[9px] uppercase text-organic-450 mb-1">Booking Reference ID</span>
                    <div className="flex items-center justify-between bg-white border border-organic-150 rounded-lg px-3 py-2">
                      <span className="font-bold text-organic-800 tracking-wider select-all">{createdBooking.id}</span>
                      <button onClick={() => copyToClipboard(createdBooking.id)} className="text-organic-400 hover:text-organic-600 p-1 cursor-pointer" title="Copy to clipboard">
                        <Clipboard className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[9px] uppercase text-organic-450 mb-1">Username</span>
                      <div className="flex items-center justify-between bg-white border border-organic-150 rounded-lg px-3 py-2">
                        <span className="font-bold text-organic-800 select-all">{createdBooking.username || createdBooking.email}</span>
                        <button onClick={() => copyToClipboard(createdBooking.username || createdBooking.email)} className="text-organic-400 hover:text-organic-600 p-1 cursor-pointer" title="Copy to clipboard">
                          <Clipboard className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[9px] uppercase text-organic-450 mb-1">Temporary Password</span>
                      <div className="flex items-center justify-between bg-white border border-organic-150 rounded-lg px-3 py-2">
                        <span className="font-bold text-organic-800 select-all tracking-wider">{createdBooking.temporaryPassword || "X9D2KA"}</span>
                        <button onClick={() => copyToClipboard(createdBooking.temporaryPassword || "X9D2KA")} className="text-organic-400 hover:text-organic-600 p-1 cursor-pointer" title="Copy to clipboard">
                          <Clipboard className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {copiedText && (
                  <p className="text-[10px] text-green-600 font-mono text-center animate-pulse mt-1">Credentials copied to clipboard!</p>
                )}
              </div>

              <div className="pt-4 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => onSuccessClose(createdBooking)}
                  className="w-full bg-organic-800 hover:bg-organic-900 text-white font-bold tracking-widest text-xs uppercase py-4 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all font-mono"
                >
                  Enter My Dashboard & Verify Payment
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
