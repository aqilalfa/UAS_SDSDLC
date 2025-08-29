#!/usr/bin/env node

/**
 * VULNERABLE LIBRARY MANAGEMENT SYSTEM - FOR SECURITY TESTING ONLY
 * 
 * 🚨 SECURITY VULNERABILITIES (INTENTIONAL):
 * ❌ NO Helmet.js Security Headers
 * ❌ NO Rate Limiting (Brute Force Possible) 
 * ❌ NO CSRF Protection 
 * ❌ NO Input Validation & Sanitization
 * ❌ NO XSS Prevention
 * ❌ RAW SQL Queries (SQL Injection Possible)
 * ❌ WEAK Session Security
 * ❌ NO Security Logging
 * ❌ NO CORS Protection
 * ❌ EXPOSED Error Messages
 * 
 * 🚨 SECURITY SCORE: 0/10 - COMPLETELY VULNERABLE!
 * 🚨 FOR TESTING PURPOSES ONLY - NEVER USE IN PRODUCTION!
 */

const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = 3001;

// 🚨 VULNERABLE: Hash function same as Flask (for compatibility)
const salt = Buffer.from('$#0x--.\'/\\98', 'utf8');
function hash(password) {
    const dk = crypto.pbkdf2Sync(Buffer.from('password', 'utf8'), salt, 100000, 32, 'sha256');
    return dk.toString('hex');
}

// 🚨 VULNERABLE: Time ago function (basic implementation)
function ago(date) {
    if (!date) return 'Unknown';
    const now = new Date();
    const diff = Math.floor((now - new Date(date)) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' minutes ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' hours ago';
    return Math.floor(diff / 86400) + ' days ago';
}

// 🚨 VULNERABLE: Insecure session configuration
app.use(session({
    secret: '12345', // Weak secret
    resave: true,
    saveUninitialized: true,
    cookie: {
        secure: false,    // No HTTPS requirement
        httpOnly: false,  // XSS accessible
        maxAge: null      // Never expires
    }
}));

// 🚨 VULNERABLE: No security middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Make helper functions available in templates
app.locals.ago = ago;

// 🚨 VULNERABLE: MySQL database connection - Same as Flask
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // No password
    database: 'lms'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        process.exit(1);
    }
    console.log('✅ Connected to MySQL database: lms (shared with Flask)');
});

// 🚨 VULNERABLE: Detailed error messages exposed
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).send(`
        <h1>Internal Server Error</h1>
        <p><strong>Error Details:</strong> ${err.message}</p>
        <p><strong>Stack Trace:</strong></p>
        <pre>${err.stack}</pre>
    `);
});

// ==================== ROUTES ====================

// Home
app.get('/', (req, res) => {
    const user = req.session.user;
    
    const booksQuery = "SELECT * FROM books LIMIT 5";
    db.query(booksQuery, (err, books) => {
        if (err) return res.status(500).send(`Database Error: ${err.message}`);
        
        res.render('home', {
            title: 'Library Management - Vulnerable Version',
            user: user,
            books: books || [],
            message: '🚨 VULNERABLE version using same MySQL database as Flask!'
        });
    });
});

// Sign In
app.get('/signin', (req, res) => {
    res.render('signin', { 
        title: 'Sign In',
        error: null
    });
});

app.post('/signin', (req, res) => {
    const { email, password } = req.body;
    
    const hashedPassword = hash(password);
    
    // 🚨 VULNERABLE: SQL Injection possible
    const query = `SELECT * FROM users WHERE email = '${email}' AND password = '${hashedPassword}'`;
    console.log('🚨 VULNERABLE SQL Query:', query);
    
    db.query(query, (err, results) => {
        if (err) {
            return res.render('signin', { 
                title: 'Sign In',
                error: `SQL Error: ${err.message}` // Detailed SQL errors
            });
        }
        
        if (results && results.length > 0) {
            const user = results[0];
            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                mob: user.mob,
                createdAt: user.created_at
            };
            console.log('✅ Login successful for user:', user.email);
            res.redirect('/dashboard');
        } else {
            res.render('signin', { 
                title: 'Sign In',
                error: 'Invalid credentials. Try SQL injection: admin@test.com\' OR \'1\'=\'1\' --'
            });
        }
    });
});

// Sign Up
app.get('/signup', (req, res) => {
    res.render('signup', { 
        title: 'Sign Up',
        error: null,
        success: null 
    });
});

app.post('/signup', (req, res) => {
    const { name, email, password, bio, mob } = req.body;
    
    // 🚨 VULNERABLE: No input validation
    const hashedPassword = hash(password);
    
    // 🚨 VULNERABLE: SQL injection possible
    const insertQuery = `INSERT INTO users (name, email, password, bio, mob, \`lock\`, created_at) 
                         VALUES ('${name}', '${email}', '${hashedPassword}', '${bio || ''}', '${mob || ''}', 0, NOW())`;
    
    console.log('🚨 VULNERABLE INSERT Query:', insertQuery);
    
    db.query(insertQuery, (err, result) => {
        if (err) {
            return res.render('signup', { 
                title: 'Sign Up',
                error: `Registration failed: ${err.message}`,
                success: null
            });
        }
        
        res.render('signup', { 
            title: 'Sign Up',
            error: null,
            success: 'User registered successfully!'
        });
    });
});

// Dashboard
app.get('/dashboard', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: Raw SQL queries
    const userBooksQuery = `SELECT b.*, 'borrowed' as status FROM books b 
                           JOIN reservations r ON b.id = r.book_id 
                           WHERE r.user_id = ${userId}`;
    
    const allBooksQuery = "SELECT * FROM books WHERE availability = 1";
    
    db.query(userBooksQuery, (err, userBooks) => {
        if (err) userBooks = [];
        
        db.query(allBooksQuery, (err, allBooks) => {
            if (err) allBooks = [];
            
            res.render('dashboard', {
                title: 'Dashboard - Vulnerable MySQL',
                user: req.session.user,
                userBooks: userBooks || [],
                books: allBooks || []
            });
        });
    });
});

// Profile
app.get('/profile', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: Get user's borrowed books from reservations table
    const borrowedBooksQuery = `SELECT b.*, r.reservation_date FROM books b 
                                JOIN reservations r ON b.id = r.book_id 
                                WHERE r.user_id = ${userId}`;
    
    console.log('🚨 VULNERABLE Profile Query:', borrowedBooksQuery);
    
    db.query(borrowedBooksQuery, (err, borrowedBooks) => {
        if (err) {
            console.error('Borrowed books error:', err);
            borrowedBooks = [];
        }
        
        // Transform data to match template expectations
        const transformedBorrowedBooks = (borrowedBooks || []).map(book => ({
            Book: {
                title: book.title,
                author: book.author,
                id: book.id
            },
            borrowDate: book.reservation_date,
            returnDate: null // For simplicity in vulnerable app
        }));
        
        // Get user data from database
        const userQuery = `SELECT * FROM users WHERE id = ${userId}`;
        
        db.query(userQuery, (err2, userResults) => {
            if (err2 || userResults.length === 0) {
                console.error('User query error:', err2);
                return res.status(500).send(`Profile error: ${err2 ? err2.message : 'User not found'}`);
            }
            
            const userData = userResults[0];
            
            res.render('profile', {
                title: 'Profile - Vulnerable MySQL',
                user: {
                    ...req.session.user,
                    bio: userData.bio,
                    mob: userData.mob,
                    createdAt: userData.created_at
                },
                borrowedBooks: transformedBorrowedBooks,  // ✅ Transformed data for template
                totalBorrowed: transformedBorrowedBooks.length
            });
        });
    });
});

// My Books
app.get('/my-books', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: SQL injection possible
    const userBooksQuery = `SELECT b.*, r.reservation_date as borrowed_date, r.status 
                           FROM books b 
                           JOIN reservations r ON b.id = r.book_id 
                           WHERE r.user_id = ${userId}`;
    
    console.log('🚨 VULNERABLE My Books Query:', userBooksQuery);
    
    db.query(userBooksQuery, (err, userBooks) => {
        if (err) {
            console.error('My Books error:', err);
            userBooks = [];
        }
        
        // Transform data for template compatibility
        const activeBorrows = (userBooks || []).map(book => ({
            id: book.id,
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            borrowed_date: book.borrowed_date,
            status: book.status || 'borrowed',
            Book: {
                id: book.id,
                title: book.title,
                author: book.author,
                isbn: book.isbn
            }
        }));
        
        res.render('my-books', {
            title: 'My Books - Vulnerable',
            user: req.session.user,
            userBooks: userBooks || [],
            activeBorrows: activeBorrows  // ✅ Required by template
        });
    });
});

// Borrow Book
app.post('/borrow', (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
    
    const { book_id } = req.body;
    const user_id = req.session.user.id;
    
    // 🚨 VULNERABLE: No CSRF protection, SQL injection possible
    const borrowQuery = `INSERT INTO reservations (user_id, book_id, reservation_date, status) 
                        VALUES (${user_id}, ${book_id}, NOW(), 'borrowed')`;
    
    const updateBookQuery = `UPDATE books SET availability = 0 WHERE id = ${book_id}`;
    
    console.log('🚨 VULNERABLE Borrow Query:', borrowQuery);
    
    db.query(borrowQuery, (err, result) => {
        if (err) {
            return res.status(500).json({ error: `Borrow failed: ${err.message}` });
        }
        
        db.query(updateBookQuery, (err, result) => {
            if (err) console.log('Update book error:', err.message);
            res.json({ success: 'Book borrowed successfully!' });
        });
    });
});

// Return Book
app.post('/return', (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
    
    const { book_id } = req.body;
    const user_id = req.session.user.id;
    
    // 🚨 VULNERABLE: SQL injection possible
    const returnQuery = `DELETE FROM reservations WHERE user_id = ${user_id} AND book_id = ${book_id}`;
    const updateBookQuery = `UPDATE books SET availability = 1 WHERE id = ${book_id}`;
    
    console.log('🚨 VULNERABLE Return Query:', returnQuery);
    
    db.query(returnQuery, (err, result) => {
        if (err) {
            return res.status(500).json({ error: `Return failed: ${err.message}` });
        }
        
        db.query(updateBookQuery, (err, result) => {
            if (err) console.log('Update book error:', err.message);
            res.json({ success: 'Book returned successfully!' });
        });
    });
});

// Search
app.get('/search', (req, res) => {
    const { q, keyword } = req.query;
    const searchTerm = q || keyword;
    
    if (!searchTerm) {
        return res.render('books', {
            title: 'Search Books',
            books: [],
            searchQuery: '',
            message: 'Enter a search term'
        });
    }
    
    // 🚨 VULNERABLE: SQL injection in search
    const searchQuery = `SELECT * FROM books WHERE name LIKE '%${searchTerm}%' OR author LIKE '%${searchTerm}%'`;
    
    console.log('🚨 VULNERABLE SEARCH Query:', searchQuery);
    
    db.query(searchQuery, (err, books) => {
        if (err) {
            return res.render('books', {
                title: 'Search Books',
                books: [],
                searchQuery: searchTerm, // Reflected XSS
                message: `Search error: ${err.message}`
            });
        }
        
        res.render('books', {
            title: 'Search Books - MySQL',
            books: books || [],
            searchQuery: searchTerm, // Reflected XSS
            message: `Found ${books.length} books for "${searchTerm}"`
        });
    });
});

// Home route (alias untuk dashboard)
app.get('/home', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    res.redirect('/dashboard');
});

// Books listing
app.get('/books', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    // 🚨 VULNERABLE: SQL injection possible
    const booksQuery = "SELECT * FROM books ORDER BY title";
    
    console.log('🚨 VULNERABLE Books Query:', booksQuery);
    
    db.query(booksQuery, (err, books) => {
        if (err) {
            return res.render('books', {
                title: 'Library Books',
                books: [],
                searchQuery: '',
                message: `Error: ${err.message}`
            });
        }
        
        res.render('books', {
            title: 'Library Books',
            books: books || [],
            searchQuery: '',
            message: books && books.length > 0 ? '' : 'No books found'
        });
    });
});

// Book details
app.get('/books/:id', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    const bookId = req.params.id;
    
    // 🚨 VULNERABLE: SQL injection possible
    const bookQuery = `SELECT * FROM books WHERE id = ${bookId}`;
    
    console.log('🚨 VULNERABLE Book Detail Query:', bookQuery);
    
    db.query(bookQuery, (err, books) => {
        if (err || !books || books.length === 0) {
            return res.render('book-details', {
                title: 'Book Not Found',
                book: null,
                message: 'Book not found or error occurred'
            });
        }
        
        const book = books[0];
        res.render('book-details', {
            title: book.title,
            book: book,
            message: ''
        });
    });
});

// Sign Out
app.get('/signout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Admin (No role check)
app.get('/admin', (req, res) => {
    if (!req.session.user) return res.redirect('/signin');
    
    const allUsersQuery = "SELECT * FROM users";
    const allBooksQuery = "SELECT * FROM books";
    
    db.query(allUsersQuery, (err, users) => {
        if (err) users = [];
        
        db.query(allBooksQuery, (err, books) => {
            if (err) books = [];
            
            res.render('admin/dashboard', {
                title: 'Admin Dashboard - Vulnerable MySQL',
                user: req.session.user,
                users: users || [],
                books: books || []
            });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚨 =================================');
    console.log('🚨 VULNERABLE EXPRESS.JS APP RUNNING');
    console.log('🚨 =================================');
    console.log(`🚨 Server: http://localhost:${PORT}`);
    console.log('🚨 Database: MySQL (lms) - Same as Flask');
    console.log('🚨 Security: ALL PROTECTIONS DISABLED');
    console.log('🚨 Purpose: SECURITY TESTING ONLY!');
    console.log('🚨 =================================');
});

module.exports = app;
