const { executeQuery, testConnection } = require('./config/database');
const bcrypt = require('bcryptjs');

const checkAndFixUsers = async () => {
    console.log('🔍 Checking user database and password compatibility...\n');

    try {
        // Test database connection
        const connected = await testConnection();
        if (!connected) {
            console.error('❌ Database connection failed');
            return;
        }

        // Check existing users
        console.log('📊 Checking existing users...');
        const users = await executeQuery('SELECT id, name, email, password FROM users LIMIT 10');
        
        if (users.length === 0) {
            console.log('ℹ️  No users found in database');
            return;
        }

        console.log(`Found ${users.length} users:`);
        
        let bcryptUsers = 0;
        let oldHashUsers = 0;
        
        for (const user of users) {
            const isBcrypt = user.password.startsWith('$2b$') || user.password.startsWith('$2a$');
            
            if (isBcrypt) {
                bcryptUsers++;
                console.log(`✅ ${user.email} - bcrypt hash (secure)`);
            } else {
                oldHashUsers++;
                console.log(`⚠️  ${user.email} - old hash format (needs update)`);
            }
        }

        console.log(`\n📈 Summary:`);
        console.log(`- Users with bcrypt: ${bcryptUsers}`);
        console.log(`- Users with old hash: ${oldHashUsers}`);

        // Check specific user mentioned by the user
        const specificUser = await executeQuery(
            'SELECT id, name, email, password FROM users WHERE email LIKE ?', 
            ['%aqilkediri%']
        );

        if (specificUser.length > 0) {
            console.log(`\n🎯 Found user matching 'aqilkediri':`);
            const user = specificUser[0];
            const isBcrypt = user.password.startsWith('$2b$') || user.password.startsWith('$2a$');
            
            console.log(`- Email: ${user.email}`);
            console.log(`- Hash format: ${isBcrypt ? 'bcrypt (secure)' : 'old format (needs update)'}`);
            console.log(`- Password length: ${user.password.length} characters`);
            
            if (!isBcrypt) {
                console.log('\n💡 This user needs password update for compatibility');
            }
        } else {
            console.log(`\n⚠️  No user found with email containing 'aqilkediri'`);
        }

        // Test password verification methods
        console.log(`\n🧪 Testing password verification methods...`);
        
        // Create test bcrypt hash
        const testPassword = 'password123';
        const bcryptHash = await bcrypt.hash(testPassword, 12);
        console.log(`✅ bcrypt hash generation working: ${bcryptHash.substring(0, 20)}...`);
        
        // Test verification
        const isValid = await bcrypt.compare(testPassword, bcryptHash);
        console.log(`✅ bcrypt verification working: ${isValid}`);

        console.log(`\n🎉 System check completed!`);

    } catch (error) {
        console.error('❌ Error during check:', error.message);
    }
};

// Function to update specific user password
const updateUserPassword = async (email, newPassword) => {
    console.log(`\n🔧 Updating password for ${email}...`);
    
    try {
        // Check if user exists
        const users = await executeQuery('SELECT id FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            console.log(`❌ User ${email} not found`);
            return false;
        }

        // Hash new password with bcrypt
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        
        // Update password
        await executeQuery(
            'UPDATE users SET password = ? WHERE email = ?',
            [hashedPassword, email]
        );
        
        console.log(`✅ Password updated successfully for ${email}`);
        console.log(`🔐 New password: ${newPassword}`);
        console.log(`🔒 Hash: ${hashedPassword.substring(0, 30)}...`);
        
        return true;
    } catch (error) {
        console.error(`❌ Error updating password for ${email}:`, error.message);
        return false;
    }
};

const main = async () => {
    console.log('🚀 User Database Check & Fix Tool\n');
    
    await checkAndFixUsers();
    
    // Ask if user wants to update specific password
    const args = process.argv.slice(2);
    if (args.length >= 2) {
        const email = args[0];
        const password = args[1];
        await updateUserPassword(email, password);
    } else {
        console.log(`\n💡 To update a user's password, run:`);
        console.log(`node check-users.js "email@example.com" "newpassword"`);
    }
    
    console.log(`\n✨ Done!`);
    process.exit(0);
};

if (require.main === module) {
    main();
}

module.exports = { checkAndFixUsers, updateUserPassword };
