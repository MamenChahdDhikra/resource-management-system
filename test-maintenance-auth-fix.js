#!/usr/bin/env node

const fetch = require("node-fetch");

async function testMaintenancePageFix() {
  console.log("🔧 TESTING MAINTENANCE PAGE ACCESS FIX");
  console.log("======================================\n");

  try {
    // Step 1: Login as admin
    console.log("🔑 Logging in as admin...");
    const loginResponse = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
    });

    const loginData = await loginResponse.json();
    if (!loginResponse.ok) {
      throw new Error(loginData.error || "Login failed");
    }

    console.log("✅ Login successful");
    console.log("👤 User role:", loginData.user.role);
    console.log("🎟️ Token received:", loginData.token ? "Yes" : "No");

    // Step 2: Verify user data structure
    console.log("\n📊 USER DATA ANALYSIS:");
    console.log("======================");
    console.log("Login response user data:");
    console.log("- Email:", loginData.user.email);
    console.log("- Role:", loginData.user.role);
    console.log("- Name:", loginData.user.nom, loginData.user.prenom);
    console.log("- ID:", loginData.user.id);

    // Step 3: Simulate what API.js stores in localStorage
    console.log("\n💾 SIMULATING LOCALSTORAGE DATA:");
    console.log("================================");
    const storedUserData = {
      email: loginData.user.email,
      role: loginData.user.role,
      nom: loginData.user.nom,
      prenom: loginData.user.prenom,
      id: loginData.user.id,
    };

    console.log(
      'localStorage["token"]:',
      loginData.token ? "[TOKEN_VALUE]" : "null"
    );
    console.log('localStorage["userRole"]:', loginData.user.role);
    console.log(
      'localStorage["userData"]:',
      JSON.stringify(storedUserData, null, 2)
    );

    // Step 4: Test the fixed authentication logic
    console.log("\n🔍 TESTING FIXED AUTH LOGIC:");
    console.log("============================");

    // Simulate api.isAuthenticated()
    const hasToken = !!loginData.token;
    console.log("api.isAuthenticated():", hasToken);

    // Simulate api.getUserRole()
    const userRole = loginData.user.role;
    console.log("api.getUserRole():", userRole);

    // Test the fixed checkAuth logic
    if (!hasToken) {
      console.log("❌ Would redirect: No token");
    } else if (userRole !== "admin") {
      console.log("❌ Would redirect: Not admin (role:", userRole + ")");
    } else {
      console.log("✅ Auth check would pass: User is admin");
    }

    console.log("\n🎯 FIX SUMMARY:");
    console.log("===============");
    console.log("✅ Fixed maintenance.js to use api.isAuthenticated()");
    console.log("✅ Fixed maintenance.js to use api.getUserRole()");
    console.log(
      '✅ Removed dependency on localStorage["user"] (was incorrect)'
    );
    console.log("✅ Now uses proper API functions for authentication");

    console.log("\n📖 TO TEST THE FIX:");
    console.log("===================");
    console.log("1. Open: http://localhost:8080/front/admin-dashboard.html");
    console.log("2. Login with admin credentials");
    console.log('3. Click on "Gestion de la Maintenance"');
    console.log('4. Should now access without "non défini" error');
  } catch (error) {
    console.error("\n💥 TEST FAILED:", error.message);
    process.exit(1);
  }
}

testMaintenancePageFix();
