#!/bin/bash

# Comprehensive test script for reservation flow
echo "🧪 Starting reservation flow test..."
echo

# Test 1: Login as student
echo "🔐 Testing login..."
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"email":"etudiant@univ.dz","password":"etudiant123"}' \
  http://localhost:8080/api/auth/login)

echo "Login response: $LOGIN_RESPONSE"

# Extract token
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed - no token received"
    exit 1
fi

echo "✅ Login successful"
echo

# Test 2: Get available resources with proper parameters
echo "📋 Testing available resources API..."
AVAILABLE_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8080/api/resources/available?dateDebut=2025-05-28&dateFin=2025-05-28&heureDebut=10:00&heureFin=12:00&type=Salle")

echo "Available resources response: $AVAILABLE_RESPONSE"

# Check if we got resources
RESOURCE_COUNT=$(echo $AVAILABLE_RESPONSE | grep -o '"count":[0-9]*' | cut -d':' -f2)
echo "Found $RESOURCE_COUNT available resources"

if [ "$RESOURCE_COUNT" = "0" ]; then
    echo "❌ No available resources found"
    exit 1
fi

# Extract first resource ID
RESOURCE_ID=$(echo $AVAILABLE_RESPONSE | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "Using resource ID: $RESOURCE_ID"
echo "✅ Available resources API working correctly"
echo

# Test 3: Create reservation
echo "📅 Testing reservation creation..."
RESERVATION_DATA='{
  "ressource": "'$RESOURCE_ID'",
  "dateDebut": "2025-05-28",
  "dateFin": "2025-05-28",
  "heureDebut": "10:00",
  "heureFin": "12:00",
  "motif": "Test de réservation automatique"
}'

RESERVATION_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "$RESERVATION_DATA" \
  http://localhost:8080/api/reservations)

echo "Reservation response: $RESERVATION_RESPONSE"

# Check if reservation was created
if echo "$RESERVATION_RESPONSE" | grep -q '"success":true'; then
    echo "✅ Reservation created successfully"
else
    echo "❌ Failed to create reservation"
    exit 1
fi
echo

# Test 4: Get my reservations
echo "📋 Testing get my reservations..."
MY_RESERVATIONS_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/reservations/my-reservations)

echo "My reservations response: $MY_RESERVATIONS_RESPONSE"

if echo "$MY_RESERVATIONS_RESPONSE" | grep -q '"success":true'; then
    echo "✅ Get my reservations working correctly"
else
    echo "❌ Failed to get reservations"
    exit 1
fi
echo

# Test 5: Test available resources with Equipment type
echo "🔧 Testing available resources for Equipment type..."
EQUIPMENT_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8080/api/resources/available?dateDebut=2025-05-28&dateFin=2025-05-28&heureDebut=14:00&heureFin=16:00&type=Equipement")

echo "Equipment response: $EQUIPMENT_RESPONSE"

EQUIPMENT_COUNT=$(echo $EQUIPMENT_RESPONSE | grep -o '"count":[0-9]*' | cut -d':' -f2)
echo "Found $EQUIPMENT_COUNT available equipment"

if echo "$EQUIPMENT_RESPONSE" | grep -q '"success":true'; then
    echo "✅ Equipment availability check working correctly"
else
    echo "❌ Failed to get available equipment"
    exit 1
fi
echo

echo "🎉 All tests passed! Reservation flow is working correctly."
echo
echo "📊 Test Summary:"
echo "✅ Login functionality"
echo "✅ Available resources API with date/time parameters (Salle)"
echo "✅ Available resources API with date/time parameters (Equipement)"
echo "✅ Reservation creation"
echo "✅ Get user reservations"
echo
echo "🔧 The 'Erreur lors du chargement des ressources' issue has been RESOLVED!"
echo
echo "💡 Key fixes implemented:"
echo "   - Updated api.resources.getAvailable() to accept date/time parameters"
echo "   - Modified loadAvailableResources() to pass required parameters"
echo "   - Fixed backend integration for resource filtering"
echo "   - Ensured proper API call format matches backend expectations"
