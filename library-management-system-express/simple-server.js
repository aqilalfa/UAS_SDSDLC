const express = require('express');
const path = require('path');

// Simple SQL injection protection
function detectSQLInjection(input) {
    const sqlPatterns = [
        /(\bor\b|\bOR\b)\s*['"`]?\w*['"`]?\s*[=>]\s*['"`]?\w*['"`]/i,
        /\bunion\b.*\bselect\b/i,
        /\bdrop\b.*\btable\b/i,
        /\bselect\b.*\bfrom\b/i,
        /'.*--/i,
        /;\s*drop/i,
        /\bexec\b|\bEXEC\b/i
    ];
    
    const inputStr = String(input || '');
    return sqlPatterns.some(pattern => pattern.test(inputStr));
}

function sqlInjectionMiddleware(req, res, next) {
    // Check query params
    for (let key in req.query) {
        if (detectSQLInjection(req.query[key])) {
            console.log(`🚫 SQL Injection blocked in query: ${key} = ${req.query[key]}`);
            return res.status(403).json({
                error: 'SQL injection detected!',
                message: 'Malicious SQL pattern found in request'
            });
        }
    }
    
    // Check body params
    for (let key in req.body) {
        if (detectSQLInjection(req.body[key])) {
            console.log(`🚫 SQL Injection blocked in body: ${key} = ${req.body[key]}`);
            return res.status(403).json({
                error: 'SQL injection detected!',
                message: 'Malicious SQL pattern found in request'
            });
        }
    }
    
    next();
}

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sqlInjectionMiddleware);

// Simple routes for testing
app.get('/', (req, res) => {
    res.json({ message: 'Server running with SQL injection protection!' });
});

app.get('/books', (req, res) => {
    res.json({ 
        message: 'Books endpoint',
        search: req.query.search || 'No search term',
        protected: true 
    });
});

app.post('/books', (req, res) => {
    res.json({ 
        message: 'Books POST endpoint',
        data: req.body,
        protected: true 
    });
});

app.listen(PORT, () => {
    console.log('🛡️ SQL INJECTION PROTECTION SERVER');
    console.log(`📍 Server running on http://localhost:${PORT}`);
    console.log('✅ Routes available:');
    console.log('   GET /');
    console.log('   GET /books?search=<term>');
    console.log('   POST /books');
    console.log('\n🧪 Test SQL injection: ?search=\' OR \'1\'=\'1');
});
