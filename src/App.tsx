import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import AboutView from "./components/AboutView";
import ServicesView from "./components/ServicesView";
import HowItWorksView from "./components/HowItWorksView";
import ContactView from "./components/ContactView";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [prefilledSubject, setPrefilledSubject] = useState<string>("");

  const handleBookClick = () => {
    setPrefilledSubject("");
    setCurrentTab("contact");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectService = (serviceName: string) => {
    setPrefilledSubject(serviceName);
    setCurrentTab("contact");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Tab Content Router
  const renderTabContent = () => {
    switch (currentTab) {
      case "home":
        return (
          <HomeView
            setCurrentTab={setCurrentTab}
            onBookClick={handleBookClick}
            onSelectService={handleSelectService}
          />
        );
      case "about":
        return <AboutView />;
      case "services":
        return <ServicesView onSelectService={handleSelectService} />;
      case "how-it-works":
        return <HowItWorksView onBookClick={handleBookClick} />;
      case "contact":
        return (
          <ContactView
            prefilledSubject={prefilledSubject}
            clearPrefilledSubject={() => setPrefilledSubject("")}
          />
        );
      default:
        return (
          <HomeView
            setCurrentTab={setCurrentTab}
            onBookClick={handleBookClick}
            onSelectService={handleSelectService}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-organic-50 text-organic-800 selection:bg-organic-600/10 overflow-x-hidden">
      {/* Brand Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onBookClick={handleBookClick}
      />

      {/* Main Body Content with fade-in transitions */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Brand Footer */}
      <Footer
        setCurrentTab={setCurrentTab}
        onBookClick={handleBookClick}
      />
    </div>
  );
}
