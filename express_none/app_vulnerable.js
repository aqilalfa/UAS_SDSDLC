const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const mysql = require('mysql2');
const crypto = require('crypto');

const app = express();
const PORT = 3001;

// 🚨 VULNERABLE: Hash function same as Flask for compatibility
const salt = Buffer.from('$#0x--.\'/\\98', 'utf8');
function hash(password) {
    // Same PBKDF2 implementation as Flask Misc/functions.py
    const dk = crypto.pbkdf2Sync(Buffer.from('password', 'utf8'), salt, 100000, 32, 'sha256');
    return dk.toString('hex');
}

// 🚨 VULNERABLE: No security headers, no helmet
// 🚨 VULNERABLE: Insecure session configuration
app.use(session({
    secret: '12345', // 🚨 VULNERABLE: Weak secret
    resave: true,
    saveUninitialized: true,
    cookie: {
        secure: false, // 🚨 VULNERABLE: No HTTPS requirement
        httpOnly: false, // 🚨 VULNERABLE: XSS accessible
        maxAge: null // 🚨 VULNERABLE: Session never expires
    }
}));

// 🚨 VULNERABLE: No CSRF protection
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 🚨 VULNERABLE: MySQL connection - Same database as Flask applications
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // 🚨 VULNERABLE: No password
    database: 'lms' // Same database as Flask applications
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

// ==================== VULNERABLE ROUTES ====================

// Home route
app.get('/', (req, res) => {
    const user = req.session.user;
    
    // 🚨 VULNERABLE: Raw SQL query without parameterization
    const booksQuery = "SELECT * FROM books LIMIT 5";
    
    db.query(booksQuery, (err, books) => {
        if (err) {
            return res.status(500).send(`Database Error: ${err.message}`);
        }
        
        res.render('home', {
            title: 'Library Management - Vulnerable Express Version',
            user: user,
            books: books || [],
            message: 'This is the VULNERABLE version using same MySQL database as Flask!'
        });
    });
});

// 🚨 VULNERABLE: Login with SQL Injection
app.get('/signin', (req, res) => {
    res.render('signin', { 
        title: 'Sign In - Vulnerable Version',
        error: null // No CSRF token for vulnerable app
    });
});

app.post('/signin', (req, res) => {
    const { email, password } = req.body;
    
    // 🚨 VULNERABLE: Hash password same as Flask for compatibility
    const hashedPassword = hash(password);
    
    // 🚨 VULNERABLE: SQL Injection via string concatenation
    const query = `SELECT * FROM users WHERE email = '${email}' AND password = '${hashedPassword}'`;
    
    console.log('🚨 VULNERABLE SQL Query:', query);
    console.log('🔐 Password Hash:', hashedPassword);
    
    db.query(query, (err, results) => {
        if (err) {
            return res.render('signin', { 
                title: 'Sign In',
                error: `SQL Error: ${err.message}` // 🚨 VULNERABLE: Detailed SQL errors
            });
        }
        
        if (results && results.length > 0) {
            const user = results[0];
            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email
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

// 🚨 VULNERABLE: Registration with XSS
app.get('/signup', (req, res) => {
    res.render('signup', { 
        title: 'Sign Up - Vulnerable Version',
        error: null,
        success: null  // No CSRF token for vulnerable app
    });
});

app.post('/signup', (req, res) => {
    const { name, email, password, bio, mob } = req.body;
    
    // 🚨 VULNERABLE: No input validation/sanitization
    // 🚨 VULNERABLE: XSS possible through stored user input
    
    // 🚨 VULNERABLE: Hash password same as Flask for compatibility
    const hashedPassword = hash(password);
    
    // 🚨 VULNERABLE: Raw SQL with string concatenation - MySQL syntax
    const insertQuery = `INSERT INTO users (name, email, password, bio, mob, \`lock\`, created_at) 
                         VALUES ('${name}', '${email}', '${hashedPassword}', '${bio || ''}', '${mob || ''}', 0, NOW())`;
    
    console.log('🚨 VULNERABLE INSERT Query:', insertQuery);
    console.log('🔐 Password Hash:', hashedPassword);
    
    db.query(insertQuery, (err, result) => {
        if (err) {
            return res.render('signup', { 
                title: 'Sign Up',
                error: `Registration failed: ${err.message}`, // 🚨 VULNERABLE: Detailed error
                success: null
            });
        }
        
        res.render('signup', { 
            title: 'Sign Up',
            error: null,
            success: `User registered successfully in MySQL! Try XSS: &lt;script&gt;alert('XSS')&lt;/script&gt;`
        });
    });
});

// Dashboard (requires login but no CSRF protection)
app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    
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
                books: allBooks || [] // ✅ Fixed: Change 'allBooks' to 'books' to match template
            });
        });
    });
});

// 🚨 VULNERABLE: Book borrowing without CSRF protection
app.post('/borrow', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const { book_id } = req.body;
    const user_id = req.session.user.id;
    
    // 🚨 VULNERABLE: No CSRF token validation
    // 🚨 VULNERABLE: Raw SQL injection possible
    const borrowQuery = `INSERT INTO reservations (user_id, book_id, created_at) 
                        VALUES (${user_id}, ${book_id}, NOW())`;
    
    const updateBookQuery = `UPDATE books SET availability = 0 WHERE id = ${book_id}`;
    
    db.query(borrowQuery, (err, result) => {
        if (err) {
            return res.status(500).json({ 
                error: `Borrow failed: ${err.message}` 
            });
        }
        
        db.query(updateBookQuery, (err, result) => {
            if (err) {
                console.log('Update book error:', err.message);
            }
            
            res.json({ 
                success: 'Book borrowed successfully in MySQL! No CSRF protection - vulnerable to attacks!' 
            });
        });
    });
});

// 🚨 VULNERABLE: User profile with XSS
app.get('/profile', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: SQL injection possible
    const userQuery = `SELECT * FROM users WHERE id = ${userId}`;
    
    db.query(userQuery, (err, results) => {
        if (err || results.length === 0) {
            return res.status(500).send(`Profile error: ${err ? err.message : 'User not found'}`);
        }
        
        const userData = results[0];
        
        res.render('profile', {
            title: 'Profile - Vulnerable MySQL',
            user: req.session.user,
            userData: userData // 🚨 VULNERABLE: Raw user data rendered (XSS possible)
        });
    });
});

// 🚨 VULNERABLE: Search with reflected XSS
app.get('/search', (req, res) => {
    const { q, keyword } = req.query;
    const searchTerm = q || keyword; // Support both parameters
    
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
                searchQuery: searchTerm, // 🚨 VULNERABLE: Reflected XSS
                message: `Search error: ${err.message}`
            });
        }
        
        res.render('books', {
            title: 'Search Books - MySQL',
            books: books || [],
            searchQuery: searchTerm, // 🚨 VULNERABLE: Reflected XSS - no encoding
            message: `Found ${books.length} books for "${searchTerm}" in MySQL database`
        });
    });
});

// Logout
app.get('/signout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// 🚨 VULNERABLE: My Books page (User's borrowed books)
app.get('/my-books', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: Raw SQL query for user's books
    const userBooksQuery = `SELECT b.*, r.created_at as borrowed_date FROM books b 
                           JOIN reservations r ON b.id = r.book_id 
                           WHERE r.user_id = ${userId}`;
    
    db.query(userBooksQuery, (err, userBooks) => {
        if (err) {
            console.error('My Books error:', err);
            userBooks = [];
        }
        
        res.render('my-books', {
            title: 'My Books - Vulnerable',
            user: req.session.user,
            userBooks: userBooks || []
        });
    });
});

// 🚨 VULNERABLE: Alternative route for borrow (Flask style)
app.post('/books/borrow/:id', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const bookId = req.params.id;
    const userId = req.session.user.id;
    
    // 🚨 VULNERABLE: Raw SQL injection
    const borrowQuery = `INSERT INTO reservations (user_id, book_id, created_at) 
                        VALUES (${userId}, ${bookId}, NOW())`;
    
    const updateBookQuery = `UPDATE books SET availability = 0 WHERE id = ${bookId}`;
    
    db.query(borrowQuery, (err, result) => {
        if (err) {
            return res.status(500).json({ error: `Borrow failed: ${err.message}` });
        }
        
        db.query(updateBookQuery, (err, result) => {
            if (err) console.log('Update book error:', err.message);
            res.redirect('/dashboard');
        });
    });
});

// 🚨 VULNERABLE: Admin routes without proper authorization
app.get('/admin', (req, res) => {
    // 🚨 VULNERABLE: No admin role check
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    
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

// 🚨 VULNERABLE: File inclusion vulnerability
app.get('/view/:file', (req, res) => {
    const fileName = req.params.file;
    
    // 🚨 VULNERABLE: Directory traversal
    const filePath = path.join(__dirname, 'views', fileName + '.ejs');
    
    res.render(fileName, {
        title: 'File View - Vulnerable',
        user: req.session.user,
        message: `Viewing file: ${fileName}`
    }).catch(err => {
        res.status(500).send(`File error: ${err.message}`);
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
