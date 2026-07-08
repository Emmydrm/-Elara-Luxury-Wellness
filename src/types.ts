import { getUploadedImage } from "./data/images";

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: string; // e.g., "60 Minutes" or "90 Minutes"
  price: number;
  imageUrl?: string;
  benefits: string[];
}

export interface BookingDetails {
  serviceSelected: string;
  duration: string;
  price: number;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  healthInformation?: string;
  notes?: string;
}

export interface AppointmentDetails {
  appointmentDate: string;
  appointmentTime: string;
  therapist?: string;
  treatmentStyle?: string;
  pressureLevel?: string;
  areasOfAttention?: string;
  medicalConsiderations?: string;
  additionalInstructions?: string;
  customizationOptions?: string[];
}

export interface PaymentVerification {
  paymentMethod: "apple_gift_card" | "crypto" | "credit_card" | "awaiting_selection";
  giftCardFrontBase64?: string;
  giftCardBackBase64?: string;
  giftCardValue?: number;
  giftCardCurrency?: string;
  giftCardType?: string;
  giftCardPurchaseDate?: string;
  voucherCode?: string; // Claim code
  cryptoReceiptBase64?: string;
  cryptoTxHash?: string;
  verificationStatus: "Pending" | "Payment Under Review" | "Approved" | "Rejected" | "Awaiting Payment" | "Pending Verification" | "Under Review" | "Additional Information Required";
}

export interface Booking {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  serviceSelected: string;
  appointmentDate: string;
  appointmentTime: string;
  healthInformation?: string;
  notes?: string;
  paymentMethod: "apple_gift_card" | "crypto" | "credit_card" | "awaiting_selection";
  receiptImageUrl: string;
  bookingStatus: "Pending" | "Payment Under Review" | "Approved" | "Scheduled" | "Completed" | "Rejected" | "Pending Verification" | "Under Review" | "Additional Information Required" | "Awaiting Payment";
  submissionDate: string;
  
  // Nested New Schema structure
  bookingDetails?: BookingDetails;
  customerDetails?: CustomerDetails;
  appointmentDetails?: AppointmentDetails;
  paymentVerification?: PaymentVerification;

  // Premium Special Requests
  therapist?: string;
  treatmentStyle?: string;
  pressureLevel?: string;
  areasOfAttention?: string;
  medicalConsiderations?: string;
  additionalInstructions?: string;
  customizationOptions?: string[]; // E.g., ["Relaxation", "Stress Relief"]

  // Apple Gift Card detailed fields
  giftCardValue?: number;
  giftCardCurrency?: string;
  giftCardType?: string;
  giftCardPurchaseDate?: string;
  giftCardFrontUrl?: string;
  giftCardBackUrl?: string;
  internalNotes?: string;

  // Real-time communication and scheduling updates
  assignedTherapist?: string;
  customerNotes?: string;
  customerDeskMessage?: string;
  lastUpdated?: string;
  updatedAt?: string;

  // Additional legacy keys if used
  bookingId?: string;
  customerName?: string;
  confirmationEmailSent?: boolean;
  reminderEmailSent?: boolean;
  giftCardFrontBase64?: string;
  giftCardBackBase64?: string;
  cryptoReceiptBase64?: string;
  customerMessage?: string;
  giftCardCode?: string;
  cryptoTxHash?: string;
  verificationStatus?: string;
  username?: string;
  temporaryPassword?: string;
  customerId?: string;
}

export interface AdminLog {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "danger";
}

// 18 Standard Massage Therapy Services
export const AVAILABLE_SERVICES: Service[] = [
  {
    id: "swedish-massage",
    name: "Swedish Massage",
    description: "A classic full-body treatment designed to improve blood circulation, ease muscle aches, and induce profound mental and physical relaxation using long, fluid strokes.",
    duration: "60 Minutes",
    price: 110,
    imageUrl: getUploadedImage("swedish-massage"),
    benefits: ["Relieves general muscle tension", "Improves blood and lymph circulation", "Lowers stress hormone levels", "Enhances sleep quality"]
  },
  {
    id: "deep-tissue-massage",
    name: "Deep Tissue Massage",
    description: "Targets chronic muscle tension and adhesions using slow, deliberate strokes and deep finger pressure to release sub-surface muscle layers.",
    duration: "75 Minutes",
    price: 135,
    imageUrl: getUploadedImage("deep-tissue-massage"),
    benefits: ["Alleviates chronic muscle pain", "Increases range of motion", "Reduces inflammation", "Rehabilitates sports injuries"]
  },
  {
    id: "hot-stone-massage",
    name: "Hot Stone Massage",
    description: "Combines classic massage techniques with the application of smooth, water-heated basalt stones to melt tight muscles and balance energy centers deep within.",
    duration: "90 Minutes",
    price: 160,
    imageUrl: getUploadedImage("hot-stone-massage"),
    benefits: ["Deeply penetrates muscle tissue", "Reduces muscle spasms", "Relieves anxiety and stress", "Promotes systemic detoxification"]
  },
  {
    id: "aromatherapy-massage",
    name: "Aromatherapy Massage",
    description: "A sensory journey blending customized essential oil extracts with light-to-medium massage pressure to nurture the nervous system and restore physiological harmony.",
    duration: "60 Minutes",
    price: 125,
    imageUrl: getUploadedImage("aromatherapy-massage"),
    benefits: ["Restores psychological balance", "Boosts immune system functionality", "Aids in respiratory relief", "Deeply hydrates the skin"]
  },
  {
    id: "sports-massage",
    name: "Sports Massage",
    description: "Focused session utilizing stretching, compression, and friction techniques to assist athletes in performance prep or high-speed post-workout recovery.",
    duration: "60 Minutes",
    price: 130,
    imageUrl: getUploadedImage("sports-massage"),
    benefits: ["Improves flexibility & mobility", "Reduces muscle recovery time", "Prevents DOMS (muscle soreness)", "Increases joint power"]
  },
  {
    id: "prenatal-massage",
    name: "Prenatal Massage",
    description: "A nurturing therapy customized safely for expectant mothers, focusing on relieving back discomfort, leg swelling, and anxiety in a supportive position.",
    duration: "60 Minutes",
    price: 120,
    imageUrl: getUploadedImage("prenatal-massage"),
    benefits: ["Relieves pregnancy joint pain", "Reduces swelling in limbs", "Improves maternal sleep", "Safe, comfortable support setups"]
  },
  {
    id: "couples-massage",
    name: "Couples Massage",
    description: "Share the deep restoration together in our premium dual-table suite. Each client receives a fully tailored treatment simultaneously.",
    duration: "60 Minutes",
    price: 220,
    imageUrl: getUploadedImage("couples-massage"),
    benefits: ["Shared relaxation journey", "Tailored individual treatments", "Premium private suite experience", "Promotes emotional bonding"]
  },
  {
    id: "relaxation-massage",
    name: "Relaxation Massage",
    description: "An incredibly gentle full-body massage designed purely to slow down the racing mind and cradle the body in continuous, soothing somatic comfort.",
    duration: "60 Minutes",
    price: 105,
    imageUrl: getUploadedImage("relaxation-massage"),
    benefits: ["Soothes overactive mind", "Gentle, non-invasive strokes", "Calms the nervous system", "Relieves everyday exhaustion"]
  },
  {
    id: "therapeutic-massage",
    name: "Therapeutic Massage",
    description: "A hybrid approach combining customized clinical muscle assessment, stretching, trigger point, and deep work to solve localized pain and structural issues.",
    duration: "75 Minutes",
    price: 140,
    imageUrl: getUploadedImage("therapeutic-massage"),
    benefits: ["Addresses specific pain points", "Improves muscle imbalances", "Corrects postural tension", "Restores biomechanical flow"]
  },
  {
    id: "full-body-massage",
    name: "Full Body Massage",
    description: "A comprehensive, head-to-toe somatic journey addressing the back, shoulders, limbs, hands, feet, and scalp for a totally integrated sense of physical completion.",
    duration: "90 Minutes",
    price: 150,
    imageUrl: getUploadedImage("full-body-massage"),
    benefits: ["Complete, seamless body coverage", "Balances the entire body state", "Includes head and foot reflexology", "Unlocks maximum physical reset"]
  },
  {
    id: "back-neck-shoulder",
    name: "Back, Neck & Shoulder Massage",
    description: "A laser-focused therapy session designed to melt away high-frequency tension and desk-related rigidity in the critical spine and upper shoulder girdle.",
    duration: "45 Minutes",
    price: 85,
    imageUrl: getUploadedImage("back-neck-shoulder"),
    benefits: ["Targets computer fatigue instantly", "Relieves cervical compression", "Increases neck range of motion", "Fast-acting tension release"]
  },
  {
    id: "reflexology-massage",
    name: "Reflexology Massage",
    description: "An ancient therapeutic practice applying specific micro-pressure map guidelines to the reflex zones of the feet, hands, and ears to restore energetic balance.",
    duration: "45 Minutes",
    price: 90,
    imageUrl: getUploadedImage("reflexology-massage"),
    benefits: ["Stimulates organ pathways", "Alleviates foot fatigue & soreness", "Balances overall energy fields", "Induces high-level calming response"]
  },
  {
    id: "lymphatic-drainage",
    name: "Lymphatic Drainage Massage",
    description: "A highly specialized, feather-light rhythmic therapy aiming to accelerate the movement of lymphatic fluid, assisting in swelling reduction and total detoxification.",
    duration: "75 Minutes",
    price: 145,
    imageUrl: getUploadedImage("lymphatic-drainage"),
    benefits: ["Reduces edema and fluid retention", "Aids in post-surgical healing", "Boosts cellular immune systems", "Provides deep internal detox"]
  },
  {
    id: "trigger-point-therapy",
    name: "Trigger Point Therapy",
    description: "Specifically identifies and deactivates hyper-irritable spots within taut bands of muscle fibers, releasing referred pain pathways and restoring freedom.",
    duration: "60 Minutes",
    price: 130,
    imageUrl: getUploadedImage("trigger-point-therapy"),
    benefits: ["Deactivates painful muscle knots", "Stops chronic referred headaches", "Restores normal muscle length", "Releases deep structural blocks"]
  },
  {
    id: "stress-relief-massage",
    name: "Stress Relief Massage",
    description: "Combines warm thermal back therapies, relaxing organic essential oils, and moderate long strokes to quickly clear chronic cortisol overload.",
    duration: "60 Minutes",
    price: 115,
    imageUrl: getUploadedImage("stress-relief-massage"),
    benefits: ["Directly combats nervous exhaustion", "Lowers elevated blood pressure", "Relaxes modern tech-neck posture", "Refreshes mental clarity"]
  },
  {
    id: "recovery-massage",
    name: "Recovery Massage",
    description: "An intensive therapeutic post-exertion treatment designed to clear lactic acid build-up, soothe aching tendons, and facilitate deep tissue healing.",
    duration: "75 Minutes",
    price: 135,
    imageUrl: getUploadedImage("recovery-massage"),
    benefits: ["Speeds up myofascial recovery", "Flushes deep metabolic waste", "Reduces structural muscle soreness", "Restores vital joint elasticity"]
  },
  {
    id: "wellness-massage",
    name: "Wellness Massage",
    description: "A complete maintenance therapy designed to keep your body balanced, fully oxygenated, and systematically flexible over long busy periods.",
    duration: "60 Minutes",
    price: 110,
    imageUrl: getUploadedImage("wellness-massage"),
    benefits: ["Maintains general muscle tone", "Prevents recurring stress accumulation", "Supports dynamic posture alignment", "Encourages vibrant energy levels"]
  },
  {
    id: "executive-massage-package",
    name: "Executive Massage Package",
    description: "The ultimate corporate stress antidote. Includes an intensive back & neck recovery session, scalp therapy, and face acupressure to clear mental fatigue.",
    duration: "120 Minutes",
    price: 210,
    imageUrl: getUploadedImage("executive-massage-package"),
    benefits: ["Fights systemic executive fatigue", "Relieves digital screen headache", "Combines multiple high-end methods", "Complete deep-sleep restorative reset"]
  }
];

// 10 Luxurious Special Treatments
export const SPECIAL_TREATMENTS: Service[] = [
  {
    id: "nuru-massage",
    name: "Nuru Massage Experience",
    description: "A luxury body-to-body relaxation experience designed to promote deep relaxation, stress relief, and full-body wellness. This premium treatment provides a unique spa experience in a private, professional, and comfortable environment.",
    duration: "90 Minutes",
    price: 500,
    imageUrl: getUploadedImage("nuru-massage"),
    benefits: [
      "90 Minute Session",
      "Private Luxury Treatment Room",
      "Premium Wellness Experience",
      "Relaxation Therapy",
      "Stress Relief Session",
      "Professional Therapist",
      "Complimentary Refreshments",
      "Post-Treatment Consultation"
    ]
  },
  {
    id: "vip-wellness",
    name: "VIP Wellness Experience",
    description: "Our signature multi-stage private sanctuary escape. Begins with organic body dry brushing, followed by a hot volcanic basalt stone massage, active herbal foot wraps, and completed with an ambient botanical scalp elixir massage.",
    duration: "150 Minutes",
    price: 320,
    imageUrl: getUploadedImage("vip-wellness"),
    benefits: ["Complete lymphatic dry brush detox", "Heated basalt and scalp conditioning", "Herbal thermal foot wrap ritual", "Complimentary wellness elixir service", "Extended personal recovery time in private room"]
  },
  {
    id: "luxury-spa",
    name: "Luxury Spa Therapy",
    description: "An premium immersion experience blending advanced thermal therapies with continuous warm herbal oil hydration to completely soothe and restructure your muscle tissues.",
    duration: "120 Minutes",
    price: 260,
    imageUrl: getUploadedImage("luxury-spa"),
    benefits: ["Steamed linen compress massage", "Continuous hydration oil therapy", "Anti-aging facial acupressure", "Unmatched full-body somatic ease"]
  },
  {
    id: "full-body-rejuvenation",
    name: "Full Body Rejuvenation Package",
    description: "A total physiological transformation. Combines intensive lymphatic drainage stimulation with deep myofascial back tissue release and restorative head-and-neck reflexology.",
    duration: "120 Minutes",
    price: 250,
    imageUrl: getUploadedImage("full-body-rejuvenation"),
    benefits: ["Reduces toxic water retention", "Restores youthful body elasticity", "Soothes underlying spinal fascia", "Re-oxygenates fatigued skin cells"]
  },
  {
    id: "stress-detox",
    name: "Stress Detox Therapy",
    description: "A sanctuary ritual specifically crafted for high-stress levels. Features sensory-isolation aromatherapy, soothing warm jade stone application, and deep head-and-face acupressure.",
    duration: "90 Minutes",
    price: 195,
    imageUrl: getUploadedImage("stress-detox"),
    benefits: ["Halts acute adrenaline overload", "Promotes profound alpha brainwave state", "Jade thermal mineral nourishment", "Calms systemic muscle twitching"]
  },
  {
    id: "muscle-recovery",
    name: "Muscle Recovery Program",
    description: "A powerful combination of targeted deep tissue manipulations, dynamic sports stretching, and cryo-inspired topical cold-mineral wraps for high-level athletic recovery.",
    duration: "90 Minutes",
    price: 185,
    imageUrl: getUploadedImage("muscle-recovery"),
    benefits: ["Releases sub-surface muscle knots", "Aids joint restoration", "Reduces micro-fiber inflammation", "Excellent for post-marathon or training"]
  },
  {
    id: "aromatherapy-wellness",
    name: "Aromatherapy Wellness Session",
    description: "A highly customized botanical journey. Uses rare, premium cold-pressed organic oils like Royal Sandalwood, French Lavender, and Moroccan Rose, paired with intuitive massage strokes.",
    duration: "75 Minutes",
    price: 165,
    imageUrl: getUploadedImage("aromatherapy-wellness"),
    benefits: ["Restores neuro-hormonal balance", "Deeply hydrates skin with active botanical nutrients", "Sensory restoration and deep serenity", "Improves long-term breathing patterns"]
  },
  {
    id: "premium-relaxation",
    name: "Premium Relaxation Experience",
    description: "An ultra-luxurious, feather-soft somatic massage that feels like weightlessness. Slow rhythmic strokes harmonize with binaural background frequencies inside our soundproof sanctuary.",
    duration: "90 Minutes",
    price: 180,
    imageUrl: getUploadedImage("premium-relaxation"),
    benefits: ["Achutes near-immediate deep sleep", "Calms hyperactive nervous systems", "Enhanced with sound-therapy frequencies", "Gentlest skin hydration application"]
  },
  {
    id: "couples-luxury",
    name: "Couples Luxury Treatment",
    description: "The peak of shared wellness. Indulge in our private master couples suite, complete with heated treatment tables, dynamic herbal compresses, and personalized aromatics.",
    duration: "120 Minutes",
    price: 380,
    imageUrl: getUploadedImage("couples-luxury"),
    benefits: ["Premium dual therapist attention", "Warm botanical foot cleansing ritual", "Exclusive aromatherapy choices", "Artisanal organic refreshments included"]
  },
  {
    id: "executive-stress-relief",
    name: "Executive Stress Relief Package",
    description: "Designed for high-performing professionals. Focuses heavily on cranial-sacral pathways, computer posture alignment, forearm release, and tension-melting neck traction.",
    duration: "100 Minutes",
    price: 220,
    imageUrl: getUploadedImage("executive-stress-relief"),
    benefits: ["Releases chronic jaw and facial tension", "Corrects upper back fatigue & digital strain", "Improves posture & neck flexibility", "Instantly clears cognitive overload"]
  },
  {
    id: "signature-therapy",
    name: "Signature Therapy Experience",
    description: "Elena's masterwork. A beautifully fluid, customized somatic fusion utilizing warm basalt stones, trigger point therapy, and traditional rhythmic Swedish strokes tailored entirely to what your body demands.",
    duration: "90 Minutes",
    price: 200,
    imageUrl: getUploadedImage("signature-therapy"),
    benefits: ["Fully adaptive treatment parameters", "Intuitively addresses hidden somatic blocks", "Synergizes multiple therapeutic lineages", "Long-lasting physical and emotional lightness"]
  }
];

// Membership & Wellness recurring plans
export interface Membership {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  benefits: string[];
}

export const MEMBERSHIPS: Membership[] = [
  {
    id: "silver-membership",
    name: "Silver Membership",
    price: "$95",
    period: "month",
    description: "Perfect for monthly maintenance and essential wellness.",
    benefits: [
      "1 Custom standard treatment session per month",
      "Priority booking slots and flexible rescheduling",
      "10% discount on additional a-la-carte treatments",
      "Access to member-only wellness newsletters & health guides"
    ]
  },
  {
    id: "gold-membership",
    name: "Gold Membership",
    price: "$175",
    period: "month",
    description: "Our most popular package for deep structural recovery.",
    benefits: [
      "2 Custom standard treatment sessions per month (or 1 Premium special treatment)",
      "Premium customer support and text-line scheduling assistance",
      "Exclusive seasonal offers and complimentary aromatherapy upgrades",
      "15% discount on all additional bookings & gift card purchases"
    ]
  },
  {
    id: "platinum-membership",
    name: "Platinum Membership",
    price: "$299",
    period: "month",
    description: "The ultimate VIP luxury routine for absolute health preservation.",
    benefits: [
      "3 Comprehensive treatment sessions (includes VIP/Special Treatments)",
      "VIP priority scheduling with guaranteed next-day booking availability",
      "Fully customized, medical-grade personalized treatment plan curation",
      "Dedicated wellness concierge with direct therapist text-line access",
      "25% discount on all extra services and free guest passes (2 annually)"
    ]
  }
];

// Gift Packages / Vouchers
export interface GiftPackage {
  id: string;
  name: string;
  price: number;
  description: string;
  benefits: string[];
}

export const GIFT_PACKAGES: GiftPackage[] = [
  {
    id: "wellness-gift",
    name: "Wellness Gift Package",
    price: 120,
    description: "Gift a complete, customized 60-minute therapeutic experience.",
    benefits: ["Valid for any 60-minute standard massage", "Includes personalized aromatherapy", "Premium physical card or email certificate delivery"]
  },
  {
    id: "couples-gift",
    name: "Couples Gift Package",
    price: 240,
    description: "The perfect bonding gift. A dual 60-minute ritual for two.",
    benefits: ["Valid for a complete Couples Massage", "Private master couples suite with refreshments", "Digital or premium copper-foiled physical gift box"]
  },
  {
    id: "birthday-wellness",
    name: "Birthday Wellness Package",
    price: 150,
    description: "Celebrate another year with luxurious somatic therapy.",
    benefits: ["75-Minute Customized Massage", "Complimentary hot basalt stone therapy upgrade", "Exclusive therapeutic skin serum hydration application"]
  },
  {
    id: "premium-voucher",
    name: "Premium Therapy Voucher",
    price: 200,
    description: "A flexible luxury gift credit valid for any high-end special treatment.",
    benefits: ["$200 credit applicable to any VIP Special Treatment", "Guaranteed priority reservation status", "Includes a beautiful keepsake physical gift slip"]
  }
];
