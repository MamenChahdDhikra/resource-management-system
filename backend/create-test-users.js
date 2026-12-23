require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

async function createTestUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log(`Found ${existingUsers} existing users. Listing them:`);
      const users = await User.find({}).select("email role nom prenom");
      users.forEach((user) =>
        console.log(
          `- ${user.email} (${user.role}) - ${user.prenom} ${user.nom}`
        )
      );
      await mongoose.disconnect();
      return;
    }

    // Create test users
    const testUsers = [
      {
        email: "admin@univ.ma",
        password: await bcrypt.hash("admin123", 10),
        nom: "Admin",
        prenom: "System",
        role: "admin",
        telephone: "0600000001",
      },
      {
        email: "prof@univ.ma",
        password: await bcrypt.hash("prof123", 10),
        nom: "Professeur",
        prenom: "Jean",
        role: "enseignant",
        telephone: "0600000002",
      },
      {
        email: "etudiant@univ.ma",
        password: await bcrypt.hash("etudiant123", 10),
        nom: "Étudiant",
        prenom: "Ahmed",
        role: "etudiant",
        telephone: "0600000003",
      },
    ];

    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${user.email} (${user.role})`);
    }

    console.log("\n🎉 Test users created successfully!");
    console.log("\n🔑 Test credentials:");
    console.log("Admin: admin@univ.ma / admin123");
    console.log("Enseignant: prof@univ.ma / prof123");
    console.log("Étudiant: etudiant@univ.ma / etudiant123");

    await mongoose.disconnect();
    console.log("\n✅ Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

createTestUsers();
