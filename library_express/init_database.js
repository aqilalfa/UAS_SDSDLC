const { User, Admin, Book, Borrow, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
    try {
        // Connect and sync database
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully');
        
        // Sync all models (create tables)
        await sequelize.sync({ force: true }); // force: true will drop and recreate tables
        console.log('✅ Database models synchronized');
        
        // Create admin user
        const hashedPassword = await bcrypt.hash('test', 10);
        await Admin.create({
            email: 'admin@example.com',
            password: hashedPassword
        });
        console.log('✅ Admin user created: admin@example.com / test');
        
        // Create sample books with quantity
        const books = [
            {
                title: 'The Great Gatsby',
                author: 'F. Scott Fitzgerald',
                isbn: '978-0-7432-7356-5',
                quantity: 5,
                available: true
            },
            {
                title: 'To Kill a Mockingbird',
                author: 'Harper Lee',
                isbn: '978-0-06-112008-4',
                quantity: 3,
                available: true
            },
            {
                title: '1984',
                author: 'George Orwell',
                isbn: '978-0-452-28423-4',
                quantity: 7,
                available: true
            },
            {
                title: 'Pride and Prejudice',
                author: 'Jane Austen',
                isbn: '978-0-14-143951-8',
                quantity: 4,
                available: true
            },
            {
                title: 'The Catcher in the Rye',
                author: 'J.D. Salinger',
                isbn: '978-0-316-76948-0',
                quantity: 2,
                available: true
            }
        ];
        
        await Book.bulkCreate(books);
        console.log(`✅ Created ${books.length} sample books with quantities`);
        
        // Verify quantity column exists
        const testBook = await Book.findOne();
        if (testBook && testBook.quantity !== undefined) {
            console.log(`✅ Quantity column working! Test book quantity: ${testBook.quantity}`);
        } else {
            console.log('❌ Quantity column not found!');
        }
        
        console.log('\n🎉 Database initialization complete!');
        console.log('📊 Books with quantities:');
        const allBooks = await Book.findAll();
        allBooks.forEach(book => {
            console.log(`   - ${book.title} (Qty: ${book.quantity})`);
        });
        
    } catch (error) {
        console.error('❌ Database initialization error:', error);
    } finally {
        await sequelize.close();
    }
}

initializeDatabase();
