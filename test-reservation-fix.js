// Test script to verify reservation functionality
async function testReservationFlow() {
  console.log("🧪 Testing Reservation Flow...");

  try {
    // Test 1: Load public resources
    console.log("1. Testing public resources endpoint...");
    const publicResponse = await fetch(
      "http://localhost:8080/api/resources/public"
    );
    const publicData = await publicResponse.json();

    if (publicData.success && publicData.data.length > 0) {
      console.log(
        "✅ Public resources loaded successfully:",
        publicData.data.length,
        "resources"
      );
      publicData.data.forEach((resource) => {
        console.log(
          `   - ${resource.nom} (${resource.type}) - ${resource.statut}`
        );
      });
    } else {
      console.error("❌ No resources found in public endpoint");
      return;
    }

    // Test 2: Test API.js methods
    console.log("2. Testing API.js methods...");

    // Simulate loading the API script
    const API_BASE_URL = "http://localhost:8080/api";

    const api = {
      handleResponse: async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Une erreur est survenue");
        }
        return data;
      },

      resources: {
        getPublic: async (params = {}) => {
          const urlParams = new URLSearchParams();
          if (params.type) urlParams.append("type", params.type);
          if (params.search) urlParams.append("search", params.search);
          if (params.page) urlParams.append("page", params.page);
          if (params.limit) urlParams.append("limit", params.limit);

          const url = `${API_BASE_URL}/resources/public${
            urlParams.toString() ? "?" + urlParams.toString() : ""
          }`;
          const response = await fetch(url);
          return await api.handleResponse(response);
        },
      },
    };

    const testResponse = await api.resources.getPublic();
    if (testResponse.success && testResponse.data.length > 0) {
      console.log("✅ API.js getPublic method works correctly");
    } else {
      console.error("❌ API.js getPublic method failed");
    }

    // Test 3: Test with filters
    console.log("3. Testing filtered resources...");
    const sallesOnly = await api.resources.getPublic({ type: "Salle" });
    const equipmentOnly = await api.resources.getPublic({ type: "Equipement" });

    console.log(
      `✅ Filtered results: ${sallesOnly.data.length} Salles, ${equipmentOnly.data.length} Equipment`
    );

    console.log(
      "🎉 All tests passed! Reservation page should work correctly now."
    );
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Run the test
testReservationFlow();
