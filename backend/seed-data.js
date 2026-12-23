const mongoose = require("mongoose");
require("dotenv").config();

// Import models
const User = require("./models/User");
const Ressource = require("./models/Ressource");

async function seedData() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Ressource.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create test users
    const users = await User.create([
      {
        nom: "Dupont",
        prenom: "Marie",
        email: "admin@university.ma",
        password: "admin123",
        role: "admin",
        departement: "Administration",
      },
      {
        nom: "Martin",
        prenom: "Pierre",
        email: "prof@university.ma",
        password: "prof123",
        role: "enseignant",
        departement: "Informatique",
        telephone: "0612345678",
      },
      {
        nom: "Benali",
        prenom: "Ahmed",
        email: "student@university.ma",
        password: "student123",
        role: "etudiant",
        numeroEtudiant: "E2024001",
        departement: "Informatique",
      },
    ]);
    console.log("👤 Created test users:", users.length);

    // Get admin user for resource creation
    const adminUser = users.find((user) => user.role === "admin");

    // Create test resources
    const resources = await Ressource.create([
      {
        nom: "Salle de Conférence A",
        type: "Salle",
        description: "Grande salle pour conférences et événements",
        capacite: 100,
        localisation: "Bâtiment Principal - Rez-de-chaussée",
        equipements: [
          "Projecteur",
          "Système audio",
          "Micro sans fil",
          "Climatisation",
        ],
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        nom: "Laboratoire Informatique 1",
        type: "Salle",
        description: "Laboratoire équipé de 30 ordinateurs",
        capacite: 30,
        localisation: "Bâtiment Informatique - 1er étage",
        equipements: [
          "30 PC",
          "Projecteur interactif",
          "Tableau blanc",
          "Climatisation",
        ],
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        nom: "Salle de Réunion B",
        type: "Salle",
        description: "Salle de réunion pour petits groupes",
        capacite: 15,
        localisation: "Bâtiment Administration - 2ème étage",
        equipements: ["Écran TV", "Table de conférence", "Climatisation"],
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        nom: "Projecteur HD Epson",
        type: "Equipement",
        description: "Projecteur haute définition portable",
        marque: "Epson",
        modele: "EB-W49",
        etat: "Bon",
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        nom: "Caméra Professionnelle",
        type: "Equipement",
        description: "Caméra pour enregistrement de cours",
        marque: "Canon",
        modele: "XA11",
        etat: "Bon",
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        nom: "Microphone Sans Fil",
        type: "Equipement",
        description: "Système de microphone sans fil professionnel",
        marque: "Shure",
        modele: "SM58",
        etat: "Bon",
        statut: "Disponible",
        isActive: true,
        createdBy: adminUser._id,
      },
    ]);
    console.log("🏢 Created test resources:", resources.length);

    console.log("\n📋 Test accounts created:");
    console.log("👨‍💼 Admin: admin@university.ma / admin123");
    console.log("👨‍🏫 Enseignant: prof@university.ma / prof123");
    console.log("👨‍🎓 Étudiant: student@university.ma / student123");

    console.log("\n✅ Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedData();
