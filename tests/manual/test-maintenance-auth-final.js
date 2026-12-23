// Test maintenance access issue
console.log('🚀 Testing maintenance access issue...');

async function testMaintenanceAccessIssue() {
    try {
        // 1. Clear any existing auth
        console.log('1️⃣ Clearing existing auth...');
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userData');
        
        // 2. Login as admin
        console.log('2️⃣ Logging in as admin...');
        const loginResponse = await fetch('http://localhost:8080/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@example.com',
                password: 'admin123'
            })
        });
        
        const loginData = await loginResponse.json();
        console.log('Login response:', loginData);
        
        if (!loginData.success) {
            console.error('❌ Login failed:', loginData.error);
            return;
        }
        
        // 3. Store auth data manually
        console.log('3️⃣ Storing auth data...');
        localStorage.setItem('token', loginData.token);
        localStorage.setItem('userRole', loginData.user.role);
        localStorage.setItem('userData', JSON.stringify({
            email: loginData.user.email,
            role: loginData.user.role,
            nom: loginData.user.nom,
            prenom: loginData.user.prenom,
            id: loginData.user.id
        }));
        
        // 4. Check what's actually stored
        console.log('4️⃣ Checking stored data...');
        const storedToken = localStorage.getItem('token');
        const storedRole = localStorage.getItem('userRole');
        const storedUserData = localStorage.getItem('userData');
        
        console.log('Stored token:', storedToken ? 'Present' : 'Missing');
        console.log('Stored role:', storedRole);
        console.log('Stored userData:', storedUserData);
        
        // 5. Test API functions
        console.log('5️⃣ Testing API functions...');
        // Load api.js functions (simulate)
        const isAuthenticated = !!localStorage.getItem('token');
        const userRole = localStorage.getItem('userRole');
        
        console.log('api.isAuthenticated():', isAuthenticated);
        console.log('api.getUserRole():', userRole);
        
        // 6. Test maintenance access logic
        console.log('6️⃣ Testing maintenance access logic...');
        if (!isAuthenticated) {
            console.log('❌ Not authenticated - would redirect');
            return;
        }
        
        if (userRole !== 'admin') {
            console.log(`❌ Role check failed: '${userRole}' !== 'admin'`);
            return;
        }
        
        console.log('✅ All checks passed - maintenance access should work!');
        
        // 7. Test actual maintenance API call
        console.log('7️⃣ Testing maintenance API call...');
        const maintenanceResponse = await fetch('http://localhost:8080/api/maintenances', {
            headers: {
                'Authorization': `Bearer ${storedToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (maintenanceResponse.ok) {
            const maintenanceData = await maintenanceResponse.json();
            console.log('✅ Maintenance API call successful:', maintenanceData);
        } else {
            console.log('❌ Maintenance API call failed:', maintenanceResponse.status, await maintenanceResponse.text());
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

// Run the test
testMaintenanceAccessIssue();
