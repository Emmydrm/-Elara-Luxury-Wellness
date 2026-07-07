import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Flower, Calendar, Shield } from "lucide-react";

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onBookClick: () => void;
}

export default function Header({ currentTab, setCurrentTab, onBookClick }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "services", label: "Services" },
    { id: "how-it-works", label: "How It Works" },
    { id: "dashboard", label: "My Booking" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-organic-200 bg-organic-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity"
          id="header-brand-logo"
        >
          <div className="w-10 h-10 rounded-full bg-organic-600/10 flex items-center justify-center border border-organic-600/20">
            <Flower className="h-5 w-5 text-organic-600 stroke-[1.5]" />
          </div>
          <div>
            <span className="block font-serif text-xl font-semibold tracking-widest text-organic-800 leading-none">
              ELARA WELLNESS
            </span>
            <span className="block text-[9px] font-mono tracking-[0.25em] text-organic-500 uppercase mt-1">
              The Art of Stillness
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`relative py-2 font-serif text-base tracking-widest transition-colors ${
                currentTab === item.id
                  ? "text-organic-800 font-semibold"
                  : "text-organic-500 hover:text-organic-800"
              }`}
              id={`nav-${item.id}`}
            >
              {item.label}
              {currentTab === item.id && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-organic-600"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Action Button & Admin Fast Link */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => handleNavClick("admin")}
            className="flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-organic-500 hover:text-organic-800 px-3 py-1.5 rounded-lg border border-organic-200 hover:border-organic-300 transition-colors"
            id="header-admin-gateway"
          >
            <Shield className="h-3.5 w-3.5 text-organic-500" />
            Admin
          </button>
          <button
            onClick={onBookClick}
            className="flex items-center gap-2 bg-organic-600 hover:bg-organic-700 text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-widest transition-all duration-200 shadow-sm"
            id="header-cta-book"
          >
            <Calendar className="h-4 w-4" />
            Book Ritual
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center gap-3">
          <button
            onClick={onBookClick}
            className="bg-organic-600 hover:bg-organic-750 text-white p-2.5 rounded-full shadow-sm"
            aria-label="Quick Book"
          >
            <Calendar className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-organic-800 hover:text-organic-900 focus:outline-none p-1.5"
            aria-label="Toggle menu"
            id="mobile-menu-toggle"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-organic-200 bg-organic-100 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left px-4 py-3 rounded-xl font-serif text-lg tracking-wide transition-colors ${
                    currentTab === item.id
                      ? "bg-organic-200 text-organic-900 font-medium"
                      : "text-organic-650 hover:bg-organic-50 hover:text-organic-800"
                  }`}
                  id={`mobile-nav-${item.id}`}
                >
                  {item.label}
                </button>
              ))}
              
              <div className="pt-2 border-t border-organic-200 space-y-2">
                <button
                  onClick={() => handleNavClick("admin")}
                  className="flex w-full items-center justify-center gap-2 border border-organic-250 py-3 rounded-xl text-xs font-mono uppercase tracking-wider text-organic-700 bg-white/50 hover:bg-white"
                >
                  <Shield className="h-4 w-4" />
                  Admin Console
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onBookClick();
                  }}
                  className="flex w-full items-center justify-center gap-2 bg-organic-600 hover:bg-organic-700 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-sm"
                  id="mobile-header-cta-book"
                >
                  <Calendar className="h-4 w-4" />
                  Book Session Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
