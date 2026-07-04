import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Clock, Star, Heart, ArrowRight, Sparkles, Shield, Check, Award } from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS } from "../types";

interface ServicesViewProps {
  onSelectService: (serviceId: string) => void;
}

type ServiceCategory = "ALL" | "RELAX" | "DEEP" | "SPECIALTY";

export default function ServicesView({ onSelectService }: ServicesViewProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("ALL");

  // Map services to categories for clean navigation
  const getCategoryForService = (id: string): ServiceCategory => {
    const relaxIds = ["swedish", "relaxation", "stress-relief", "aromatherapy", "wellness"];
    const deepIds = ["deep-tissue", "sports", "therapeutic", "trigger-point", "recovery"];
    if (relaxIds.includes(id)) return "RELAX";
    if (deepIds.includes(id)) return "DEEP";
    return "SPECIALTY";
  };

  const filteredServices = AVAILABLE_SERVICES.filter(service => {
    if (activeCategory === "ALL") return true;
    return getCategoryForService(service.id) === activeCategory;
  });

  const categories = [
    { id: "ALL", label: "All Somatic Rituals" },
    { id: "RELAX", label: "Restorative & Relaxing" },
    { id: "DEEP", label: "Deep Muscle Rehab" },
    { id: "SPECIALTY", label: "Specialty & Regional" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-24"
    >
      {/* 1. Header & Philosophy */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono tracking-[0.25em] text-organic-600 font-semibold uppercase block">The Wellness Registry</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
          Curated Ceremonies & Treatments
        </h1>
        <p className="text-organic-500 font-light text-sm leading-relaxed sans">
          Select a luxury ritual tailored precisely to your biological profile. All treatments are performed with premium organic oils, warmed linen weights, custom sensory essences, and expert therapeutic precision.
        </p>
      </div>

      {/* 2. PROMINENT SECTION: SPECIAL TREATMENTS & PREMIUM EXPERIENCES */}
      <section className="space-y-12">
        <div className="border-b border-organic-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="space-y-2 text-left">
            <div className="inline-flex items-center gap-1.5 text-organic-600 font-mono text-xs uppercase tracking-wider font-semibold">
              <Sparkles className="h-4 w-4 text-organic-600 animate-pulse" /> Exclusive Collection
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800">
              Special Treatments & Premium Experiences
            </h2>
          </div>
          <p className="text-organic-500 font-light text-xs max-w-md text-left leading-relaxed sans">
            Our most exclusive, high-end wellness ceremonies. These comprehensive, multi-stage luxury treatments provide complete physical reset and deep mental stillness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {SPECIAL_TREATMENTS.map((treatment, idx) => (
            <motion.div
              key={treatment.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (idx % 2) * 0.1 }}
              className="bg-stone-50 rounded-[2rem] overflow-hidden border border-organic-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative"
            >
              <div className="absolute top-4 left-4 z-20 bg-organic-850/95 text-amber-400 font-mono text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full border border-amber-500/25 shadow-md">
                ★ VIP Package
              </div>

              <div>
                <div className="h-72 relative overflow-hidden bg-organic-100">
                  <img
                    src={treatment.imageUrl}
                    alt={treatment.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-16">
                    <div className="flex justify-between items-end text-white">
                      <span className="text-[10px] font-mono uppercase bg-white/20 backdrop-blur-sm px-3 py-1 rounded-md">
                        {treatment.duration}
                      </span>
                      <span className="font-serif text-3xl font-semibold text-amber-300">
                        ${treatment.price}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-6 text-left">
                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl font-light text-organic-800 leading-tight">
                      {treatment.name}
                    </h3>
                    <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                      {treatment.description}
                    </p>
                  </div>

                  {/* Dynamic checklist of benefits */}
                  <div className="space-y-2.5 pt-4 border-t border-organic-200/60">
                    <span className="text-[10px] font-mono tracking-widest text-organic-600 font-bold uppercase block">
                      Ceremony Benefits & Procedures:
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-organic-600 sans font-light">
                      {treatment.benefits.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5 leading-snug">
                          <Check className="h-3.5 w-3.5 text-organic-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="px-8 pb-8 pt-2">
                <button
                  onClick={() => onSelectService(treatment.id)}
                  className="w-full bg-organic-850 hover:bg-organic-900 text-amber-400 border border-amber-500/20 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  Book Premium Treatment
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. STANDARD THERAPIES CATALOG WITH DYNAMIC CATEGORY FILTER */}
      <section className="space-y-12">
        <div className="border-b border-organic-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2 text-left">
            <span className="text-xs font-mono tracking-[0.2em] text-organic-500 uppercase block">Individual Somatic Services</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800">
              Massage Therapy Services
            </h2>
          </div>

          {/* Filtering Tabs */}
          <div className="flex flex-wrap gap-2 bg-organic-50 p-1.5 rounded-2xl border border-organic-200 sans">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as ServiceCategory)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-white text-organic-800 shadow-sm font-semibold"
                    : "text-organic-500 hover:text-organic-850"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Standard Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service, idx) => (
              <motion.div
                layout
                key={service.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="h-64 relative overflow-hidden bg-organic-100">
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
                    />
                    <div className="absolute top-4 right-4 bg-organic-850/95 backdrop-blur-sm px-4 py-1.5 rounded-full text-white text-[10px] font-mono tracking-widest uppercase">
                      {service.duration}
                    </div>
                  </div>

                  <div className="p-8 space-y-6 text-left">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <h3 className="font-serif text-2xl font-light text-organic-800 leading-tight">
                          {service.name}
                        </h3>
                        <span className="font-serif text-2xl font-light text-organic-600 shrink-0">
                          ${service.price}
                        </span>
                      </div>
                      <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                        {service.description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-4 border-t border-organic-100">
                      <span className="text-[10px] font-mono tracking-widest text-organic-400 uppercase block font-semibold">
                        Targeted Somatic Physiology:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-organic-600 sans font-light">
                        {service.benefits.map((benefit, bIdx) => (
                          <div key={bIdx} className="flex items-center gap-1.5">
                            <Heart className="h-3.5 w-3.5 text-organic-600 shrink-0 stroke-[1.5]" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-8 pb-8 pt-2">
                  <button
                    onClick={() => onSelectService(service.id)}
                    className="w-full flex items-center justify-center gap-2 bg-organic-600 hover:bg-organic-700 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm"
                  >
                    Select & Customize
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </motion.div>
  );
}
