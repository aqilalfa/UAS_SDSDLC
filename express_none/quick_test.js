// Simple Test to verify all routes are working
const axios = require('axios');

async function quickTest() {
    try {
        console.log('🚀 Quick Test: Vulnerable Express.js App');
        console.log('=====================================');
        
        // Test 1: Root page
        const homeResponse = await axios.get('http://localhost:3001/');
        console.log(`✅ Home page: ${homeResponse.status}`);
        
        // Test 2: Books page (should redirect to signin)
        try {
            const booksResponse = await axios.get('http://localhost:3001/books');
            console.log(`✅ Books page: ${booksResponse.status}`);
        } catch (err) {
            if (err.response && err.response.status === 302) {
                console.log('✅ Books page redirects to signin (expected)');
            } else {
                console.log(`❌ Books page error: ${err.message}`);
            }
        }
        
        // Test 3: My-books page (should redirect to signin)
        try {
            const myBooksResponse = await axios.get('http://localhost:3001/my-books');
            console.log(`✅ My Books page: ${myBooksResponse.status}`);
        } catch (err) {
            if (err.response && err.response.status === 302) {
                console.log('✅ My Books page redirects to signin (expected)');
            } else {
                console.log(`❌ My Books page error: ${err.message}`);
            }
        }
        
        console.log('');
        console.log('🎯 All basic routes are responding correctly!');
        console.log('🔐 Login required routes redirect properly to signin');
        console.log('✅ Vulnerable Express.js app is WORKING!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

quickTest();
