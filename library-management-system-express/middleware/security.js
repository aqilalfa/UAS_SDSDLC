// FOKUS UTAMA: SQL INJECTION PROTECTION
// Tidak perlu import library tambahan, cukup regex patterns

// Fokus pada SQL Injection Protection - Ini yang penting!
const sqlInjectionPatterns = [
    // Basic SQL injection patterns
    /(\b(union|select|drop|delete|insert|update|create|alter|exec|execute)\b)/gi,
    /(\b(or|and)\s+\d+\s*=\s*\d+)/gi,
    /('.*')|('|''|%27|%2527)/gi,
    /(\-\-)|(\#)|(%23)/gi,
    
    // Advanced SQL injection patterns
    /(\bunion\b.*\bselect\b)|(\bselect\b.*\bfrom\b)/gi,
    /(\binsert\b.*\binto\b)|(\bupdate\b.*\bset\b)|(\bdelete\b.*\bfrom\b)/gi,
    
    // Time-based SQL injection
    /(sleep\s*\(|benchmark\s*\(|pg_sleep|waitfor|delay)/gi,
    
    // Function-based SQL injection  
    /(concat\s*\(|char\s*\(|ascii\s*\(|substring\s*\()/gi,
    
    // Database-specific patterns
    /(information_schema|mysql\.user|sysobjects)/gi,
    
    // Logic operators
    /(\|\||\&\&|@@)/gi
];

/**
 * MAIN SQL INJECTION PROTECTION MIDDLEWARE
 * Ini yang benar-benar penting untuk mencegah SQL injection
 */
const sqlInjectionProtection = (req, res, next) => {
    const checkForSQLInjection = (value) => {
        if (typeof value !== 'string') return false;
        
        try {
            // Decode URL encoding terlebih dahulu
            const decodedValue = decodeURIComponent(value.toLowerCase());
            
            // Cek setiap pattern SQL injection
            for (let i = 0; i < sqlInjectionPatterns.length; i++) {
                const pattern = sqlInjectionPatterns[i];
                if (pattern.test(decodedValue)) {
                    return {
                        detected: true,
                        pattern: pattern.toString(),
                        patternIndex: i + 1,
                        matchedText: decodedValue.match(pattern)?.[0] || 'unknown'
                    };
                }
            }
            
            return { detected: false };
        } catch (error) {
            // Jika ada error dalam decoding, anggap sebagai suspicious
            return { detected: true, pattern: 'malformed_input', matchedText: value };
        }
    };
    
    const scanForSQLInjection = (obj, location) => {
        if (!obj || typeof obj !== 'object') return null;
        
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const value = obj[key];
                
                if (typeof value === 'string') {
                    const result = checkForSQLInjection(value);
                    if (result.detected) {
                        return {
                            location,
                            parameter: key,
                            value: value.substring(0, 200), // Batasi panjang log
                            threat: result
                        };
                    }
                } else if (typeof value === 'object' && value !== null) {
                    // Scan nested objects
                    const nestedResult = scanForSQLInjection(value, `${location}.${key}`);
                    if (nestedResult) return nestedResult;
                }
            }
        }
        return null;
    };
    
    // SCAN SEMUA INPUT UNTUK SQL INJECTION
    
    // 1. Scan query parameters (GET requests)
    if (req.query && Object.keys(req.query).length > 0) {
        const queryThreat = scanForSQLInjection(req.query, 'query');
        if (queryThreat) {
            console.log('🚨 SQL INJECTION DETECTED IN QUERY PARAMETERS:');
            console.log(`   Parameter: ${queryThreat.parameter}`);
            console.log(`   Value: ${queryThreat.value}`);
            console.log(`   Pattern: ${queryThreat.threat.pattern}`);
            console.log(`   Matched: ${queryThreat.threat.matchedText}`);
            console.log(`   IP: ${req.ip}`);
            console.log(`   URL: ${req.url}`);
            console.log(`   User-Agent: ${req.get('user-agent')}`);
            console.log('');
            
            return res.status(403).json({
                error: 'SQL Injection Detected',
                message: 'Malicious SQL pattern detected in request',
                code: 'SQL_INJECTION_BLOCKED',
                parameter: queryThreat.parameter,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    // 2. Scan request body (POST requests)
    if (req.body && Object.keys(req.body).length > 0) {
        const bodyThreat = scanForSQLInjection(req.body, 'body');
        if (bodyThreat) {
            console.log('🚨 SQL INJECTION DETECTED IN REQUEST BODY:');
            console.log(`   Parameter: ${bodyThreat.parameter}`);
            console.log(`   Value: ${bodyThreat.value}`);
            console.log(`   Pattern: ${bodyThreat.threat.pattern}`);
            console.log(`   Matched: ${bodyThreat.threat.matchedText}`);
            console.log(`   IP: ${req.ip}`);
            console.log(`   URL: ${req.url}`);
            console.log(`   User-Agent: ${req.get('user-agent')}`);
            console.log('');
            
            return res.status(403).json({
                error: 'SQL Injection Detected',
                message: 'Malicious SQL pattern detected in request',
                code: 'SQL_INJECTION_BLOCKED',
                parameter: bodyThreat.parameter,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    // 3. Scan URL parameters
    if (req.params && Object.keys(req.params).length > 0) {
        const paramsThreat = scanForSQLInjection(req.params, 'params');
        if (paramsThreat) {
            console.log('🚨 SQL INJECTION DETECTED IN URL PARAMETERS:');
            console.log(`   Parameter: ${paramsThreat.parameter}`);
            console.log(`   Value: ${paramsThreat.value}`);
            console.log(`   Pattern: ${paramsThreat.threat.pattern}`);
            console.log(`   Matched: ${paramsThreat.threat.matchedText}`);
            console.log(`   IP: ${req.ip}`);
            console.log(`   URL: ${req.url}`);
            console.log(`   User-Agent: ${req.get('user-agent')}`);
            console.log('');
            
            return res.status(403).json({
                error: 'SQL Injection Detected',
                message: 'Malicious SQL pattern detected in request',
                code: 'SQL_INJECTION_BLOCKED',
                parameter: paramsThreat.parameter,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    // Jika lolos semua pemeriksaan, lanjutkan ke middleware berikutnya
    next();
};

// Simple rate limiting untuk mencegah brute force SQL injection
const createSimpleRateLimit = (maxRequests = 50, windowMinutes = 15) => {
    const requests = new Map();
    
    return (req, res, next) => {
        const ip = req.ip;
        const now = Date.now();
        const windowMs = windowMinutes * 60 * 1000;
        
        // Clean old entries
        for (const [key, data] of requests.entries()) {
            if (now - data.firstRequest > windowMs) {
                requests.delete(key);
            }
        }
        
        // Check current IP
        if (!requests.has(ip)) {
            requests.set(ip, { count: 1, firstRequest: now });
            return next();
        }
        
        const userData = requests.get(ip);
        if (now - userData.firstRequest > windowMs) {
            requests.set(ip, { count: 1, firstRequest: now });
            return next();
        }
        
        userData.count++;
        if (userData.count > maxRequests) {
            console.log(`⚠️ RATE LIMIT: IP ${ip} exceeded ${maxRequests} requests in ${windowMinutes} minutes`);
            return res.status(429).json({
                error: 'Too many requests',
                message: 'Rate limit exceeded'
            });
        }
        
        next();
    };
};

module.exports = {
    sqlInjectionProtection,  // Ini yang utama untuk SQL injection
    createSimpleRateLimit    // Tambahan untuk mencegah brute force
};
