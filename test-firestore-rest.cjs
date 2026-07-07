const FIREBASE_PROJECT_ID = "gen-lang-client-0302807451";
const CUSTOM_DB_ID = "ai-studio-massagetherapywe-21e2f08c-4a10-4c04-b2cc-d58ea639f195";
const API_KEY = "AIzaSyCJTzsjzMTKeOywb-BgcLkHz60Mi110Rog";

async function runRest() {
  console.log("=== DIAGNOSTIC FIRESTORE REST API TEST ===");
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${CUSTOM_DB_ID}/documents/test_e2e/rest_test?key=${API_KEY}`;
  
  const payload = {
    fields: {
      testedAt: { stringValue: new Date().toISOString() },
      method: { stringValue: "REST API" }
    }
  };

  try {
    const res = await fetch(url, {
      method: "PATCH", // PATCH creates or updates the document
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(`REST Error: ${JSON.stringify(data)}`);
    }

    console.log("   ✅ SUCCESS! Write via REST API succeeded!");
    console.log("   Document Name:", data.name);
    console.log("   Document Fields:", JSON.stringify(data.fields));
  } catch (err) {
    console.log("   ❌ REST Write Failed:", err.message);
  }
}

runRest();
