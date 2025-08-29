const axios = require('axios');

const BASE_URL = 'http://localhost:3001'; // Port yang benar

// SQL injection test payloads
const sqlPayloads = [
    "' OR '1'='1",
    "'; DROP TABLE users; --",
    "' UNION SELECT * FROM users --",
    "admin'--",
    "1' OR '1'='1' --",
    "' OR 1=1#",
    "test' OR 'a'='a",
    "ZAP",
    "benchmark(1000000,MD5(1))",
    "sleep(5)"
];

async function testSQLInjection() {
    console.log('🧪 TESTING SQL INJECTION PROTECTION');
    console.log('=====================================');
    console.log('');
    
    let blocked = 0;
    let allowed = 0;
    
    for (const payload of sqlPayloads) {
        try {
            // Test pada endpoint search (query parameter)
            const response = await axios.get(`${BASE_URL}/books/search`, {
                params: { q: payload },
                timeout: 5000
            });
            
            console.log(`❌ VULNERABLE: "${payload}" was NOT blocked (Status: ${response.status})`);
            allowed++;
            
        } catch (error) {
            if (error.response && error.response.status === 403) {
                console.log(`✅ PROTECTED: "${payload}" was BLOCKED`);
                blocked++;
            } else if (error.code === 'ECONNREFUSED') {
                console.log(`⚠️ Cannot connect to server at ${BASE_URL}`);
                break;
            } else {
                console.log(`⚠️ Error testing "${payload}": ${error.message}`);
            }
        }
        
        // Delay sedikit untuk tidak overwhelm server
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('');
    console.log('📊 RESULTS:');
    console.log(`✅ Blocked: ${blocked}/${sqlPayloads.length}`);
    console.log(`❌ Allowed: ${allowed}/${sqlPayloads.length}`);
    console.log(`📈 Protection Rate: ${((blocked / sqlPayloads.length) * 100).toFixed(1)}%`);
    
    if (blocked === sqlPayloads.length) {
        console.log('');
        console.log('🎉 EXCELLENT! All SQL injection attempts blocked!');
    } else {
        console.log('');
        console.log('⚠️ Some SQL injection attempts were not blocked!');
    }
}

// Test POST request body juga
async function testPOSTSQLInjection() {
    console.log('');
    console.log('🧪 TESTING POST BODY SQL INJECTION');
    console.log('==================================');
    
    const testPayload = "' OR '1'='1";
    
    try {
        const response = await axios.post(`${BASE_URL}/signin`, {
            email: testPayload,
            password: "test123"
        }, {
            timeout: 5000
        });
        
        console.log(`❌ POST VULNERABLE: Email field "${testPayload}" was NOT blocked`);
        
    } catch (error) {
        if (error.response && error.response.status === 403) {
            console.log(`✅ POST PROTECTED: Email field "${testPayload}" was BLOCKED`);
        } else {
            console.log(`⚠️ POST Error: ${error.message}`);
        }
    }
}

async function main() {
    await testSQLInjection();
    await testPOSTSQLInjection();
}

main();
