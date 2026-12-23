console.log("🚀 Starting time conflict test...");

const axios = require("axios");

async function simpleTest() {
  try {
    console.log("Testing server connection...");
    const response = await axios.get("http://localhost:8080/api/health");
    console.log("✅ Server is responding:", response.data.message);

    console.log("Testing user registration...");
    const registerResponse = await axios.post(
      "http://localhost:8080/api/auth/register",
      {
        nom: "SimpleTest",
        prenom: "User",
        email: "simpletest@example.com",
        password: "password123",
        role: "etudiant",
      }
    );

    console.log("✅ User registered successfully");
    const token = registerResponse.data.token;

    console.log("Testing resource access...");
    const resourcesResponse = await axios.get(
      "http://localhost:8080/api/resources",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    console.log(`✅ Found ${resourcesResponse.data.count} resources`);

    console.log("🎉 Basic connectivity test passed!");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
    if (error.response) {
      console.error("Response data:", error.response.data);
    }
  }
}

simpleTest();
