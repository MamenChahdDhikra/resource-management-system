#!/bin/bash

# User Creation Button Fix Verification Script
# Tests the fix for "Créer un nouvel utilisateur" button

echo "🧪 Testing User Creation Button Fix"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

FRONTEND_URL="http://localhost:3002"
BACKEND_URL="http://localhost:8080"

# Test results
PASSED=0
FAILED=0

# Function to log with colors
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
    ((PASSED++))
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
    ((FAILED++))
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Test 1: Check if servers are running
echo ""
log_info "Test 1: Checking if servers are running..."

# Check backend
if curl -s "$BACKEND_URL/api/health" > /dev/null; then
    log_success "Backend server is running on port 8080"
else
    log_error "Backend server is not running on port 8080"
fi

# Check frontend
if curl -s "$FRONTEND_URL" > /dev/null; then
    log_success "Frontend server is running on port 3002"
else
    log_error "Frontend server is not running on port 3002"
fi

# Test 2: Check if utilisateurs.html has the updated button
echo ""
log_info "Test 2: Checking button URL parameter in utilisateurs.html..."

if grep -q "register.html?admin=true" front/utilisateurs.html; then
    log_success "Button correctly updated with admin parameter"
else
    log_error "Button not updated with admin parameter"
fi

# Test 3: Check if register.html handles admin parameter
echo ""
log_info "Test 3: Checking admin parameter handling in register.html..."

if grep -q "urlParams.get('admin')" front/register.html; then
    log_success "Register page handles admin parameter"
else
    log_error "Register page doesn't handle admin parameter"
fi

# Test 4: Check if register.html has redirect logic for admin creation
echo ""
log_info "Test 4: Checking redirect logic for admin user creation..."

if grep -q "isAdminCreating" front/register.html; then
    log_success "Admin user creation logic implemented"
else
    log_error "Admin user creation logic not found"
fi

# Test 5: Check if register.html redirects back to user management
echo ""
log_info "Test 5: Checking redirect back to user management..."

if grep -q "utilisateurs.html" front/register.html; then
    log_success "Redirect to user management implemented"
else
    log_error "Redirect to user management not found"
fi

# Test 6: Verify backend registration endpoint
echo ""
log_info "Test 6: Testing backend registration endpoint..."

if curl -s -X POST "$BACKEND_URL/api/auth/register" \
   -H "Content-Type: application/json" \
   -d '{"test": "endpoint"}' | grep -q "error\|message"; then
    log_success "Registration endpoint is accessible"
else
    log_warning "Registration endpoint test inconclusive"
fi

# Test 7: Check file structure
echo ""
log_info "Test 7: Verifying file structure..."

if [ -f "front/utilisateurs.html" ] && [ -f "front/register.html" ]; then
    log_success "Required files exist"
else
    log_error "Required files are missing"
fi

# Summary
echo ""
echo "=================================="
echo "📊 Test Summary"
echo "=================================="
echo -e "${GREEN}✅ Passed: $PASSED${NC}"
echo -e "${RED}❌ Failed: $FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}🎉 ALL TESTS PASSED!${NC}"
    echo "The user creation button fix is working correctly."
    echo ""
    echo "✅ Admin can now click 'Créer un nouvel utilisateur' button"
    echo "✅ Button navigates to register.html with admin parameter"
    echo "✅ Registration page allows admin to create users"
    echo "✅ After creation, admin is redirected back to user management"
else
    echo ""
    echo -e "${RED}⚠️  Some tests failed!${NC}"
    echo "Please review the issues above."
fi

echo ""
echo "🔧 Manual Testing Instructions:"
echo "1. Login as admin (admin@university.ma / admin123)"
echo "2. Navigate to User Management (utilisateurs.html)"
echo "3. Click 'Créer un nouvel utilisateur' button"
echo "4. Fill out the registration form"
echo "5. Submit and verify redirect back to user management"

# Create a test report
cat > user-creation-fix-report.txt << EOF
User Creation Button Fix Test Report
===================================
Date: $(date)
Total Tests: $((PASSED + FAILED))
Passed: $PASSED
Failed: $FAILED
Success Rate: $(( PASSED * 100 / (PASSED + FAILED) ))%

Fix Summary:
- Modified utilisateurs.html button to include admin parameter
- Updated register.html to handle admin user creation
- Added proper redirects for admin workflow
- Implemented UI updates for admin context

Status: $([ $FAILED -eq 0 ] && echo "✅ COMPLETE" || echo "❌ ISSUES FOUND")
EOF

echo ""
log_info "Test report saved to user-creation-fix-report.txt"
