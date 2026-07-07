import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronDown, Sparkles, Heart, Activity, ShieldCheck, Star, ArrowRight, 
  Clock, MapPin, Send, Phone, Mail, Check, Gift, Landmark, Award, Camera,
  ChevronLeft, ChevronRight, Quote
} from "lucide-react";
import { AVAILABLE_SERVICES, SPECIAL_TREATMENTS, MEMBERSHIPS, GIFT_PACKAGES } from "../types";
import { GALLERY_IMAGES, ASSIGNMENT_REGISTRY } from "../data/images";

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
  onBookClick: () => void;
  onSelectService: (serviceId: string) => void;
}

export default function HomeView({ setCurrentTab, onBookClick, onSelectService }: HomeViewProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", msg: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Wellness Insights State
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentTipIdx, setCurrentTipIdx] = useState<number>(0);

  const wellnessInsights = [
    {
      id: "i1",
      category: "self-care",
      categoryLabel: "Self-Care Ritual",
      title: "The 20-Minute Posture Reset",
      content: "After long sessions of desk work, your chest muscles contract, pulling your head forward. Dedicate 20 minutes to a passive chest-opener: place a rolled towel along your spine and lie back on it, allowing your arms to fall to the sides. Breathe deeply into your ribs to release tension in the pectoral fascia.",
      readTime: "2 min read",
      author: "Elena Rostova, Lead Therapist"
    },
    {
      id: "i2",
      category: "massage-science",
      categoryLabel: "Massage Benefits",
      title: "Post-Therapy Lymphatic Hydration",
      content: "Deep bodywork stimulates cellular circulation and releases metabolic residues trapped in dense muscle fibers. Drinking structured warm water immediately following a session is vital—it supports your lymphatic system in flushing out these residues, preventing next-day muscle soreness and fatigue.",
      readTime: "3 min read",
      author: "Dr. Clara Thorne, Somatic Specialist"
    },
    {
      id: "i3",
      category: "mind-body",
      categoryLabel: "Somatic Mindset",
      title: "Nervous System Grounding (4-7-8)",
      content: "If you carry mental fatigue, your muscles remain chronically alert. Restore parasympathetic tone by practicing the 4-7-8 breathing method: inhale for 4 seconds, hold for 7 seconds, and exhale slowly for 8 seconds. Repeating this cycle four times signals safety to the autonomic nervous system, promoting muscular release.",
      readTime: "1 min read",
      author: "Arthur Sterling, Movement Coach"
    },
    {
      id: "i4",
      category: "self-care",
      categoryLabel: "Self-Care Ritual",
      title: "Fascial Release Rocking Practice",
      content: "Fascia—the connective tissue wrapping your muscles—becomes rigid with stagnation. Every morning, spend 5 minutes gently rocking your hips back and forth or rolling your feet over a tennis ball. This hydration technique keeps the collagen fibers of your fascia fluid, elastic, and pain-free.",
      readTime: "2 min read",
      author: "Elena Rostova, Lead Therapist"
    },
    {
      id: "i5",
      category: "massage-science",
      categoryLabel: "Massage Benefits",
      title: "Why Consistent Rhythm Matters",
      content: "A single massage releases acute tension, but somatic memory causes muscles to revert to old holding patterns within weeks. Committing to a consistent 3-to-4 week cadence retrains the nervous system, structurally remodeling your posture and preventing chronic pain from solidifying.",
      readTime: "3 min read",
      author: "Dr. Marcus Thorne, Sanctuary Guest"
    },
    {
      id: "i6",
      category: "mind-body",
      categoryLabel: "Somatic Mindset",
      title: "Vagus Nerve Cold Calibration",
      content: "Your vagus nerve regulates physical calm. Splash cold water on your face or place a chilled compress on your chest for 30 seconds when stress levels spike. This sudden temperature calibration stimulates vagal tone, lowering high heart rates and relieving tension in the neck, throat, and jaws.",
      readTime: "2 min read",
      author: "Sienna Brooks, Somatic Educator"
    }
  ];

  const dailyTips = [
    "Unclench your jaw right now, let your shoulders drop away from your ears, and take one full, deep breath.",
    "Every hour of desk work deserves 2 minutes of standing up and looking into the distance to recalibrate your eyes and spine.",
    "Try walking barefoot on natural soil or grass today for 5 minutes. Grounding helps normalize autonomic nervous system rhythm.",
    "Incorporate gentle neck rolls into your evening routine. Let your breath lead the movement to soothe cervical strain.",
    "Warm a small amount of botanical oil in your hands and massage the soles of your feet before bed to promote restorative sleep.",
    "Acknowledge where your body is holding tension today without judgment. Simply direct a slow, warm exhale into that space."
  ];

  const filteredInsights = selectedCategory === "all"
    ? wellnessInsights
    : wellnessInsights.filter(insight => insight.category === selectedCategory);

  const handleNextTip = () => {
    setCurrentTipIdx((prev) => (prev + 1) % dailyTips.length);
  };

  // Personalized Treatment Plan State
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  
  // Gift Card Voucher State
  const [selectedGiftPkg, setSelectedGiftPkg] = useState(GIFT_PACKAGES[0].id);
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [generatedVoucher, setGeneratedVoucher] = useState<{
    code: string;
    recipient: string;
    sender: string;
    packageName: string;
    price: number;
  } | null>(null);

  // Testimonials State
  const [testimonials, setTestimonials] = useState(() => {
    const saved = localStorage.getItem("somatic_testimonials");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore parsing error
      }
    }
    return [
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
      }
    ];
  });

  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [showAddTestimonial, setShowAddTestimonial] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    name: "",
    service: "Nuru Massage Experience",
    rating: 5,
    quote: ""
  });
  const [testimonialSubmitted, setTestimonialSubmitted] = useState(false);

  const handleAddTestimonialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestimonial.name.trim() || !newTestimonial.quote.trim()) return;

    const added = {
      id: "t_" + Date.now(),
      name: newTestimonial.name.trim(),
      role: "Somatic Sanctuary Guest",
      service: newTestimonial.service,
      rating: newTestimonial.rating,
      quote: newTestimonial.quote.trim()
    };

    const updated = [...testimonials, added];
    setTestimonials(updated);
    localStorage.setItem("somatic_testimonials", JSON.stringify(updated));
    setActiveTestimonialIdx(updated.length - 1); // Focus on the new submission
    setTestimonialSubmitted(true);
    setNewTestimonial({ name: "", service: "Nuru Massage Experience", rating: 5, quote: "" });
    setTimeout(() => {
      setTestimonialSubmitted(false);
      setShowAddTestimonial(false);
    }, 4000);
  };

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

  // Premium editorial testimonials
  const premiumTestimonials = [
    {
      quote: "My weekly ritual at Elara Wellness has transformed how I live. The ambient room warmth, customized sensory aromatherapy, and the incredible, highly precise myofascial releases are completely unparalleled. This is high-end craftsmanship.",
      author: "Evelyn Sterling",
      role: "Somatic Practitioner & Instructor",
      rating: 5,
      storyTitle: "Chronic Back Recovery"
    },
    {
      quote: "As an executive carrying constant physical tension and cognitive fatigue, finding a somatic therapist who treats bodywork as a clinical and artistic discipline is rare. Elara delivers world-class results.",
      author: "Marcus Sterling",
      role: "Global Creative Director",
      rating: 5,
      storyTitle: "Posture Alignment Progress"
    },
    {
      quote: "A perfect sanctuary of quietude. From the organic linen weights to the heated stones and raw botanical extracts, everything is curated with sacred attention to luxury, care, and orthopedic science.",
      author: "Dr. Clara Thorne",
      role: "Integrative Health Specialist",
      rating: 5,
      storyTitle: "Systemic Cortisol Detox"
    }
  ];

  // Masonry gallery images mapped with custom grid span structures
  const galleryImages = GALLERY_IMAGES.map((img, index) => {
    // Elegant, curated masonry structure for non-duplicated remaining gallery assets
    let span = "col-span-1";
    if (index === 0) span = "md:col-span-2 md:row-span-2";
    else if (index === 1) span = "md:col-span-1 md:row-span-2";

    return {
      url: img.url,
      caption: img.title,
      description: img.desc,
      span
    };
  });

  const faqs = [
    {
      q: "What should I expect during my first therapeutic session?",
      a: "Every ritual begins with a 10-minute consultation. We discuss your physical baseline, any somatic holding patterns, and select customized essential oils. You will receive customized care with heated linens, premium oils, and professional expertise."
    },
    {
      q: "How does the onboarding and booking approval system work?",
      a: "To maintain the absolute highest standard of care, we utilize a secure, manual pre-booking workflow. You select a service, complete the health form, upload proof of payment (Apple Gift Card or Cryptocurrency), and our administrator verifies it within 1-2 hours to finalize and schedule your slot."
    },
    {
      q: "What payment methods do you accept, and why?",
      a: "We accept secure digital payment receipts: Apple Gift Cards (widely accessible at retail and online stores) and major Cryptocurrencies (Bitcoin/Ethereum). This setup allows instant confirmation and preserves privacy."
    },
    {
      q: "Can I adjust my appointment time after submitting proof of payment?",
      a: "Absolutely! If you need to reschedule, simply contact us via phone or email at least 24 hours prior. Our admin will update your booking status and issue a rescheduled confirmation."
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.msg) {
      setContactSubmitted(true);
      setContactForm({ name: "", email: "", msg: "" });
      setTimeout(() => setContactSubmitted(false), 5000);
    }
  };

  const toggleGoal = (goal: string) => {
    setSelectedGoals(prev => 
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const handleBookCustomPlan = () => {
    onSelectService("customized-plan");
  };

  const handleGenerateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName || !senderName) return;

    const pkg = GIFT_PACKAGES.find(p => p.id === selectedGiftPkg);
    if (!pkg) return;

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    setGeneratedVoucher({
      code: `ELARA-VOUCH-${randomNum}`,
      recipient: recipientName,
      sender: senderName,
      packageName: pkg.name,
      price: pkg.price
    });
  };

  const activeGiftPackageObj = GIFT_PACKAGES.find(p => p.id === selectedGiftPkg);

  return (
    <div className="space-y-28 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center bg-organic-100 overflow-hidden py-12 md:py-20 border-b border-organic-200">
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
                  className="bg-organic-600 hover:bg-organic-700 text-white font-semibold tracking-widest text-xs uppercase px-8 py-4 rounded-full shadow-md hover:shadow-xl transition-all duration-200 cursor-pointer"
                >
                  Book Your Ritual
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

      {/* PROMINENT SECTION: SPECIAL TREATMENTS & PREMIUM EXPERIENCES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
            Exclusive Wellness Packages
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
              className="bg-stone-50 rounded-3xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group relative"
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
                    onClick={() => onSelectService(treatment.id)}
                    className="w-full bg-organic-600 group-hover:bg-organic-700 text-white font-bold tracking-widest text-[11px] uppercase py-3 rounded-full shadow-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Book Premium Package
                    <ArrowRight className="h-3.5 w-3.5" />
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
            Explore Special Treatments Catalog
          </button>
        </div>
      </section>

      {/* INTERACTIVE SECTION: PERSONALIZED TREATMENT PLANS */}
      <section className="bg-stone-50 border-y border-organic-200 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-1.5 text-organic-600 font-mono text-xs uppercase tracking-wider font-semibold">
                <Award className="h-4 w-4" /> Bespoke Therapy
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 leading-tight">
                Personalized <br />
                <span className="italic font-medium text-organic-600">Treatment Plans</span>
              </h2>
              <p className="text-organic-500 font-light text-sm leading-relaxed sans">
                Our bodywork plans are custom-tailored around your direct physiological needs. Select your specific health goals and pillars on the right, and launch a bespoke somatic intake request. Elena will curate a medical-grade plan tailored precisely for you.
              </p>
              
              <div className="bg-white p-4 rounded-2xl border border-organic-200 flex items-start gap-3 text-xs text-organic-600 font-light max-w-md shadow-sm">
                <Check className="h-5 w-5 text-organic-600 shrink-0 mt-0.5" />
                <span>All customized program selections are instantly transmitted directly to Elena's secure administrative dashboard for review.</span>
              </div>
            </div>

            {/* Interactive selection box */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-[2rem] border border-organic-200 shadow-md space-y-6">
              <h3 className="font-serif text-xl font-light text-organic-800">Identify Your Somatic Focus Domains:</h3>
              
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
                  onClick={handleBookCustomPlan}
                  className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-3.5 rounded-full shadow-sm flex items-center gap-2 cursor-pointer transition-all"
                >
                  Book Customized Plan
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Services Brief Section */}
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
          {(() => {
            const nuru = SPECIAL_TREATMENTS.find(t => t.id === "nuru-massage");
            const list = nuru ? [nuru, ...AVAILABLE_SERVICES.slice(0, 2)] : AVAILABLE_SERVICES.slice(0, 3);
            return list.map((service, idx) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                className="bg-white rounded-2xl overflow-hidden border border-organic-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group"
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
                      {service.id === "nuru-massage" ? "Premium Exclusive" : "Featured Ritual"}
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
                      onClick={() => onSelectService(service.id)}
                      className="text-[10px] font-mono tracking-[0.2em] font-semibold text-organic-600 hover:text-organic-800 uppercase flex items-center gap-1 group-hover:gap-2 transition-all cursor-pointer"
                    >
                      Select Ritual <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ));
          })()}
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
                  className={`rounded-3xl p-8 flex flex-col justify-between h-full relative overflow-hidden transition-all duration-300 border ${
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
                      onClick={onBookClick}
                      className={`w-full font-bold tracking-widest text-[11px] uppercase py-3.5 rounded-full transition-all text-center cursor-pointer ${
                        isPlatinum
                          ? "bg-amber-500 hover:bg-amber-600 text-neutral-950"
                          : isGold
                            ? "bg-organic-600 hover:bg-organic-700 text-white"
                            : "bg-organic-200 hover:bg-organic-300 text-organic-800"
                      }`}
                    >
                      Subscribe & Reserve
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
          <div className="bg-white border border-organic-200 rounded-[2.5rem] p-8 sm:p-14 shadow-md relative min-h-[350px] flex flex-col justify-between overflow-hidden">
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
              <div className="flex gap-1.5">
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
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    setActiveTestimonialIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))
                  }
                  className="p-2 rounded-full border border-organic-200 text-organic-600 hover:bg-organic-50 active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Addition Form */}
          <div className="mt-12 text-center">
            {!showAddTestimonial ? (
              <button
                onClick={() => setShowAddTestimonial(true)}
                className="bg-organic-850 hover:bg-organic-900 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider px-6 py-3 rounded-full border border-amber-500/25 transition-all shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                Share Your Wellness Experience
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl mx-auto bg-white border border-organic-200 rounded-3xl p-6 sm:p-8 text-left shadow-lg space-y-6"
              >
                <div className="flex justify-between items-center pb-4 border-b border-organic-100">
                  <h3 className="font-serif text-lg text-organic-850">Share Your Wellness Journey</h3>
                  <button
                    onClick={() => setShowAddTestimonial(false)}
                    className="text-xs text-organic-400 hover:text-organic-600 font-mono uppercase tracking-widest cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                </div>

                {testimonialSubmitted ? (
                  <div className="py-8 text-center space-y-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 border border-green-200">
                      <Check className="h-6 w-6" />
                    </div>
                    <h4 className="font-serif text-lg text-organic-800">Thank You for Sharing</h4>
                    <p className="text-xs text-organic-500 font-light leading-relaxed">
                      Your authentic review helps support other seekers on their wellness journeys. It is now featured in our active client carousel!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleAddTestimonialSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase text-organic-500 tracking-wider block font-mono">
                          Full Name
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Liam Sterling"
                          value={newTestimonial.name}
                          onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })}
                          className="w-full bg-stone-50 border border-organic-200/80 rounded-xl px-4 py-2.5 text-xs text-organic-850 focus:outline-none focus:border-organic-450 focus:bg-white transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase text-organic-500 tracking-wider block font-mono">
                          Selected Ritual
                        </label>
                        <select
                          value={newTestimonial.service}
                          onChange={(e) => setNewTestimonial({ ...newTestimonial, service: e.target.value })}
                          className="w-full bg-stone-50 border border-organic-200/80 rounded-xl px-3 py-2.5 text-xs text-organic-850 focus:outline-none focus:border-organic-450 focus:bg-white transition-all cursor-pointer"
                        >
                          <option value="Nuru Massage Experience">Nuru Massage Experience</option>
                          <option value="VIP Wellness Experience">VIP Wellness Experience</option>
                          <option value="Myofascial Release Ceremony">Myofascial Release Ceremony</option>
                          <option value="Nordic Deep Tissue Therapy">Nordic Deep Tissue Therapy</option>
                          <option value="Lymphatic Cleansing Ritual">Lymphatic Cleansing Ritual</option>
                          <option value="Lomi Lomi Restorative Session">Lomi Lomi Restorative Session</option>
                          <option value="Signature Swedish Therapy">Signature Swedish Therapy</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase text-organic-500 tracking-wider block font-mono">
                        Wellness Experience Rating
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            type="button"
                            key={val}
                            onClick={() => setNewTestimonial({ ...newTestimonial, rating: val })}
                            className="p-1.5 rounded-lg border border-organic-200/50 hover:bg-organic-50 transition-all flex items-center justify-center cursor-pointer"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                val <= newTestimonial.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-organic-300 hover:text-amber-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase text-organic-500 tracking-wider block font-mono">
                        Your Wellness Journey Quote
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Tell us about the physical relief, clarity, or stillness you found during your session..."
                        value={newTestimonial.quote}
                        onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                        className="w-full bg-stone-50 border border-organic-200/80 rounded-xl p-4 text-xs text-organic-850 focus:outline-none focus:border-organic-450 focus:bg-white transition-all resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-organic-800 hover:bg-organic-900 text-white font-mono text-[10px] font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all cursor-pointer shadow-md font-mono"
                    >
                      Publish Wellness Experience
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* GIFT CARD & WELLNESS VOUCHER GENERATOR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-organic-200 rounded-[3rem] p-8 sm:p-16 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-organic-100 filter blur-2xl opacity-80" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Info & Form */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-1.5 text-organic-600 font-mono text-xs uppercase tracking-wider font-semibold">
                <Gift className="h-4 w-4 animate-bounce" /> Wellness Vouchers
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 tracking-tight leading-tight">
                Gift Cards & <br />
                <span className="italic font-medium text-organic-600">Wellness Vouchers</span>
              </h2>
              <p className="text-organic-500 font-light text-sm leading-relaxed sans">
                Give the gift of deep restorative healing. Select a premium therapeutic gift package below, enter the personalized details, and instantly generate an exclusive digital wellness voucher certificate with a unique reservation key code.
              </p>

              <form onSubmit={handleGenerateVoucher} className="space-y-4 sans text-xs">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Select Gift Package</label>
                  <select
                    value={selectedGiftPkg}
                    onChange={(e) => {
                      setSelectedGiftPkg(e.target.value);
                      setGeneratedVoucher(null);
                    }}
                    className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs text-organic-800 focus:outline-none focus:border-organic-600"
                  >
                    {GIFT_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>{pkg.name} — ${pkg.price}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Recipient Name</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => {
                        setRecipientName(e.target.value);
                        setGeneratedVoucher(null);
                      }}
                      className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-organic-600"
                      placeholder="e.g. Eleanor Vance"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-500 uppercase mb-2">Sender Name</label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => {
                        setSenderName(e.target.value);
                        setGeneratedVoucher(null);
                      }}
                      className="w-full bg-organic-50 border border-organic-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-organic-600"
                      placeholder="e.g. Arthur Sterling"
                    />
                  </div>
                </div>

                {activeGiftPackageObj && (
                  <div className="bg-organic-50/50 border border-organic-200/50 p-4 rounded-xl space-y-1">
                    <span className="font-semibold text-organic-800 uppercase text-[9px] tracking-wider block">Package Includes:</span>
                    <ul className="space-y-1 font-light text-[11px] text-organic-600 list-disc list-inside">
                      {activeGiftPackageObj.benefits.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase py-3.5 rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Generate Digital Voucher Code
                  <Sparkles className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Right Interactive Certificate Output */}
            <div className="lg:col-span-6 flex items-center justify-center relative">
              <AnimatePresence mode="wait">
                {generatedVoucher ? (
                  <motion.div
                    key="certificate"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-md bg-organic-850 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative border-2 border-amber-500/20 overflow-hidden"
                  >
                    {/* Watermark/Ornament */}
                    <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/5 font-serif text-8xl italic z-0 select-none">
                      ॐ
                    </div>
                    
                    <div className="relative z-10 space-y-6">
                      <div className="border-b border-white/15 pb-4 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-organic-300 block">ELARA WELLNESS SANCTUARY</span>
                          <span className="font-serif italic text-sm text-amber-300 font-semibold tracking-wider">Luxury Treatment Certificate</span>
                        </div>
                        <span className="bg-amber-500 text-neutral-950 font-bold font-mono text-[9px] uppercase px-2.5 py-0.5 rounded tracking-wider shadow-sm">Active</span>
                      </div>

                      <div className="space-y-4 font-serif text-center">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-organic-300 block">Presented For</span>
                        <h4 className="text-3xl font-light italic text-amber-100 tracking-wide">{generatedVoucher.recipient}</h4>
                        <p className="text-xs font-light text-organic-200 sans">
                          Valid for the premium <strong className="text-white font-medium">{generatedVoucher.packageName}</strong> package ceremony, curated by Elena Rostova.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-y border-white/15 py-4 font-mono text-[10px] text-organic-300">
                        <div>
                          <span className="block text-[8px] uppercase tracking-wider text-organic-450">With Appreciation From</span>
                          <span className="text-white font-serif italic text-sm">{generatedVoucher.sender}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[8px] uppercase tracking-wider text-organic-450">Voucher Value</span>
                          <span className="text-amber-300 font-serif text-lg font-bold">${generatedVoucher.price} USD</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-center bg-white/5 border border-white/10 p-3.5 rounded-2xl">
                        <span className="text-[8px] font-mono uppercase tracking-[0.15em] text-organic-300 block">Unique Verification Reservation Key:</span>
                        <span className="font-mono text-base font-bold text-amber-300 tracking-widest select-all block">{generatedVoucher.code}</span>
                      </div>

                      <p className="text-[9px] text-organic-400 font-mono text-center leading-relaxed">
                        Redeem voucher inside the schedule booking form. Present this digital code or receipt copy during intake. Verified key is valid for 12 months.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    className="w-full max-w-md bg-organic-100 border border-dashed border-organic-300 rounded-3xl p-12 text-center text-organic-500 text-xs font-light space-y-4 flex flex-col justify-center items-center h-80"
                  >
                    <div className="w-16 h-16 rounded-full bg-white border border-organic-200 flex items-center justify-center text-organic-600 shadow-sm">
                      <Gift className="h-6 w-6" />
                    </div>
                    <div className="space-y-1 max-w-xs">
                      <h4 className="font-serif text-lg font-semibold text-organic-800">Your Luxury Certificate</h4>
                      <p className="sans leading-relaxed text-[11px]">Fill in the sender and recipient details on the left, select a wellness program package, and click generate to instantly view your verified copper-foiled voucher.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-24 border-y border-organic-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">
                Holistic Philosophy
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 leading-tight">
                Biological Rhythm & Integration
              </h2>
              <p className="text-organic-500 font-light text-sm leading-relaxed sans">
                Masterful bodywork is more than a momentary indulgence. It is a vital restorative therapy that addresses accumulated structural tension, returns the physical baseline to balance, and creates deep pathways of peace.
              </p>
              <div className="pt-4 sans">
                <button
                  onClick={onBookClick}
                  className="bg-organic-600 hover:bg-organic-700 text-white font-semibold text-xs tracking-widest uppercase px-8 py-4 rounded-full shadow-md transition-all cursor-pointer"
                >
                  Schedule Your Healing
                </button>
              </div>
            </div>

            {/* Right Bento Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {benefits.map((b, idx) => (
                <div key={idx} className="bg-organic-50 p-6 rounded-2xl border border-organic-200 shadow-sm space-y-3">
                  <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center border border-organic-200">
                    {b.icon}
                  </div>
                  <h3 className="font-serif text-xl font-light text-organic-800">{b.title}</h3>
                  <p className="text-xs text-organic-500 font-light leading-relaxed sans">{b.desc}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* EDITORIAL TESTIMONIALS & SUCCESS STORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
            Clinical Success Stories
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
            Testimonials & Clinical Journeys
          </h2>
          <p className="text-organic-500 font-light leading-relaxed sans text-sm">
            Read detailed personal reviews and physiological results from our long-term guests, medical professionals, and somatic practitioners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {premiumTestimonials.map((testimonial, idx) => (
            <div 
              key={idx}
              className="bg-stone-50 rounded-3xl p-8 border border-organic-200 shadow-sm space-y-6 text-left flex flex-col justify-between h-full hover:shadow-md transition-all duration-300"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="bg-organic-200 text-organic-850 px-2.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider font-semibold">
                    {testimonial.storyTitle}
                  </span>
                  <div className="flex text-amber-500">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                </div>

                <p className="font-serif italic text-base font-light text-organic-800 leading-relaxed">
                  "{testimonial.quote}"
                </p>
              </div>

              <div className="pt-6 border-t border-organic-100 sans">
                <h4 className="font-serif text-base font-bold text-organic-800">{testimonial.author}</h4>
                <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-organic-500 mt-0.5">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROFESSIONAL GALLERY (MASONRY LAYOUT) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" id="sanctuary-gallery">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
            The Space Of Stillness
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
            Our Sanctuary Spaces & Environment
          </h2>
          <p className="text-organic-500 font-light leading-relaxed sans text-sm">
            Step virtually inside Elara Wellness. A visual tour of our private heated treatment chambers, therapeutic equipment, raw botanical oils bar, and post-session meditation gardens. Click on any frame to explore in high-resolution detail.
          </p>
        </div>

        {/* Masonry grid with unique aspect ratios and dynamic sizing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 auto-rows-[250px] md:auto-rows-[280px]">
          {galleryImages.map((img, idx) => (
            <div 
              key={idx}
              onClick={() => setLightboxIndex(idx)}
              className={`group overflow-hidden rounded-3xl border border-organic-200 bg-organic-100 shadow-sm relative cursor-pointer ${img.span} transition-all duration-300 hover:shadow-lg`}
              id={`gallery-item-${idx}`}
            >
              <img
                src={img.url}
                alt={img.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                <div className="text-left text-white space-y-1.5 w-full">
                  <div className="flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-amber-300" />
                    <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-semibold">Sanctuary Portfolio</span>
                  </div>
                  <h4 className="font-serif text-lg font-normal text-stone-100 tracking-wide">{img.caption}</h4>
                  <p className="text-[11px] text-stone-300 font-light line-clamp-2 leading-relaxed font-sans">{img.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ELEGANT LIGHTBOX COMPONENT */}
        <AnimatePresence>
          {lightboxIndex !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[9999] flex flex-col justify-between p-4 md:p-8 select-none"
              onClick={() => setLightboxIndex(null)}
              id="gallery-lightbox"
            >
              {/* Lightbox Header Controls */}
              <div className="flex items-center justify-between text-white/80 w-full max-w-7xl mx-auto z-10 py-2">
                <div className="text-left">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400">Sanctuary View</span>
                  <div className="text-xs text-stone-300 font-mono mt-0.5">
                    {lightboxIndex + 1} <span className="text-stone-500">/</span> {galleryImages.length}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(null);
                  }}
                  className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                  id="lightbox-close-btn"
                  aria-label="Close Lightbox"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Main Content (Image & Navigations) */}
              <div className="flex-1 flex items-center justify-center relative max-w-7xl mx-auto w-full">
                {/* Previous Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + galleryImages.length) % galleryImages.length));
                  }}
                  className="absolute left-2 md:left-4 p-3 rounded-full bg-black/40 border border-white/10 hover:bg-white/15 text-white transition-all duration-200 z-10 cursor-pointer"
                  id="lightbox-prev-btn"
                  aria-label="Previous Image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                {/* Lightbox Active Image Frame */}
                <motion.div 
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="max-h-[70vh] max-w-[90vw] md:max-w-[75vw] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-stone-900"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={galleryImages[lightboxIndex].url}
                    alt={galleryImages[lightboxIndex].caption}
                    className="max-h-[70vh] object-contain mx-auto"
                  />
                </motion.div>

                {/* Next Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % galleryImages.length));
                  }}
                  className="absolute right-2 md:right-4 p-3 rounded-full bg-black/40 border border-white/10 hover:bg-white/15 text-white transition-all duration-200 z-10 cursor-pointer"
                  id="lightbox-next-btn"
                  aria-label="Next Image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              {/* Lightbox Footer Details */}
              <div className="w-full max-w-3xl mx-auto text-center text-white space-y-2 z-10 py-4 pb-6 md:pb-2">
                <h3 className="font-serif text-2xl font-light text-stone-100 tracking-wide">
                  {galleryImages[lightboxIndex].caption}
                </h3>
                <p className="text-sm text-stone-300 font-light max-w-2xl mx-auto leading-relaxed font-sans">
                  {galleryImages[lightboxIndex].description}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* WELLNESS INSIGHTS & SELF-CARE TIPS SECTION */}
      <section id="wellness-insights" className="bg-stone-50 py-24 border-y border-organic-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-mono tracking-[0.25em] text-organic-600 uppercase font-semibold block">
              Somatic Wisdom & Practices
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-organic-800 tracking-tight">
              Wellness Insights & Self-Care Tips
            </h2>
            <p className="text-organic-500 font-light leading-relaxed sans text-sm">
              Explore professional insights and restorative self-care practices curated by Elena Rostova and our somatic specialists to sustain your flow between sessions.
            </p>
          </div>

          {/* Interactive Category Selector */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {["all", "self-care", "massage-science", "mind-body"].map((cat) => (
              <button
                key={cat}
                id={`insight-category-btn-${cat}`}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full border text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-organic-600 border-organic-600 text-white shadow-sm font-semibold"
                    : "bg-white border-organic-200 hover:border-organic-350 text-organic-600"
                }`}
              >
                {cat === "all" ? "View All Insights" : cat.replace("-", " ")}
              </button>
            ))}
          </div>

          {/* Insights Cards Grid with Smooth Transition */}
          <motion.div 
            layout 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredInsights.map((insight, idx) => (
                <motion.div
                  key={insight.id}
                  id={`wellness-insight-card-${insight.id}`}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-3xl p-8 border border-organic-200 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="bg-organic-100 text-organic-700 px-3 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-semibold">
                        {insight.categoryLabel}
                      </span>
                      <span className="text-[10px] font-mono text-organic-400 uppercase tracking-wider">
                        {insight.readTime}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl font-light text-organic-850 group-hover:text-organic-600 transition-colors">
                        {insight.title}
                      </h3>
                      <p className="text-xs text-organic-500 font-light leading-relaxed sans">
                        {insight.content}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-organic-100 flex items-center justify-between text-xs text-organic-600">
                    <span className="font-serif italic font-light">{insight.author}</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-organic-300" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Interactive Dynamic Practice of the Day Card */}
          <div className="mt-20 bg-white border border-organic-200 rounded-[2.5rem] p-8 sm:p-12 max-w-3xl mx-auto shadow-md text-center space-y-6 relative overflow-hidden">
            {/* Elegant Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-organic-50 rounded-bl-full flex items-center justify-center -z-0 pointer-events-none opacity-50" />

            <div className="relative z-10 space-y-4 max-w-xl mx-auto">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-organic-100 text-organic-600 border border-organic-200 shadow-sm">
                <Sparkles className="h-5 w-5 animate-pulse text-organic-600" />
              </div>
              
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-organic-500 block">Somatic Ritual Alignment</span>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-organic-800">Your Self-Care Practice of the Day</h3>
                
                <div className="min-h-[80px] flex items-center justify-center py-4">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={currentTipIdx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="text-sm sm:text-base text-organic-600 italic font-light leading-relaxed font-serif"
                    >
                      "{dailyTips[currentTipIdx]}"
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <button
                key="draw-practice-btn"
                id="draw-somatic-practice-btn"
                type="button"
                onClick={handleNextTip}
                className="bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-[11px] uppercase px-8 py-4 rounded-full shadow-sm hover:shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                Draw Another Self-Care Practice
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-12">
          <span className="text-xs font-mono tracking-[0.25em] text-organic-500 uppercase block">
            Common Inquiries
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-organic-800 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-organic-200 overflow-hidden shadow-sm transition-all duration-200"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="font-serif text-lg font-light text-organic-800">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-organic-500 transition-transform duration-200 ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              
              {openFaq === idx && (
                <div className="px-6 pb-6 border-t border-organic-100 pt-4 bg-organic-50/40">
                  <p className="text-xs text-organic-600 font-light leading-relaxed sans">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Elegant Contact Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-organic-800 rounded-[2rem] overflow-hidden text-white grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
          
          {/* Contact Left - Information */}
          <div className="lg:col-span-5 bg-organic-900 p-8 sm:p-12 flex flex-col justify-between space-y-8 border-r border-white/5">
            <div className="space-y-4">
              <span className="text-xs font-mono tracking-[0.25em] text-organic-300 uppercase block">
                Sanctuary Gateway
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                Establish Contact
              </h2>
              <p className="text-organic-300 text-xs leading-relaxed font-light sans">
                Have specific medical inquiries, pre-booking questions, or requests for corporate wellness partnerships? Send our reception a note directly.
              </p>
            </div>

            <div className="space-y-4 text-sm text-organic-200 sans font-light">
              <a href="tel:+12017441637" className="flex items-center gap-3 hover:text-amber-300 transition-colors group">
                <Phone className="h-5 w-5 text-organic-350 shrink-0 group-hover:text-amber-300 transition-colors" />
                <span>+1 (201) 744 1637</span>
              </a>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-organic-350 shrink-0" />
                <span>appointments@elarawellness.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-organic-350 shrink-0" />
                <span>742 Premium Wellness Drive, Elite Springs, NY 10021</span>
              </div>
            </div>

            <p className="text-[10px] text-organic-500 font-mono tracking-widest uppercase">
              ELARA WELLNESS INC. EST 2018
            </p>
          </div>

          {/* Contact Right - Fast Form */}
          <div className="lg:col-span-7 p-8 sm:p-12 bg-organic-800">
            {contactSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8"
              >
                <div className="bg-organic-700/60 p-4 rounded-full text-organic-200 border border-white/10">
                  <Send className="h-8 w-8 animate-bounce" />
                </div>
                <h3 className="font-serif text-2xl font-light">Message Received</h3>
                <p className="text-organic-300 text-xs max-w-sm sans font-light">
                  Thank you for reaching out. Our receptionist will contact you within 2-3 hours via email.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-300 uppercase mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full bg-organic-900/60 border border-organic-700/40 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-organic-400 focus:ring-1 focus:ring-organic-400 transition-all sans"
                      placeholder="Your Name"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-organic-300 uppercase mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full bg-organic-900/60 border border-organic-700/40 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-organic-400 focus:ring-1 focus:ring-organic-400 transition-all sans"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest text-organic-300 uppercase mb-2">
                    Inquiry Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.msg}
                    onChange={(e) => setContactForm({ ...contactForm, msg: e.target.value })}
                    className="w-full bg-organic-900/60 border border-organic-700/40 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-organic-400 focus:ring-1 focus:ring-organic-400 transition-all resize-none sans"
                    placeholder="Describe how we can assist you..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto bg-organic-600 hover:bg-organic-700 text-white font-bold tracking-widest text-xs uppercase px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  Send Message
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}
