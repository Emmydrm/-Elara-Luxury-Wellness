import React, { useState } from "react";
import { motion } from "motion/react";
import { Search, ShieldAlert, Mail, Key, Loader2, Sparkles, User } from "lucide-react";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";

interface BookingLookupProps {
  onLoginSuccess: (bookingData: any) => void;
}

export default function BookingLookup({ onLoginSuccess }: BookingLookupProps) {
  const [identifier, setIdentifier] = useState("");
  const [passwordOrId, setPasswordOrId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanIdentifier = identifier.trim();
    const cleanPasswordOrId = passwordOrId.trim();

    if (!cleanIdentifier || !cleanPasswordOrId) {
      setError("Please provide your Username/Email and Password/Booking ID.");
      return;
    }

    setLoading(true);

    try {
      console.log(`[UserLookup] Processing portal login for identifier: ${cleanIdentifier}`);

      // Case 1: Check if it is a Username & Password login
      const q = query(
        collection(db, "bookings"),
        where("username", "==", cleanIdentifier),
        where("temporaryPassword", "==", cleanPasswordOrId)
      );
      
      let querySnap;
      try {
        querySnap = await getDocs(q);
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.GET, `bookings-username-query`);
        return;
      }

      if (querySnap && !querySnap.empty) {
        const docSnap = querySnap.docs[0];
        const data = docSnap.data();
        console.log(`[UserLookup] Success: Match found via username ${cleanIdentifier}`);
        
        // Save credentials to localStorage to persist session
        localStorage.setItem("elara_user_email", data.email);
        localStorage.setItem("elara_user_booking_id", data.id);
        
        onLoginSuccess(data);
        setLoading(false);
        return;
      }

      // Case 2: Fallback to Legacy/Email and Booking ID lookup
      if (cleanPasswordOrId.match(/^[a-zA-Z0-9_\-]+$/)) {
        console.log(`[UserLookup] Fallback: Checking legacy Booking ID ${cleanPasswordOrId}`);
        const docRef = doc(db, "bookings", cleanPasswordOrId);
        let docSnap;
        try {
          docSnap = await getDoc(docRef);
        } catch (firestoreErr) {
          handleFirestoreError(firestoreErr, OperationType.GET, `bookings/${cleanPasswordOrId}`);
          return;
        }

        if (docSnap && docSnap.exists()) {
          const data = docSnap.data();
          const bookingEmail = (data.email || "").trim().toLowerCase();
          const targetEmail = cleanIdentifier.toLowerCase();

          if (bookingEmail === targetEmail) {
            console.log(`[UserLookup] Success: Legacy match found for booking ID ${cleanPasswordOrId}`);
            
            // Save credentials to localStorage to persist session
            localStorage.setItem("elara_user_email", bookingEmail);
            localStorage.setItem("elara_user_booking_id", cleanPasswordOrId);
            
            onLoginSuccess(data);
            setLoading(false);
            return;
          }
        }
      }

      // If both cases fail, return unauthorized
      console.warn(`[UserLookup] Error: Authentication failed for identifier ${cleanIdentifier}`);
      setError("Invalid credentials. Please verify your Username/Email and Password.");
    } catch (err: any) {
      console.error("[UserLookup] Login exception occurred:", err);
      setError(err.message || "An unexpected security or network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-4 py-12" id="booking-lookup-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border border-organic-200 shadow-xl rounded-3xl p-8 text-center"
      >
        {/* Brand/Heading */}
        <div className="mb-8">
          <div className="w-12 h-12 rounded-full bg-organic-600/10 flex items-center justify-center border border-organic-600/20 mx-auto mb-4">
            <Sparkles className="h-6 w-6 text-organic-600 stroke-[1.5]" />
          </div>
          <h2 className="font-serif text-2xl font-semibold tracking-wider text-organic-800 uppercase">
            My Booking Portal
          </h2>
          <p className="text-xs font-mono tracking-widest text-organic-500 uppercase mt-2">
            Retrieve Your Sacred Session
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-left text-sm text-red-800"
          >
            <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleLookup} className="space-y-5 text-left">
          {/* Username or Email Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono uppercase tracking-wider text-organic-600 font-semibold">
              Username or Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-organic-400">
                <User className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Username or you@example.com"
                className="w-full bg-[#FBFBFA] border border-organic-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-organic-800 placeholder-organic-350 focus:border-organic-500 focus:outline-none focus:ring-1 focus:ring-organic-500 transition-all shadow-sm"
                id="lookup-input-identifier"
              />
            </div>
          </div>

          {/* Password or Booking ID Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono uppercase tracking-wider text-organic-600 font-semibold">
              Temporary Password or Booking ID
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-organic-400">
                <Key className="h-4.5 w-4.5" />
              </span>
              <input
                type="password"
                required
                value={passwordOrId}
                onChange={(e) => setPasswordOrId(e.target.value)}
                placeholder="Your Password or book_xxxxxx"
                className="w-full bg-[#FBFBFA] border border-organic-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-organic-800 placeholder-organic-350 focus:border-organic-500 focus:outline-none focus:ring-1 focus:ring-organic-500 transition-all shadow-sm"
                id="lookup-input-password"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-organic-800 hover:bg-organic-900 text-white font-semibold py-3.5 px-6 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer mt-2"
            id="lookup-submit-button"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Accessing Sanctuary...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Access Dashboard
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-[11px] text-organic-400 font-mono tracking-wide leading-relaxed">
          Secure end-to-end data transmission direct with our private cloud database. Need help? Contact us at appointments@elarawellness.com.
        </p>
      </motion.div>
    </div>
  );
}
