#!/usr/bin/env node

// Test script to verify the complete reservation flow
const fetch = require("node-fetch");

const API_BASE_URL = "http://localhost:8080/api";
let authToken = "";

async function testLogin() {
  console.log("🔐 Testing login...");
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "etudiant@univ.dz",
        password: "etudiant123",
      }),
    });

    const result = await response.json();
    if (result.success) {
      authToken = result.token;
      console.log("✅ Login successful");
      return true;
    } else {
      console.log("❌ Login failed:", result.error);
      return false;
    }
  } catch (error) {
    console.log("❌ Login error:", error.message);
    return false;
  }
}

async function testGetAvailableResources() {
  console.log("\n📋 Testing available resources API...");
  try {
    const params = new URLSearchParams({
      dateDebut: "2025-05-27",
      dateFin: "2025-05-27",
      heureDebut: "14:00",
      heureFin: "16:00",
      type: "Salle",
    });

    const response = await fetch(
      `${API_BASE_URL}/resources/available?${params}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    const result = await response.json();
    if (result.success) {
      console.log(`✅ Found ${result.count} available resources`);
      if (result.data.length > 0) {
        console.log(
          `   - First resource: ${result.data[0].nom} (${result.data[0].type})`
        );
        return result.data[0]; // Return first resource for reservation test
      }
      return null;
    } else {
      console.log("❌ Failed to get available resources:", result.error);
      return null;
    }
  } catch (error) {
    console.log("❌ Available resources error:", error.message);
    return null;
  }
}

async function testCreateReservation(resource) {
  console.log("\n📅 Testing reservation creation...");
  try {
    const reservationData = {
      ressource: resource._id,
      dateDebut: "2025-05-27",
      dateFin: "2025-05-27",
      heureDebut: "14:00",
      heureFin: "16:00",
      motif: "Test de réservation automatique",
    };

    const response = await fetch(`${API_BASE_URL}/reservations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(reservationData),
    });

    const result = await response.json();
    if (result.success) {
      console.log("✅ Reservation created successfully");
      console.log(`   - Reservation ID: ${result.data._id}`);
      console.log(`   - Resource: ${result.data.ressource.nom}`);
      console.log(`   - Status: ${result.data.statut}`);
      return result.data;
    } else {
      console.log("❌ Failed to create reservation:", result.error);
      return null;
    }
  } catch (error) {
    console.log("❌ Reservation creation error:", error.message);
    return null;
  }
}

async function testGetMyReservations() {
  console.log("\n📋 Testing get my reservations...");
  try {
    const response = await fetch(
      `${API_BASE_URL}/reservations/my-reservations`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    const result = await response.json();
    if (result.success) {
      console.log(`✅ Found ${result.data.length} reservations`);
      return result.data;
    } else {
      console.log("❌ Failed to get reservations:", result.error);
      return null;
    }
  } catch (error) {
    console.log("❌ Get reservations error:", error.message);
    return null;
  }
}

async function runTests() {
  console.log("🧪 Starting reservation flow test...\n");

  // Test 1: Login
  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    console.log("\n❌ Test failed at login step");
    return;
  }

  // Test 2: Get available resources
  const availableResource = await testGetAvailableResources();
  if (!availableResource) {
    console.log("\n❌ Test failed at available resources step");
    return;
  }

  // Test 3: Create reservation
  const reservation = await testCreateReservation(availableResource);
  if (!reservation) {
    console.log("\n❌ Test failed at reservation creation step");
    return;
  }

  // Test 4: Get my reservations
  const myReservations = await testGetMyReservations();
  if (!myReservations) {
    console.log("\n❌ Test failed at get reservations step");
    return;
  }

  console.log("\n🎉 All tests passed! Reservation flow is working correctly.");
  console.log("\n📊 Test Summary:");
  console.log("✅ Login functionality");
  console.log("✅ Available resources API with date/time parameters");
  console.log("✅ Reservation creation");
  console.log("✅ Get user reservations");
  console.log(
    '\n🔧 The "Erreur lors du chargement des ressources" issue has been resolved!'
  );
}

// Run the tests
runTests().catch(console.error);
