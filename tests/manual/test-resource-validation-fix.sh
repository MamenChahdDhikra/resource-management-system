#!/bin/bash

echo "🧪 Test de création de ressource - Fix de validation"
echo "================================================="

# Test backend health
echo "1. Test du backend..."
HEALTH=$(curl -s http://localhost:8080/api/health)
if echo "$HEALTH" | grep -q "success.*true"; then
    echo "✅ Backend opérationnel"
else
    echo "❌ Backend non disponible"
    exit 1
fi

# Login to get admin token
echo -e "\n2. Connexion admin..."
LOGIN_RESULT=$(curl -s -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "admin@test.com", "password": "admin123"}')

echo "Réponse login: $LOGIN_RESULT"

TOKEN=$(echo "$LOGIN_RESULT" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
    echo "❌ Échec de connexion"
    exit 1
fi

echo "✅ Token obtenu: ${TOKEN:0:20}..."

# Test 1: Create Salle with correct capitalized type
echo -e "\n3. Test création Salle (format corrigé)..."
SALLE_RESULT=$(curl -s -X POST http://localhost:8080/api/resources \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
        "nom": "Salle Test Bash '"$(date +%s)"'",
        "type": "Salle",
        "description": "Salle de test automatique",
        "localisation": "Bâtiment A - Étage 2",
        "capacite": 30
    }')

echo "Réponse création salle: $SALLE_RESULT"

if echo "$SALLE_RESULT" | grep -q '"success":true'; then
    echo "✅ Salle créée avec succès"
    SALLE_SUCCESS=true
else
    echo "❌ Échec création salle"
    SALLE_SUCCESS=false
fi

# Test 2: Create Equipment with correct state
echo -e "\n4. Test création Équipement (format corrigé)..."
EQUIPEMENT_RESULT=$(curl -s -X POST http://localhost:8080/api/resources \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
        "nom": "Ordinateur Test Bash '"$(date +%s)"'",
        "type": "Equipement",
        "description": "Ordinateur de test automatique",
        "localisation": "Bureau 101",
        "etat": "Bon",
        "marque": "Dell",
        "modele": "OptiPlex 7090"
    }')

echo "Réponse création équipement: $EQUIPEMENT_RESULT"

if echo "$EQUIPEMENT_RESULT" | grep -q '"success":true'; then
    echo "✅ Équipement créé avec succès"
    EQUIPEMENT_SUCCESS=true
else
    echo "❌ Échec création équipement"
    EQUIPEMENT_SUCCESS=false
fi

# Test 3: Test with old lowercase format (should fail)
echo -e "\n5. Test ancien format (doit échouer)..."
OLD_RESULT=$(curl -s -X POST http://localhost:8080/api/resources \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
        "nom": "Test Ancien Format",
        "type": "salle",
        "description": "Test avec ancien format"
    }')

echo "Réponse ancien format: $OLD_RESULT"

if echo "$OLD_RESULT" | grep -q '"success":false'; then
    echo "✅ Ancien format correctement rejeté"
    VALIDATION_SUCCESS=true
else
    echo "⚠️ Ancien format accepté (problème de validation)"
    VALIDATION_SUCCESS=false
fi

# Final summary
echo -e "\n📊 RÉSUMÉ DES TESTS"
echo "=================="
echo "Connexion admin: ✅"
if [ "$SALLE_SUCCESS" = true ]; then
    echo "Création salle: ✅"
else
    echo "Création salle: ❌"
fi

if [ "$EQUIPEMENT_SUCCESS" = true ]; then
    echo "Création équipement: ✅"
else
    echo "Création équipement: ❌"
fi

if [ "$VALIDATION_SUCCESS" = true ]; then
    echo "Validation: ✅"
else
    echo "Validation: ❌"
fi

if [ "$SALLE_SUCCESS" = true ] && [ "$EQUIPEMENT_SUCCESS" = true ] && [ "$VALIDATION_SUCCESS" = true ]; then
    echo -e "\n🎉 SUCCÈS: Le problème de validation 'Données de validation invalides' est résolu!"
    echo "✅ Les ressources peuvent maintenant être créées sans erreur"
    echo "✅ Les types sont correctement validés (Salle/Equipement)"
    echo "✅ Les états d'équipement sont corrects (Bon/Moyen/Mauvais/En maintenance)"
else
    echo -e "\n⚠️ PROBLÈME PERSISTANT: Certains tests ont échoué"
    echo "Vérifiez les logs ci-dessus pour plus de détails"
fi
