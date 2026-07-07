import React from "react";
import { Flower, Phone, Mail, Clock, MapPin, Shield, Heart } from "lucide-react";

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onBookClick: () => void;
}

export default function Footer({ setCurrentTab, onBookClick }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-organic-800 text-organic-200 border-t border-organic-900">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:gap-16">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Flower className="h-6 w-6 text-organic-300 stroke-[1.5]" />
              <span className="font-serif text-xl font-semibold tracking-wider text-white">
                ELARA WELLNESS
              </span>
            </div>
            <p className="text-sm text-organic-300 leading-relaxed max-w-xs sans">
              A bespoke therapeutic bodywork sanctuary designed for restoration. Premium holistic healing tailored specifically to your physical and biological rhythm.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-organic-400">
              <span>Made with</span>
              <Heart className="h-3 w-3 text-red-300 fill-red-300" />
              <span>for systemic stilling</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-widest text-white uppercase mb-4">
              Explore Sanctuary
            </h3>
            <ul className="space-y-2.5 text-sm sans">
              <li>
                <button
                  onClick={() => {
                    setCurrentTab("home");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-organic-300 hover:text-white transition-colors"
                >
                  Sanctuary Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab("services");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-organic-300 hover:text-white transition-colors"
                >
                  Therapeutic Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab("how-it-works");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-organic-300 hover:text-white transition-colors"
                >
                  How Booking Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab("about");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-organic-300 hover:text-white transition-colors"
                >
                  Our Philosophy & Story
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab("dashboard");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-organic-300 hover:text-white transition-colors"
                >
                  My Booking Portal
                </button>
              </li>
              <li>
                <button
                  onClick={onBookClick}
                  className="text-organic-350 font-medium hover:text-white transition-colors flex items-center gap-1"
                >
                  Schedule Appointment
                </button>
              </li>
            </ul>
          </div>

          {/* Hours and Address */}
          <div className="space-y-4">
            <h3 className="font-serif text-sm font-semibold tracking-widest text-white uppercase mb-4">
              Sanctuary Hours
            </h3>
            <div className="space-y-2.5 text-sm text-organic-300 sans">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-organic-400" />
                <span>Mon – Fri: 8:00 AM – 8:00 PM</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-organic-400" />
                <span>Sat – Sun: 9:00 AM – 6:00 PM</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <MapPin className="h-4 w-4 text-organic-400 shrink-0" />
                <span>742 Premium Wellness Drive, Elite Springs, NY 10021</span>
              </div>
            </div>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-widest text-white uppercase mb-4">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-organic-300 sans">
              <li>
                <a
                  href="tel:+12017441637"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-organic-400" />
                  <span>+1 (201) 744 1637</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:appointments@elarawellness.com"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-organic-400" />
                  <span>appointments@elarawellness.com</span>
                </a>
              </li>
            </ul>

            <div className="mt-6 flex gap-4 sans text-[11px] uppercase tracking-wider">
              <a href="#" className="text-organic-400 hover:text-white transition-colors">
                Instagram
              </a>
              <span className="text-organic-700">|</span>
              <a href="#" className="text-organic-400 hover:text-white transition-colors">
                Facebook
              </a>
              <span className="text-organic-700">|</span>
              <a href="#" className="text-organic-400 hover:text-white transition-colors">
                Pinterest
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Row with Copyright and Admin Button */}
        <div className="mt-12 border-t border-organic-700 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-organic-400 sans">
          <p>&copy; {currentYear} ELARA Massage Therapy & Wellness. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            
            {/* Separate Admin Portal Link */}
            <button
              onClick={() => {
                setCurrentTab("admin");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-organic-700/50 hover:bg-organic-600 text-organic-300 hover:text-white border border-organic-600/30 transition-all duration-150"
              id="footer-admin-link"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
