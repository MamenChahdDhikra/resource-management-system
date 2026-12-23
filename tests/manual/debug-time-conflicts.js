const axios = require("axios");

// This script helps debug time conflict issues
const BASE_URL = "http://localhost:8080/api";

async function debugTimeConflicts() {
  console.log("🔍 TIME CONFLICT DEBUGGING TOOL");
  console.log("================================\n");

  // Get authentication token (using the existing user)
  try {
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: "test@example.com",
      password: "password123",
    });

    if (!loginResponse.data.success) {
      console.log("❌ Authentication failed");
      return;
    }

    const token = loginResponse.data.token;
    console.log("✅ Authenticated successfully\n");

    // Get all resources
    console.log("📋 Available Resources:");
    console.log("----------------------");
    const resourcesResponse = await axios.get(`${BASE_URL}/resources`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    resourcesResponse.data.data.forEach((resource, index) => {
      console.log(
        `${index + 1}. ${resource.nom} (ID: ${resource._id}) - ${resource.type}`
      );
    });

    // Get all existing reservations
    console.log("\n📅 Existing Reservations:");
    console.log("-------------------------");
    const reservationsResponse = await axios.get(`${BASE_URL}/reservations`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (reservationsResponse.data.data.length === 0) {
      console.log("No existing reservations found.");
    } else {
      reservationsResponse.data.data.forEach((reservation, index) => {
        const date = new Date(reservation.dateDebut)
          .toISOString()
          .split("T")[0];
        console.log(`${index + 1}. ${reservation.ressource.nom}`);
        console.log(`   Date: ${date}`);
        console.log(
          `   Time: ${reservation.heureDebut} - ${reservation.heureFin}`
        );
        console.log(`   Status: ${reservation.statut}`);
        console.log(`   Motif: ${reservation.motif}`);
        console.log(`   ID: ${reservation._id}\n`);
      });
    }

    // Interactive testing function
    console.log("🧪 TEST SPECIFIC TIME SLOTS:");
    console.log("============================");

    const projecteurId = "683788fe6d9f5c20a9ecafb0"; // Projecteur HD Epson
    const testDate = "2025-05-30";

    // Test various time slots
    const testSlots = [
      {
        start: "06:00",
        end: "07:00",
        description: "Early morning (should work)",
      },
      {
        start: "07:00",
        end: "08:00",
        description: "Before existing reservations (should work)",
      },
      {
        start: "09:00",
        end: "10:00",
        description: "Adjacent before 10:00-12:00 (should work)",
      },
      {
        start: "10:30",
        end: "11:30",
        description: "Overlaps with 10:00-12:00 (should FAIL)",
      },
      {
        start: "11:00",
        end: "13:00",
        description: "Overlaps with 10:00-12:00 and 12:00-14:00 (should FAIL)",
      },
      {
        start: "13:00",
        end: "14:00",
        description: "Exact match with 12:00-14:00 but end time (should FAIL)",
      },
      {
        start: "14:00",
        end: "15:00",
        description: "Adjacent after 12:00-14:00 (should work)",
      },
      {
        start: "16:00",
        end: "17:00",
        description: "Well after existing reservations (should work)",
      },
      {
        start: "18:00",
        end: "19:00",
        description: "Evening slot (should work)",
      },
    ];

    for (const slot of testSlots) {
      console.log(`\nTesting: ${slot.start}-${slot.end} - ${slot.description}`);

      try {
        const response = await axios.post(
          `${BASE_URL}/reservations`,
          {
            ressource: projecteurId,
            dateDebut: testDate,
            dateFin: testDate,
            heureDebut: slot.start,
            heureFin: slot.end,
            motif: `Debug test: ${slot.description}`,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.success) {
          console.log(
            `   ✅ SUCCESS - Reservation created (ID: ${response.data.data._id})`
          );

          // Clean up immediately
          try {
            await axios.delete(
              `${BASE_URL}/reservations/${response.data.data._id}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );
            console.log(`   🗑️  Cleaned up test reservation`);
          } catch (deleteError) {
            console.log(`   ⚠️  Could not clean up test reservation`);
          }
        }
      } catch (error) {
        if (
          error.response?.status === 400 &&
          error.response.data.error?.includes("déjà réservée")
        ) {
          console.log(`   ❌ CONFLICT - ${error.response.data.error}`);
        } else {
          console.log(
            `   ❌ ERROR - ${error.response?.data?.error || error.message}`
          );
        }
      }
    }

    console.log("\n🎯 CONFLICT ANALYSIS COMPLETE");
    console.log("============================");
    console.log(
      "If you see conflicts where there should be none, please check:"
    );
    console.log("1. The exact times you are trying to book");
    console.log("2. Any existing reservations that might conflict");
    console.log(
      "3. The status of existing reservations (En attente, Confirmée)"
    );
  } catch (error) {
    console.error("❌ Debug script failed:", error.message);
  }
}

debugTimeConflicts();
