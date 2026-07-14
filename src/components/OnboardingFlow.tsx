import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarCheck, Heart, Leaf, Sparkles, X } from "lucide-react";

const ONBOARDING_STORAGE_KEY = "elara_onboarding_completed";

const screens = [
  {
    eyebrow: "Welcome",
    title: "Welcome to Elara Wellness",
    description: "A quiet digital sanctuary for exploring therapeutic massage, restorative rituals, and bespoke wellness support.",
    icon: Sparkles,
  },
  {
    eyebrow: "Services",
    title: "Our Services",
    description: "Browse Swedish, deep tissue, aromatherapy, hot stone, couples rituals, and specialized somatic treatments tailored to your needs.",
    icon: Leaf,
  },
  {
    eyebrow: "Process",
    title: "Booking & Consultation Process",
    description: "Choose a service, send a consultation request, and our concierge team will coordinate availability, practitioner fit, and next steps.",
    icon: CalendarCheck,
  },
  {
    eyebrow: "Begin",
    title: "Begin Your Wellness Journey",
    description: "Step into a calm, personalized experience designed to help your body recover, reset, and feel deeply supported.",
    icon: Heart,
  },
];

export default function OnboardingFlow() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const hasCompleted = window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
    setIsVisible(!hasCompleted);
  }, []);

  const completeOnboarding = () => {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    setIsVisible(false);
  };

  const currentScreen = screens[currentStep];
  const Icon = currentScreen.icon;
  const isFinalStep = currentStep === screens.length - 1;

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-organic-900/70 px-4 py-6 backdrop-blur-md sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/70 bg-organic-50 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <div className="absolute -left-20 -top-20 h-52 w-52 rounded-full bg-organic-200/70 blur-3xl" />
        <div className="absolute -bottom-24 -right-20 h-60 w-60 rounded-full bg-organic-600/15 blur-3xl" />

        <button
          type="button"
          onClick={completeOnboarding}
          className="absolute right-4 top-4 z-20 rounded-full border border-organic-200 bg-white/80 p-2 text-organic-500 transition hover:text-organic-800"
          aria-label="Skip onboarding"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 grid min-h-[560px] grid-cols-1 md:grid-cols-12">
          <aside className="flex flex-col justify-between bg-organic-800 p-8 text-white md:col-span-5 md:p-10">
            <div>
              <div className="mb-10 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-organic-300/30 bg-white/10">
                  <Sparkles className="h-5 w-5 text-organic-200" />
                </div>
                <div>
                  <p className="font-serif text-xl tracking-widest">ELARA</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-organic-300">The Art of Stillness</p>
                </div>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-organic-300">First Visit Guide</p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-tight text-organic-50">A calmer way to begin.</h2>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2" aria-label={`Step ${currentStep + 1} of ${screens.length}`}>
                {screens.map((screen, index) => (
                  <button
                    key={screen.title}
                    type="button"
                    onClick={() => setCurrentStep(index)}
                    className={`h-1.5 flex-1 rounded-full transition ${index <= currentStep ? "bg-organic-100" : "bg-white/20"}`}
                    aria-label={`Go to ${screen.title}`}
                  />
                ))}
              </div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-organic-300">
                {String(currentStep + 1).padStart(2, "0")} / {String(screens.length).padStart(2, "0")}
              </p>
            </div>
          </aside>

          <section className="flex flex-col justify-between p-8 sm:p-10 md:col-span-7 md:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen.title}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-organic-200 bg-white text-organic-600 shadow-sm">
                  <Icon className="h-7 w-7 stroke-[1.4]" />
                </div>
                <div className="space-y-4">
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-organic-600">
                    {currentScreen.eyebrow}
                  </span>
                  <h1 id="onboarding-title" className="font-serif text-4xl font-light leading-tight text-organic-800 sm:text-5xl">
                    {currentScreen.title}
                  </h1>
                  <p className="max-w-md text-sm font-light leading-7 text-organic-500 sm:text-base">
                    {currentScreen.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={completeOnboarding}
                className="rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-widest text-organic-500 transition hover:text-organic-800"
              >
                Skip
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
                  disabled={currentStep === 0}
                  className="inline-flex items-center gap-2 rounded-full border border-organic-200 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-widest text-organic-700 transition hover:border-organic-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => (isFinalStep ? completeOnboarding() : setCurrentStep((step) => step + 1))}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-organic-600 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-sm transition hover:bg-organic-700 sm:flex-none"
                >
                  {isFinalStep ? "Get Started" : "Next"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
