const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const User = require('../models/User');
const { requireAuth, setUserData } = require('../middleware/auth');
const { validateSearch, handleValidationErrorsForPages } = require('../middleware/validation');

// Apply user data middleware to all routes
router.use(setUserData);

// Books listing / Book detail view
router.get('/:id?', async (req, res) => {
    try {
        const bookId = req.params.id;
        
        if (bookId) {
            // Show specific book detail (SQL injection protected with parameterized query)
            const book = await Book.getById(bookId);
            
            if (!book) {
                return res.render('book_view', { 
                    title: 'Book Not Found',
                    error: 'No book found!' 
                });
            }

            let userBooks = [];
            if (req.session.user) {
                const reservedBooks = await Book.getReservedBooksByUser(req.session.user.id);
                userBooks = reservedBooks.map(book => book.id.toString());
            }

            res.render('book_view', { 
                title: book.name,
                books: [book], // Keep as array for template compatibility
                user_books: userBooks 
            });
        } else {
            // Show all books (SQL injection protected)
            const books = await Book.list();
            
            let userBooks = [];
            if (req.session.user) {
                const reservedBooks = await Book.getReservedBooksByUser(req.session.user.id);
                userBooks = reservedBooks.map(book => book.id.toString());
            }

            if (!books || books.length === 0) {
                return res.render('books', { 
                    title: 'Books',
                    error: 'No books found!' 
                });
            }

            res.render('books', { 
                title: 'Books',
                books: books,
                user_books: userBooks 
            });
        }
    } catch (error) {
        console.error('Books page error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load books' 
        });
    }
});

// Reserve book (SQL injection protected)
router.get('/add/:id', requireAuth, async (req, res) => {
    try {
        const bookId = req.params.id;
        const userId = req.session.user.id;

        // Validate bookId is numeric
        if (!/^\d+$/.test(bookId)) {
            return res.redirect('/books?error=Invalid book ID');
        }

        await Book.reserve(userId, bookId);

        res.redirect('/books?msg=Book reserved successfully');
    } catch (error) {
        console.error('Book reservation error:', error);
        let errorMessage = 'Unable to reserve book';
        
        if (error.message.includes('not available')) {
            errorMessage = 'Book not available for reservation';
        } else if (error.message.includes('already reserved')) {
            errorMessage = 'Book already reserved by you';
        }
        
        res.redirect(`/books?error=${encodeURIComponent(errorMessage)}`);
    }
});

// Return book (SQL injection protected)
router.get('/return/:id', requireAuth, async (req, res) => {
    try {
        const bookId = req.params.id;
        const userId = req.session.user.id;

        // Validate bookId is numeric
        if (!/^\d+$/.test(bookId)) {
            return res.redirect('/books?error=Invalid book ID');
        }

        await Book.returnBook(userId, bookId);

        res.redirect('/books?msg=Book returned successfully');
    } catch (error) {
        console.error('Book return error:', error);
        let errorMessage = 'Unable to return book';
        
        if (error.message.includes('No reservation found')) {
            errorMessage = 'No reservation found for this book';
        }
        
        res.redirect(`/books?error=${encodeURIComponent(errorMessage)}`);
    }
});

// Search books
router.get('/search', async (req, res) => {
    try {
        const keyword = req.query.keyword;

        if (!keyword || keyword.trim() === '') {
            return res.redirect('/books');
        }

        // SQL injection protected search
        const books = await Book.search(keyword.trim());
        
        let userBooks = [];
        if (req.session.user) {
            const reservedBooks = await Book.getReservedBooksByUser(req.session.user.id);
            userBooks = reservedBooks.map(book => book.id.toString());
        }

        if (!books || books.length === 0) {
            return res.render('books', { 
                title: 'Search Results',
                error: 'No books found!',
                keyword: keyword,
                search: true 
            });
        }

        res.render('books', { 
            title: 'Search Results',
            books: books,
            user_books: userBooks,
            search: true,
            count: books.length,
            keyword: keyword 
        });
    } catch (error) {
        console.error('Book search error:', error);
        res.render('books', { 
            title: 'Search Results',
            error: 'An error occurred while searching',
            keyword: req.query.keyword || '',
            search: true 
        });
    }
});

// API endpoint for available books (SQL injection protected)
router.get('/api/available', async (req, res) => {
    try {
        const books = await Book.getAvailableBooks();
        res.json({
            success: true,
            books: books
        });
    } catch (error) {
        console.error('Available books API error:', error);
        res.status(500).json({
            success: false,
            error: 'Unable to fetch available books'
        });
    }
});

// API endpoint for user's reserved books (SQL injection protected)
router.get('/api/my-books', requireAuth, async (req, res) => {
    try {
        const userId = req.session.user.id;
        const books = await Book.getReservedBooksByUser(userId);
        res.json({
            success: true,
            books: books
        });
    } catch (error) {
        console.error('My books API error:', error);
        res.status(500).json({
            success: false,
            error: 'Unable to fetch your reserved books'
        });
    }
});

module.exports = router;
