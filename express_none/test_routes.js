// Test Script untuk Memverifikasi Routes Express.js Vulnerable App
const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// Setup axios untuk handle cookies (session)
const client = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    validateStatus: function (status) {
        return status < 500; // Accept all status codes less than 500
    }
});

async function testRoutes() {
    console.log('🚨 ===== TESTING VULNERABLE EXPRESS.JS APP =====');
    console.log('🚀 Base URL:', BASE_URL);
    console.log('');

    try {
        // Test 1: Root route
        console.log('1. Testing Root Route (/)...');
        let response = await client.get('/');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 2: Sign in page
        console.log('2. Testing Sign In Page (/signin)...');
        response = await client.get('/signin');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 3: Login dengan kredensial
        console.log('3. Testing Login POST (/signin)...');
        response = await client.post('/signin', {
            email: 'aqilkediri@example.com',
            password: 'password123'
        });
        console.log(`   Status: ${response.status} - ${response.status === 302 || response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 4: Dashboard (setelah login)
        console.log('4. Testing Dashboard (/dashboard)...');
        response = await client.get('/dashboard');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 5: Home route
        console.log('5. Testing Home Route (/home)...');
        response = await client.get('/home');
        console.log(`   Status: ${response.status} - ${response.status === 200 || response.status === 302 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 6: Books listing
        console.log('6. Testing Books Listing (/books)...');
        response = await client.get('/books');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 7: Book details
        console.log('7. Testing Book Details (/books/1)...');
        response = await client.get('/books/1');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 8: Profile
        console.log('8. Testing Profile (/profile)...');
        response = await client.get('/profile');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 9: My Books
        console.log('9. Testing My Books (/my-books)...');
        response = await client.get('/my-books');
        console.log(`   Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 10: Search
        console.log('10. Testing Search (/search?q=test)...');
        response = await client.get('/search?q=test');
        console.log(`    Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        // Test 11: Admin
        console.log('11. Testing Admin (/admin)...');
        response = await client.get('/admin');
        console.log(`    Status: ${response.status} - ${response.status === 200 ? '✅ OK' : '❌ FAIL'}`);
        console.log('');

        console.log('🎯 ===== TESTING COMPLETED =====');
        console.log('✅ All routes tested! Check individual results above.');
        
    } catch (error) {
        console.error('❌ Error during testing:', error.message);
    }
}

// Run tests
testRoutes();
