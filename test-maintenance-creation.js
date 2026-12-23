const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:8080/api';

async function testMaintenanceCreation() {
    console.log('=== TESTING MAINTENANCE CREATION ===');
    
    try {
        // Step 1: Login as admin
        console.log('1. Logging in as admin...');
        const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: 'admin@example.com',
                password: 'admin123'
            }),
        });

        const loginData = await loginResponse.json();
        console.log('Login response:', loginData);

        if (!loginData.token) {
            throw new Error('Failed to get auth token');
        }

        const token = loginData.token;

        // Step 2: Get available resources
        console.log('2. Getting available resources...');
        const resourcesResponse = await fetch(`${API_BASE_URL}/resources`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        const resourcesData = await resourcesResponse.json();
        console.log('Resources response:', resourcesData);

        if (!resourcesData.success || !resourcesData.data.length) {
            throw new Error('No resources available');
        }

        const firstResource = resourcesData.data[0];
        console.log('Using resource:', firstResource.nom, 'ID:', firstResource._id);

        // Step 3: Create maintenance with proper dates
        console.log('3. Creating maintenance...');
        
        // Create dates for tomorrow and day after tomorrow
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0); // 9 AM tomorrow
        
        const dayAfterTomorrow = new Date(now);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
        dayAfterTomorrow.setHours(17, 0, 0, 0); // 5 PM day after tomorrow

        const maintenanceData = {
            ressourceId: firstResource._id,
            description: 'Test maintenance created via API debugging - routine maintenance check',
            dateDebut: tomorrow.toISOString(),
            dateFinPrevue: dayAfterTomorrow.toISOString(),
            priorite: 'moyenne',
            statut: 'programmee',
            notes: 'This is a test maintenance created for debugging purposes'
        };

        console.log('Maintenance data to send:', JSON.stringify(maintenanceData, null, 2));

        const maintenanceResponse = await fetch(`${API_BASE_URL}/maintenances`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(maintenanceData),
        });

        console.log('Maintenance response status:', maintenanceResponse.status);
        console.log('Maintenance response headers:', maintenanceResponse.headers.raw());

        const maintenanceResult = await maintenanceResponse.json();
        console.log('Maintenance creation response:', JSON.stringify(maintenanceResult, null, 2));

        if (maintenanceResult.success) {
            console.log('✅ SUCCESS: Maintenance created successfully!');
            console.log('Created maintenance ID:', maintenanceResult.data._id);
        } else {
            console.log('❌ FAILED: Maintenance creation failed');
            console.log('Error:', maintenanceResult.error);
            if (maintenanceResult.details) {
                console.log('Validation details:', maintenanceResult.details);
            }
        }

    } catch (error) {
        console.error('❌ ERROR during test:', error.message);
        console.error('Full error:', error);
    }
}

// Run the test
testMaintenanceCreation();
