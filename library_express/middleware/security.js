const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const securityLogger = require('../utils/logger');

// SQL Injection detection patterns
const sqlInjectionPatterns = [
    /(\b(union|select|drop|delete|insert|update|create|alter|exec|execute|script|onload|onerror)\b)|(\b(or|and)\s+\d+\s*=\s*\d+)|('.*')|(\|\|)|(\*)|(\bxp_\w+\b)|(\bsp_\w+\b)|(\bwaitfor\b)|(\bsleep\b)/gi,
    /('|\\\\|''|%27|%2527)/gi,
    /(\-\-)|(\#)|(%23)/gi,
    /(\b(or|and)\b\s*(\d+\s*=\s*\d+|'[^']*'\s*=\s*'[^']*'))/gi,
    /(\bunion\b.*\bselect\b)|(\bselect\b.*\bfrom\b)|(\binsert\b.*\binto\b)|(\bupdate\b.*\bset\b)|(\bdelete\b.*\bfrom\b)/gi,
    /(benchmark\s*\(|sleep\s*\(|pg_sleep|waitfor|delay)/gi,
    /(concat\s*\(|char\s*\(|ascii\s*\(|substring\s*\()/gi,
    /(\x00|\x08|\x09|\x0a|\x0d|\x1a|\x22|\x25|\x27|\x5c|\x5f)/gi,
    /(information_schema|mysql\.user|sysobjects|msysaccessobjects)/gi,
    /(\|\||\&\&|@@|@\w+)/gi
];

// XSS detection patterns
const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
    /<embed\b[^<]*>/gi,
    /<form\b[^<]*(?:(?!<\/form>)<[^<]*)*<\/form>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<img[^>]+src[^>]*>/gi,
    /<svg[^>]*>/gi,
    /expression\s*\(/gi,
    /eval\s*\(/gi,
    /alert\s*\(/gi,
    /confirm\s*\(/gi,
    /prompt\s*\(/gi
];

// Path traversal patterns
const pathTraversalPatterns = [
    /\.\.[\/\\]/gi,
    /\.\.%2f/gi,
    /\.\.%5c/gi,
    /%2e%2e%2f/gi,
    /%2e%2e%5c/gi,
    /\.\.%255c/gi,
    /\.\.%255f/gi
];

// Command injection patterns
const commandInjectionPatterns = [
    /(\||&|;|`|\$\(|\$\{)/gi,
    /(nc|netcat|wget|curl|ping|nslookup|dig)/gi,
    /(rm|rmdir|del|copy|move|mkdir)/gi,
    /(\bcat\b|\bls\b|\bps\b|\btop\b|\bwho\b|\bid\b)/gi
];

/**
 * Security middleware to detect and block various injection attempts
 */
const securityValidator = (req, res, next) => {
    const checkForMaliciousContent = (value) => {
        if (typeof value !== 'string') return false;
        
        const decodedValue = decodeURIComponent(value);
        
        // Check for SQL injection
        for (const pattern of sqlInjectionPatterns) {
            if (pattern.test(decodedValue)) {
                return { type: 'SQL_INJECTION', pattern: pattern.toString() };
            }
        }
        
        // Check for XSS
        for (const pattern of xssPatterns) {
            if (pattern.test(decodedValue)) {
                return { type: 'XSS_ATTEMPT', pattern: pattern.toString() };
            }
        }
        
        // Check for path traversal
        for (const pattern of pathTraversalPatterns) {
            if (pattern.test(decodedValue)) {
                return { type: 'PATH_TRAVERSAL', pattern: pattern.toString() };
            }
        }
        
        // Check for command injection
        for (const pattern of commandInjectionPatterns) {
            if (pattern.test(decodedValue)) {
                return { type: 'COMMAND_INJECTION', pattern: pattern.toString() };
            }
        }
        
        return false;
    };
    
    const scanObject = (obj, path = '') => {
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const currentPath = path ? `${path}.${key}` : key;
                const value = obj[key];
                
                if (typeof value === 'string') {
                    const threat = checkForMaliciousContent(value);
                    if (threat) {
                        return { threat, path: currentPath, value };
                    }
                } else if (typeof value === 'object' && value !== null) {
                    const result = scanObject(value, currentPath);
                    if (result) return result;
                }
            }
        }
        return null;
    };
    
    // Scan query parameters
    const queryThreat = scanObject(req.query);
    if (queryThreat) {
        securityLogger.warn('SECURITY ALERT: Malicious content detected in query parameters', {
            threatType: queryThreat.threat.type,
            path: queryThreat.path,
            value: queryThreat.value,
            pattern: queryThreat.threat.pattern,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            url: req.url,
            method: req.method
        });
        
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Malicious content detected',
            code: 'SECURITY_VIOLATION'
        });
    }
    
    // Scan request body
    const bodyThreat = scanObject(req.body);
    if (bodyThreat) {
        securityLogger.warn('SECURITY ALERT: Malicious content detected in request body', {
            threatType: bodyThreat.threat.type,
            path: bodyThreat.path,
            value: bodyThreat.value,
            pattern: bodyThreat.threat.pattern,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            url: req.url,
            method: req.method
        });
        
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Malicious content detected',
            code: 'SECURITY_VIOLATION'
        });
    }
    
    // Scan URL parameters
    const paramsThreat = scanObject(req.params);
    if (paramsThreat) {
        securityLogger.warn('SECURITY ALERT: Malicious content detected in URL parameters', {
            threatType: paramsThreat.threat.type,
            path: paramsThreat.path,
            value: paramsThreat.value,
            pattern: paramsThreat.threat.pattern,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            url: req.url,
            method: req.method
        });
        
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Malicious content detected',
            code: 'SECURITY_VIOLATION'
        });
    }
    
    next();
};

/**
 * Rate limiting configuration
 */
const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests') => {
    return rateLimit({
        windowMs,
        max,
        message: {
            error: 'Rate limit exceeded',
            message,
            retryAfter: Math.ceil(windowMs / 1000)
        },
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req) => {
            // Skip rate limiting for static assets
            return req.path.startsWith('/css/') || req.path.startsWith('/js/') || req.path.startsWith('/images/');
        }
    });
};

/**
 * Helmet configuration for security headers
 */
const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"]
        }
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
});

/**
 * Input sanitization middleware
 */
const inputSanitizer = (req, res, next) => {
    const sanitizeValue = (value) => {
        if (typeof value !== 'string') return value;
        
        return value
            .replace(/[<>]/g, '') // Remove HTML tags
            .replace(/['";]/g, '') // Remove dangerous quotes
            .replace(/--/g, '') // Remove SQL comment markers
            .replace(/#/g, '') // Remove hash symbols
            .replace(/\|/g, '') // Remove pipe symbols
            .replace(/&/g, '') // Remove ampersand
            .trim();
    };
    
    const sanitizeObject = (obj) => {
        if (obj && typeof obj === 'object') {
            for (const key in obj) {
                if (typeof obj[key] === 'string') {
                    obj[key] = sanitizeValue(obj[key]);
                } else if (typeof obj[key] === 'object') {
                    sanitizeObject(obj[key]);
                }
            }
        }
        return obj;
    };
    
    // Sanitize query parameters
    req.query = sanitizeObject(req.query);
    
    // Sanitize request body
    req.body = sanitizeObject(req.body);
    
    // Sanitize URL parameters
    req.params = sanitizeObject(req.params);
    
    next();
};

module.exports = {
    securityValidator,
    createRateLimit,
    helmetConfig,
    inputSanitizer
};
