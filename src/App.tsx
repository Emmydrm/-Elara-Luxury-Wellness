import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import AboutView from "./components/AboutView";
import ServicesView from "./components/ServicesView";
import HowItWorksView from "./components/HowItWorksView";
import ContactView from "./components/ContactView";
import BookingWizard from "./components/BookingWizard";
import AdminPortal from "./components/AdminPortal";
import BookingLookup from "./components/BookingLookup";
import UserDashboard from "./components/UserDashboard";
import { X } from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(undefined);
  const [userBooking, setUserBooking] = useState<any | null>(null);

  // Restore authenticated client portal session if stored in localStorage
  useEffect(() => {
    const savedEmail = localStorage.getItem("elara_user_email");
    const savedBookingId = localStorage.getItem("elara_user_booking_id");
    if (savedEmail && savedBookingId) {
      console.log(`[App] Client session credentials detected in localStorage. Loading active booking record...`);
      import("./firebase").then(async ({ db }) => {
        const { doc, getDoc } = await import("firebase/firestore");
        try {
          const docSnap = await getDoc(doc(db, "bookings", savedBookingId));
          if (docSnap.exists()) {
            const data = docSnap.data();
            if ((data.email || "").trim().toLowerCase() === savedEmail.trim().toLowerCase()) {
              console.log(`[App] Session verified successfully. Restoring booking ${savedBookingId}`);
              setUserBooking(data);
            }
          }
        } catch (err) {
          console.error("[App] Failed to auto-restore client booking session from Firestore:", err);
        }
      });
    }
  }, []);

  const handleBookClick = (serviceId?: string) => {
    setSelectedServiceId(serviceId);
    setIsBookingOpen(true);
  };

  const handleSelectServiceAndBook = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setIsBookingOpen(true);
  };

  const handleSuccessClose = () => {
    setIsBookingOpen(false);
    setSelectedServiceId(undefined);
  };

  // Tab Content Router
  const renderTabContent = () => {
    switch (currentTab) {
      case "home":
        return (
          <HomeView
            setCurrentTab={setCurrentTab}
            onBookClick={() => handleBookClick()}
            onSelectService={handleSelectServiceAndBook}
          />
        );
      case "about":
        return <AboutView />;
      case "services":
        return <ServicesView onSelectService={handleSelectServiceAndBook} />;
      case "how-it-works":
        return <HowItWorksView onBookClick={() => handleBookClick()} />;
      case "contact":
        return <ContactView />;
      case "dashboard":
        return userBooking ? (
          <UserDashboard
            initialBookingData={userBooking}
            onSignOut={() => {
              localStorage.removeItem("elara_user_email");
              localStorage.removeItem("elara_user_booking_id");
              setUserBooking(null);
            }}
          />
        ) : (
          <BookingLookup
            onLoginSuccess={(bookingData) => {
              setUserBooking(bookingData);
            }}
          />
        );
      case "admin":
        return <AdminPortal />;
      default:
        return (
          <HomeView
            setCurrentTab={setCurrentTab}
            onBookClick={() => handleBookClick()}
            onSelectService={handleSelectServiceAndBook}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2] text-[#2D2A26] selection:bg-[#4A5D4E]/25 overflow-x-hidden">
      {/* Brand Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onBookClick={() => handleBookClick()}
      />

      {/* Main Body Content with fade in transitions */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Brand Footer */}
      <Footer
        setCurrentTab={setCurrentTab}
        onBookClick={() => handleBookClick()}
      />

      {/* Interactive Modal Overlay for Booking Wizard */}
      <AnimatePresence>
        {isBookingOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-3xl my-8 cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button Floating on top right */}
              <button
                onClick={() => setIsBookingOpen(false)}
                className="absolute top-4 right-4 z-10 bg-black/20 hover:bg-black/40 text-white hover:text-white p-2 rounded-full transition-colors cursor-pointer"
                title="Close wizard"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>

              <BookingWizard
                initialServiceId={selectedServiceId}
                onSuccessClose={(booking) => {
                  if (booking) {
                    console.log(`[App] Onboarding completed! Auto-logging in customer email: ${booking.email} for booking: ${booking.id}`);
                    localStorage.setItem("elara_user_email", booking.email);
                    localStorage.setItem("elara_user_booking_id", booking.id);
                    setUserBooking(booking);
                    setCurrentTab("dashboard");
                  }
                  handleSuccessClose();
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
