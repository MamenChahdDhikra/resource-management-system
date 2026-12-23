const mongoose = require("mongoose");
require("dotenv").config();

// Import User model
const User = require("./models/User");

async function testCreateUser() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Create a test user
    const userData = {
      nom: "Dupont",
      prenom: "Marie",
      email: "admin@university.ma",
      password: "admin123",
      role: "admin",
      departement: "Administration",
    };

    console.log("🔧 Creating user with data:", userData);
    const user = await User.create(userData);
    console.log("👤 User created successfully:", {
      id: user._id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      role: user.role,
    });

    await mongoose.disconnect();
    console.log("✅ Test completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Stack:", error.stack);
    process.exit(1);
  }
}

testCreateUser();
