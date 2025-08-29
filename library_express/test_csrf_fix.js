const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testCSRFProtection() {
    console.log('🔒 Testing CSRF Protection Fixes...\n');
    
    try {
        // Step 1: Get signin page to obtain CSRF token
        console.log('📋 Step 1: Getting signin page for CSRF token');
        const signInResponse = await axios.get(`${BASE_URL}/signin`);
        
        // Extract CSRF token from HTML
        const csrfTokenMatch = signInResponse.data.match(/name="_csrf"\s+value="([^"]+)"/);
        const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : null;
        
        console.log(`   ✅ CSRF Token found: ${csrfToken ? csrfToken.substring(0, 8) + '...' : 'NOT FOUND'}`);
        
        if (!csrfToken) {
            console.log('   ❌ CSRF token not found in response');
            return;
        }

        // Get cookies from response
        const cookies = signInResponse.headers['set-cookie'];
        const sessionCookie = cookies ? cookies.find(cookie => cookie.startsWith('connect.sid=')) : null;
        
        console.log(`   ✅ Session cookie: ${sessionCookie ? 'Found' : 'NOT FOUND'}`);

        // Step 2: Test valid CSRF token
        console.log('\n📋 Step 2: Testing valid CSRF token');
        try {
            const validResponse = await axios.post(`${BASE_URL}/signin`, 
                'email=test@test.com&password=test123&_csrf=' + encodeURIComponent(csrfToken),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Cookie': sessionCookie || ''
                    },
                    validateStatus: function (status) {
                        return status >= 200 && status < 600; // Accept all status codes
                    }
                }
            );
            
            console.log(`   ✅ Response status: ${validResponse.status}`);
            
            if (validResponse.status === 403) {
                console.log(`   ❌ CSRF validation failed with valid token: ${JSON.stringify(validResponse.data)}`);
            } else if (validResponse.status === 401) {
                console.log(`   ✅ Authentication failed (expected) - CSRF validation passed`);
            } else {
                console.log(`   ✅ CSRF validation passed - Status: ${validResponse.status}`);
            }
            
        } catch (error) {
            console.log(`   ❌ Error with valid CSRF: ${error.message}`);
        }

        // Step 3: Test invalid CSRF token
        console.log('\n📋 Step 3: Testing invalid CSRF token');
        try {
            const invalidResponse = await axios.post(`${BASE_URL}/signin`, 
                'email=test@test.com&password=test123&_csrf=invalid_token_12345',
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Cookie': sessionCookie || ''
                    },
                    validateStatus: function (status) {
                        return status >= 200 && status < 600;
                    }
                }
            );
            
            console.log(`   ✅ Response status: ${invalidResponse.status}`);
            
            if (invalidResponse.status === 403) {
                console.log(`   ✅ CSRF validation correctly rejected invalid token`);
                console.log(`   📄 Error response: ${JSON.stringify(invalidResponse.data)}`);
            } else {
                console.log(`   ❌ CSRF validation should have failed but didn't - Status: ${invalidResponse.status}`);
            }
            
        } catch (error) {
            console.log(`   ❌ Error with invalid CSRF: ${error.message}`);
        }

        // Step 4: Test missing CSRF token
        console.log('\n📋 Step 4: Testing missing CSRF token');
        try {
            const missingResponse = await axios.post(`${BASE_URL}/signin`, 
                'email=test@test.com&password=test123',
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Cookie': sessionCookie || ''
                    },
                    validateStatus: function (status) {
                        return status >= 200 && status < 600;
                    }
                }
            );
            
            console.log(`   ✅ Response status: ${missingResponse.status}`);
            
            if (missingResponse.status === 403) {
                console.log(`   ✅ CSRF validation correctly rejected missing token`);
                console.log(`   📄 Error response: ${JSON.stringify(missingResponse.data)}`);
            } else {
                console.log(`   ❌ CSRF validation should have failed but didn't - Status: ${missingResponse.status}`);
            }
            
        } catch (error) {
            console.log(`   ❌ Error with missing CSRF: ${error.message}`);
        }

        console.log('\n🎉 CSRF Protection Test Complete!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

// Run the test
testCSRFProtection().catch(console.error);
