const http = require('http');

console.log('🧪 TESTING SQL INJECTION PROTECTION...\n');

// Test payloads
const testPayloads = [
    "' OR '1'='1",
    "'; DROP TABLE users; --",
    "' UNION SELECT * FROM users --",
    "admin'--",
    "' OR 1=1 --",
    "'; DELETE FROM books; --"
];

let testCount = 0;
let blockedCount = 0;

function testPayload(payload, callback) {
    const postData = JSON.stringify({ search: payload });
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/books?search=' + encodeURIComponent(payload),
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    };

    console.log(`🔍 Testing: ${payload}`);
    
    const req = http.request(options, (res) => {
        testCount++;
        
        if (res.statusCode === 403) {
            console.log(`   ✅ BLOCKED! Status: ${res.statusCode}`);
            blockedCount++;
        } else {
            console.log(`   ❌ NOT BLOCKED! Status: ${res.statusCode}`);
        }
        
        if (callback) callback();
    });

    req.on('error', (e) => {
        console.log(`   ❌ ERROR: ${e.message}`);
        testCount++;
        if (callback) callback();
    });

    req.end();
}

// Run tests sequentially
let currentTest = 0;

function runNextTest() {
    if (currentTest >= testPayloads.length) {
        console.log('\n📊 TEST RESULTS:');
        console.log(`   Total Tests: ${testCount}`);
        console.log(`   Blocked: ${blockedCount}`);
        console.log(`   Success Rate: ${Math.round(blockedCount/testCount*100)}%`);
        console.log('\n🛡️ SQL INJECTION PROTECTION TEST COMPLETE!');
        return;
    }
    
    testPayload(testPayloads[currentTest], () => {
        currentTest++;
        setTimeout(runNextTest, 500);
    });
}

// Wait a bit for server then start tests
setTimeout(() => {
    console.log('Starting tests in 2 seconds...\n');
    setTimeout(runNextTest, 2000);
}, 1000);
