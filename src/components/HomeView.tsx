import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Heart, Activity, ShieldCheck, Star, ArrowRight, 
  Check, Award, ChevronLeft, ChevronRight, Quote, Mail, MessageSquare, Plus
} from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS, MEMBERSHIPS } from "../types";
import { ASSIGNMENT_REGISTRY } from "../data/images";

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
  onBookClick: () => void;
  onSelectService: (serviceId: string) => void;
}

const DEFAULT_TESTIMONIALS = [
  {
    id: "t1",
    name: "Eleanor Vance",
    role: "Somatic Wellness Member",
    service: "Nuru Massage Experience",
    rating: 5,
    quote: "An absolutely unparalleled somatic experience. The body-to-body relaxation techniques combined with the professional atmosphere left me in a state of deep, restorative peace that lasted for days."
  },
  {
    id: "t2",
    name: "Dr. Marcus Thorne",
    role: "Regular Sanctuary Guest",
    service: "VIP Wellness Experience",
    rating: 5,
    quote: "The combination of dry brush detox, volcanic basalt hot stones, and botanical scalp elixir in the VIP treatment is pure luxury. It has completely transformed how I approach recovery and self-care."
  },
  {
    id: "t3",
    name: "Sienna Brooks",
    role: "Health & Movement Coach",
    service: "Myofascial Release Ceremony",
    rating: 5,
    quote: "As a coach, I carry severe tension in my shoulders and lower back. The slow, deep pressure applied during the myofascial release was incredibly precise and structurally restorative."
  },
  {
    id: "t4",
    name: "Juliana Mendez",
    role: "Stress Management Client",
    service: "Stress Detox Therapy",
    rating: 5,
    quote: "This was not just a massage; it was a transition. The warm jade stones and cranial-sacral pressure melted away months of accumulated screen fatigue and tension. I slept 9 hours straight afterwards!"
  },
  {
    id: "t5",
    name: "William Vance",
    role: "Athletic Club Runner",
    service: "Muscle Recovery Program",
    rating: 5,
    quote: "Absolute gold standard for recovery. The targeted trigger point therapy and cryo-inspired cold compresses completely relieved my post-marathon knee tightness. Worth every single penny."
  }
];

export default function HomeView({ setCurrentTab, onBookClick, onSelectService }: HomeViewProps) {
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Testimonials list with local storage persistence
  const [testimonials, setTestimonials] = useState(() => {
    try {
      const stored = localStorage.getItem("elara_testimonials");
      if (stored) {
        return [...DEFAULT_TESTIMONIALS, ...JSON.parse(stored)];
      }
    } catch (e) {
      console.error("Error reading testimonials from localStorage:", e);
    }
    return DEFAULT_TESTIMONIALS;
  });

  const [isHovered, setIsHovered] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewFormSubmitted, setReviewFormSubmitted] = useState(false);
  const [newReview, setNewReview] = useState({
    name: "",
    role: "Sanctuary Guest",
    service: "Swedish Massage",
    rating: 5,
    quote: ""
  });

  // Auto-play interval: switch slide every 6 seconds, paused when hovering or form is open
  useEffect(() => {
    if (isHovered || showReviewForm) return;
    const interval = setInterval(() => {
      setActiveTestimonialIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(interval);
  }, [isHovered, showReviewForm, testimonials.length]);

  const wellnessInsights = [
    {
      id: "i1",
      categoryLabel: "Self-Care Ritual",
      title: "The 20-Minute Posture Reset",
      content: "After long sessions of desk work, your chest muscles contract, pulling your head forward. Dedicate 20 minutes to a passive chest-opener: place a rolled towel along your spine and lie back on it, allowing your arms to fall to the sides. Breathe deeply into your ribs to release tension in the pectoral fascia.",
      author: "Elena Rostova, Lead Therapist"
    },
    {
      id: "i2",
      categoryLabel: "Massage Benefits",
      title: "Post-Therapy Lymphatic Hydration",
      content: "Deep bodywork stimulates cellular circulation and releases metabolic residues trapped in dense muscle fibers. Drinking structured warm water immediately following a session is vital—it supports your lymphatic system in flushing out these residues, preventing next-day muscle soreness and fatigue.",
      author: "Dr. Clara Thorne, Somatic Specialist"
    },
    {
      id: "i3",
      categoryLabel: "Somatic Mindset",
      title: "Nervous System Grounding (4-7-8)",
      content: "If you carry mental fatigue, your muscles remain chronically alert. Restore parasympathetic tone by practicing the 4-7-8 breathing method: inhale for 4 seconds, hold for 7 seconds, and exhale slowly for 8 seconds. Repeating this cycle four times signals safety to the autonomic nervous system, promoting muscular release.",
      author: "Arthur Sterling, Movement Coach"
    }
  ];

  const benefits = [
    {
      icon: <Sparkles className="h-6 w-6 text-organic-600" />,
      title: "Profound Stillness & Stress Relief",
      desc: "Systematically reduces cortisol levels while stimulating natural calming pathways to restore the autonomic nervous system."
    },
    {
      icon: <Activity className="h-6 w-6 text-organic-600" />,
      title: "Chronic Muscle Release",
      desc: "Deliberate slow pressure releases persistent physical holding patterns and metabolic residues from deep muscle fibers."
    },
    {
      icon: <Heart className="h-6 w-6 text-organic-600" />,
      title: "Vascular & Cellular Nourishment",
      desc: "Promotes customized circulation, feeding damaged cellular tissues and promoting overall physical balance."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-organic-600" />,
      title: "Nervous System Centering",
      desc: "Masterful hands ground high-frequency mental loops, inducing deeper restorative sleep cycles and inner peace."
    }
  ];

  const faqs = [
    {
      q: "What should I expect during my first therapeutic session?",
      a: "Every ritual begins with a 10-minute baseline consultation. We discuss your physical concerns, target holding patterns, and select customized essential oils. You will receive customized care with heated linens, premium oils, and professional expertise."
    },
    {
      q: "How do I request a personalized treatment plan?",
      a: "Simply complete our Inquiry form, selecting 'General / Custom Consultation' or specify your somatic focus domains. Elena and our dedicated specialists will design a custom restorative session mapping directly to your musculoskeletal patterns."
    },
    {
      q: "What makes Elara Wellness a premium therapeutic sanctuary?",
      a: "We blend medical-grade hygiene standards and orthopedic science with an artistic, high-end, luxury spa environment. Our spaces are acoustically isolated, climate-controlled, and utilize organic, allergen-free botanical extracts."
    }
  ];

  const toggleGoal = (goal: string) => {
    setSelectedGoals(prev => 
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const handleInquireGoalPlan = () => {
    onSelectService("Customized Treatment Plan");
  };

  return (
    <div className="space-y-28 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center bg-organic-100 overflow-hidden py-12 md:py-20 border-b border-organic-200">
        <div className="absolute inset-0 bg-radial-gradient from-transparent to-organic-100/60 z-0" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Left Col: Copy */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8 text-left md:col-span-7"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-organic-200 text-organic-600 text-[11px] font-semibold tracking-[0.2em] uppercase">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-organic-600" />
                The Sanctuary of Elara
              </div>
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-light text-organic-800 leading-[1.05] tracking-tight">
                The Art of <br />
                <span className="italic font-medium text-organic-600">Stillness & Flow</span>
              </h1>
              <p className="text-base sm:text-lg text-organic-500 font-light leading-relaxed max-w-lg sans">
                Experience a bespoke sanctuary designed for complete physical restoration. Premium, slow-crafted therapeutic bodywork tailored precisely to your biological rhythm.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-4 sans">
                <button
                  onClick={onBookClick}
                  className="bg-organic-600 hover:bg-organic-700 text-white font-semibold tracking-widest text-xs uppercase px-8 py-4 rounded-full shadow-md hover:shadow-xl transition-all duration-200 cursor-pointer flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  Request Consultation
                </button>
                <button
                  onClick={() => {
                    setCurrentTab("services");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="bg-transparent hover:bg-organic-200 text-organic-800 font-semibold tracking-widest text-xs uppercase border border-organic-300 px-8 py-4 rounded-full transition-colors flex items-center gap-2 cursor-pointer"
                >
                  Explore Rituals
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>

            {/* Right Col: Theme Architecture Image Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="md:col-span-5 flex justify-center relative"
            >
              <div className="absolute inset-0 bg-organic-200/50 rounded-[3rem] -rotate-3 scale-95" />
              
              <div className="relative w-64 h-96 rounded-t-full overflow-hidden shadow-2xl border-4 border-white bg-organic-200 z-10">
                <img
                  src={ASSIGNMENT_REGISTRY.hero_background}
                  alt="Elegant Healing Ritual"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-neutral-900/10 mix-blend-multiply" />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-organic-100 shadow-lg text-left">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-organic-600 text-organic-600" />
                    <span className="text-[11px] font-mono tracking-widest text-organic-500 uppercase">Certified Somatic Expert</span>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full bg-organic-600/10 border border-organic-600/20 flex items-center justify-center text-organic-600 font-serif italic text-2xl z-20">
                ॐ
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* CORE BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 rounded-3xl border border-organic-250 shadow-sm hover:shadow-md transition-all duration-300 text-left space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-organic-100 flex items-center justify-center">
                {benefit.icon}
              </div>
              <h3 className="font-serif text-lg font-medium text-organic-850">
                {benefit.title}
              </h3>
              <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                {benefit.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PROMINENT SECTION: SPECIAL TREATMENTS & PREMIUM EXPERIENCES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
            Exclusive Wellness Programs
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
            Special Treatments & Premium Experiences
          </h2>
          <p className="text-organic-500 font-light leading-relaxed sans text-sm">
            Indulge in our collection of high-end, multi-stage luxury wellness programs designed for deep biological resetting, complete physical rejuvenation, and total sensory restoration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SPECIAL_TREATMENTS.slice(0, 3).map((treatment, idx) => (
            <motion.div
              key={treatment.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="bg-stone-50 rounded-3xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group relative text-left"
            >
              <div className="absolute top-4 left-4 z-20 bg-organic-850/90 text-[9px] font-mono tracking-widest text-amber-400 font-semibold uppercase px-3 py-1 rounded-full border border-amber-500/30">
                ★ Premium Choice
              </div>
              
              <div className="h-64 relative overflow-hidden bg-organic-100">
                {treatment.imageUrl ? (
                  <img
                    src={treatment.imageUrl}
                    alt={treatment.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-stone-50 to-organic-100/50 flex flex-col items-center justify-center p-6 text-center">
                    <Sparkles className="h-7 w-7 text-organic-400/80 mb-2 animate-pulse" />
                    <span className="text-[9px] font-mono tracking-[0.2em] text-organic-500 uppercase">Curated Somatic Ceremony</span>
                  </div>
                )}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-6 pt-12">
                  <div className="flex justify-between items-end text-white">
                    <span className="text-xs font-mono uppercase bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-md">
                      {treatment.duration}
                    </span>
                    <span className="font-serif text-3xl font-light text-amber-300">
                      ${treatment.price}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="font-serif text-2xl font-light text-organic-800 group-hover:text-organic-600 transition-colors">
                    {treatment.name}
                  </h3>
                  <p className="text-xs text-organic-500 font-light leading-relaxed sans line-clamp-4">
                    {treatment.description}
                  </p>
                  
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-organic-600 block font-semibold">Treatment Benefits:</span>
                    <ul className="space-y-1">
                      {treatment.benefits.slice(0, 3).map((b, bIdx) => (
                        <li key={bIdx} className="text-[11px] text-organic-600 flex items-start gap-1.5 font-light leading-snug sans">
                          <Check className="h-3 w-3 text-organic-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-6 border-t border-organic-200/60 flex items-center">
                  <button
                    onClick={() => onSelectService(treatment.name)}
                    className="w-full bg-organic-600 group-hover:bg-organic-700 text-white font-bold tracking-widest text-[11px] uppercase py-3 rounded-full shadow-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Inquire About Treatment
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE SECTION: PERSONALIZED TREATMENT PLANS */}
      <section className="bg-stone-50 border-y border-organic-200 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-5 space-y-6 text-left">
              <div className="inline-flex items-center gap-1.5 text-organic-600 font-mono text-xs uppercase tracking-wider font-semibold">
                <Award className="h-4 w-4" /> Bespoke Therapy
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 leading-tight">
                Personalized <br />
                <span className="italic font-medium text-organic-600">Treatment Plans</span>
              </h2>
              <p className="text-organic-500 font-light text-sm leading-relaxed sans">
                Our bodywork plans are custom-tailored around your direct physiological needs. Select your specific health goals and pillars on the right, and launch a bespoke somatic inquiry. Our team will design a specialized program mapping directly to your musculoskeletal patterns.
              </p>
              
              <div className="bg-white p-4 rounded-2xl border border-organic-200 flex items-start gap-3 text-xs text-organic-600 font-light max-w-md shadow-sm">
                <Check className="h-5 w-5 text-organic-600 shrink-0 mt-0.5" />
                <span>All customized program requests are instantly transmitted directly to our secure administrative inquiry center for concierge response.</span>
              </div>
            </div>

            {/* Interactive selection box */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-[2rem] border border-organic-200 shadow-md space-y-6">
              <h3 className="font-serif text-xl font-light text-organic-800 text-left">Identify Your Somatic Focus Domains:</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  "Relaxation", "Stress Relief", "Muscle Recovery", 
                  "Pain Management", "Wellness Maintenance", "Sports Recovery", 
                  "Sleep Improvement", "Skin Serums", "Warm Volcanics"
                ].map((goal) => {
                  const isSelected = selectedGoals.includes(goal);
                  return (
                    <button
                      type="button"
                      key={goal}
                      onClick={() => toggleGoal(goal)}
                      className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                        isSelected 
                          ? "border-organic-600 bg-organic-100/40 text-organic-900 font-medium" 
                          : "border-organic-200 hover:border-organic-350 text-organic-500"
                      }`}
                    >
                      <span className="text-xs font-light">{goal}</span>
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? "border-organic-600 bg-organic-600 text-white" : "border-organic-300"
                      }`}>
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-organic-100 flex flex-col sm:flex-row items-center justify-between gap-4 sans">
                <div className="text-left">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-organic-400 block">Plan Program Scope</span>
                  <span className="font-serif text-lg font-bold text-organic-700">90 Min Bespoke Session</span>
                </div>
                <button
                  type="button"
                  onClick={handleInquireGoalPlan}
                  className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full shadow-sm flex items-center gap-2 cursor-pointer transition-all"
                >
                  Request Customized Plan
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Services Menu Highlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">
            Curated Ceremonies
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
            Restorative Healing Practices
          </h2>
          <p className="text-organic-500 font-light leading-relaxed sans text-sm">
            Our traditional bodywork therapies are custom mapped to your physical baseline. From light flow state meridian touch to restorative deep tissue release.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {AVAILABLE_SERVICES.slice(0, 3).map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="bg-white rounded-2xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group text-left"
            >
              <div className="h-56 relative overflow-hidden bg-organic-100">
                {service.imageUrl ? (
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-stone-50 to-organic-100/40 flex flex-col items-center justify-center p-6 text-center">
                    <Heart className="h-6 w-6 text-organic-400/80 mb-2" />
                    <span className="text-[9px] font-mono tracking-[0.2em] text-organic-500 uppercase">Bespoke Somatic Therapy</span>
                  </div>
                )}
                <div className="absolute top-4 right-4 bg-organic-850/95 backdrop-blur-sm px-4 py-1 rounded-full text-white text-[10px] font-mono tracking-widest uppercase">
                  {service.duration}
                </div>
              </div>
              <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono tracking-widest text-organic-400 uppercase">
                    Featured Ritual
                  </span>
                  <h3 className="font-serif text-2xl font-light text-organic-800 group-hover:text-organic-600 transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-xs text-organic-500 font-light leading-relaxed sans line-clamp-3">
                    {service.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-organic-100 flex items-center justify-between">
                  <span className="font-serif text-xl font-semibold text-organic-800">
                    ${service.price}
                  </span>
                  <button
                    onClick={() => onSelectService(service.name)}
                    className="text-[10px] font-mono tracking-[0.2em] font-semibold text-organic-600 hover:text-organic-800 uppercase flex items-center gap-1 group-hover:gap-2 transition-all cursor-pointer"
                  >
                    Select Ritual <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <button
            onClick={() => {
              setCurrentTab("services");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-xs font-mono uppercase tracking-[0.2em] font-bold text-organic-600 hover:text-organic-800 border-b border-organic-300 pb-1.5 hover:border-organic-600 transition-all cursor-pointer"
          >
            Explore Full Therapies Menu
          </button>
        </div>
      </section>

      {/* RECURRING WELLNESS PLANS (MEMBERSHIPS) */}
      <section className="bg-stone-50 py-24 border-y border-organic-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
              Continuous Healing
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
              Somatic Wellness Memberships
            </h2>
            <p className="text-organic-500 font-light leading-relaxed sans text-sm">
              Establish a regular, therapeutic cadence of self-preservation with our exclusive members-only subscription tiers. Maintain structural alignment and deep relaxation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MEMBERSHIPS.map((membership, idx) => {
              const isGold = membership.id === "gold-membership";
              const isPlatinum = membership.id === "platinum-membership";
              return (
                <div 
                  key={membership.id}
                  className={`rounded-3xl p-8 flex flex-col justify-between h-full relative overflow-hidden transition-all duration-300 border text-left ${
                    isPlatinum 
                      ? "bg-organic-850 text-white border-organic-750 shadow-xl scale-102"
                      : isGold
                        ? "bg-white text-organic-850 border-organic-300 shadow-md scale-100"
                        : "bg-stone-100 text-organic-700 border-organic-200/60 scale-98"
                  }`}
                >
                  {isPlatinum && (
                    <div className="absolute top-4 right-4 bg-amber-500 text-neutral-950 font-mono text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full shadow-sm">
                      VIP Elite Choice
                    </div>
                  )}
                  {isGold && (
                    <div className="absolute top-4 right-4 bg-organic-200 text-organic-800 font-mono text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full border border-organic-300/55">
                      Most Popular
                    </div>
                  )}
                  
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-light">{membership.name}</h3>
                      <p className={`text-[11px] font-light ${isPlatinum ? "text-organic-300" : "text-organic-500"}`}>
                        {membership.description}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-1 py-4 border-y border-organic-200/20">
                      <span className="font-serif text-5xl font-bold tracking-tight">{membership.price}</span>
                      <span className={`text-xs font-mono uppercase tracking-widest ${isPlatinum ? "text-organic-300" : "text-organic-450"}`}>
                        / {membership.period}
                      </span>
                    </div>

                    <div className="space-y-3 pt-2">
                      <span className={`text-[9px] font-mono uppercase tracking-widest font-semibold block ${isPlatinum ? "text-amber-400" : "text-organic-600"}`}>
                        Member Privileges:
                      </span>
                      <ul className="space-y-2.5">
                        {membership.benefits.map((benefit, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5 text-xs font-light leading-snug sans text-left">
                            <Check className={`h-4 w-4 shrink-0 mt-0.5 ${isPlatinum ? "text-amber-400" : "text-organic-600"}`} />
                            <span className={isPlatinum ? "text-organic-150" : "text-organic-650"}>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-8">
                    <button
                      type="button"
                      onClick={() => onSelectService(`${membership.name} Inquiry`)}
                      className={`w-full font-bold tracking-widest text-[11px] uppercase py-3.5 rounded-full transition-all text-center cursor-pointer ${
                        isPlatinum
                          ? "bg-amber-500 hover:bg-amber-600 text-neutral-950"
                          : isGold
                            ? "bg-organic-600 hover:bg-organic-700 text-white"
                            : "bg-organic-200 hover:bg-organic-300 text-organic-800"
                      }`}
                    >
                      Subscribe & Inquire
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLIENT TESTIMONIALS & REVIEWS SECTION */}
      <section className="bg-stone-50 py-24 border-b border-organic-200">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block font-mono">
              Voices of Healing
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 tracking-tight">
              Client Wellness Journeys
            </h2>
            <p className="text-organic-500 font-light leading-relaxed sans text-xs sm:text-sm">
              Real stories of rejuvenation, deep stillness, and somatic recovery shared by current members of our wellness sanctuary.
            </p>
          </div>

          {/* Testimonial Display Carousel Card */}
          <div 
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="bg-white border border-organic-200 rounded-[2.5rem] p-8 sm:p-14 shadow-md relative min-h-[350px] flex flex-col justify-between overflow-hidden transition-all duration-300 hover:shadow-lg"
          >
            {/* Elegant corner decorative element */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-organic-50 rounded-bl-full flex items-center justify-center">
              <Quote className="h-6 w-6 text-organic-200/80 translate-x-3 -translate-y-3" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonialIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                {/* Rating stars */}
                <div className="flex gap-1">
                  {Array.from({ length: testimonials[activeTestimonialIdx]?.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Big quote text */}
                <blockquote className="font-serif text-lg sm:text-2xl italic font-light text-organic-850 leading-relaxed">
                  "{testimonials[activeTestimonialIdx]?.quote}"
                </blockquote>

                {/* Client info */}
                <div className="border-t border-organic-100 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-serif text-base font-semibold text-organic-850">
                      {testimonials[activeTestimonialIdx]?.name}
                    </h4>
                    <p className="text-[11px] text-organic-400 font-mono uppercase tracking-wider mt-0.5 font-mono">
                      {testimonials[activeTestimonialIdx]?.role}
                    </p>
                  </div>
                  {testimonials[activeTestimonialIdx]?.service && (
                    <div className="bg-organic-50 border border-organic-200/50 rounded-xl px-4 py-1.5 self-start sm:self-auto">
                      <span className="text-[10px] font-mono uppercase text-organic-500 tracking-wider font-mono">
                        Ritual: {testimonials[activeTestimonialIdx]?.service}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Carousel Controls */}
            <div className="flex items-center justify-between border-t border-organic-100 pt-6 mt-8">
              <div className="flex gap-1.5 flex-wrap max-w-[70%]">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTestimonialIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeTestimonialIdx ? "w-6 bg-organic-600" : "w-2 bg-organic-200 hover:bg-organic-300"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setActiveTestimonialIdx((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))
                  }
                  className="p-2 rounded-full border border-organic-200 text-organic-600 hover:bg-organic-50 active:scale-95 transition-all cursor-pointer"
                  aria-label="Previous feedback"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    setActiveTestimonialIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))
                  }
                  className="p-2 rounded-full border border-organic-200 text-organic-600 hover:bg-organic-50 active:scale-95 transition-all cursor-pointer"
                  aria-label="Next feedback"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Trigger & Form container */}
          <div className="mt-8 text-center">
            {!showReviewForm ? (
              <motion.button
                onClick={() => {
                  setShowReviewForm(true);
                  setReviewFormSubmitted(false);
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] font-bold text-organic-600 hover:text-organic-800 border border-organic-300/80 px-6 py-3.5 rounded-full hover:bg-organic-100 transition-all cursor-pointer shadow-sm"
              >
                <Plus className="h-4 w-4" /> Share Your Sanctuary Story
              </motion.button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-organic-200 rounded-[2rem] p-6 sm:p-10 shadow-md text-left max-w-3xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-organic-100">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-organic-600" />
                    <h3 className="font-serif text-xl font-medium text-organic-850">Share Your Experience</h3>
                  </div>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className="text-xs font-mono uppercase tracking-widest text-organic-400 hover:text-organic-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {reviewFormSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 space-y-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-organic-100 text-organic-600 flex items-center justify-center mx-auto text-xl font-semibold">
                      ✓
                    </div>
                    <h4 className="font-serif text-lg text-organic-800">Feedback Added Successfully</h4>
                    <p className="text-xs text-organic-500 max-w-md mx-auto leading-relaxed">
                      Thank you for sharing your experience! Your testimonial has been added to the dynamic carousel above so that you and other visitors can read it immediately.
                    </p>
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className="bg-organic-600 hover:bg-organic-700 text-white font-semibold tracking-widest text-[10px] uppercase px-6 py-3 rounded-full transition-all cursor-pointer mt-2"
                    >
                      Back to Slider
                    </button>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newReview.name || !newReview.quote) return;

                      const id = `user-t-${Date.now()}`;
                      const formattedReview = {
                        id,
                        name: newReview.name,
                        role: newReview.role || "Sanctuary Guest",
                        service: newReview.service,
                        rating: newReview.rating,
                        quote: newReview.quote
                      };

                      // Get current stored custom reviews
                      try {
                        const storedStr = localStorage.getItem("elara_testimonials") || "[]";
                        const stored = JSON.parse(storedStr);
                        stored.push(formattedReview);
                        localStorage.setItem("elara_testimonials", JSON.stringify(stored));
                        
                        // Prepend/append to current displayed reviews
                        setTestimonials(prev => [...prev, formattedReview]);
                        
                        // Immediately point active index to newly created testimonial!
                        setActiveTestimonialIdx(testimonials.length);
                        setReviewFormSubmitted(true);
                        
                        // Clear review state
                        setNewReview({
                          name: "",
                          role: "Sanctuary Guest",
                          service: "Swedish Massage",
                          rating: 5,
                          quote: ""
                        });
                      } catch (err) {
                        console.error("Error writing feedback:", err);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-organic-400 uppercase tracking-wider block">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={newReview.name}
                          onChange={(e) => setNewReview(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-stone-50 border border-organic-200 rounded-xl px-4 py-2.5 text-organic-800 text-xs focus:outline-none focus:border-organic-600 transition-all sans"
                          placeholder="Eleanor Vance"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-organic-400 uppercase tracking-wider block">
                          Sanctuary Role/Headline
                        </label>
                        <input
                          type="text"
                          value={newReview.role}
                          onChange={(e) => setNewReview(prev => ({ ...prev, role: e.target.value }))}
                          className="w-full bg-stone-50 border border-organic-200 rounded-xl px-4 py-2.5 text-organic-800 text-xs focus:outline-none focus:border-organic-600 transition-all sans"
                          placeholder="e.g., Dedicated Somatic Member"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-organic-400 uppercase tracking-wider block">
                          Service Received
                        </label>
                        <select
                          value={newReview.service}
                          onChange={(e) => setNewReview(prev => ({ ...prev, service: e.target.value }))}
                          className="w-full bg-stone-50 border border-organic-200 rounded-xl px-4 py-2.5 text-organic-800 text-xs focus:outline-none focus:border-organic-600 transition-all sans"
                        >
                          <option value="Swedish Massage">Swedish Massage</option>
                          <option value="Deep Tissue Ritual">Deep Tissue Ritual</option>
                          <option value="Myofascial Release Ceremony">Myofascial Release Ceremony</option>
                          <option value="Hot Basalt Stone Therapy">Hot Basalt Stone Therapy</option>
                          <option value="Nuru Massage Experience">Nuru Massage Experience</option>
                          <option value="VIP Wellness Experience">VIP Wellness Experience</option>
                          <option value="Stress Detox Therapy">Stress Detox Therapy</option>
                          <option value="Muscle Recovery Program">Muscle Recovery Program</option>
                          <option value="Aromatherapy Wellness Session">Aromatherapy Wellness Session</option>
                          <option value="Premium Relaxation Experience">Premium Relaxation Experience</option>
                          <option value="Couples Luxury Treatment">Couples Luxury Treatment</option>
                          <option value="Executive Stress Relief Package">Executive Stress Relief Package</option>
                          <option value="Signature Therapy Experience">Signature Therapy Experience</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-organic-400 uppercase tracking-wider block">
                          Star Rating
                        </label>
                        <div className="flex gap-2 py-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                              className="focus:outline-none transition-transform active:scale-125 cursor-pointer"
                              aria-label={`Rate ${star} Stars`}
                            >
                              <Star 
                                className={`h-5 w-5 ${
                                  star <= newReview.rating 
                                    ? "fill-amber-400 text-amber-400" 
                                    : "text-organic-200 hover:text-amber-300"
                                }`} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-organic-400 uppercase tracking-wider block">
                        Your Story / Feedback
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={newReview.quote}
                        onChange={(e) => setNewReview(prev => ({ ...prev, quote: e.target.value }))}
                        className="w-full bg-stone-50 border border-organic-200 rounded-xl px-4 py-2.5 text-organic-800 text-xs focus:outline-none focus:border-organic-600 transition-all sans resize-none"
                        placeholder="Write a brief account of your physical or mental restoration at Elara..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-organic-600 hover:bg-organic-700 text-white font-semibold tracking-widest text-[10px] uppercase py-3 rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Submit Experience Review
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </section>


      {/* CURATED INSIGHTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block font-mono">
            Somatic Wisdom
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 tracking-tight">
            Curated Wellness Insights
          </h2>
          <p className="text-organic-500 font-light leading-relaxed sans text-xs sm:text-sm">
            Educating and empowering you to maintain somatic flexibility, muscle relief, and neurological calm in your daily life.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {wellnessInsights.map((insight) => (
            <div key={insight.id} className="bg-white p-8 rounded-3xl border border-organic-200 shadow-sm text-left flex flex-col justify-between h-full space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <span className="text-[10px] font-mono tracking-widest text-organic-450 uppercase block font-mono">
                  {insight.categoryLabel}
                </span>
                <h3 className="font-serif text-xl font-light text-organic-800">
                  {insight.title}
                </h3>
                <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                  {insight.content}
                </p>
              </div>
              <p className="text-[11px] font-medium text-organic-600 font-serif border-t border-organic-100 pt-4">
                — {insight.author}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 font-semibold uppercase block font-mono">
            Sanctuary Q&A
          </span>
          <h2 className="font-serif text-3xl font-light text-organic-800 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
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
                  <span className="font-serif text-sm sm:text-base font-medium text-organic-800 leading-snug">
                    {faq.q}
                  </span>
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
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
