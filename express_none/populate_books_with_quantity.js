const { Book, sequelize } = require('./models');

async function populateBooks() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully');

        // Sample books with quantity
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
            },
            {
                title: 'Lord of the Flies',
                author: 'William Golding',
                isbn: '978-0-571-05686-2',
                quantity: 6,
                available: true
            },
            {
                title: 'The Lord of the Rings',
                author: 'J.R.R. Tolkien',
                isbn: '978-0-544-00341-5',
                quantity: 8,
                available: true
            },
            {
                title: 'Harry Potter and the Sorcerer\'s Stone',
                author: 'J.K. Rowling',
                isbn: '978-0-439-70818-8',
                quantity: 10,
                available: true
            },
            {
                title: 'The Hobbit',
                author: 'J.R.R. Tolkien',
                isbn: '978-0-547-92822-7',
                quantity: 5,
                available: true
            },
            {
                title: 'Brave New World',
                author: 'Aldous Huxley',
                isbn: '978-0-06-085052-4',
                quantity: 3,
                available: true
            }
        ];

        // Clear existing books
        await Book.destroy({ where: {} });
        console.log('Cleared existing books');

        // Add new books
        const createdBooks = await Book.bulkCreate(books);
        console.log(`Successfully added ${createdBooks.length} books with quantities:`);
        
        createdBooks.forEach(book => {
            console.log(`- ${book.title} by ${book.author} (Qty: ${book.quantity})`);
        });

    } catch (error) {
        console.error('Error populating books:', error);
    } finally {
        await sequelize.close();
    }
}

populateBooks();
