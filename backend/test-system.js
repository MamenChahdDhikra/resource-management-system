// Test system functionality
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Connect to MongoDB
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/gestion-ressources"
  )
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((error) => console.error("❌ MongoDB connection error:", error));

const User = require("./models/User");
const Ressource = require("./models/Ressource");
const Maintenance = require("./models/Maintenance");

async function setupTestData() {
  try {
    // Create admin user if not exists
    const adminExists = await User.findOne({ email: "admin@univ.dz" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin123", 12);
      await User.create({
        nom: "Admin",
        prenom: "Système",
        email: "admin@univ.dz",
        motDePasse: hashedPassword,
        role: "admin",
      });
      console.log("✅ Admin user created");
    } else {
      console.log("✅ Admin user already exists");
    }

    // Create test user if not exists
    const userExists = await User.findOne({ email: "etudiant@univ.dz" });
    if (!userExists) {
      const hashedPassword = await bcrypt.hash("etudiant123", 12);
      await User.create({
        nom: "Dupont",
        prenom: "Jean",
        email: "etudiant@univ.dz",
        motDePasse: hashedPassword,
        role: "etudiant",
      });
      console.log("✅ Test student user created");
    } else {
      console.log("✅ Test student user already exists");
    }

    // Create sample resources
    const resourcesData = [
      {
        nom: "Salle de Conférence A",
        type: "salle",
        description: "Grande salle de conférence avec projecteur",
        capacite: 50,
        localisation: "Bâtiment A - 1er étage",
        statut: "disponible",
      },
      {
        nom: "Laboratoire Informatique 1",
        type: "salle",
        description: "Laboratoire équipé de 20 ordinateurs",
        capacite: 20,
        localisation: "Bâtiment B - Rez-de-chaussée",
        statut: "disponible",
      },
      {
        nom: "Projecteur HD",
        type: "equipement",
        description: "Projecteur haute définition portable",
        localisation: "Bureau technique",
        statut: "disponible",
      },
      {
        nom: "Salle de Réunion B",
        type: "salle",
        description: "Petite salle pour réunions",
        capacite: 8,
        localisation: "Bâtiment A - 2ème étage",
        statut: "disponible",
      },
    ];

    for (const resourceData of resourcesData) {
      const exists = await Ressource.findOne({ nom: resourceData.nom });
      if (!exists) {
        await Ressource.create(resourceData);
        console.log(`✅ Created resource: ${resourceData.nom}`);
      } else {
        console.log(`✅ Resource already exists: ${resourceData.nom}`);
      }
    }

    // Create sample maintenance record
    const resources = await Ressource.find();
    if (resources.length > 0) {
      const maintenanceExists = await Maintenance.findOne({
        description: "Maintenance préventive du projecteur",
      });
      if (
        !maintenanceExists &&
        resources.find((r) => r.nom === "Projecteur HD")
      ) {
        const projecteur = resources.find((r) => r.nom === "Projecteur HD");
        await Maintenance.create({
          ressourceId: projecteur._id,
          dateDebut: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
          dateFinPrevue: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
          description: "Maintenance préventive du projecteur",
          priorite: "moyenne",
          statut: "programmee",
        });
        console.log("✅ Created sample maintenance record");
      } else {
        console.log("✅ Sample maintenance record already exists");
      }
    }

    console.log("\n🎉 Test data setup completed!");
    console.log("📊 Available test accounts:");
    console.log("  Admin: admin@univ.dz / admin123");
    console.log("  Student: etudiant@univ.dz / etudiant123");
    console.log("\n🌐 Frontend URL: http://localhost:3000");
    console.log("🔧 Backend URL: http://localhost:8080");
  } catch (error) {
    console.error("❌ Error setting up test data:", error);
  } finally {
    mongoose.connection.close();
  }
}

setupTestData();
