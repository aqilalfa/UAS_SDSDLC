const bcrypt = require('bcryptjs');
const { User, Admin, Book, Borrow, sequelize } = require('./models');

async function initializeDatabase() {
    try {
        console.log('Initializing database...');
        
        // Sync database (create tables)
        await sequelize.sync({ force: true }); // force: true will drop existing tables
        console.log('✅ Database synchronized');

        // Create default admin
        const adminPassword = await bcrypt.hash('test', 12);
        const admin = await Admin.create({
            email: 'admin@example.com',
            password: adminPassword
        });
        console.log('✅ Default admin created: admin@example.com / test');

        // Create sample users
        const userPassword = await bcrypt.hash('test', 12);
        
        const user1 = await User.create({
            name: 'John Doe',
            email: 'user@example.com',
            password: userPassword,
            bio: 'A book lover and avid reader'
        });

        const user2 = await User.create({
            name: 'Jane Smith', 
            email: 'testuser@example.com',
            password: userPassword,
            bio: 'Student majoring in Computer Science'
        });

        const user3 = await User.create({
            name: 'Aqil Nuur',
            email: 'aqilkediri@example.com', 
            password: userPassword,
            bio: 'Software developer and tech enthusiast'
        });

        console.log('✅ Sample users created');

        // Create sample books
        const books = [
            {
                title: 'To Kill a Mockingbird',
                author: 'Harper Lee',
                isbn: '978-0-06-112008-4',
                available: true
            },
            {
                title: '1984',
                author: 'George Orwell',
                isbn: '978-0-452-28423-4',
                available: true
            },
            {
                title: 'The Great Gatsby',
                author: 'F. Scott Fitzgerald',
                isbn: '978-0-7432-7356-5',
                available: false
            },
            {
                title: 'Pride and Prejudice',
                author: 'Jane Austen',
                isbn: '978-0-14-143951-8',
                available: true
            },
            {
                title: 'The Catcher in the Rye',
                author: 'J.D. Salinger',
                isbn: '978-0-316-76948-0',
                available: true
            },
            {
                title: 'Clean Code',
                author: 'Robert C. Martin',
                isbn: '978-0-13-235088-4',
                available: false
            },
            {
                title: 'JavaScript: The Good Parts',
                author: 'Douglas Crockford',
                isbn: '978-0-596-51774-8',
                available: true
            },
            {
                title: 'Design Patterns',
                author: 'Gang of Four',
                isbn: '978-0-201-63361-0',
                available: true
            }
        ];

        const createdBooks = await Book.bulkCreate(books);
        console.log('✅ Sample books created');

        // Create sample borrow records
        const borrowRecords = [
            {
                userId: user1.id,
                bookId: createdBooks[2].id, // The Great Gatsby
                borrowDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
                returnDate: null
            },
            {
                userId: user2.id,
                bookId: createdBooks[5].id, // Clean Code
                borrowDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
                returnDate: null
            },
            {
                userId: user3.id,
                bookId: createdBooks[1].id, // 1984
                borrowDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
                returnDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // returned 10 days ago
            }
        ];

        await Borrow.bulkCreate(borrowRecords);
        console.log('✅ Sample borrow records created');

        console.log('\n🎉 Database initialization completed successfully!');
        console.log('\n📋 LOGIN CREDENTIALS:');
        console.log('┌─────────────────────────────────┐');
        console.log('│           ADMIN LOGIN           │');
        console.log('├─────────────────────────────────┤');
        console.log('│ Email: admin@example.com        │');
        console.log('│ Password: test                  │');
        console.log('└─────────────────────────────────┘');
        console.log('┌─────────────────────────────────┐');
        console.log('│           USER LOGINS           │');
        console.log('├─────────────────────────────────┤');
        console.log('│ Email: user@example.com         │');
        console.log('│ Password: test                  │');
        console.log('├─────────────────────────────────┤');
        console.log('│ Email: testuser@example.com     │');
        console.log('│ Password: test                  │');
        console.log('├─────────────────────────────────┤');
        console.log('│ Email: aqilkediri@example.com   │');
        console.log('│ Password: test                  │');
        console.log('└─────────────────────────────────┘');

        console.log('\n🚀 You can now start the server with: npm start');
        
    } catch (error) {
        console.error('❌ Error initializing database:', error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

// Run initialization
initializeDatabase();
