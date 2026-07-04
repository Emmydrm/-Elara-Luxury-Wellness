import React, { useState } from "react";
import { motion } from "motion/react";
import { Phone, Mail, MapPin, Send, Instagram, Facebook, Award, MessageCircle } from "lucide-react";

export default function ContactView() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email && form.message) {
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setSubmitted(false), 6000);
    }
  };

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
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-organic-300 shrink-0" />
              <div>
                <p className="text-[9px] font-mono text-organic-400 uppercase tracking-wider">Call Us</p>
                <p className="font-medium text-white">+1 (555) 019-9888</p>
              </div>
            </div>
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
                  placeholder="+1 (555) 000-0000"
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
    </motion.div>
  );
}
