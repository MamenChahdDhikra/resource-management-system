const axios = require("axios");

/**
 * Test Time Conflict Detection Fix
 * Tests that reservations with non-overlapping times on the same day work correctly
 */

const BACKEND_URL = "http://localhost:8080/api";
const testCredentials = {
  email: "admin@university.ma",
  password: "admin123",
};

class TimeConflictTestSuite {
  constructor() {
    this.token = null;
  }

  log(message, type = "info") {
    const timestamp = new Date().toISOString();
    const prefix = type === "error" ? "❌" : type === "success" ? "✅" : "ℹ️";
    console.log(`[${timestamp}] ${prefix} ${message}`);
  }

  async authenticate() {
    try {
      this.log("Authenticating user...");
      const response = await axios.post(
        `${BACKEND_URL}/auth/login`,
        testCredentials
      );

      if (response.data.success && response.data.token) {
        this.token = response.data.token;
        this.log("Authentication successful", "success");
        return true;
      } else {
        this.log("Authentication failed", "error");
        return false;
      }
    } catch (error) {
      this.log(
        `Authentication error: ${error.response?.data?.error || error.message}`,
        "error"
      );
      return false;
    }
  }

  async getResources() {
    try {
      const response = await axios.get(`${BACKEND_URL}/resources/public`);
      if (response.data.success && response.data.data.length > 0) {
        this.log(`Found ${response.data.data.length} resources`);
        return response.data.data;
      }
      return [];
    } catch (error) {
      this.log(`Error getting resources: ${error.message}`, "error");
      return [];
    }
  }

  async checkExistingReservations() {
    try {
      this.log("Checking existing reservations...");
      const response = await axios.get(`${BACKEND_URL}/reservations`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });

      if (response.data.success) {
        this.log(`Found ${response.data.data.length} existing reservations`);
        response.data.data.forEach((res) => {
          const date = new Date(res.dateDebut).toDateString();
          this.log(
            `  - ${res.ressource.nom}: ${date} ${res.heureDebut}-${res.heureFin} (${res.statut})`
          );
        });
        return response.data.data;
      }
      return [];
    } catch (error) {
      this.log(`Error getting reservations: ${error.message}`, "error");
      return [];
    }
  }

  async testNonOverlappingReservation(resources, existingReservations) {
    if (!resources.length) {
      this.log("No resources available for testing", "error");
      return false;
    }

    try {
      // Find a resource that has an existing reservation today
      const today = new Date().toISOString().split("T")[0];
      const todayReservations = existingReservations.filter((res) => {
        const resDate = new Date(res.dateDebut).toISOString().split("T")[0];
        return resDate === today;
      });

      if (todayReservations.length === 0) {
        this.log("No existing reservations today, creating a test scenario...");
        // Create a first reservation to test against
        await this.createBaseReservation(resources[0]);
        return await this.testNonOverlappingReservation(
          resources,
          await this.checkExistingReservations()
        );
      }

      const existingRes = todayReservations[0];
      const resourceId = existingRes.ressource._id;

      this.log(
        `Testing non-overlapping reservation on resource: ${existingRes.ressource.nom}`
      );
      this.log(
        `Existing reservation: ${existingRes.heureDebut}-${existingRes.heureFin}`
      );

      // Try to create a reservation that doesn't overlap in time
      const [existingEndHour, existingEndMin] = existingRes.heureFin
        .split(":")
        .map(Number);
      const newStartHour = existingEndHour + 1; // 1 hour gap
      const newEndHour = newStartHour + 2; // 2 hour duration

      if (newEndHour >= 24) {
        this.log("Cannot test - existing reservation too late in day", "error");
        return false;
      }

      const newStartTime = `${newStartHour.toString().padStart(2, "0")}:00`;
      const newEndTime = `${newEndHour.toString().padStart(2, "0")}:00`;

      const reservationData = {
        ressource: resourceId,
        dateDebut: `${today}T00:00:00.000Z`,
        dateFin: `${today}T23:59:59.999Z`,
        heureDebut: newStartTime,
        heureFin: newEndTime,
        motif: "Test de non-chevauchement temporel",
      };

      this.log(
        `Attempting reservation: ${newStartTime}-${newEndTime} (should NOT conflict)`
      );

      const response = await axios.post(
        `${BACKEND_URL}/reservations`,
        reservationData,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        this.log(
          "✅ SUCCESS: Non-overlapping reservation created successfully!",
          "success"
        );
        this.log(`Created reservation ID: ${response.data.data._id}`);

        // Clean up the test reservation
        try {
          await axios.delete(
            `${BACKEND_URL}/reservations/${response.data.data._id}`,
            {
              headers: { Authorization: `Bearer ${this.token}` },
            }
          );
          this.log("Test reservation cleaned up", "success");
        } catch (cleanupError) {
          this.log("Warning: Could not clean up test reservation", "error");
        }

        return true;
      } else {
        this.log(
          `❌ FAILED: Non-overlapping reservation was rejected: ${response.data.error}`,
          "error"
        );
        return false;
      }
    } catch (error) {
      this.log(
        `❌ ERROR: ${error.response?.data?.error || error.message}`,
        "error"
      );
      if (error.response?.data) {
        this.log(
          `Full error response: ${JSON.stringify(error.response.data, null, 2)}`
        );
      }
      return false;
    }
  }

  async createBaseReservation(resource) {
    const today = new Date().toISOString().split("T")[0];
    const baseReservation = {
      ressource: resource._id,
      dateDebut: `${today}T00:00:00.000Z`,
      dateFin: `${today}T23:59:59.999Z`,
      heureDebut: "09:00",
      heureFin: "11:00",
      motif: "Base reservation for testing",
    };

    try {
      const response = await axios.post(
        `${BACKEND_URL}/reservations`,
        baseReservation,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        this.log("Created base reservation for testing", "success");
      }
    } catch (error) {
      this.log(`Error creating base reservation: ${error.message}`, "error");
    }
  }

  async testOverlappingReservation(resources, existingReservations) {
    if (!resources.length) return false;

    try {
      const today = new Date().toISOString().split("T")[0];
      const todayReservations = existingReservations.filter((res) => {
        const resDate = new Date(res.dateDebut).toISOString().split("T")[0];
        return resDate === today;
      });

      if (todayReservations.length === 0) {
        this.log("No existing reservations to test overlap against");
        return false;
      }

      const existingRes = todayReservations[0];
      const resourceId = existingRes.ressource._id;

      this.log(
        `Testing overlapping reservation on resource: ${existingRes.ressource.nom}`
      );
      this.log(
        `Existing reservation: ${existingRes.heureDebut}-${existingRes.heureFin}`
      );

      // Create a reservation that DOES overlap
      const [existingStartHour] = existingRes.heureDebut.split(":").map(Number);
      const overlapStartHour = Math.max(0, existingStartHour - 1);
      const overlapEndHour = existingStartHour + 1;

      const overlapStartTime = `${overlapStartHour
        .toString()
        .padStart(2, "0")}:00`;
      const overlapEndTime = `${overlapEndHour.toString().padStart(2, "0")}:00`;

      const overlappingData = {
        ressource: resourceId,
        dateDebut: `${today}T00:00:00.000Z`,
        dateFin: `${today}T23:59:59.999Z`,
        heureDebut: overlapStartTime,
        heureFin: overlapEndTime,
        motif: "Test de chevauchement temporel (doit échouer)",
      };

      this.log(
        `Attempting overlapping reservation: ${overlapStartTime}-${overlapEndTime} (should CONFLICT)`
      );

      try {
        const response = await axios.post(
          `${BACKEND_URL}/reservations`,
          overlappingData,
          {
            headers: {
              Authorization: `Bearer ${this.token}`,
              "Content-Type": "application/json",
            },
          }
        );

        this.log(
          "❌ FAILED: Overlapping reservation was incorrectly accepted!",
          "error"
        );
        return false;
      } catch (error) {
        if (
          error.response?.status === 400 &&
          error.response.data.error?.includes("déjà réservée")
        ) {
          this.log(
            "✅ SUCCESS: Overlapping reservation correctly rejected",
            "success"
          );
          return true;
        } else {
          this.log(
            `❌ ERROR: Unexpected error: ${
              error.response?.data?.error || error.message
            }`,
            "error"
          );
          return false;
        }
      }
    } catch (error) {
      this.log(`❌ ERROR in overlap test: ${error.message}`, "error");
      return false;
    }
  }

  async runTests() {
    this.log("🧪 Starting Time Conflict Detection Tests");
    this.log("=========================================");

    if (!(await this.authenticate())) {
      return false;
    }

    const resources = await this.getResources();
    const existingReservations = await this.checkExistingReservations();

    this.log("\n📋 Test 1: Non-overlapping reservation on same day");
    const nonOverlapResult = await this.testNonOverlappingReservation(
      resources,
      existingReservations
    );

    this.log("\n📋 Test 2: Overlapping reservation should be rejected");
    const overlapResult = await this.testOverlappingReservation(
      resources,
      await this.checkExistingReservations()
    );

    this.log("\n🏁 Test Results:");
    this.log(
      `Non-overlapping test: ${nonOverlapResult ? "✅ PASSED" : "❌ FAILED"}`
    );
    this.log(`Overlapping test: ${overlapResult ? "✅ PASSED" : "❌ FAILED"}`);

    const allPassed = nonOverlapResult && overlapResult;
    this.log(
      `\n${allPassed ? "🎉 ALL TESTS PASSED!" : "⚠️ SOME TESTS FAILED"}`
    );

    if (allPassed) {
      this.log("✅ Time conflict detection is working correctly");
      this.log(
        "✅ You can now reserve resources with non-overlapping times on the same day"
      );
    } else {
      this.log("❌ Time conflict detection needs further investigation");
    }

    return allPassed;
  }
}

// Run the tests
const testSuite = new TimeConflictTestSuite();
testSuite.runTests().catch(console.error);
