import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Mail, MapPin, Send, Instagram, Facebook, ChevronDown, HelpCircle } from "lucide-react";

interface ContactViewProps {
  prefilledSubject?: string;
  clearPrefilledSubject?: () => void;
}

export default function ContactView({ prefilledSubject, clearPrefilledSubject }: ContactViewProps) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    service: "Swedish Massage",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [servicesList, setServicesList] = useState([
    "Swedish Massage",
    "Deep Tissue Massage",
    "Aromatherapy",
    "Hot Stone Therapy",
    "Couples Massage",
    "Wellness Packages",
    "General / Custom Consultation"
  ]);

  // Handle prefilled subjects from services / memberships list clicks
  useEffect(() => {
    if (prefilledSubject) {
      const normalized = prefilledSubject.trim();
      if (normalized) {
        if (!servicesList.includes(normalized)) {
          setServicesList(prev => [normalized, ...prev]);
        }
        setForm(prev => ({
          ...prev,
          service: normalized,
          message: `Hi Elena, I would like to inquire about scheduling the ${normalized}. Please let me know your next availability and how to proceed.`
        }));
      }
      if (clearPrefilledSubject) {
        clearPrefilledSubject();
      }
    }
  }, [prefilledSubject, servicesList, clearPrefilledSubject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.message || !form.service) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setSubmitted(true);
        setForm({
          fullName: "",
          email: "",
          phone: "",
          service: "Swedish Massage",
          message: ""
        });
      } else {
        const errorData = await response.json();
        setErrorMsg(errorData.error || "Failed to send message. Please try again.");
      }
    } catch (err) {
      console.error("[Contact] Error submitting inquiry:", err);
      setErrorMsg("An error occurred. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqItems = [
    {
      question: "How do I request a wellness consultation or schedule a session?",
      answer: "Since we operate on an exclusive, premium reservation basis, we invite you to fill out our inquiry form or contact our concierge directly at info.elarawellness@gmail.com. A dedicated wellness coordinator will reach out within 1-2 hours to discuss your therapeutic goals, practitioner preferences, and finalize your sanctuary reservation."
    },
    {
      question: "What is Elara Sanctuary's cancellation or rescheduling policy?",
      answer: "To ensure our professional therapeutic practitioners are fairly compensated, we require a minimum of 24 hours of advance notice for any cancellation or rescheduling requests. Cancellations made within the 24-hour window will incur a 50% reservation fee, and no-shows are charged at the full treatment rate."
    },
    {
      question: "How are treatment prices structured, and are there any extra fees?",
      answer: "Our prices are transparently structured based on treatment complexity, premium botanicals used, and therapist specialization. All prices listed are fully inclusive of your private luxury room, premium organic massage oils, therapeutic thermal elements, and customized refreshments. There are absolutely no hidden fees."
    },
    {
      question: "What hygiene protocols and safety standards do you actively maintain?",
      answer: "We uphold strict medical-grade hygiene guidelines. Every private treatment room, along with all diagnostic tools, basalt stones, and luxury linens, is fully sterilized between each scheduled session. Additionally, each suite is equipped with dedicated medical-grade HEPA air purification systems for absolute comfort and safety."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16 text-left"
    >
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">Reach Out</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
          Inquire & Connect
        </h1>
        <p className="text-organic-500 font-light text-sm leading-relaxed sans text-center">
          Do you have special therapeutic goals, clinical questions, or wish to schedule a consultation? Our professional concierge team is here to design your bespoke wellness experience.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch max-w-5xl mx-auto">
        
        {/* Contact info details card */}
        <div className="lg:col-span-5 bg-organic-800 text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-10 border border-organic-900 shadow-xl text-left">
          <div className="space-y-6">
            <span className="text-[10px] font-mono tracking-widest text-organic-300 uppercase block">Sanctuary Concierge</span>
            <h2 className="font-serif text-3xl font-light leading-tight">
              Direct Channels
            </h2>
            <p className="text-organic-300 text-xs sm:text-sm leading-relaxed font-light sans">
              If you require instant assistance to design or modify a custom consultation, please contact us by phone or email.
            </p>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-organic-200 sans font-light">
            <a href="tel:+12017441637" className="flex items-center gap-3 hover:text-white transition-colors group">
              <Phone className="h-5 w-5 text-organic-300 shrink-0 group-hover:text-amber-300 transition-colors" />
              <div>
                <p className="text-[9px] font-mono text-organic-400 uppercase tracking-wider">Call Us</p>
                <p className="font-medium text-white group-hover:text-amber-300 transition-colors">+1 (201) 744 1637</p>
              </div>
            </a>
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-organic-300 shrink-0" />
              <div>
                <p className="text-[9px] font-mono text-organic-400 uppercase tracking-wider">Email Us</p>
                <p className="font-medium text-white">info.elarawellness@gmail.com</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-organic-300 shrink-0" />
              <div>
                <p className="text-[9px] font-mono text-organic-400 uppercase tracking-wider">Locate Us</p>
                <p className="font-medium text-white">742 Premium Wellness Drive, Elite Springs, NY 10021</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5 space-y-3">
            <p className="text-[10px] font-mono tracking-widest text-organic-450 uppercase">Follow Us & Updates</p>
            <div className="flex gap-4 text-xs font-mono tracking-wider text-organic-300">
              <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
                <Instagram className="h-4 w-4" /> Instagram
              </a>
              <span className="text-organic-700">|</span>
              <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
                <Facebook className="h-4 w-4" /> Facebook
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-organic-200 shadow-sm" id="contact-form-container">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12"
            >
              <div className="bg-organic-100 p-4 rounded-full text-organic-600">
                <Send className="h-8 w-8 animate-pulse text-organic-600" />
              </div>
              <h3 className="font-serif text-2xl font-light text-organic-800">Request Received</h3>
              <p className="text-organic-500 text-xs sm:text-sm max-w-sm sans font-light">
                Thank you for contacting Elara Wellness.
                Your consultation request has been received successfully. A member of our team will contact you shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-xs font-mono uppercase tracking-widest text-organic-600 hover:text-organic-800 underline underline-offset-4 pt-2"
              >
                Send Another Inquiry
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div className="bg-red-50 text-red-600 p-3.5 rounded-xl text-xs sans border border-red-200">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all sans"
                    placeholder="Your Name"
                    id="contact-field-name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all sans"
                    placeholder="you@example.com"
                    id="contact-field-email"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all sans"
                    placeholder="+1 (201) 744 1637"
                    id="contact-field-phone"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    Service Interested In <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all sans appearance-none"
                    style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23736E64' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")", backgroundPosition: "right 12px center", backgroundSize: "16px", backgroundRepeat: "no-repeat" }}
                    id="contact-field-service"
                  >
                    {servicesList.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                  How can we support you? <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all resize-none sans"
                  placeholder="Tell us about any symptoms, target holding patterns, custom physical therapy needs, or scheduling preferences..."
                  id="contact-field-message"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-organic-600 hover:bg-organic-700 disabled:bg-organic-400 text-white font-bold tracking-widest text-xs uppercase px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                id="contact-field-submit"
              >
                {isSubmitting ? "Submitting Inquiry..." : "Submit Consultation Request"}
                <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

      </div>

      {/* FAQ SECTION */}
      <section className="border-t border-organic-200/60 pt-20 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 font-semibold uppercase block font-mono">
            Support & Information
          </span>
          <h2 className="font-serif text-3xl font-light text-organic-800 tracking-tight text-center">
            Frequently Asked Questions
          </h2>
          <p className="text-organic-500 font-light text-xs sm:text-sm max-w-xl mx-auto leading-relaxed text-center">
            Everything you need to know about our luxury booking workflow, cancellation policies, pricing transparency, and sanitary health protocols.
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-organic-200 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm text-left"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-organic-50/50 transition-colors focus:outline-none cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 pr-4">
                    <HelpCircle className="h-4 w-4 text-organic-400 shrink-0 mt-1" />
                    <span className="font-serif text-sm sm:text-base font-medium text-organic-800 leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-organic-500 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-organic-500 leading-relaxed font-light sans border-t border-organic-100/50 bg-stone-50/30">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

    </motion.div>
  );
}
