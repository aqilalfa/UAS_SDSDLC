const { executeQuery, testConnection } = require('./config/database');
const User = require('./models/User');

const testSpecificLogin = async (email, password) => {
    console.log(`🧪 Testing Login for: ${email}\n`);

    try {
        const connected = await testConnection();
        if (!connected) {
            console.error('❌ Database connection failed');
            return;
        }

        console.log(`🔐 Attempting login with:`);
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        console.log('');

        const result = await User.verifyCredentials(email, password);
        
        if (result) {
            console.log(`✅ LOGIN BERHASIL!`);
            console.log(`   - User ID: ${result.id}`);
            console.log(`   - Name: ${result.name}`);
            console.log(`   - Email: ${result.email}`);
            console.log('');
            console.log('🎉 Anda sekarang bisa login ke aplikasi dengan kredensial ini!');
        } else {
            console.log(`❌ LOGIN GAGAL - Kredensial tidak valid`);
        }
        
    } catch (error) {
        console.error('❌ Login error:', error.message);
    }
    
    process.exit(0);
};

// Test with the correct password
testSpecificLogin('aqilkediri@example.com', 'test');
