const axios = require("axios");

async function testStats() {
  try {
    console.log("🔐 Logging in...");
    const login = await axios.post("http://localhost:8080/api/auth/login", {
      email: "testadmin@university.com",
      password: "password123",
    });

    const token = login.data.token;
    console.log("✅ Token obtained");

    console.log("📊 Getting stats...");
    const stats = await axios.get("http://localhost:8080/api/admin/stats", {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("✅ Stats response structure:");
    console.log("Response keys:", Object.keys(stats.data));

    if (stats.data.data) {
      console.log("Data keys:", Object.keys(stats.data.data));
      console.log("Users data:", stats.data.data.users);
      console.log("Resources data:", stats.data.data.resources);
      console.log("Reservations data:", stats.data.data.reservations);
    }

    console.log("Full response:", JSON.stringify(stats.data, null, 2));
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
    if (error.response?.status) {
      console.error("Status:", error.response.status);
    }
  }
}

testStats();
