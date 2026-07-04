import React from "react";
import { motion } from "motion/react";
import { ArrowRight, HelpCircle, CheckCircle2, FileText, Gift, Key } from "lucide-react";

interface HowItWorksViewProps {
  onBookClick: () => void;
}

export default function HowItWorksView({ onBookClick }: HowItWorksViewProps) {
  const steps = [
    {
      num: "01",
      icon: <HelpCircle className="h-6 w-6 text-organic-600" />,
      title: "Choose Your Treatment",
      desc: "Browse our curated selection of holistic bodywork rituals. Choose the duration and price combination that maps best to your somatic baseline."
    },
    {
      num: "02",
      icon: <FileText className="h-6 w-6 text-organic-600" />,
      title: "Complete Onboarding",
      desc: "Fill in our digital health intake questionnaire. Specifying your preferred times, dates, and optional health history ensures a perfectly personalized setup."
    },
    {
      num: "03",
      icon: <Gift className="h-6 w-6 text-organic-600" />,
      title: "Secure Verification",
      desc: "To guarantee premium dedicated focus and maintain security, pre-payment is required. Select Apple Gift Card or Cryptocurrency (BTC/ETH) options."
    },
    {
      num: "04",
      icon: <CheckCircle2 className="h-6 w-6 text-organic-600" />,
      title: "Receipt Upload & Verify",
      desc: "Simply take a photo or screenshot of your physical receipt or blockchain hash and upload it inside the booking wizard. Our admin reviews files within 1-2 hours."
    },
    {
      num: "05",
      icon: <Key className="h-6 w-6 text-organic-600" />,
      title: "Ritual Scheduled",
      desc: "Once confirmed, you will receive a verified status confirmation via email. Show up to your healing appointment, relax, and letElena melt away your stress."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-20"
    >
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">Intake Journey</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
          How Our Booking Works
        </h1>
        <p className="text-organic-500 font-light text-sm leading-relaxed sans">
          We maintain a premium, secure, manual scheduling protocol. By validating intake files and payment proof prior to your session, we preserve absolute tranquility during face-to-face appointments.
        </p>
      </div>

      {/* Main timeline step cards */}
      <div className="relative max-w-4xl mx-auto space-y-8">
        {/* Visual timeline line on desktop */}
        <div className="hidden md:block absolute left-12 top-6 bottom-6 w-0.5 bg-organic-200" />

        {steps.map((step, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="flex flex-col md:flex-row items-start gap-6 relative"
          >
            {/* Step Number Circle */}
            <div className="flex-shrink-0 w-24 h-24 rounded-full bg-white border border-organic-200 flex flex-col items-center justify-center shadow-sm z-10">
              <span className="text-[10px] font-mono tracking-widest text-organic-400 font-bold uppercase">Step</span>
              <span className="font-serif text-2xl font-bold text-organic-600 leading-none">{step.num}</span>
            </div>

            {/* Core Card Content */}
            <div className="bg-white p-8 rounded-2xl border border-organic-200 shadow-sm flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-organic-50 border border-organic-100">
                  {step.icon}
                </div>
                <h3 className="font-serif text-2xl font-light text-organic-800 leading-tight">
                  {step.title}
                </h3>
              </div>
              <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                {step.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Booking CTA panel */}
      <section className="bg-organic-100 rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto border border-organic-250">
        <div className="space-y-6">
          <h2 className="font-serif text-3xl font-light text-organic-800 leading-tight">
            Ready to Begin Your Healing Ritual?
          </h2>
          <p className="text-organic-500 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto sans font-light">
            Click below to open our intuitive 3-step intake form. Complete the details, upload proof of payment, and reserve your certified slot today.
          </p>
          <div className="sans">
            <button
              onClick={onBookClick}
              className="bg-organic-600 hover:bg-organic-700 text-white font-semibold text-xs tracking-widest uppercase px-10 py-4 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              Start Intake Form
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
