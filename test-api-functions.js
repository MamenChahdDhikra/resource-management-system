// Simple test to verify API functions
console.log('🚀 Testing API functions directly...');

// Test localStorage values
console.log('📱 localStorage.token:', localStorage.getItem('token') ? 'exists' : 'missing');
console.log('📱 localStorage.userRole:', localStorage.getItem('userRole'));
console.log('📱 localStorage.userData:', localStorage.getItem('userData'));

// Test API functions
if (typeof api !== 'undefined') {
    console.log('✅ api object exists');
    console.log('🔐 api.isAuthenticated():', api.isAuthenticated());
    console.log('👤 api.getUserRole():', api.getUserRole());
    console.log('👤 typeof api.getUserRole():', typeof api.getUserRole());
} else {
    console.log('❌ api object not found');
}

// Test raw localStorage access
const rawRole = localStorage.getItem('userRole');
console.log('🔍 Raw localStorage.getItem("userRole"):', rawRole);
console.log('🔍 Raw role type:', typeof rawRole);
console.log('🔍 Raw role === "admin":', rawRole === 'admin');
