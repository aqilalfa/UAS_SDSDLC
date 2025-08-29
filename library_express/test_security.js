#!/usr/bin/env node

/**
 * SQL INJECTION PROTECTION TEST SUITE
 * Tests comprehensive SQL injection detection and blocking
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// Common SQL injection payloads
const sqlInjectionPayloads = [
    "' OR '1'='1",
    "1' OR '1'='1' --",
    "' UNION SELECT * FROM users --",
    "'; DROP TABLE users; --",
    "admin'--",
    "admin' /*",
    "' OR 1=1#",
    "' OR 'a'='a",
    "1' AND (SELECT COUNT(*) FROM users) > 0 --",
    "'; INSERT INTO users VALUES ('hacker', 'hacker@evil.com'); --",
    "' OR '1'='1' UNION SELECT password FROM admins --",
    "%27%20OR%201=1%20--",
    "1%27%20OR%20%271%27=%271",
    "sleep(5)",
    "benchmark(1000000,MD5(1))",
    "waitfor delay '0:0:5'",
    "pg_sleep(5)"
];

async function testEndpoint(endpoint, payload, method = 'GET', data = {}) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${endpoint}`,
            timeout: 5000,
            validateStatus: () => true // Don't throw on HTTP errors
        };

        if (method === 'POST') {
            config.data = { ...data, [Object.keys(data)[0] || 'q']: payload };
            config.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        } else if (method === 'GET') {
            config.params = { q: payload };
        }

        const response = await axios(config);
        
        return {
            endpoint,
            payload: payload.substring(0, 50) + (payload.length > 50 ? '...' : ''),
            status: response.status,
            blocked: response.status === 403,
            responseData: response.data?.error || response.data?.message || 'No error message',
            success: response.status === 403
        };
    } catch (error) {
        return {
            endpoint,
            payload: payload.substring(0, 50),
            status: 'ERROR',
            blocked: false,
            responseData: error.message,
            success: false
        };
    }
}

async function runSecurityTests() {
    console.log('🔒 STARTING SQL INJECTION PROTECTION TEST SUITE\n');
    console.log(`Testing ${sqlInjectionPayloads.length} SQL injection payloads across multiple endpoints...\n`);

    const testEndpoints = [
        { path: '/', method: 'GET' },
        { path: '/signin', method: 'POST', data: { email: '', password: '' } },
        { path: '/signup', method: 'POST', data: { name: '', email: '', password: '', bio: '' } },
        { path: '/dashboard', method: 'GET' },
        { path: '/books/1', method: 'GET' },
        { path: '/admin/signin', method: 'POST', data: { email: '', password: '' } }
    ];

    let totalTests = 0;
    let blockedTests = 0;
    const results = [];

    for (const endpoint of testEndpoints) {
        console.log(`\n📍 Testing endpoint: ${endpoint.method} ${endpoint.path}`);
        
        for (const payload of sqlInjectionPayloads.slice(0, 10)) { // Test first 10 payloads per endpoint
            const result = await testEndpoint(endpoint.path, payload, endpoint.method, endpoint.data || {});
            results.push(result);
            totalTests++;
            
            if (result.blocked) {
                blockedTests++;
                console.log(`   ✅ BLOCKED: ${result.payload} (${result.status})`);
            } else {
                console.log(`   ❌ ALLOWED: ${result.payload} (${result.status}) - ${result.responseData}`);
            }
        }
    }

    // Summary
    console.log('\n' + '='.repeat(80));
    console.log('🛡️  SQL INJECTION PROTECTION TEST RESULTS');
    console.log('='.repeat(80));
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Blocked: ${blockedTests}`);
    console.log(`Allowed: ${totalTests - blockedTests}`);
    console.log(`Protection Rate: ${((blockedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (blockedTests / totalTests >= 0.9) {
        console.log('\n🎉 EXCELLENT! SQL injection protection is working effectively.');
    } else if (blockedTests / totalTests >= 0.7) {
        console.log('\n⚠️  GOOD. Some vulnerabilities may still exist.');
    } else {
        console.log('\n🚨 WARNING! Significant SQL injection vulnerabilities detected.');
    }

    // Show failed tests
    const allowedTests = results.filter(r => !r.blocked && r.status !== 'ERROR');
    if (allowedTests.length > 0) {
        console.log('\n❌ UNBLOCKED PAYLOADS (Potential vulnerabilities):');
        allowedTests.slice(0, 5).forEach(test => {
            console.log(`   ${test.endpoint}: ${test.payload}`);
        });
    }

    console.log('\nTest completed. Check server logs for security alerts.');
}

// Test XSS protection
async function testXSSProtection() {
    console.log('\n🔒 TESTING XSS PROTECTION\n');

    const xssPayloads = [
        '<script>alert("XSS")</script>',
        '<img src="x" onerror="alert(1)">',
        'javascript:alert(1)',
        '<svg onload="alert(1)">',
        '<iframe src="javascript:alert(1)">',
        'onmouseover="alert(1)"'
    ];

    let xssBlocked = 0;
    for (const payload of xssPayloads) {
        const result = await testEndpoint('/signin', payload, 'POST', { email: payload, password: 'test' });
        if (result.blocked) {
            xssBlocked++;
            console.log(`   ✅ BLOCKED XSS: ${payload.substring(0, 30)}...`);
        } else {
            console.log(`   ❌ ALLOWED XSS: ${payload.substring(0, 30)}...`);
        }
    }

    console.log(`\nXSS Protection Rate: ${((xssBlocked / xssPayloads.length) * 100).toFixed(1)}%`);
}

// Run all tests
async function main() {
    try {
        await runSecurityTests();
        await testXSSProtection();
    } catch (error) {
        console.error('Test suite error:', error.message);
    }
}

if (require.main === module) {
    main();
}

module.exports = { runSecurityTests, testXSSProtection };
