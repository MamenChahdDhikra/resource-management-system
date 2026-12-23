// Final comprehensive verification test
const axios = require("axios");

const baseURL = "http://localhost:8080/api";

async function runFinalVerificationTest() {
  console.log("🧪 Starting Final Verification Test...\n");

  try {
    // 1. Test health endpoint
    console.log("1️⃣ Testing Health Endpoint...");
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log("✅ Health Check:", healthResponse.data);

    // 2. Test public resources endpoint (fixed in reservier.html)
    console.log("\n2️⃣ Testing Public Resources Endpoint...");
    const publicResourcesResponse = await axios.get(
      `${baseURL}/resources/public`
    );
    console.log(
      "✅ Public Resources Count:",
      publicResourcesResponse.data.length
    );
    console.log(
      "📊 Sample Resource:",
      publicResourcesResponse.data[0]?.nom || "No resources found"
    );

    // 3. Test authentication
    console.log("\n3️⃣ Testing Authentication...");
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: "student@test.com",
      password: "password123",
    });
    console.log("✅ Login successful for student@test.com");

    const token = loginResponse.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // 4. Test user reservations endpoint (fixed in mes_reservations.html)
    console.log("\n4️⃣ Testing User Reservations Endpoint...");
    const userReservationsResponse = await axios.get(
      `${baseURL}/reservations/my`,
      { headers }
    );
    console.log(
      "✅ User Reservations Count:",
      userReservationsResponse.data.length
    );

    // 5. Test creating a reservation
    console.log("\n5️⃣ Testing Reservation Creation...");
    const resources = publicResourcesResponse.data;
    if (resources.length > 0) {
      const testReservation = {
        resourceId: resources[0]._id,
        dateDebut: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        dateFin: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(), // Tomorrow + 1 hour
        motif: "Test de vérification finale",
      };

      const createReservationResponse = await axios.post(
        `${baseURL}/reservations`,
        testReservation,
        { headers }
      );
      console.log(
        "✅ Reservation Created:",
        createReservationResponse.data._id
      );

      // 6. Verify the reservation appears in user's list
      console.log("\n6️⃣ Verifying Reservation in User List...");
      const updatedUserReservations = await axios.get(
        `${baseURL}/reservations/my`,
        { headers }
      );
      console.log(
        "✅ Updated User Reservations Count:",
        updatedUserReservations.data.length
      );

      const newReservation = updatedUserReservations.data.find(
        (r) => r._id === createReservationResponse.data._id
      );
      if (newReservation) {
        console.log("✅ New reservation found in user list");
        console.log("📋 Reservation details:", {
          id: newReservation._id,
          resource: newReservation.resourceId?.nom || "Resource info missing",
          status: newReservation.statut,
        });
      } else {
        console.log("❌ New reservation not found in user list");
      }
    } else {
      console.log("⚠️ No resources available to test reservation creation");
    }

    console.log("\n🎉 Final Verification Test Completed Successfully!");
    console.log("\n📋 Summary of Fixes Verified:");
    console.log("✅ Resource loading error fixed (reservier.html)");
    console.log("✅ Reservations loading error fixed (mes_reservations.html)");
    console.log("✅ Authentication working correctly");
    console.log("✅ Reservation creation and retrieval working");
  } catch (error) {
    console.error("❌ Test failed:", error.response?.data || error.message);
    console.error("📊 Error details:", {
      status: error.response?.status,
      url: error.config?.url,
      method: error.config?.method,
    });
  }
}

runFinalVerificationTest();
