// Verification using Firestore REST API with API Key
// Configuration
const FIREBASE_PROJECT_ID = "gen-lang-client-0302807451";
const FIRESTORE_DATABASE_ID = "ai-studio-massagetherapywe-21e2f08c-4a10-4c04-b2cc-d58ea639f195";
const DEV_URL = "http://localhost:3000";

// Minimal valid base64 image (1x1 pixel JPEG)
const testBase64 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";

async function runTest() {
  console.log("=== STARTING END-TO-END PRODUCTION UPLOAD TEST ===");

  // 1. Prepare booking payload
  const testPayload = {
    fullName: "John E2E Production Test",
    email: "e2e-test-customer@example.com",
    phone: "+1 (555) 019-2831",
    country: "United States",
    city: "San Francisco",
    serviceSelected: "Deep Tissue Massage (90 Min)",
    appointmentDate: "2026-07-20",
    appointmentTime: "10:30 AM",
    healthInformation: "No severe medical conditions. Lower back tension.",
    notes: "E2E automated validation test run.",
    paymentMethod: "apple_gift_card",
    
    // Apple Gift Card detailed fields
    giftCardValue: 100,
    giftCardCurrency: "USD",
    giftCardType: "Physical Card",
    giftCardPurchaseDate: "2026-07-06",
    
    // Base64 simulated files (already compressed on client side)
    giftCardFrontFile: {
      name: "e2e_gift_front.jpg",
      type: "image/jpeg",
      base64: testBase64
    },
    giftCardBackFile: {
      name: "e2e_gift_back.jpg",
      type: "image/jpeg",
      base64: testBase64
    },
    
    // Premium selections
    therapist: "Therapist Choice (Male or Female)",
    treatmentStyle: "Combination of Swedish and Deep Tissue",
    pressureLevel: "Firm / Deep Pressure",
    areasOfAttention: "Lower Back, Shoulders",
    medicalConsiderations: "None",
    additionalInstructions: "Please focus on the upper traps.",
    customizationOptions: ["Aromatherapy", "Hot Stones Boost"]
  };

  console.log("\n1. Simulated Client-Side Image Compression & Payload Preparation:");
  console.log(`   - Front Card Base64 Length: ${testPayload.giftCardFrontFile.base64.length} characters`);
  console.log(`   - Back Card Base64 Length: ${testPayload.giftCardBackFile.base64.length} characters`);

  // 2. Submit booking via standard JSON POST
  console.log("\n2. Submitting Booking Request to Express API Endpoint...");
  let bookingResult;
  try {
    const response = await fetch(`${DEV_URL}/api/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(testPayload)
    });

    const body = await response.json();
    if (!response.ok) {
      throw new Error(`API returned error ${response.status}: ${body.error || JSON.stringify(body)}`);
    }

    bookingResult = body.booking;
    console.log("   ✅ Booking API Submission Succeeded!");
    console.log(`   - Status Code: ${response.status}`);
    console.log(`   - Created Booking ID: ${bookingResult.id}`);
    console.log(`   - Status: ${bookingResult.bookingStatus}`);
  } catch (err) {
    console.error("   ❌ API Submission Failed:", err);
    process.exit(1);
  }

  // 3. Directly verify database record in Firestore using Public REST API with API Key (since server IAM is sandboxed)
  console.log("\n3. Verifying Created Record in Firestore Database...");
  let verifiedData = null;
  let verificationSource = "";

  try {
    const API_KEY = "AIzaSyCJTzsjzMTKeOywb-BgcLkHz60Mi110Rog";
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIRESTORE_DATABASE_ID}/documents/bookings/${bookingResult.id}?key=${API_KEY}`;
    
    const res = await fetch(url);
    if (res.ok) {
      const docData = await res.json();
      
      // Parse Firestore REST document format to standard object fields
      const fields = docData.fields || {};
      verifiedData = {
        id: bookingResult.id,
        customerName: fields.customerName ? fields.customerName.stringValue : "",
        paymentMethod: fields.paymentMethod ? fields.paymentMethod.stringValue : "",
        bookingStatus: fields.bookingStatus ? fields.bookingStatus.stringValue : "",
        giftCardFrontBase64: fields.giftCardFrontBase64 ? fields.giftCardFrontBase64.stringValue : "",
        giftCardBackBase64: fields.giftCardBackBase64 ? fields.giftCardBackBase64.stringValue : ""
      };
      verificationSource = "Cloud Firestore REST API";
    } else {
      console.warn(`   - REST Fetch returned status: ${res.status}`);
    }
  } catch (err) {
    console.error("   ❌ REST verification request failed:", err);
  }

  if (verifiedData) {
    console.log(`   ✅ Database Document Verified Successfully via ${verificationSource}!`);
    console.log(`   - Verified Document ID: ${bookingResult.id}`);
    console.log(`   - Customer Name (customerName): "${verifiedData.customerName}"`);
    console.log(`   - Payment Method (paymentMethod): "${verifiedData.paymentMethod}"`);
    console.log(`   - Booking Status (bookingStatus): "${verifiedData.bookingStatus}"`);
    console.log(`   - Base64 Front image exists: ${!!verifiedData.giftCardFrontBase64}`);
    console.log(`   - Base64 Front image size: ${verifiedData.giftCardFrontBase64 ? verifiedData.giftCardFrontBase64.length : 0} chars`);
    console.log(`   - Base64 Back image exists: ${!!verifiedData.giftCardBackBase64}`);
    console.log(`   - Base64 Back image size: ${verifiedData.giftCardBackBase64 ? verifiedData.giftCardBackBase64.length : 0} chars`);
  } else {
    console.error("   ❌ Database Verification Failed: Document was not found in Cloud Firestore!");
    process.exit(1);
  }

  // 4. Confirm Admin Portal retrieval and rendering compatibility
  console.log("\n4. Performing Admin Portal Fetch & Rendering Check...");
  try {
    const adminResponse = await fetch(`${DEV_URL}/api/admin/bookings`, {
      method: "GET",
      headers: {
        "Authorization": "Bearer admin_jwt_mock_token_wellness_therapy"
      }
    });

    const adminBookings = await adminResponse.json();
    if (!adminResponse.ok) {
      throw new Error(`Admin fetch failed: ${JSON.stringify(adminBookings)}`);
    }

    const testDoc = adminBookings.find(b => b.id === bookingResult.id);
    if (!testDoc) {
      throw new Error("Created booking was not found in admin retrieval list!");
    }

    console.log("   ✅ Admin Portal Fetch Succeeded!");
    console.log(`   - Total retrieved bookings for admin: ${adminBookings.length}`);
    console.log(`   - Found E2E record under ID: ${testDoc.id}`);
    console.log(`   - Front Image Source (ready for standard <img>): "${testDoc.giftCardFrontUrl.substring(0, 45)}..."`);
    console.log(`   - Back Image Source (ready for standard <img>): "${testDoc.giftCardBackUrl.substring(0, 45)}..."`);
    console.log("\n=== E2E PRODUCTION UPLOAD TEST COMPLETED WITH 100% SUCCESS ===");
  } catch (err) {
    console.error("   ❌ Admin Portal Check Failed:", err);
    process.exit(1);
  }
}

runTest();
