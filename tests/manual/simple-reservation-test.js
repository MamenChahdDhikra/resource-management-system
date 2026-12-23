#!/usr/bin/env node

const axios = require("axios");

async function testReservation() {
  try {
    console.log("🔐 Testing login...");

    // Login
    const loginResponse = await axios.post(
      "http://localhost:8080/api/auth/login",
      {
        email: "admin@test.com",
        password: "admin123",
      }
    );

    console.log("✅ Login successful");
    const token = loginResponse.data.token;

    // Get resources
    console.log("📋 Getting resources...");
    const resourcesResponse = await axios.get(
      "http://localhost:8080/api/resources",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const resources = resourcesResponse.data.data;
    if (!resources || resources.length === 0) {
      console.log("❌ No resources found");
      return;
    }

    const resource = resources[0];
    console.log(`✅ Found resource: ${resource.nom} (${resource._id})`);

    // Test reservation with proper field names
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    const reservationData = {
      ressource: resource._id,
      dateDebut: tomorrow.toISOString().split("T")[0], // YYYY-MM-DD format
      dateFin: dayAfter.toISOString().split("T")[0],
      heureDebut: "09:00",
      heureFin: "17:00",
      motif: "Test de réservation automatique",
    };

    console.log("📝 Creating reservation with data:", reservationData);

    const reservationResponse = await axios.post(
      "http://localhost:8080/api/reservations",
      reservationData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(
      "✅ Reservation created successfully:",
      reservationResponse.data
    );
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
    if (error.response?.data?.details) {
      console.error("📋 Validation details:", error.response.data.details);
    }
  }
}

testReservation();
