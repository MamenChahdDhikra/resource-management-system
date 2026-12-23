#!/bin/bash

echo "🎯 COMPREHENSIVE VALIDATION TESTS"
echo "=================================="
echo "Testing both Resource Creation and Reservation Validation fixes"
echo ""

# Function to make HTTP requests with better error handling
make_request() {
    local method="$1"
    local url="$2"
    local data="$3"
    local headers="$4"
    
    if [ -n "$data" ]; then
        if [ -n "$headers" ]; then
            curl -s -w "\nHTTP_CODE:%{http_code}" -X "$method" "$url" -H "Content-Type: application/json" -H "$headers" -d "$data"
        else
            curl -s -w "\nHTTP_CODE:%{http_code}" -X "$method" "$url" -H "Content-Type: application/json" -d "$data"
        fi
    else
        if [ -n "$headers" ]; then
            curl -s -w "\nHTTP_CODE:%{http_code}" -X "$method" "$url" -H "$headers"
        else
            curl -s -w "\nHTTP_CODE:%{http_code}" -X "$method" "$url"
        fi
    fi
}

# Check servers
echo "1. 🔍 Server Health Check"
echo "------------------------"

HEALTH_RESPONSE=$(make_request "GET" "http://localhost:8080/api/health")
HTTP_CODE=$(echo "$HEALTH_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Backend server is running on port 8080"
else
    echo "❌ Backend server not accessible (HTTP $HTTP_CODE)"
    exit 1
fi

FRONTEND_RESPONSE=$(make_request "GET" "http://localhost:3002")
HTTP_CODE=$(echo "$FRONTEND_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Frontend server is running on port 3002"
else
    echo "❌ Frontend server not accessible (HTTP $HTTP_CODE)"
    exit 1
fi

echo ""

# Test Authentication
echo "2. 🔐 Authentication Test"
echo "-------------------------"

AUTH_RESPONSE=$(make_request "POST" "http://localhost:8080/api/auth/login" '{"email": "admin@test.com", "password": "admin123"}')
HTTP_CODE=$(echo "$AUTH_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')
RESPONSE_BODY=$(echo "$AUTH_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
    TOKEN=$(echo "$RESPONSE_BODY" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
    if [ -n "$TOKEN" ]; then
        echo "✅ Authentication successful"
        echo "   Token: ${TOKEN:0:30}..."
    else
        echo "❌ No token received"
        exit 1
    fi
else
    echo "❌ Authentication failed (HTTP $HTTP_CODE)"
    echo "   Response: $RESPONSE_BODY"
    exit 1
fi

echo ""

# Test 3: Resource Creation Validation Fix
echo "3. 🏗️  Resource Creation Validation Test"
echo "----------------------------------------"
echo "Testing the fix for resource creation form field validation..."

# Test correct resource creation with proper field names
RESOURCE_DATA='{
    "nom": "Test Resource Auto",
    "type": "Salle",
    "capacite": 30,
    "localisation": "Building A",
    "description": "Automated test resource",
    "statut": "Disponible",
    "isActive": true
}'

RESOURCE_RESPONSE=$(make_request "POST" "http://localhost:8080/api/resources" "$RESOURCE_DATA" "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESOURCE_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')
RESPONSE_BODY=$(echo "$RESOURCE_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "201" ]; then
    echo "✅ Resource creation successful"
    RESOURCE_ID=$(echo "$RESPONSE_BODY" | sed -n 's/.*"_id":"\([^"]*\)".*/\1/p')
    echo "   Created resource ID: $RESOURCE_ID"
    RESOURCE_CREATE_SUCCESS=true
else
    echo "❌ Resource creation failed (HTTP $HTTP_CODE)"
    echo "   Response: $RESPONSE_BODY"
    RESOURCE_CREATE_SUCCESS=false
fi

echo ""

# Test 4: Reservation Validation Fix
echo "4. 📅 Reservation Validation Test"
echo "---------------------------------"
echo "Testing the fix for reservation form field name validation..."

if [ "$RESOURCE_CREATE_SUCCESS" = true ] && [ -n "$RESOURCE_ID" ]; then
    # Use the created resource for reservation
    TARGET_RESOURCE_ID="$RESOURCE_ID"
else
    # Get existing resources
    RESOURCES_RESPONSE=$(make_request "GET" "http://localhost:8080/api/resources" "" "Authorization: Bearer $TOKEN")
    HTTP_CODE=$(echo "$RESOURCES_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')
    RESPONSE_BODY=$(echo "$RESOURCES_RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" = "200" ]; then
        TARGET_RESOURCE_ID=$(echo "$RESPONSE_BODY" | sed -n 's/.*"_id":"\([^"]*\)".*/\1/p' | head -1)
        if [ -z "$TARGET_RESOURCE_ID" ]; then
            echo "❌ No resources found for reservation test"
            exit 1
        fi
        echo "   Using existing resource: $TARGET_RESOURCE_ID"
    else
        echo "❌ Could not fetch resources for reservation test"
        exit 1
    fi
fi

# Create reservation with corrected field names (camelCase)
TOMORROW=$(date -d "tomorrow" +%Y-%m-%d)
DAY_AFTER=$(date -d "2 days" +%Y-%m-%d)

RESERVATION_DATA="{
    \"ressource\": \"$TARGET_RESOURCE_ID\",
    \"dateDebut\": \"$TOMORROW\",
    \"dateFin\": \"$DAY_AFTER\",
    \"heureDebut\": \"09:00\",
    \"heureFin\": \"17:00\",
    \"motif\": \"Automated validation test\"
}"

echo "   Testing reservation with corrected field names..."
echo "   Resource: $TARGET_RESOURCE_ID"
echo "   Dates: $TOMORROW to $DAY_AFTER"

RESERVATION_RESPONSE=$(make_request "POST" "http://localhost:8080/api/reservations" "$RESERVATION_DATA" "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESERVATION_RESPONSE" | tail -1 | sed 's/HTTP_CODE://')
RESPONSE_BODY=$(echo "$RESERVATION_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "201" ]; then
    echo "✅ Reservation creation successful"
    RESERVATION_ID=$(echo "$RESPONSE_BODY" | sed -n 's/.*"_id":"\([^"]*\)".*/\1/p')
    echo "   Created reservation ID: $RESERVATION_ID"
    RESERVATION_SUCCESS=true
else
    echo "❌ Reservation creation failed (HTTP $HTTP_CODE)"
    echo "   Response: $RESPONSE_BODY"
    
    # Check if it's a validation error
    if echo "$RESPONSE_BODY" | grep -q "Données de validation invalides"; then
        echo "   ⚠️  Still getting validation error - field names may need further review"
        echo "   Error details:"
        echo "$RESPONSE_BODY" | sed 's/.*"details":\[\([^]]*\)\].*/\1/' | sed 's/},{/\n/g'
    fi
    RESERVATION_SUCCESS=false
fi

echo ""

# Final Results
echo "5. 📊 FINAL TEST RESULTS"
echo "========================"

if [ "$RESOURCE_CREATE_SUCCESS" = true ]; then
    echo "Resource Creation Fix: ✅ WORKING"
else
    echo "Resource Creation Fix: ❌ NEEDS ATTENTION"
fi

if [ "$RESERVATION_SUCCESS" = true ]; then
    echo "Reservation Validation Fix: ✅ WORKING"
else
    echo "Reservation Validation Fix: ❌ NEEDS ATTENTION"
fi

echo ""

if [ "$RESOURCE_CREATE_SUCCESS" = true ] && [ "$RESERVATION_SUCCESS" = true ]; then
    echo "🎉 SUCCESS: Both validation fixes are working correctly!"
    echo "✅ Admins can create resources without validation errors"
    echo "✅ Students can create reservations without validation errors"
    echo ""
    echo "🔗 Frontend URLs:"
    echo "   Admin Dashboard: http://localhost:3002/admin-dashboard.html"
    echo "   Resource Management: http://localhost:3002/gestion-ressources.html"
    echo "   Student Reservations: http://localhost:3002/reservier.html"
    exit 0
else
    echo "⚠️  PARTIAL SUCCESS: Some issues remain"
    echo "Please review the error details above"
    exit 1
fi
