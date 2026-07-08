import React from "react";
import { motion } from "motion/react";
import { Mail, Compass, Sparkles, Heart } from "lucide-react";

interface HowItWorksViewProps {
  onBookClick: () => void;
}

export default function HowItWorksView({ onBookClick }: HowItWorksViewProps) {
  const steps = [
    {
      num: "01",
      icon: <Compass className="h-6 w-6 text-organic-600" />,
      title: "Choose Your Treatment",
      desc: "Browse our curated selection of holistic, therapeutic bodywork rituals. Choose the duration and style that maps best to your muscle tension, lifestyle, and recovery baseline."
    },
    {
      num: "02",
      icon: <Mail className="h-6 w-6 text-organic-600" />,
      title: "Request Consultation",
      desc: "Submit our simple inquiry form specifying your preferred day, hours, and target focus areas (e.g., Relaxation, Muscle Recovery, Posture Correction)."
    },
    {
      num: "03",
      icon: <Sparkles className="h-6 w-6 text-organic-600" />,
      title: "Bespoke Scheduling",
      desc: "Our dedicated concierge reviews your muscular priorities, checks therapist availability, and reaches out within 1-2 hours to coordinate and finalize your booking."
    },
    {
      num: "04",
      icon: <Heart className="h-6 w-6 text-organic-600" />,
      title: "Embark on Restoration",
      desc: "Step into our serene, climate-controlled, and acoustically isolated sanctuary. Relax completely as our master therapists restore your systemic biological rhythm."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-20 text-left"
    >
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">Intake Journey</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
          How Our Booking Works
        </h1>
        <p className="text-organic-500 font-light text-sm leading-relaxed sans">
          We maintain a premium, high-touch consultation protocol. By discussing your anatomical focus and scheduling preferences prior to your session, we preserve absolute tranquility during your face-to-face appointments.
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
            Click below to open our customized inquiry form. Tell us about your somatic baseline, and coordinate a session with Elena.
          </p>
          <div className="sans">
            <button
              onClick={onBookClick}
              className="bg-organic-600 hover:bg-organic-700 text-white font-semibold text-xs tracking-widest uppercase px-10 py-4 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 mx-auto"
            >
              <Mail className="h-4 w-4" />
              Request Consultation Now
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
