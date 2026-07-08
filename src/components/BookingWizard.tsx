import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, Clock, User, Mail, Phone, MapPin, Sparkles, FileText, 
  ChevronRight, ChevronLeft, CheckCircle2, ArrowRight, RefreshCw, Activity, ShieldAlert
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

  const validateStep1 = () => {
    if (!fullName || !email || !phone || !city || !serviceSelected || !appointmentDate || !appointmentTime) {
      setError("Please complete all required fields (Name, Email, Phone, City, Ceremony, Date, and Time).");
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    if (serviceSelected === "Customized Treatment Plan" && customizationOptions.length === 0) {
      setError("Please select at least one wellness goal for your Customized Treatment Plan.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep1()) return;
    if (!validateStep2()) return;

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

      console.log("[BookingWizard] Booking intake registered successfully! Redirecting directly to client portal...", data);
      
      // Auto-trigger onSuccessClose callback passing the booking object to trigger redirection/login
      onSuccessClose(data.booking);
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
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-organic-300">Onboarding Intake</span>
            <h2 className="font-serif text-3xl font-light">Schedule Ritual Ceremony</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs font-mono tracking-widest text-organic-200 uppercase">
            <span className={step === 1 ? "text-white font-bold" : "opacity-45"}>01. Intake Info</span>
            <span>/</span>
            <span className={step === 2 ? "text-white font-bold" : "opacity-45"}>02. Customization</span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs border border-red-200 flex items-center gap-2 sans">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1: CONTACT AND APPOINTMENT INTAKE */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-6"
            >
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
            </motion.div>
          )}

          {/* STEP 2: TREATMENT CUSTOMIZATION & SPECIAL REQUESTS */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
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
                      Submit Ceremony Intake
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
