const http = require('http');

async function testLogin() {
    const testCredentials = [
        { email: "admin@univ.ma", password: "admin123" },
        { email: "superadmin@test.ma", password: "admin123" },
        { email: "testadmin@university.com", password: "admin123" }
    ];

    for (const creds of testCredentials) {
        console.log(`\n🔐 Testing login: ${creds.email}`);
        
        const data = JSON.stringify(creds);
        
        const options = {
            hostname: 'localhost',
            port: 8080,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        try {
            const response = await new Promise((resolve, reject) => {
                const req = http.request(options, (res) => {
                    let responseData = '';
                    res.on('data', (chunk) => {
                        responseData += chunk;
                    });
                    res.on('end', () => {
                        resolve({
                            statusCode: res.statusCode,
                            data: responseData
                        });
                    });
                });

                req.on('error', (error) => {
                    reject(error);
                });

                req.write(data);
                req.end();
            });

            console.log(`Status: ${response.statusCode}`);
            if (response.data) {
                try {
                    const parsed = JSON.parse(response.data);
                    if (parsed.success) {
                        console.log(`✅ Login successful for ${creds.email}`);
                        console.log(`User: ${parsed.user.prenom} ${parsed.user.nom} (${parsed.user.role})`);
                        console.log(`Token: ${parsed.token.substring(0, 20)}...`);
                    } else {
                        console.log(`❌ Login failed: ${parsed.message}`);
                    }
                } catch (e) {
                    console.log(`Response: ${response.data.substring(0, 200)}`);
                }
            }
        } catch (error) {
            console.log(`❌ Request failed: ${error.message}`);
        }
    }
}

testLogin();
