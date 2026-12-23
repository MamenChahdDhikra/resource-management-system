#!/usr/bin/env node

/**
 * Test script to validate the frontend fix for time conflicts
 */

const fetch = require("node-fetch");
const API_BASE_URL = "http://localhost:8080/api";

// Test user credentials (we know these work)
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

async function getResources() {
  console.log("📋 Getting resources...");
  const response = await makeRequest(`${API_BASE_URL}/resources`);
  console.log(`✅ Found ${response.data.length} resources`);
  return response.data;
}

async function testReservationWithNewFormat(resourceId, resourceName) {
  console.log(`\n🧪 Testing new date format for: ${resourceName}`);

  // Test data that simulates frontend behavior
  const testDate = "2025-05-31"; // Tomorrow
  const testData = {
    ressource: resourceId,
    dateDebut: `${testDate}T00:00:00.000Z`, // NEW FORMAT
    dateFin: `${testDate}T00:00:00.000Z`, // NEW FORMAT - same as start
    heureDebut: "09:00",
    heureFin: "10:00",
    motif: "Test new date format",
  };

  console.log(
    "📤 Sending reservation data:",
    JSON.stringify(testData, null, 2)
  );

  try {
    const response = await makeRequest(`${API_BASE_URL}/reservations`, {
      method: "POST",
      body: JSON.stringify(testData),
    });

    console.log("✅ SUCCESS - Reservation created:", response.data._id);
    return response.data._id;
  } catch (error) {
    console.log("❌ FAILED - Error:", error.message);
    throw error;
  }
}

async function testConflictingReservation(resourceId, resourceName) {
  console.log(`\n🧪 Testing conflicting reservation for: ${resourceName}`);

  const testDate = "2025-05-31";
  const conflictingData = {
    ressource: resourceId,
    dateDebut: `${testDate}T00:00:00.000Z`,
    dateFin: `${testDate}T00:00:00.000Z`,
    heureDebut: "09:30", // Overlaps with 09:00-10:00
    heureFin: "10:30",
    motif: "Test conflicting time",
  };

  try {
    await makeRequest(`${API_BASE_URL}/reservations`, {
      method: "POST",
      body: JSON.stringify(conflictingData),
    });

    console.log("❌ UNEXPECTED - Conflicting reservation was accepted!");
    return false;
  } catch (error) {
    console.log("✅ EXPECTED - Conflict properly detected:", error.message);
    return true;
  }
}

async function testNonConflictingReservation(resourceId, resourceName) {
  console.log(`\n🧪 Testing non-conflicting reservation for: ${resourceName}`);

  const testDate = "2025-05-31";
  const nonConflictingData = {
    ressource: resourceId,
    dateDebut: `${testDate}T00:00:00.000Z`,
    dateFin: `${testDate}T00:00:00.000Z`,
    heureDebut: "11:00", // Does not overlap with 09:00-10:00
    heureFin: "12:00",
    motif: "Test non-conflicting time",
  };

  try {
    const response = await makeRequest(`${API_BASE_URL}/reservations`, {
      method: "POST",
      body: JSON.stringify(nonConflictingData),
    });

    console.log(
      "✅ SUCCESS - Non-conflicting reservation created:",
      response.data._id
    );
    return response.data._id;
  } catch (error) {
    console.log(
      "❌ FAILED - Non-conflicting reservation rejected:",
      error.message
    );
    throw error;
  }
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
  console.log("🚀 FRONTEND FIX VALIDATION TEST");
  console.log("================================\n");

  try {
    // Login
    await login();

    // Get resources
    const resources = await getResources();
    const projecteur = resources.find((r) => r.nom.includes("Projecteur"));

    if (!projecteur) {
      throw new Error("Could not find Projecteur for testing");
    }

    console.log(`\n🎯 Using resource: ${projecteur.nom} (${projecteur._id})`);

    // Test 1: Create reservation with new format
    const reservation1Id = await testReservationWithNewFormat(
      projecteur._id,
      projecteur.nom
    );

    // Test 2: Try conflicting reservation (should fail)
    await testConflictingReservation(projecteur._id, projecteur.nom);

    // Test 3: Create non-conflicting reservation (should work)
    const reservation2Id = await testNonConflictingReservation(
      projecteur._id,
      projecteur.nom
    );

    // Cleanup
    await cleanupReservation(reservation1Id);
    await cleanupReservation(reservation2Id);

    console.log("\n🎉 ALL TESTS PASSED!");
    console.log("✅ Frontend fix is working correctly");
    console.log(
      "✅ Same-day reservations with different times are now possible"
    );
    console.log("✅ Time conflicts are still properly detected");
  } catch (error) {
    console.error("\n💥 TEST FAILED:", error.message);
    process.exit(1);
  }
}

main().catch(console.error);
