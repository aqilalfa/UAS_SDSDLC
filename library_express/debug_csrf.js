#!/usr/bin/env node

/**
 * DEBUG CSRF TOKEN - Test Script
 */

const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = 3001; // Use different port

// Session Configuration
app.use(session({
    secret: 'debug-secret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 30 * 60 * 1000,
        sameSite: 'lax'
    }
}));

// Body Parser
app.use(bodyParser.urlencoded({ extended: true }));

// CSRF Token Generation
function generateCSRFToken() {
    return crypto.randomBytes(32).toString('hex');
}

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Simple CSRF middleware
app.use((req, res, next) => {
    if (req.method === 'GET') {
        req.session.csrfToken = generateCSRFToken();
        res.locals.csrfToken = req.session.csrfToken;
        console.log('GET - Generated CSRF Token:', req.session.csrfToken.substring(0, 16) + '...');
    }
    next();
});

// Debug middleware
app.use((req, res, next) => {
    if (req.method === 'POST') {
        console.log('=== POST REQUEST DEBUG ===');
        console.log('Body Keys:', Object.keys(req.body || {}));
        console.log('CSRF from body:', req.body._csrf);
        console.log('CSRF length:', req.body._csrf ? req.body._csrf.length : 0);
        console.log('CSRF type:', typeof req.body._csrf);
        console.log('Session CSRF:', req.session.csrfToken ? req.session.csrfToken.substring(0, 16) + '...' : 'none');
        console.log('Match?', req.body._csrf === req.session.csrfToken);
        console.log('========================');
    }
    next();
});

// Routes
app.get('/debug/signin', (req, res) => {
    console.log('Rendering signin with CSRF:', res.locals.csrfToken ? res.locals.csrfToken.substring(0, 16) + '...' : 'none');
    res.render('admin/signin', { 
        title: 'Debug Admin Sign In',
        csrfToken: res.locals.csrfToken,
        error: null 
    });
});

app.post('/debug/signin', (req, res) => {
    const { email, password, _csrf } = req.body;
    
    if (_csrf !== req.session.csrfToken) {
        return res.json({ 
            error: 'CSRF token mismatch',
            received: _csrf,
            expected: req.session.csrfToken,
            match: _csrf === req.session.csrfToken
        });
    }
    
    res.json({ 
        success: true, 
        message: 'CSRF validation passed!',
        email: email 
    });
});

app.listen(PORT, () => {
    console.log(`Debug server running on http://localhost:${PORT}`);
    console.log(`Test URL: http://localhost:${PORT}/debug/signin`);
});
