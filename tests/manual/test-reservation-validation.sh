#!/bin/bash

echo "🧪 Test de création de réservation - Fix de validation"
echo "====================================================="

# Start servers if not running
echo "1. Vérification des serveurs..."
if ! curl -s http://localhost:8080/api/health > /dev/null; then
    echo "Démarrage du backend..."
    cd /home/fouad/gestion-ressource-communs/backend
    nohup node server.js > server.log 2>&1 &
    sleep 3
fi

if ! curl -s http://localhost:3002 > /dev/null; then
    echo "Démarrage du frontend..."
    cd /home/fouad/gestion-ressource-communs/front
    nohup python3 -m http.server 3002 > frontend.log 2>&1 &
    sleep 2
fi

# Login to get token
echo -e "\n2. Connexion étudiant..."
STUDENT_LOGIN=$(curl -s -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "admin@test.com", "password": "admin123"}')

echo "Réponse login: $STUDENT_LOGIN"
TOKEN=$(echo "$STUDENT_LOGIN" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Échec de connexion"
    exit 1
fi

echo "✅ Token obtenu: ${TOKEN:0:20}..."

# Get available resources first
echo -e "\n3. Récupération des ressources disponibles..."
RESOURCES=$(curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/resources)
echo "Ressources: $RESOURCES"

# Extract first resource ID
RESOURCE_ID=$(echo "$RESOURCES" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
if [ -z "$RESOURCE_ID" ]; then
    echo "❌ Aucune ressource trouvée"
    exit 1
fi

echo "✅ Ressource trouvée: $RESOURCE_ID"

# Test 1: Create reservation with correct data
echo -e "\n4. Test création réservation..."
TOMORROW=$(date -d "tomorrow" +%Y-%m-%d)
DAY_AFTER=$(date -d "2 days" +%Y-%m-%d)

RESERVATION_DATA='{
    "ressource": "'$RESOURCE_ID'",
    "dateDebut": "'$TOMORROW'",
    "dateFin": "'$DAY_AFTER'",
    "heureDebut": "09:00",
    "heureFin": "17:00",
    "motif": "Test de réservation automatique"
}'

echo "Données de réservation: $RESERVATION_DATA"

RESERVATION_RESULT=$(curl -s -X POST http://localhost:8080/api/reservations \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$RESERVATION_DATA")

echo "Résultat réservation: $RESERVATION_RESULT"

if echo "$RESERVATION_RESULT" | grep -q '"success":true'; then
    echo "✅ Réservation créée avec succès"
    RESERVATION_SUCCESS=true
else
    echo "❌ Échec création réservation"
    echo "Erreur: $(echo "$RESERVATION_RESULT" | grep -o '"error":"[^"]*"' | cut -d'"' -f4)"
    RESERVATION_SUCCESS=false
fi

# Test 2: Test with invalid data
echo -e "\n5. Test avec données invalides..."
INVALID_DATA='{
    "ressource": "invalid_id",
    "dateDebut": "invalid_date",
    "dateFin": "2024-01-01",
    "heureDebut": "25:00",
    "heureFin": "10:00"
}'

INVALID_RESULT=$(curl -s -X POST http://localhost:8080/api/reservations \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$INVALID_DATA")

echo "Résultat données invalides: $INVALID_RESULT"

if echo "$INVALID_RESULT" | grep -q '"success":false'; then
    echo "✅ Données invalides correctement rejetées"
    VALIDATION_SUCCESS=true
else
    echo "⚠️ Données invalides acceptées"
    VALIDATION_SUCCESS=false
fi

# Final summary
echo -e "\n📊 RÉSUMÉ DES TESTS"
echo "=================="

if [ "$RESERVATION_SUCCESS" = true ]; then
    echo "Création réservation: ✅"
else
    echo "Création réservation: ❌"
fi

if [ "$VALIDATION_SUCCESS" = true ]; then
    echo "Validation: ✅"
else
    echo "Validation: ❌"
fi

if [ "$RESERVATION_SUCCESS" = true ] && [ "$VALIDATION_SUCCESS" = true ]; then
    echo -e "\n🎉 SUCCÈS: Les réservations fonctionnent correctement!"
    echo "✅ Les étudiants peuvent créer des réservations"
    echo "✅ La validation fonctionne correctement"
else
    echo -e "\n⚠️ PROBLÈME: Des erreurs persistent"
    echo "Vérifiez les détails ci-dessus"
fi
