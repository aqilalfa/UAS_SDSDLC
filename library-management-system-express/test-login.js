const { executeQuery, testConnection } = require('./config/database');
const User = require('./models/User');

const testLogin = async () => {
    console.log('🧪 Testing User Login Functionality\n');

    try {
        // Test database connection
        const connected = await testConnection();
        if (!connected) {
            console.error('❌ Database connection failed');
            return;
        }

        // Test cases
        const testCases = [
            {
                email: 'aqilkediri@example.com',
                password: 'password123',
                description: 'User with updated bcrypt password'
            },
            {
                email: 'hamza@gmail.com', 
                password: 'admin123',
                description: 'User with old hash format (will auto-upgrade)'
            },
            {
                email: 'nonexistent@example.com',
                password: 'anypassword',
                description: 'Non-existent user (should fail)'
            }
        ];

        console.log('🔐 Testing login scenarios...\n');

        for (const testCase of testCases) {
            console.log(`Testing: ${testCase.description}`);
            console.log(`Email: ${testCase.email}`);
            console.log(`Password: ${testCase.password}`);

            try {
                const result = await User.verifyCredentials(testCase.email, testCase.password);
                
                if (result) {
                    console.log(`✅ LOGIN SUCCESS`);
                    console.log(`   - User ID: ${result.id}`);
                    console.log(`   - Name: ${result.name}`);
                    console.log(`   - Email: ${result.email}`);
                } else {
                    console.log(`❌ LOGIN FAILED - Invalid credentials`);
                }
            } catch (error) {
                console.log(`❌ LOGIN ERROR - ${error.message}`);
            }
            
            console.log('---');
        }

        // Test with various password attempts for aqilkediri
        console.log('\n🎯 Testing different passwords for aqilkediri@example.com:');
        const passwords = ['password123', 'wrongpassword', '123456', 'admin'];
        
        for (const pwd of passwords) {
            try {
                const result = await User.verifyCredentials('aqilkediri@example.com', pwd);
                console.log(`Password "${pwd}": ${result ? '✅ VALID' : '❌ INVALID'}`);
            } catch (error) {
                console.log(`Password "${pwd}": ❌ ERROR - ${error.message}`);
            }
        }

        console.log('\n🎉 Login testing completed!');
        
    } catch (error) {
        console.error('❌ Test error:', error.message);
    }
    
    process.exit(0);
};

if (require.main === module) {
    testLogin();
}
