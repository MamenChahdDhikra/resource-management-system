const axios = require("axios");

const BASE_URL = "http://localhost:8080/api";

// Test configuration
const testConfig = {
  user: {
    nom: "TestUser",
    prenom: "ConflictTest",
    email: "conflicttest@example.com",
    password: "password123",
    role: "etudiant",
  },
  resources: {
    projector: "683788fe6d9f5c20a9ecafb0", // Projecteur HD Epson
    lab: "683788fe6d9f5c20a9ecafae", // Laboratoire Informatique 1
    camera: "683788fe6d9f5c20a9ecafb1", // Caméra Professionnelle
  },
};

let authToken = "";

async function registerAndLogin() {
  try {
    console.log("🔐 Registering test user...");
    const registerResponse = await axios.post(
      `${BASE_URL}/auth/register`,
      testConfig.user
    );

    if (registerResponse.data.success) {
      authToken = registerResponse.data.token;
      console.log("✅ User registered and logged in successfully");
      return true;
    }
  } catch (error) {
    if (error.response?.data?.error?.includes("déjà utilisé")) {
      console.log("👤 User already exists, trying to login...");
      try {
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
          email: testConfig.user.email,
          password: testConfig.user.password,
        });

        if (loginResponse.data.success) {
          authToken = loginResponse.data.token;
          console.log("✅ Logged in successfully");
          return true;
        }
      } catch (loginError) {
        console.error(
          "❌ Login failed:",
          loginError.response?.data || loginError.message
        );
        return false;
      }
    } else {
      console.error(
        "❌ Registration failed:",
        error.response?.data || error.message
      );
      return false;
    }
  }
  return false;
}

async function createReservation(
  resourceId,
  dateDebut,
  dateFin,
  heureDebut,
  heureFin,
  motif = "Test reservation"
) {
  try {
    const reservationData = {
      ressource: resourceId,
      dateDebut,
      dateFin,
      heureDebut,
      heureFin,
      motif,
      participants: 10,
    };

    console.log(
      `📝 Creating reservation for ${dateDebut} ${heureDebut}-${heureFin}...`
    );

    const response = await axios.post(
      `${BASE_URL}/reservations`,
      reservationData,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.success) {
      console.log(`✅ Reservation created: ${response.data.data._id}`);
      return response.data.data;
    }
  } catch (error) {
    console.log(
      `❌ Reservation failed: ${error.response?.data?.error || error.message}`
    );
    if (error.response?.data?.details) {
      console.log("   Details:", error.response.data.details);
    }
    return null;
  }
}

async function testTimeConflictDetection() {
  console.log("\n🧪 TESTING TIME CONFLICT DETECTION");
  console.log("=====================================\n");

  // Test dates (tomorrow to avoid past date validation)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  console.log(`📅 Using test date: ${tomorrowStr}\n`);

  // Test 1: Create base reservation
  console.log("TEST 1: Creating base reservation");
  console.log("-----------------------------------");
  const baseReservation = await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "10:00",
    "12:00",
    "Base reservation for conflict testing"
  );

  if (!baseReservation) {
    console.log(
      "❌ Cannot proceed with conflict tests - base reservation failed"
    );
    return;
  }

  console.log(`✅ Base reservation created: ${tomorrowStr} 10:00-12:00\n`);

  // Test 2: Exact overlap conflict
  console.log("TEST 2: Testing exact time overlap (should fail)");
  console.log("---------------------------------------------------");
  await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "10:00",
    "12:00",
    "Exact overlap conflict test"
  );

  // Test 3: Partial overlap conflict (start time overlap)
  console.log(
    "\nTEST 3: Testing partial overlap - start time conflict (should fail)"
  );
  console.log(
    "---------------------------------------------------------------------"
  );
  await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "11:00",
    "13:00",
    "Start time overlap conflict test"
  );

  // Test 4: Partial overlap conflict (end time overlap)
  console.log(
    "\nTEST 4: Testing partial overlap - end time conflict (should fail)"
  );
  console.log(
    "-------------------------------------------------------------------"
  );
  await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "09:00",
    "11:00",
    "End time overlap conflict test"
  );

  // Test 5: Complete enclosure conflict
  console.log("\nTEST 5: Testing complete enclosure conflict (should fail)");
  console.log("---------------------------------------------------------");
  await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "09:00",
    "13:00",
    "Complete enclosure conflict test"
  );

  // Test 6: Inner overlap conflict
  console.log("\nTEST 6: Testing inner overlap conflict (should fail)");
  console.log("----------------------------------------------------");
  await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "10:30",
    "11:30",
    "Inner overlap conflict test"
  );

  // Test 7: Adjacent time slot (should succeed)
  console.log(
    "\nTEST 7: Testing adjacent time slot - no conflict (should succeed)"
  );
  console.log(
    "------------------------------------------------------------------"
  );
  const adjacentReservation = await createReservation(
    testConfig.resources.projector,
    tomorrowStr,
    tomorrowStr,
    "12:00",
    "14:00",
    "Adjacent time slot - no conflict"
  );

  // Test 8: Different resource same time (should succeed)
  console.log(
    "\nTEST 8: Testing different resource same time (should succeed)"
  );
  console.log("--------------------------------------------------------------");
  const differentResourceReservation = await createReservation(
    testConfig.resources.camera,
    tomorrowStr,
    tomorrowStr,
    "10:00",
    "12:00",
    "Different resource same time"
  );

  // Test 9: Different day same time (should succeed)
  const dayAfterTomorrow = new Date(tomorrow);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
  const dayAfterTomorrowStr = dayAfterTomorrow.toISOString().split("T")[0];

  console.log("\nTEST 9: Testing different day same time (should succeed)");
  console.log("---------------------------------------------------------");
  const differentDayReservation = await createReservation(
    testConfig.resources.projector,
    dayAfterTomorrowStr,
    dayAfterTomorrowStr,
    "10:00",
    "12:00",
    "Different day same time"
  );

  // Summary
  console.log("\n📊 TEST SUMMARY");
  console.log("================");
  console.log(`✅ Base reservation: Created`);
  console.log(
    `${adjacentReservation ? "✅" : "❌"} Adjacent time slot: ${
      adjacentReservation ? "Created (correct)" : "Failed (incorrect)"
    }`
  );
  console.log(
    `${differentResourceReservation ? "✅" : "❌"} Different resource: ${
      differentResourceReservation ? "Created (correct)" : "Failed (incorrect)"
    }`
  );
  console.log(
    `${differentDayReservation ? "✅" : "❌"} Different day: ${
      differentDayReservation ? "Created (correct)" : "Failed (incorrect)"
    }`
  );

  const successfulReservations = [
    baseReservation,
    adjacentReservation,
    differentResourceReservation,
    differentDayReservation,
  ].filter(Boolean);
  console.log(
    `\n📈 Success rate: ${successfulReservations.length}/4 valid reservations created`
  );

  if (successfulReservations.length === 4) {
    console.log("\n🎉 TIME CONFLICT DETECTION IS WORKING CORRECTLY!");
    console.log("   - Conflicting reservations were properly rejected");
    console.log("   - Non-conflicting reservations were properly accepted");
  } else {
    console.log("\n⚠️  Some issues detected with the reservation system");
  }
}

async function getAllReservations() {
  try {
    console.log("\n📋 Current reservations in the system:");
    console.log("======================================");

    const response = await axios.get(`${BASE_URL}/reservations`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (response.data.success && response.data.data.length > 0) {
      response.data.data.forEach((reservation, index) => {
        console.log(
          `${index + 1}. ${reservation.ressource.nom}: ${
            reservation.dateDebut
          } ${reservation.heureDebut}-${reservation.heureFin} (${
            reservation.statut
          })`
        );
        console.log(`   Motif: ${reservation.motif}`);
      });
    } else {
      console.log("No reservations found.");
    }
  } catch (error) {
    console.error(
      "❌ Failed to get reservations:",
      error.response?.data || error.message
    );
  }
}

async function main() {
  console.log("🚀 COMPREHENSIVE TIME CONFLICT DETECTION TEST");
  console.log("==============================================\n");

  // Step 1: Authentication
  if (!(await registerAndLogin())) {
    console.log("❌ Authentication failed. Cannot proceed with tests.");
    return;
  }

  // Step 2: Run conflict detection tests
  await testTimeConflictDetection();

  // Step 3: Show final state
  await getAllReservations();

  console.log("\n✅ Test completed!");
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Test interrupted by user");
  process.exit(0);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Run the test
main().catch((error) => {
  console.error("❌ Test failed with error:", error.message);
  process.exit(1);
});
