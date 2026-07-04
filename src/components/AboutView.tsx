import React from "react";
import { motion } from "motion/react";
import { Award, ShieldCheck, Heart, Sparkles, BookOpen, Star } from "lucide-react";

export default function AboutView() {
  const credentials = [
    {
      icon: <Award className="h-5 w-5 text-organic-600" />,
      title: "Board Certified Bodywork Specialist",
      desc: "Licensed Massage Therapist (LMT) since 2012, specializing in myofascial release and neuromuscular deep tissue reintegration."
    },
    {
      icon: <BookOpen className="h-5 w-5 text-organic-600" />,
      title: "Advanced Eastern & Western Training",
      desc: "Mastery credentials in both Swedish Therapeutic techniques and traditional Ayurvedic pressure point meridian therapies."
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-organic-600" />,
      title: "Premium Clinical Background",
      desc: "Over 14 years of professional experience partnering with premium high-end luxury resorts, wellness retreats, and somatic trauma centers."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-20"
    >
      {/* Intro section */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-organic-100 border border-organic-200 text-organic-600 text-[10px] font-mono tracking-widest uppercase">
            <Sparkles className="h-3 w-3" />
            Therapist Profile & Story
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 leading-tight">
            Meet Elena Rostova, <br />
            <span className="italic font-medium text-organic-600">Somatic Healing Artist</span>
          </h1>
          <p className="text-organic-500 font-light text-sm leading-relaxed sans">
            "Bodywork is not simply about releasing muscles; it is about providing the physical vessel with a safe, sacred space to let go of stored survival patterns, stress hormones, and mental noise."
          </p>
          <p className="text-organic-500 font-light text-sm leading-relaxed sans">
            With over 14 years of rigorous study and practical expertise, Elena has cultivated a highly localized, intuitive style of therapy. By mapping the deep relationship between structural fascia and emotional holding patterns, she targets chronic pain with slow, deliberate pressure, bringing true alignment to the muscular and nervous systems.
          </p>
          
          <div className="pt-4 border-t border-organic-200 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="font-serif text-3xl font-semibold text-organic-800">14+</div>
              <div className="text-[10px] font-mono text-organic-500 uppercase tracking-wider mt-1">Years Practice</div>
            </div>
            <div>
              <div className="font-serif text-3xl font-semibold text-organic-800">4,200+</div>
              <div className="text-[10px] font-mono text-organic-500 uppercase tracking-wider mt-1">Sessions Completed</div>
            </div>
            <div>
              <div className="font-serif text-3xl font-semibold text-organic-800">100%</div>
              <div className="text-[10px] font-mono text-organic-500 uppercase tracking-wider mt-1">Organic Oils</div>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 flex justify-center relative">
          <div className="absolute inset-0 bg-organic-200/50 rounded-t-full -rotate-3 scale-95" />
          <div className="relative w-72 h-[420px] rounded-t-full overflow-hidden shadow-xl border-4 border-white bg-organic-200 z-10">
            <img
              src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=800"
              alt="Elena Rostova - Licensed Somatic Therapist"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission Statement banner */}
      <section className="bg-organic-800 text-white rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto border border-organic-900 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-organic-600/10 filter blur-2xl" />
        <div className="space-y-4 relative z-10">
          <span className="text-[10px] font-mono tracking-widest text-organic-300 uppercase">Our Sacred Mission</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light italic text-organic-100">
            "Restoring Balance through Intimacy of Intention"
          </h2>
          <p className="text-organic-300 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto sans font-light">
            We are dedicated to establishing a luxury healing haven where our clients are treated with profound respect. By integrating clinical knowledge with warm cultural hospitality, we help human beings return to their natural state of serene lightness.
          </p>
        </div>
      </section>

      {/* Qualifications list */}
      <section className="space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">Expertise & Quality</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800">Qualifications & Standards</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {credentials.map((cred, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl border border-organic-200 shadow-sm space-y-4">
              <div className="w-10 h-10 rounded-full bg-organic-100 flex items-center justify-center">
                {cred.icon}
              </div>
              <h3 className="font-serif text-lg font-medium text-organic-800 leading-snug">
                {cred.title}
              </h3>
              <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                {cred.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
