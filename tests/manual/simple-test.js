// Simple test to verify API functionality
const fetch = require("node-fetch");

async function testAPI() {
  try {
    console.log("Testing backend server...");

    // Test 1: Login
    console.log("1. Testing login...");
    const loginResponse = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "etudiant@univ.dz",
        password: "etudiant123",
      }),
    });

    const loginResult = await loginResponse.json();
    if (!loginResult.success) {
      console.log("❌ Login failed:", loginResult.error);
      return;
    }

    console.log("✅ Login successful");
    const token = loginResult.token;

    // Test 2: Get all resources
    console.log("2. Testing get all resources...");
    const resourcesResponse = await fetch(
      "http://localhost:8080/api/resources",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const resourcesResult = await resourcesResponse.json();
    if (!resourcesResult.success) {
      console.log("❌ Get resources failed:", resourcesResult.error);
      return;
    }

    console.log(`✅ Found ${resourcesResult.count} total resources`);

    // Test 3: Get available resources
    console.log("3. Testing get available resources...");
    const params = new URLSearchParams({
      dateDebut: "2025-05-27",
      dateFin: "2025-05-27",
      heureDebut: "14:00",
      heureFin: "16:00",
      type: "Salle",
    });

    const availableResponse = await fetch(
      `http://localhost:8080/api/resources/available?${params}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const availableResult = await availableResponse.json();
    if (!availableResult.success) {
      console.log("❌ Get available resources failed:", availableResult.error);
      return;
    }

    console.log(`✅ Found ${availableResult.count} available resources`);

    // Test 4: Frontend API test
    console.log("4. Testing frontend accessibility...");
    const frontendResponse = await fetch(
      "http://localhost:3002/reservier.html"
    );
    if (frontendResponse.ok) {
      console.log("✅ Frontend accessible");
    } else {
      console.log("⚠️ Frontend not accessible (server may not be running)");
    }

    console.log("\n🎉 API tests completed successfully!");
    console.log("The system is working correctly.");
  } catch (error) {
    console.log("❌ Test error:", error.message);
  }
}

testAPI();
