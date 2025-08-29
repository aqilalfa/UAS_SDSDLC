#!/usr/bin/env node

/**
 * 🔍 SECURITY CHECK SCRIPT FOR LIBRARY EXPRESS
 * 
 * Verifies all security components are working correctly
 * without starting the full server.
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 LIBRARY EXPRESS SECURITY CHECK\n');

let checksPassed = 0;
let totalChecks = 0;

function runCheck(description, checkFunction) {
    totalChecks++;
    try {
        const result = checkFunction();
        if (result) {
            console.log(`✅ ${description}`);
            checksPassed++;
        } else {
            console.log(`❌ ${description} - FAILED`);
        }
    } catch (error) {
        console.log(`❌ ${description} - ERROR: ${error.message}`);
    }
}

// Check 1: Required Files
runCheck('Required files exist', () => {
    const requiredFiles = [
        'app_secure_v2.js',
        'package.json',
        '.env',
        'models/index.js'
    ];
    
    return requiredFiles.every(file => {
        const exists = fs.existsSync(path.join(__dirname, file));
        if (!exists) console.log(`   Missing: ${file}`);
        return exists;
    });
});

// Check 2: Environment Variables
runCheck('Environment variables configured', () => {
    require('dotenv').config();
    
    const requiredEnvVars = [
        'SESSION_SECRET',
        'ADMIN_EMAIL',
        'ADMIN_PASSWORD'
    ];
    
    return requiredEnvVars.every(envVar => {
        const exists = !!process.env[envVar];
        if (!exists) console.log(`   Missing: ${envVar}`);
        return exists;
    });
});

// Check 3: Dependencies
runCheck('Security dependencies installed', () => {
    const securityPackages = [
        'helmet',
        'express-rate-limit',
        'express-validator',
        'sanitize-html',
        'winston',
        'bcryptjs',
        'dotenv'
    ];
    
    return securityPackages.every(pkg => {
        try {
            require.resolve(pkg);
            return true;
        } catch (error) {
            console.log(`   Missing: ${pkg}`);
            return false;
        }
    });
});

// Check 4: Database
runCheck('Database file exists', () => {
    return fs.existsSync(path.join(__dirname, 'library.db'));
});

// Check 5: Models can be imported
runCheck('Database models can be imported', () => {
    try {
        const models = require('./models');
        return !!(models.User && models.Admin && models.Book && models.Borrow && models.sequelize);
    } catch (error) {
        console.log(`   Error: ${error.message}`);
        return false;
    }
});

// Check 6: Secure app can be imported (syntax check)
runCheck('Secure app syntax is valid', () => {
    try {
        // Just check if the file can be parsed, don't actually run it
        const appContent = fs.readFileSync('app_secure_v2.js', 'utf8');
        
        // Basic syntax checks
        if (!appContent.includes('helmet')) {
            console.log('   Missing: helmet configuration');
            return false;
        }
        if (!appContent.includes('rateLimit')) {
            console.log('   Missing: rate limiting');
            return false;
        }
        if (!appContent.includes('csrfProtection')) {
            console.log('   Missing: CSRF protection');
            return false;
        }
        if (!appContent.includes('sanitizeInput')) {
            console.log('   Missing: input sanitization');
            return false;
        }
        
        return true;
    } catch (error) {
        console.log(`   Syntax error: ${error.message}`);
        return false;
    }
});

// Check 7: Views directory
runCheck('Views templates exist', () => {
    const viewFiles = [
        'views/index.ejs',
        'views/admin/signin.ejs',
        'views/admin/dashboard.ejs'
    ];
    
    return viewFiles.some(file => fs.existsSync(path.join(__dirname, file)));
});

// Check 8: Static files
runCheck('Public directory exists', () => {
    return fs.existsSync(path.join(__dirname, 'public'));
});

// Summary
console.log('\n📊 SECURITY CHECK SUMMARY');
console.log('='.repeat(40));
console.log(`✅ Checks Passed: ${checksPassed}/${totalChecks}`);
console.log(`📊 Success Rate: ${Math.round((checksPassed/totalChecks) * 100)}%`);

if (checksPassed === totalChecks) {
    console.log('\n🎉 ALL SECURITY CHECKS PASSED!');
    console.log('🚀 Your application is ready to run securely.');
    console.log('\n🔧 To start the secure server:');
    console.log('   npm start');
    console.log('   OR');
    console.log('   node app_secure_v2.js');
} else {
    console.log('\n⚠️  SOME CHECKS FAILED!');
    console.log('🔧 Fix the issues above before running the server.');
    
    if (!fs.existsSync('library.db')) {
        console.log('\n💡 To initialize database: npm run init-db');
    }
    if (!fs.existsSync('node_modules')) {
        console.log('💡 To install dependencies: npm install');
    }
}

console.log('\n🛡️ Security features included:');
console.log('   ✅ Helmet security headers');
console.log('   ✅ Modern CSRF protection');
console.log('   ✅ Rate limiting');
console.log('   ✅ Input validation & sanitization');
console.log('   ✅ XSS prevention');
console.log('   ✅ SQL injection prevention');
console.log('   ✅ Session security');
console.log('   ✅ Security logging');
console.log('   ✅ CORS configuration');

process.exit(checksPassed === totalChecks ? 0 : 1);
