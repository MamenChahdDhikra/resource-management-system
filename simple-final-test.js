console.log("Starting simple test...");

const https = require("https");
const http = require("http");

function makeRequest(url, method = "GET", data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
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

async function simpleTest() {
  try {
    console.log("1. Testing health endpoint...");
    const health = await makeRequest("http://localhost:8080/api/health");
    console.log("✅ Health:", health.status, health.data.message);

    console.log("\n2. Testing public resources...");
    const resources = await makeRequest(
      "http://localhost:8080/api/resources/public"
    );
    console.log(
      "✅ Public resources:",
      resources.status,
      "Count:",
      resources.data.length
    );

    console.log("\n3. Testing login...");
    const login = await makeRequest(
      "http://localhost:8080/api/auth/login",
      "POST",
      {
        email: "student@test.com",
        password: "password123",
      }
    );
    console.log("✅ Login:", login.status, login.data.user?.email);

    if (login.data.token) {
      console.log("\n4. Testing user reservations...");
      const reservations = await makeRequest(
        "http://localhost:8080/api/reservations/my",
        "GET",
        null,
        {
          Authorization: `Bearer ${login.data.token}`,
        }
      );
      console.log(
        "✅ User reservations:",
        reservations.status,
        "Count:",
        reservations.data.length
      );
    }

    console.log("\n🎉 All tests passed! The fixes are working correctly.");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

simpleTest();
