const fetch = require("node-fetch");

const API_BASE = "http://localhost:8080";

async function testResourceCreation() {
  console.log("🧪 Test de création de ressource");

  try {
    // First, login to get a token
    console.log("1. Connexion admin...");
    const loginResponse = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@test.com",
        password: "admin123",
      }),
    });

    const loginData = await loginResponse.json();
    console.log("Login response:", loginData);

    if (!loginResponse.ok) {
      console.log("❌ Échec de connexion:", loginData.error);
      return;
    }

    const token = loginData.token;
    console.log("✅ Token obtenu:", token.substring(0, 20) + "...");

    // Test 1: Create a Salle with correct capitalized type
    console.log("\n2. Test création Salle...");
    const salleData = {
      nom: "Salle Test Node " + Date.now(),
      type: "Salle", // Capitalized
      description: "Salle de test automatique",
      localisation: "Bâtiment A - Étage 2",
      capacite: 30,
      equipements: ["Projecteur", "Tableau blanc"],
    };

    const salleResponse = await fetch(`${API_BASE}/api/resources`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(salleData),
    });

    const salleResult = await salleResponse.json();
    console.log("Salle creation response:", salleResult);

    if (salleResponse.ok) {
      console.log("✅ Salle créée avec succès");
    } else {
      console.log("❌ Échec création salle:", salleResult.error);
    }

    // Test 2: Create Equipment with correct state values
    console.log("\n3. Test création Équipement...");
    const equipementData = {
      nom: "Ordinateur Test Node " + Date.now(),
      type: "Equipement", // Capitalized
      description: "Ordinateur de test automatique",
      localisation: "Bureau 101",
      etat: "Bon", // Correct state value
      marque: "Dell",
      modele: "OptiPlex 7090",
    };

    const equipementResponse = await fetch(`${API_BASE}/api/resources`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(equipementData),
    });

    const equipementResult = await equipementResponse.json();
    console.log("Equipement creation response:", equipementResult);

    if (equipementResponse.ok) {
      console.log("✅ Équipement créé avec succès");
    } else {
      console.log("❌ Échec création équipement:", equipementResult.error);
    }

    // Test 3: Test with old lowercase values (should fail)
    console.log("\n4. Test avec anciennes valeurs (doit échouer)...");
    const oldData = {
      nom: "Test Old Format",
      type: "salle", // Lowercase - should fail
      description: "Test with old format",
    };

    const oldResponse = await fetch(`${API_BASE}/api/resources`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(oldData),
    });

    const oldResult = await oldResponse.json();
    console.log("Old format response:", oldResult);

    if (!oldResponse.ok) {
      console.log("✅ Ancien format correctement rejeté:", oldResult.error);
    } else {
      console.log("⚠️ Ancien format accepté (problème de validation)");
    }

    console.log("\n🎉 Tests terminés!");
  } catch (error) {
    console.error("❌ Erreur durant les tests:", error.message);
  }
}

testResourceCreation();
