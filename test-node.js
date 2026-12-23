console.log("🧪 Testing Reservation Validation Fix");
console.log("====================================");

const http = require("http");

function makeRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on("error", reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function test() {
  try {
    // 1. Login
    console.log("1. 🔐 Testing login...");
    const loginResult = await makeRequest(
      {
        hostname: "localhost",
        port: 8080,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" },
      },
      { email: "admin@test.com", password: "admin123" }
    );

    if (loginResult.status !== 200 || !loginResult.data.success) {
      console.log("❌ Login failed:", loginResult);
      return;
    }

    console.log("✅ Login successful");
    const token = loginResult.data.token;

    // 2. Get resources
    console.log("2. 📋 Getting resources...");
    const resourcesResult = await makeRequest({
      hostname: "localhost",
      port: 8080,
      path: "/api/resources",
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (resourcesResult.status !== 200 || !resourcesResult.data.success) {
      console.log("❌ Resources fetch failed:", resourcesResult);
      return;
    }

    const resources = resourcesResult.data.data;
    if (!resources || resources.length === 0) {
      console.log("❌ No resources found");
      return;
    }

    console.log(`✅ Found ${resources.length} resources`);
    const resource = resources[0];
    console.log(`   Using resource: ${resource.nom} (${resource._id})`);

    // 3. Create reservation
    console.log("3. 📝 Testing reservation creation...");
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    const reservationData = {
      ressource: resource._id,
      dateDebut: tomorrow.toISOString().split("T")[0],
      dateFin: dayAfter.toISOString().split("T")[0],
      heureDebut: "09:00",
      heureFin: "17:00",
      motif: "Test automated reservation",
    };

    console.log("   Reservation data:", reservationData);

    const reservationResult = await makeRequest(
      {
        hostname: "localhost",
        port: 8080,
        path: "/api/reservations",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
      reservationData
    );

    console.log("   Response status:", reservationResult.status);
    console.log("   Response data:", reservationResult.data);

    if (reservationResult.status === 201 && reservationResult.data.success) {
      console.log("✅ SUCCESS: Reservation created successfully!");
      console.log("🎉 The reservation validation fix is working!");
    } else if (reservationResult.status === 400) {
      console.log("❌ VALIDATION ERROR: Field name mismatch still exists");
      console.log("   Error details:", reservationResult.data);
      if (reservationResult.data.details) {
        console.log("   Validation details:");
        reservationResult.data.details.forEach((detail) => {
          console.log(`     - ${detail.field}: ${detail.message}`);
        });
      }
    } else {
      console.log("❌ UNEXPECTED ERROR:", reservationResult);
    }
  } catch (error) {
    console.error("❌ Test failed with error:", error.message);
  }
}

test();
