import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Mail, MapPin, Send, Instagram, Facebook, Award, MessageCircle, ChevronDown, HelpCircle } from "lucide-react";

export default function ContactView() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email && form.message) {
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setSubmitted(false), 6000);
    }
  };

  const faqItems = [
    {
      question: "What is Elara Sanctuary's appointment cancellation or rescheduling policy?",
      answer: "We require a minimum of 24 hours of advance notice for any cancellation or rescheduling requests. Cancellations made within the 24-hour window will incur a 50% reservation fee, and no-show sessions are charged at the full treatment rate. This ensures our dedicated therapeutic practitioners are fairly compensated for reserved slots."
    },
    {
      question: "How are treatment prices determined, and are there any extra hidden fees?",
      answer: "Our prices are transparently structured based on treatment complexity, premium products used, and therapist specialization. Standard treatments start at $110, while our premium multi-stage ceremonies, such as the Nuru Massage Experience, are priced up to $500. All prices listed are fully inclusive of private luxury room use, natural organic massage oils, complimentary botanical refreshments, and post-session clinical consultations. There are absolutely no hidden fees."
    },
    {
      question: "What health protocols and safety standards do you actively maintain?",
      answer: "We uphold strict hospital-grade hygiene guidelines to ensure absolute client safety. Every private luxury treatment room, along with all massage tools, basalt stones, and thermal linen weights, is fully sanitized between each scheduled session. Additionally, our professional therapists undergo rigorous hand hygiene protocols, and each room is equipped with dedicated medical-grade HEPA air purification systems."
    },
    {
      question: "Why do you utilize a manual pre-booking verification system?",
      answer: "To guarantee premium exclusivity, client confidentiality, and safe operational conditions, we employ a secure manual pre-booking workflow. Users select their desired therapy, submit their somatic profile details, and upload proof of their pre-purchased voucher (Apple Gift Card or Cryptocurrency). Our specialized administrator reviews and validates the materials within 1–2 hours to officially finalize your scheduling slot."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16"
    >
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">Reach Out</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
          Inquire & Connect
        </h1>
        <p className="text-organic-500 font-light text-sm leading-relaxed sans">
          Do you have special clinical requirements, questions regarding chronic physical injuries, or booking enquiries? Our professional administrative team is here to support you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch max-w-5xl mx-auto">
        
        {/* Contact info details card */}
        <div className="lg:col-span-5 bg-organic-800 text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-10 border border-organic-900 shadow-xl">
          <div className="space-y-6">
            <span className="text-[10px] font-mono tracking-widest text-organic-300 uppercase block">Sanctuary Registry</span>
            <h2 className="font-serif text-3xl font-light leading-tight">
              Direct Channels
            </h2>
            <p className="text-organic-300 text-xs sm:text-sm leading-relaxed font-light sans">
              If you require instant assistance to modify or reschedule an approved appointment, please contact us by phone or email.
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
                <p className="font-medium text-white">appointments@elarawellness.com</p>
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
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-organic-200 shadow-sm">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12"
            >
              <div className="bg-organic-100 p-4 rounded-full text-organic-600">
                <Send className="h-8 w-8 animate-bounce" />
              </div>
              <h3 className="font-serif text-2xl font-light text-organic-800">Message Received</h3>
              <p className="text-organic-500 text-xs sm:text-sm max-w-sm sans font-light">
                Thank you for reaching out to Elara Wellness. Our receptionist will review your message and contact you via email shortly.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-organic-800 text-xs focus:outline-none focus:border-organic-600 focus:ring-1 focus:ring-organic-600 transition-all sans"
                    placeholder="Your Name"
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
                  />
                </div>
              </div>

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
                />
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
                  placeholder="Tell us about any symptoms, target holding patterns, or scheduling requirements..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                Send Direct Message
                <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

      </div>

      {/* INTERACTIVE FAQ ACCORDION SECTION */}
      <section className="border-t border-organic-200/60 pt-20 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 font-semibold uppercase block font-mono">
            Support & Information
          </span>
          <h2 className="font-serif text-3xl font-light text-organic-800 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-organic-500 font-light text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Everything you need to know about our luxury booking workflow, cancellation policies, pricing transparency, and sanitary health protocols.
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-organic-200 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm"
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
