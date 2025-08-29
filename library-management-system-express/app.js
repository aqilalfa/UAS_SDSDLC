const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Import SQL injection protection - INI YANG PENTING!
const { sqlInjectionProtection, createSimpleRateLimit } = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 3000; // Port 3000 untuk testing

// Basic security headers (helmet minimal)
app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP untuk kemudahan development
    crossOriginEmbedderPolicy: false
}));

// Simple CORS
app.use(cors({
    origin: true,
    credentials: true
}));

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ⭐ SQL INJECTION PROTECTION - INI YANG UTAMA!
app.use(sqlInjectionProtection);

// Simple rate limiting untuk mencegah spam SQL injection
app.use(createSimpleRateLimit(100, 15)); // 100 requests per 15 menit

// Static files
app.use('/static', express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session configuration with enhanced security
app.use(session({
    secret: process.env.SESSION_SECRET || '#$ab9&^BB00_.',
    resave: false,
    saveUninitialized: false,
    name: 'sessionId', // Change default session name
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'strict' // CSRF protection
    },
    rolling: true // Reset expiry on activity
}));

// Global variables for templates
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.isLoggedIn = !!req.session.user;
    next();
});

// Routes
const userRoutes = require('./routes/user');
const bookRoutes = require('./routes/book');
const adminRoutes = require('./routes/admin');

app.use('/', userRoutes);
app.use('/books', bookRoutes);
app.use('/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).render('404', { title: '404 - Page Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { 
        title: 'Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

app.listen(PORT, () => {
    console.log('� SQL INJECTION PROTECTION ACTIVE - EXPRESS.JS');
    console.log(`📍 Server running on http://localhost:${PORT}`);
    console.log('');
    console.log('🛡️  SQL INJECTION PROTECTION:');
    console.log('   ✅ 11 SQL Injection patterns detected');
    console.log('   ✅ Query parameters scanned');
    console.log('   ✅ Request body scanned');
    console.log('   ✅ URL parameters scanned');
    console.log('   ✅ All malicious SQL blocked with 403');
    console.log('');
    console.log('🧪 Test dengan: \' OR \'1\'=\'1');
    console.log('📊 Status: PROTECTED AGAINST SQL INJECTION!');
});

module.exports = app;
