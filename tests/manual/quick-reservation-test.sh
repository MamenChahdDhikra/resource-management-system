#!/bin/bash

echo "🧪 Quick Reservation Test"
echo "========================="

# Basic server check
if ! curl -s http://localhost:8080/api/health > /dev/null; then
    echo "❌ Backend server not running"
    exit 1
fi

echo "✅ Backend server running"

# Get auth token
echo "🔐 Getting auth token..."
TOKEN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "admin@test.com", "password": "admin123"}')

echo "Auth response: $TOKEN_RESPONSE"

TOKEN=$(echo "$TOKEN_RESPONSE" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

if [ -z "$TOKEN" ]; then
    echo "❌ Failed to get token"
    exit 1
fi

echo "✅ Token obtained: ${TOKEN:0:20}..."

# Get first resource
echo "📋 Getting resources..."
RESOURCES_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/resources)
echo "Resources response: $RESOURCES_RESPONSE"

RESOURCE_ID=$(echo "$RESOURCES_RESPONSE" | sed -n 's/.*"_id":"\([^"]*\)".*/\1/p' | head -1)

if [ -z "$RESOURCE_ID" ]; then
    echo "❌ No resource found"
    exit 1
fi

echo "✅ Resource found: $RESOURCE_ID"

# Create reservation
echo "📝 Creating reservation..."
TOMORROW=$(date -d "tomorrow" +%Y-%m-%d)
DAY_AFTER=$(date -d "2 days" +%Y-%m-%d)

RESERVATION_DATA="{
    \"ressource\": \"$RESOURCE_ID\",
    \"dateDebut\": \"$TOMORROW\",
    \"dateFin\": \"$DAY_AFTER\",
    \"heureDebut\": \"09:00\",
    \"heureFin\": \"17:00\",
    \"motif\": \"Test reservation\"
}"

echo "Reservation data: $RESERVATION_DATA"

RESERVATION_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X POST http://localhost:8080/api/reservations \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$RESERVATION_DATA")

echo "Reservation response: $RESERVATION_RESPONSE"

# Extract HTTP code
HTTP_CODE=$(echo "$RESERVATION_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')
RESPONSE_BODY=$(echo "$RESERVATION_RESPONSE" | head -n -1)

echo "HTTP Code: $HTTP_CODE"
echo "Response Body: $RESPONSE_BODY"

if [ "$HTTP_CODE" = "201" ]; then
    echo "✅ SUCCESS: Reservation created successfully!"
elif [ "$HTTP_CODE" = "400" ]; then
    echo "❌ VALIDATION ERROR: $RESPONSE_BODY"
else
    echo "❌ UNEXPECTED ERROR: Code $HTTP_CODE - $RESPONSE_BODY"
fi
