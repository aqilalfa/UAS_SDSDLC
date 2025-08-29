const { testConnection, executeQuery } = require('./config/database');

const initializeDatabase = async () => {
    console.log('🚀 Initializing database connection...');
    
    try {
        // Test connection
        const connected = await testConnection();
        if (!connected) {
            throw new Error('Database connection failed');
        }

        // Test basic queries to ensure tables exist
        console.log('📊 Checking database tables...');
        
        const users = await executeQuery('SELECT COUNT(*) as count FROM users');
        console.log(`✅ Users table: ${users[0].count} records`);
        
        const books = await executeQuery('SELECT COUNT(*) as count FROM books');
        console.log(`✅ Books table: ${books[0].count} records`);
        
        const admin = await executeQuery('SELECT COUNT(*) as count FROM admin');
        console.log(`✅ Admin table: ${admin[0].count} records`);
        
        const reserve = await executeQuery('SELECT COUNT(*) as count FROM reserve');
        console.log(`✅ Reserve table: ${reserve[0].count} records`);

        console.log('\n🎉 Database initialization successful!');
        console.log('The application is ready to run.');

    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        console.log('\n📝 Please ensure:');
        console.log('1. MySQL server is running');
        console.log('2. Database "lms" exists');
        console.log('3. Tables are created using the SQL file');
        console.log('4. Environment variables are correctly set in .env file');
        process.exit(1);
    }
};

if (require.main === module) {
    initializeDatabase();
}

module.exports = { initializeDatabase };
