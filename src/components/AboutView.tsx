import React, { useState } from "react";
import { motion } from "motion/react";
import { Award, ShieldCheck, Heart, Sparkles, BookOpen, Star, Calendar, Clock, Check } from "lucide-react";
import { ASSIGNMENT_REGISTRY } from "../data/images";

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

  const therapists = [
    {
      id: "elena",
      name: "Elena Rostova",
      role: "Clinical Director & Somatic Healing Artist",
      bio: "Elena has spent 14+ years mastering both myofascial release and traditional Ayurvedic pressure point treatments, helping clients let go of deep neuromuscular tension and somatic blockages.",
      specialties: ["Somatic Release", "Deep Tissue Alignment", "Ayurvedic Balancing"],
      availability: "Available Today",
      status: "available", // 'available' | 'limited' | 'booked'
      experience: "14 Years",
      imageUrl: ASSIGNMENT_REGISTRY.about_elena
    },
    {
      id: "aisha",
      name: "Aisha Rahman",
      role: "Premium Ritual Specialist",
      bio: "Specializing in ancient Lomi Lomi flow and prenatal bodywork. Aisha integrates continuous rhythmic movements to target absolute cognitive stillness and release deep muscle fatigue.",
      specialties: ["Lomi Lomi Flow", "Prenatal Somatics", "Lymphatic Detox"],
      availability: "Available Tomorrow",
      status: "limited",
      experience: "9 Years",
      imageUrl: ASSIGNMENT_REGISTRY.about_aisha
    },
    {
      id: "marcus",
      name: "Dr. Marcus Vance",
      role: "Neuromuscular Reintegration Lead",
      bio: "Combining a clinical background in neuromuscular therapy with luxury spa methods. Marcus is dedicated to correcting posture, treating chronic joint discomfort, and restoring optimal physical mobility.",
      specialties: ["Neuromuscular Therapy", "Joint Mobilization", "Trigger Point"],
      availability: "Available Today",
      status: "available",
      experience: "11 Years",
      imageUrl: ASSIGNMENT_REGISTRY.about_marcus
    }
  ];

  const [selectedTherapist, setSelectedTherapist] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-24"
    >
      {/* Intro section */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-organic-100 border border-organic-200 text-organic-600 text-[10px] font-mono tracking-widest uppercase">
            <Sparkles className="h-3 w-3" />
            Our Heritage & Vision
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 leading-tight">
            Meet Elena Rostova, <br />
            <span className="italic font-medium text-organic-600">Somatic Healing Founder</span>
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
              src={ASSIGNMENT_REGISTRY.about_elena}
              alt="Elena Rostova - Licensed Somatic Therapist"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* MEET OUR THERAPISTS SECTION */}
      <section className="space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 font-semibold uppercase block font-mono">
            Somatic Specialists
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 tracking-tight">
            Meet Our Elite Somatic Practitioners
          </h2>
          <p className="text-organic-500 font-light text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
            Every therapist in our sanctuary is board-certified, deeply trained in both holistic and clinical bodywork modalities, and committed to absolute clinical excellence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          {therapists.map((therapist, idx) => {
            const isSelected = selectedTherapist === therapist.id;
            return (
              <motion.div
                key={therapist.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                className="bg-white rounded-3xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl hover:border-organic-300 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Headshot & Availability Overlay */}
                  <div className="h-80 relative overflow-hidden bg-organic-100">
                    <img
                      src={therapist.imageUrl}
                      alt={therapist.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    
                    {/* Pulsing Availability Indicator Badge */}
                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 border border-organic-200">
                      <span className={`h-2 w-2 rounded-full block animate-pulse ${
                        therapist.status === "available" ? "bg-emerald-500" : "bg-amber-500"
                      }`} />
                      <span className="text-[9px] font-mono tracking-wider font-bold text-organic-850 uppercase font-mono">
                        {therapist.availability}
                      </span>
                    </div>

                    {/* Experience Banner */}
                    <div className="absolute bottom-4 left-4 bg-organic-850/90 text-amber-400 font-mono text-[9px] uppercase tracking-widest px-3 py-1 rounded-md border border-amber-500/25">
                      ★ {therapist.experience} Experience
                    </div>
                  </div>

                  {/* Therapist details */}
                  <div className="p-6 space-y-4 text-left">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-light text-organic-800">
                        {therapist.name}
                      </h3>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-organic-600 font-mono">
                        {therapist.role}
                      </p>
                    </div>

                    <p className={`text-xs text-organic-500 font-light leading-relaxed sans ${
                      isSelected ? "" : "line-clamp-3"
                    }`}>
                      {therapist.bio}
                    </p>

                    {/* Toggle expand bio */}
                    <button
                      onClick={() => setSelectedTherapist(isSelected ? null : therapist.id)}
                      className="text-[9px] font-mono text-organic-600 hover:text-organic-800 uppercase tracking-widest underline decoration-dotted cursor-pointer block font-mono"
                    >
                      {isSelected ? "Read Less" : "Read Full Bio"}
                    </button>

                    {/* Specialties listed with clean tag style */}
                    <div className="pt-4 border-t border-organic-150 space-y-2">
                      <span className="text-[9px] font-mono tracking-wider uppercase text-organic-400 block font-mono">
                        Primary Modalities:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {therapist.specialties.map((spec, sIdx) => (
                          <span
                            key={sIdx}
                            className="text-[10px] font-mono bg-organic-50 text-organic-700 border border-organic-200/50 rounded-lg px-2.5 py-1 font-mono"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct scheduling CTA */}
                <div className="p-6 pt-0">
                  <div className="bg-stone-50 border border-organic-200/60 rounded-xl px-4 py-3 flex items-center justify-between text-[11px] text-organic-600 sans font-light">
                    <span className="flex items-center gap-1 font-mono text-[9px] uppercase font-mono">
                      <Calendar className="h-3 w-3 text-organic-400" /> Bookings Open
                    </span>
                    <span className="text-organic-800 font-semibold font-mono">
                      Mon - Sat Duty
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Mission Statement banner */}
      <section className="bg-organic-800 text-white rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto border border-organic-900 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-organic-600/10 filter blur-2xl" />
        <div className="space-y-4 relative z-10">
          <span className="text-[10px] font-mono tracking-widest text-organic-300 uppercase font-mono">Our Sacred Mission</span>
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
          <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block font-mono">Expertise & Quality</span>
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

