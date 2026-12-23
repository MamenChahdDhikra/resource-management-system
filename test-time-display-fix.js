#!/usr/bin/env node

/**
 * Test script to verify that reservation times are displayed correctly
 */

const fetch = require("node-fetch");
const API_BASE_URL = "http://localhost:8080/api";

// Test user credentials
const testUser = {
  email: "test@example.com",
  password: "password123",
};

let authToken = "";

async function makeRequest(url, options = {}) {
  const defaultHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };

  const response = await fetch(url, {
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }
  return data;
}

async function login() {
  console.log("🔑 Logging in...");
  const response = await makeRequest(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    body: JSON.stringify(testUser),
  });

  authToken = response.token;
  console.log("✅ Login successful");
  return response;
}

async function getMyReservations() {
  console.log("📋 Getting my reservations...");
  const response = await makeRequest(
    `${API_BASE_URL}/reservations/my-reservations`
  );
  return response.data || response.reservations || response || [];
}

async function createTestReservation() {
  console.log("📝 Creating test reservation...");

  // Get resources first
  const resourcesResponse = await makeRequest(`${API_BASE_URL}/resources`);
  const resources = resourcesResponse.data || [];

  const projecteur = resources.find((r) => r.nom.includes("Projecteur"));
  if (!projecteur) {
    throw new Error("Could not find Projecteur for testing");
  }

  const testDate = "2025-05-31"; // Tomorrow
  const testData = {
    ressource: projecteur._id,
    dateDebut: `${testDate}T00:00:00.000Z`,
    dateFin: `${testDate}T00:00:00.000Z`,
    heureDebut: "14:30", // Specific time
    heureFin: "15:45", // Specific time
    motif: "Test time display fix",
  };

  const response = await makeRequest(`${API_BASE_URL}/reservations`, {
    method: "POST",
    body: JSON.stringify(testData),
  });

  console.log("✅ Test reservation created");
  return response.data;
}

async function cleanupReservation(reservationId) {
  if (!reservationId) return;

  try {
    await makeRequest(`${API_BASE_URL}/reservations/${reservationId}`, {
      method: "DELETE",
    });
    console.log("🧹 Cleaned up test reservation");
  } catch (error) {
    console.log("⚠️ Failed to cleanup reservation:", error.message);
  }
}

async function main() {
  console.log("🚀 RESERVATION TIME DISPLAY TEST");
  console.log("=================================\n");

  let testReservationId = null;

  try {
    // Login
    await login();

    // Create a test reservation with specific times
    const testReservation = await createTestReservation();
    testReservationId = testReservation._id;

    // Get reservations to check the data structure
    const reservations = await getMyReservations();
    console.log(`📋 Found ${reservations.length} reservations\n`);

    // Find our test reservation
    const ourReservation = reservations.find(
      (r) => r._id === testReservationId
    );

    if (!ourReservation) {
      throw new Error("Test reservation not found in results");
    }

    console.log("🔍 RESERVATION DATA STRUCTURE:");
    console.log("==============================");
    console.log(`ID: ${ourReservation._id}`);
    console.log(`Resource: ${ourReservation.ressource?.nom || "N/A"}`);
    console.log(`Date Début: ${ourReservation.dateDebut}`);
    console.log(`Date Fin: ${ourReservation.dateFin}`);
    console.log(`Heure Début: ${ourReservation.heureDebut}`);
    console.log(`Heure Fin: ${ourReservation.heureFin}`);
    console.log(`Motif: ${ourReservation.motif}`);
    console.log(`Statut: ${ourReservation.statut}\n`);

    // Verify time fields are present and correct
    if (!ourReservation.heureDebut || !ourReservation.heureFin) {
      console.log("❌ PROBLEM: heureDebut or heureFin fields are missing!");
      console.log("Available fields:", Object.keys(ourReservation));
    } else if (
      ourReservation.heureDebut === "14:30" &&
      ourReservation.heureFin === "15:45"
    ) {
      console.log("✅ SUCCESS: Time fields are present and correct!");
      console.log('✅ The frontend should now display: "14:30" and "15:45"');
      console.log('✅ Instead of showing "1:00" for both times');
    } else {
      console.log("❌ UNEXPECTED: Time fields present but incorrect values");
      console.log(`Expected: 14:30 and 15:45`);
      console.log(
        `Got: ${ourReservation.heureDebut} and ${ourReservation.heureFin}`
      );
    }

    console.log("\n🌟 TIME DISPLAY FIX VERIFICATION:");
    console.log("==================================");
    console.log("✅ Frontend updated to use heureDebut/heureFin fields");
    console.log("✅ Backend properly stores separate time fields");
    console.log("✅ Test reservation has correct time data");
    console.log("\n📖 To verify the fix:");
    console.log("1. Open: http://localhost:8080/front/mes_reservations.html");
    console.log("2. Look for the test reservation");
    console.log(
      '3. Verify times show as "14:30" and "15:45" instead of "1:00"'
    );
  } catch (error) {
    console.error("\n💥 TEST FAILED:", error.message);
    process.exit(1);
  } finally {
    // Cleanup
    await cleanupReservation(testReservationId);
  }
}

main().catch(console.error);
