#!/usr/bin/env node

const axios = require("axios");

const BASE_URL = "http://localhost:8080/api";

// Test data
const testUser = {
  nom: "Test",
  prenom: "Admin",
  email: "testadmin@university.com",
  password: "password123",
  role: "admin",
  departement: "Informatique",
};

const testStudent = {
  nom: "Dupont",
  prenom: "Jean",
  email: "jean.dupont@university.com",
  password: "student123",
  role: "etudiant",
  departement: "Informatique",
};

const testRoom = {
  nom: "Salle A101",
  type: "Salle",
  description: "Salle de cours informatique",
  capacite: 30,
  localisation: "Bâtiment A, 1er étage",
  equipements: ["Projecteur", "Ordinateurs", "Tableau blanc"],
  disponible: true,
};

const testEquipment = {
  nom: "Projecteur Epson",
  type: "Equipement",
  description: "Projecteur haute définition",
  marque: "Epson",
  modele: "EB-X05",
  etat: "Bon",
  disponible: true,
};

let adminToken = "";
let studentToken = "";
let roomId = "";
let equipmentId = "";

async function testAPI() {
  console.log("🧪 Début des tests API\n");

  try {
    // Test 1: Health Check
    console.log("1️⃣ Test Health Check...");
    const health = await axios.get(`${BASE_URL}/health`);
    console.log("✅ Health check:", health.data.message);
    console.log("");

    // Test 2: Register Admin User
    console.log("2️⃣ Test Register Admin...");
    try {
      const adminReg = await axios.post(`${BASE_URL}/auth/register`, testUser);
      console.log("✅ Admin registered:", adminReg.data.user.email);
    } catch (error) {
      if (error.response?.data?.error?.includes("existe déjà")) {
        console.log("ℹ️ Admin already exists, continuing...");
      } else {
        throw error;
      }
    }
    console.log("");

    // Test 3: Register Student User
    console.log("3️⃣ Test Register Student...");
    try {
      const studentReg = await axios.post(
        `${BASE_URL}/auth/register`,
        testStudent
      );
      console.log("✅ Student registered:", studentReg.data.user.email);
    } catch (error) {
      if (error.response?.data?.error?.includes("existe déjà")) {
        console.log("ℹ️ Student already exists, continuing...");
      } else {
        throw error;
      }
    }
    console.log("");

    // Test 4: Login Admin
    console.log("4️⃣ Test Login Admin...");
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password,
    });
    adminToken = adminLogin.data.token;
    console.log("✅ Admin logged in, token received");
    console.log("");

    // Test 5: Login Student
    console.log("5️⃣ Test Login Student...");
    const studentLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: testStudent.email,
      password: testStudent.password,
    });
    studentToken = studentLogin.data.token;
    console.log("✅ Student logged in, token received");
    console.log("");

    // Test 6: Get Admin Profile
    console.log("6️⃣ Test Get Admin Profile...");
    const adminProfile = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log(
      "✅ Admin profile:",
      adminProfile.data.user.nom,
      adminProfile.data.user.role
    );
    console.log("");

    // Test 7: Create Room (Admin only)
    console.log("7️⃣ Test Create Room...");
    try {
      const roomResult = await axios.post(`${BASE_URL}/resources`, testRoom, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      roomId = roomResult.data.data._id;
      console.log("✅ Room created:", roomResult.data.data.nom);
    } catch (error) {
      if (error.response?.data?.error?.includes("existe déjà")) {
        console.log("ℹ️ Room already exists, fetching existing room...");
        const existingRooms = await axios.get(
          `${BASE_URL}/resources?type=Salle`,
          {
            headers: { Authorization: `Bearer ${adminToken}` },
          }
        );
        const room = existingRooms.data.data.find(
          (r) => r.nom === testRoom.nom
        );
        if (room) {
          roomId = room._id;
          console.log("✅ Found existing room:", room.nom);
        }
      } else {
        throw error;
      }
    }
    console.log("");

    // Test 8: Create Equipment (Admin only)
    console.log("8️⃣ Test Create Equipment...");
    try {
      const equipmentResult = await axios.post(
        `${BASE_URL}/resources`,
        testEquipment,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      equipmentId = equipmentResult.data.data._id;
      console.log("✅ Equipment created:", equipmentResult.data.data.nom);
    } catch (error) {
      if (error.response?.data?.error?.includes("existe déjà")) {
        console.log(
          "ℹ️ Equipment already exists, fetching existing equipment..."
        );
        const existingEquipment = await axios.get(
          `${BASE_URL}/resources?type=Equipement`,
          {
            headers: { Authorization: `Bearer ${adminToken}` },
          }
        );
        const equipment = existingEquipment.data.data.find(
          (r) => r.nom === testEquipment.nom
        );
        if (equipment) {
          equipmentId = equipment._id;
          console.log("✅ Found existing equipment:", equipment.nom);
        }
      } else {
        throw error;
      }
    }
    console.log("");

    // Test 9: Get All Resources
    console.log("9️⃣ Test Get All Resources...");
    const resources = await axios.get(`${BASE_URL}/resources`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log("✅ Resources found:", resources.data.data.length);
    resources.data.data.forEach((resource) => {
      console.log(`   - ${resource.nom} (${resource.type})`);
    });
    console.log("");

    // Test 10: Create Reservation (Student)
    console.log("🔟 Test Create Reservation...");
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 3); // Use day after tomorrow + 1

    const startDate = new Date(futureDate);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(futureDate);
    endDate.setHours(23, 59, 59, 999);

    const reservation = {
      ressource: roomId,
      dateDebut: startDate.toISOString(),
      dateFin: endDate.toISOString(),
      heureDebut: "14:00", // Different time slot
      heureFin: "16:00", // Different time slot
      motif: "Cours de programmation avancée",
      participants: 15,
    };

    const reservationResult = await axios.post(
      `${BASE_URL}/reservations`,
      reservation,
      {
        headers: { Authorization: `Bearer ${studentToken}` },
      }
    );
    console.log("✅ Reservation created:", reservationResult.data.data.motif);
    console.log("");

    // Test 11: Get My Reservations
    console.log("1️⃣1️⃣ Test Get My Reservations...");
    const myReservations = await axios.get(
      `${BASE_URL}/reservations/my-reservations`,
      {
        headers: { Authorization: `Bearer ${studentToken}` },
      }
    );
    console.log("✅ My reservations:", myReservations.data.data.length);
    console.log("");

    // Test 12: Admin Stats
    console.log("1️⃣2️⃣ Test Admin Stats...");
    const stats = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log("✅ Stats:", {
      users: stats.data.data.users.total,
      resources: stats.data.data.resources.total,
      reservations: stats.data.data.reservations.total,
    });
    console.log("");

    // Test 13: Get Available Resources
    console.log("1️⃣3️⃣ Test Get Available Resources...");
    const available = await axios.get(
      `${BASE_URL}/resources/available?date=${
        futureDate.toISOString().split("T")[0]
      }`,
      {
        headers: { Authorization: `Bearer ${studentToken}` },
      }
    );
    console.log("✅ Available resources:", available.data.data.length);
    console.log("");

    console.log("🎉 Tous les tests ont réussi !");
    console.log("");
    console.log("📊 Résumé:");
    console.log(`- Admin Token: ${adminToken.substring(0, 20)}...`);
    console.log(`- Student Token: ${studentToken.substring(0, 20)}...`);
    console.log(`- Room ID: ${roomId}`);
    console.log(`- Equipment ID: ${equipmentId}`);
  } catch (error) {
    console.error(
      "❌ Erreur lors du test:",
      error.response?.data || error.message
    );
    if (error.response?.data?.details) {
      console.error("Détails de validation:", error.response.data.details);
    }
    process.exit(1);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await axios.get(`${BASE_URL}/health`);
    return true;
  } catch (error) {
    return false;
  }
}

// Main execution
(async () => {
  console.log("🔍 Vérification du serveur...");
  const serverRunning = await checkServer();

  if (!serverRunning) {
    console.error(
      "❌ Le serveur n'est pas accessible sur http://localhost:8080"
    );
    console.log("💡 Assurez-vous que le serveur est démarré avec: npm start");
    process.exit(1);
  }

  await testAPI();
})();
