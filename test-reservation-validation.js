const axios = require("axios");

/**
 * Test Reservation Validation Fix
 * Tests the complete reservation flow including authentication
 */

const BACKEND_URL = "http://localhost:8080/api";
const FRONTEND_URL = "http://localhost:3002";

const testCredentials = {
  email: "admin@university.ma",
  password: "admin123",
};

class ReservationTestSuite {
  constructor() {
    this.token = null;
    this.results = [];
  }

  log(message, type = "info") {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}`;
    console.log(logMessage);
    this.results.push({ timestamp, type, message });
  }

  async authenticateUser() {
    try {
      this.log("🔐 Authenticating user...");

      const response = await axios.post(
        `${BACKEND_URL}/auth/login`,
        testCredentials
      );

      if (response.data.success && response.data.token) {
        this.token = response.data.token;
        this.log("✅ Authentication successful");
        return true;
      } else {
        this.log("❌ Authentication failed: Invalid response", "error");
        return false;
      }
    } catch (error) {
      this.log(
        `❌ Authentication error: ${
          error.response?.data?.error || error.message
        }`,
        "error"
      );
      return false;
    }
  }

  async testResourcesEndpoint() {
    try {
      this.log("📦 Testing resources endpoint...");

      const response = await axios.get(`${BACKEND_URL}/resources/public`);

      if (response.data.success && response.data.data) {
        this.log(
          `✅ Resources endpoint working - ${response.data.data.length} resources found`
        );
        return response.data.data;
      } else {
        this.log("❌ Resources endpoint failed", "error");
        return [];
      }
    } catch (error) {
      this.log(`❌ Resources endpoint error: ${error.message}`, "error");
      return [];
    }
  }

  async testReservationValidation() {
    try {
      this.log("🧪 Testing reservation validation...");

      // Test with invalid data (missing required fields)
      const invalidData = {
        ressource: "invalid-id",
        motif: "Test",
      };

      const headers = {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      };

      try {
        await axios.post(`${BACKEND_URL}/reservations`, invalidData, {
          headers,
        });
        this.log("❌ Should have failed with invalid data", "error");
        return false;
      } catch (error) {
        if (error.response?.status === 400) {
          this.log("✅ Validation correctly rejects invalid data");
          this.log(`Validation error: ${error.response.data.error}`);
          return true;
        } else {
          this.log(`❌ Unexpected error: ${error.message}`, "error");
          return false;
        }
      }
    } catch (error) {
      this.log(`❌ Test error: ${error.message}`, "error");
      return false;
    }
  }

  async testValidReservation(resources) {
    if (!resources || resources.length === 0) {
      this.log("⚠️ No resources available for testing", "warning");
      return false;
    }

    try {
      this.log("✅ Testing valid reservation creation...");

      const resource = resources[0];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 2);

      const validReservationData = {
        ressource: resource._id,
        dateDebut: tomorrow.toISOString().split("T")[0] + "T00:00:00.000Z",
        dateFin: dayAfter.toISOString().split("T")[0] + "T23:59:59.999Z",
        heureDebut: "09:00",
        heureFin: "17:00",
        motif: "Test de validation du système de réservation",
      };

      const headers = {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      };

      this.log(`Testing with resource: ${resource.nom} (${resource._id})`);
      this.log(`Data: ${JSON.stringify(validReservationData, null, 2)}`);

      const response = await axios.post(
        `${BACKEND_URL}/reservations`,
        validReservationData,
        { headers }
      );

      if (response.data.success) {
        this.log("✅ Valid reservation created successfully");
        this.log(`Reservation ID: ${response.data.data._id}`);

        // Clean up - delete the test reservation
        try {
          await axios.delete(
            `${BACKEND_URL}/reservations/${response.data.data._id}`,
            { headers }
          );
          this.log("✅ Test reservation cleaned up");
        } catch (cleanupError) {
          this.log("⚠️ Could not clean up test reservation", "warning");
        }

        return true;
      } else {
        this.log("❌ Valid reservation was rejected", "error");
        return false;
      }
    } catch (error) {
      this.log(
        `❌ Valid reservation test failed: ${
          error.response?.data?.error || error.message
        }`,
        "error"
      );
      if (error.response?.data) {
        this.log(
          `Error details: ${JSON.stringify(error.response.data, null, 2)}`
        );
      }
      return false;
    }
  }

  async testFrontendValidation() {
    try {
      this.log("🖥️ Testing frontend validation code...");

      const fs = require("fs");
      const path = require("path");
      const reservierPath = path.join(__dirname, "front", "reservier.html");

      if (!fs.existsSync(reservierPath)) {
        this.log("❌ reservier.html not found", "error");
        return false;
      }

      const content = fs.readFileSync(reservierPath, "utf8");

      const checks = [
        {
          pattern: /dateDebutISO.*dateFinISO/s,
          message: "ISO date formatting",
        },
        {
          pattern: /Tous les champs sont obligatoires/,
          message: "Required field validation",
        },
        {
          pattern: /startMinutes.*endMinutes/s,
          message: "Time validation logic",
        },
        {
          pattern: /showError.*showSuccess/s,
          message: "Error display functions",
        },
      ];

      let passed = 0;
      checks.forEach((check) => {
        if (check.pattern.test(content)) {
          this.log(`✅ ${check.message} found`);
          passed++;
        } else {
          this.log(`❌ ${check.message} not found`, "error");
        }
      });

      return passed === checks.length;
    } catch (error) {
      this.log(`❌ Frontend validation test error: ${error.message}`, "error");
      return false;
    }
  }

  async runAllTests() {
    this.log("🧪 Starting Reservation Validation Test Suite");
    this.log("================================================");

    const tests = [
      { name: "User Authentication", test: () => this.authenticateUser() },
      { name: "Resources Endpoint", test: () => this.testResourcesEndpoint() },
      {
        name: "Frontend Validation Code",
        test: () => this.testFrontendValidation(),
      },
      {
        name: "Backend Validation",
        test: () => this.testReservationValidation(),
      },
    ];

    let passed = 0;
    let failed = 0;
    let resources = [];

    for (const { name, test } of tests) {
      this.log(`\n📋 Running: ${name}`);
      try {
        const result = await test();
        if (name === "Resources Endpoint") {
          resources = result || [];
        }
        if (result && result !== true) {
          // For resources endpoint, any non-empty array is success
          if (
            name === "Resources Endpoint" &&
            Array.isArray(result) &&
            result.length > 0
          ) {
            passed++;
            this.log(`✅ ${name}: PASSED`);
          } else if (result === true) {
            passed++;
            this.log(`✅ ${name}: PASSED`);
          } else {
            failed++;
            this.log(`❌ ${name}: FAILED`);
          }
        } else if (result === true) {
          passed++;
          this.log(`✅ ${name}: PASSED`);
        } else {
          failed++;
          this.log(`❌ ${name}: FAILED`);
        }
      } catch (error) {
        failed++;
        this.log(`❌ ${name}: ERROR - ${error.message}`);
      }
    }

    // Test valid reservation if we have resources
    if (resources.length > 0) {
      this.log("\n📋 Running: Valid Reservation Creation");
      const validTest = await this.testValidReservation(resources);
      if (validTest) {
        passed++;
        this.log("✅ Valid Reservation Creation: PASSED");
      } else {
        failed++;
        this.log("❌ Valid Reservation Creation: FAILED");
      }
    }

    this.log("\n================================================");
    this.log("📊 Test Results:");
    this.log(`✅ Passed: ${passed}`);
    this.log(`❌ Failed: ${failed}`);
    this.log(
      `📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`
    );

    if (failed === 0) {
      this.log("\n🎉 ALL TESTS PASSED!");
      this.log("The reservation validation fix is working correctly.");
      this.log("");
      this.log("✅ User authentication works");
      this.log("✅ Resources endpoint accessible");
      this.log("✅ Frontend validation code updated");
      this.log("✅ Backend validation working");
      this.log("✅ Valid reservations can be created");
    } else {
      this.log("\n⚠️ Some tests failed. Please review the issues above.");
    }

    return failed === 0;
  }
}

// Run the test if called directly
if (require.main === module) {
  const tester = new ReservationTestSuite();
  tester
    .runAllTests()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error("Test suite error:", error);
      process.exit(1);
    });
}

module.exports = ReservationTestSuite;
