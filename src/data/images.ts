// Dedicated media file storing all verified, user-uploaded luxury spa images.
// This ensures that only real, non-AI-generated, non-stock assets are used throughout the application.
//
// STRICT RULE ENFORCEMENT:
// 1. Each uploaded image is assigned to EXACTLY one visual target.
// 2. No image is used in more than one place.
// 3. Automatic tracking via the ASSIGNMENT_REGISTRY ensures zero duplicates at build time.

export const IMAGE_POOL = {
  img_1135: "https://i.postimg.cc/nhwxkrgz/IMG-1135.jpg", // Elara Master Sanctuary Suite
  img_1127: "https://i.postimg.cc/fbtNgZQT/IMG-1127.jpg", // Elara Reception & Lounge
  img_1120: "https://i.postimg.cc/wBypbHYJ/IMG-1120.jpg", // Luxury Massage Workspace / Swedish
  img_1122: "https://i.postimg.cc/k56mh9PS/IMG-1122.jpg", // Elite Back Therapy / Deep Tissue
  img_1121: "https://i.postimg.cc/hGzB3gRd/IMG-1121.jpg", // Heated Basalt Stone Setup / Hot Stone Setup
  img_1131: "https://i.postimg.cc/zGPNjv6R/IMG-1131.jpg", // Organic Botanical Elixirs / Aromatherapy
  img_1124: "https://i.postimg.cc/0NMsHx1b/IMG-1124.jpg", // Lotus Ambient Sanctuary / Nuru/Aromatherapy
  img_1123: "https://i.postimg.cc/437gFZRK/IMG-1123.jpg", // Thermal Basalt Application / VIP Wellness
  img_1130: "https://i.postimg.cc/K8sbNjwM/IMG-1130.jpg", // Cranial-Sacral Neck Therapy / Luxury Spa
  img_1125: "https://i.postimg.cc/DzJTYF3Z/IMG-1125.jpg", // Herbal Essence Petal Bath / Wellness Bath
  img_1133: "https://i.postimg.cc/9QN2p0KD/IMG-1133.jpg", // Full-Body Somatic Flow / Elena Portrait
  img_1126: "https://i.postimg.cc/QM93nsZM/IMG-1126.jpg", // Somatic Stretch & Release / Aisha Portrait
  img_1128: "https://i.postimg.cc/g0XWBdbc/IMG-1128.jpg", // Myofascial Trigger Pointing / Marcus Portrait
  img_1132: "https://i.postimg.cc/T3Hx91Fh/IMG-1132.jpg", // Botanical Teas & Refreshments
  img_1134: "https://i.postimg.cc/y8rKPxtk/IMG-1134.jpg", // Facial & Scalp Revitalization
};

// Explicit assignment registry mapping targets to exactly one unique image pool key.
export const ASSIGNMENT_REGISTRY = {
  // Hero Section
  hero_background: IMAGE_POOL.img_1135,

  // About Section (Elena Main + Aisha & Marcus Cards)
  about_elena: IMAGE_POOL.img_1133,
  about_aisha: IMAGE_POOL.img_1126,
  about_marcus: IMAGE_POOL.img_1128,

  // Wellness Experience Section
  wellness_experience: IMAGE_POOL.img_1127,

  // Premium Packages Highlight Banner
  premium_packages: IMAGE_POOL.img_1125,

  // Featured Services (Only 4 services get images; others have elegant text-only representations)
  service_swedish: IMAGE_POOL.img_1120,
  service_deep_tissue: IMAGE_POOL.img_1122,
  service_hot_stone: IMAGE_POOL.img_1121,
  service_aromatherapy: IMAGE_POOL.img_1131,

  // Special Treatments (Only 3 treatments get images; others have elegant text-only representations)
  special_nuru: IMAGE_POOL.img_1124,
  special_vip: IMAGE_POOL.img_1123,
  special_luxury: IMAGE_POOL.img_1130,

  // Remaining Gallery Images (These must display exactly once, and contain none of the images used elsewhere)
  gallery_1: IMAGE_POOL.img_1132,
  gallery_2: IMAGE_POOL.img_1134,
};

// Automatic tracking validation to ensure zero duplicates at runtime / development time
const usedUrls = new Set<string>();
const duplicatesDetected: string[] = [];

Object.entries(ASSIGNMENT_REGISTRY).forEach(([key, url]) => {
  if (usedUrls.has(url)) {
    duplicatesDetected.push(`${key} (${url})`);
  }
  usedUrls.add(url);
});

if (duplicatesDetected.length > 0) {
  console.warn("⚠️ [IMAGE AUDIT WARNING] Duplicate image assignment detected in registry:", duplicatesDetected);
} else {
  console.log("✅ [IMAGE AUDIT PASSED] All 15 uploaded images are strictly assigned to a single unique layout destination.");
}

// Complete list of all remaining images for the masonry-style Gallery (must exclude any images used in other sections)
export const GALLERY_IMAGES = [
  {
    url: ASSIGNMENT_REGISTRY.gallery_1,
    title: "Botanical Teas & Refreshments",
    desc: "Complimentary warm herbal infusion served upon arrival and post-session to ease systemic metabolic transition."
  },
  {
    url: ASSIGNMENT_REGISTRY.gallery_2,
    title: "Facial & Scalp Revitalization",
    desc: "Holistic cranial-facial skin nourishment using organic botanical flower blends and restorative acupressure flow."
  }
];

// Simple, reliable function returning images ONLY for explicitly assigned IDs
export function getUploadedImage(id: string): string | undefined {
  const normalizedId = id.toLowerCase();

  // Map only the designated featured services to their assigned images
  if (normalizedId === "swedish-massage") {
    return ASSIGNMENT_REGISTRY.service_swedish;
  }
  if (normalizedId === "deep-tissue-massage") {
    return ASSIGNMENT_REGISTRY.service_deep_tissue;
  }
  if (normalizedId === "hot-stone-massage") {
    return ASSIGNMENT_REGISTRY.service_hot_stone;
  }
  if (normalizedId === "aromatherapy-massage") {
    return ASSIGNMENT_REGISTRY.service_aromatherapy;
  }

  // Map only the designated special treatments to their assigned images
  if (normalizedId === "nuru-massage") {
    return ASSIGNMENT_REGISTRY.special_nuru;
  }
  if (normalizedId === "vip-wellness") {
    return ASSIGNMENT_REGISTRY.special_vip;
  }
  if (normalizedId === "luxury-spa") {
    return ASSIGNMENT_REGISTRY.special_luxury;
  }

  // All other items return undefined to enforce no-image status and prevent duplication
  return undefined;
}
