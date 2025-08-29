const { body, param, query, validationResult } = require('express-validator');
const sanitizeHtml = require('sanitize-html');
const securityLogger = require('../utils/logger');

/**
 * Enhanced input validation for all user inputs
 */

// Strict sanitization configuration
const strictSanitizeOptions = {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard'
};

// Custom validator to check for SQL injection patterns
const noSQLInjection = (value) => {
    if (typeof value !== 'string') return true;
    
    const sqlPatterns = [
        /(\bunion\b|\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\bcreate\b|\balter\b)/i,
        /(\bor\b|\band\b)\s+(\d+\s*=\s*\d+|'[^']*'\s*=\s*'[^']*')/i,
        /('|%27|%2527)/i,
        /(\-\-|#|%23)/i,
        /(;|%3b)/i,
        /(\|\||&&)/i
    ];
    
    return !sqlPatterns.some(pattern => pattern.test(value));
};

// Custom validator to check for XSS patterns
const noXSS = (value) => {
    if (typeof value !== 'string') return true;
    
    const xssPatterns = [
        /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/i,
        /<iframe\b[^>]*>/i,
        /javascript:/i,
        /on\w+\s*=/i,
        /<svg\b[^>]*>/i,
        /expression\s*\(/i
    ];
    
    return !xssPatterns.some(pattern => pattern.test(value));
};

// Custom validator to check for path traversal
const noPathTraversal = (value) => {
    if (typeof value !== 'string') return true;
    
    const pathPatterns = [
        /\.\.[\/\\]/,
        /\.\.%2f/i,
        /\.\.%5c/i,
        /%2e%2e/i
    ];
    
    return !pathPatterns.some(pattern => pattern.test(value));
};

// Custom sanitizer
const strictSanitize = (value) => {
    if (typeof value !== 'string') return value;
    return sanitizeHtml(value, strictSanitizeOptions);
};

// Validation chains for different input types
const emailValidation = [
    body('email')
        .isEmail()
        .withMessage('Valid email is required')
        .normalizeEmail()
        .isLength({ max: 255 })
        .withMessage('Email too long')
        .custom(noSQLInjection)
        .withMessage('Invalid characters detected')
        .custom(noXSS)
        .withMessage('Invalid characters detected')
        .customSanitizer(strictSanitize)
];

const passwordValidation = [
    body('password')
        .isLength({ min: 6, max: 128 })
        .withMessage('Password must be 6-128 characters long')
        .matches(/^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/)
        .withMessage('Password contains invalid characters')
];

const nameValidation = [
    body('name')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Name must be 1-100 characters long')
        .matches(/^[a-zA-Z0-9\s\-_.]+$/)
        .withMessage('Name contains invalid characters')
        .custom(noSQLInjection)
        .withMessage('Invalid characters detected')
        .custom(noXSS)
        .withMessage('Invalid characters detected')
        .customSanitizer(strictSanitize)
];

const bioValidation = [
    body('bio')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Bio must be less than 500 characters')
        .custom(noSQLInjection)
        .withMessage('Invalid characters detected')
        .custom(noXSS)
        .withMessage('Invalid characters detected')
        .customSanitizer(strictSanitize)
];

const searchValidation = [
    query('q')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Search query too long')
        .matches(/^[a-zA-Z0-9\s\-_.]+$/)
        .withMessage('Search query contains invalid characters')
        .custom(noSQLInjection)
        .withMessage('Invalid search query')
        .custom(noXSS)
        .withMessage('Invalid search query')
        .custom(noPathTraversal)
        .withMessage('Invalid search query')
        .customSanitizer(strictSanitize)
];

const idValidation = [
    param('id')
        .isInt({ min: 1 })
        .withMessage('Invalid ID format')
        .toInt()
];

const bookValidation = [
    body('title')
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Title must be 1-200 characters long')
        .matches(/^[a-zA-Z0-9\s\-_.,:;!?'"()]+$/)
        .withMessage('Title contains invalid characters')
        .custom(noSQLInjection)
        .withMessage('Invalid characters detected')
        .custom(noXSS)
        .withMessage('Invalid characters detected')
        .customSanitizer(strictSanitize),
    
    body('author')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Author must be 1-100 characters long')
        .matches(/^[a-zA-Z\s\-_.]+$/)
        .withMessage('Author contains invalid characters')
        .custom(noSQLInjection)
        .withMessage('Invalid characters detected')
        .custom(noXSS)
        .withMessage('Invalid characters detected')
        .customSanitizer(strictSanitize),
    
    body('isbn')
        .trim()
        .isLength({ min: 10, max: 17 })
        .withMessage('ISBN must be 10-17 characters long')
        .matches(/^[0-9\-X]+$/)
        .withMessage('ISBN contains invalid characters'),
    
    body('quantity')
        .optional()
        .isInt({ min: 0, max: 1000 })
        .withMessage('Quantity must be a number between 0-1000')
        .toInt()
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => ({
            field: error.path || error.param,
            message: error.msg,
            value: error.value
        }));
        
        securityLogger.warn('VALIDATION ERRORS detected', {
            errors: errorMessages,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            path: req.path,
            method: req.method,
            body: req.body
        });
        
        return res.status(400).json({
            error: 'Validation failed',
            details: errorMessages,
            code: 'VALIDATION_ERROR'
        });
    }
    
    next();
};

// Validation chains for different routes
const validateSignup = [
    ...emailValidation,
    ...passwordValidation,
    ...nameValidation,
    ...bioValidation,
    handleValidationErrors
];

const validateSignin = [
    ...emailValidation,
    ...passwordValidation,
    handleValidationErrors
];

const validateSearch = [
    ...searchValidation,
    handleValidationErrors
];

const validateId = [
    ...idValidation,
    handleValidationErrors
];

const validateBook = [
    ...bookValidation,
    handleValidationErrors
];

const validateProfile = [
    ...nameValidation,
    ...bioValidation,
    handleValidationErrors
];

module.exports = {
    validateSignup,
    validateSignin,
    validateSearch,
    validateId,
    validateBook,
    validateProfile,
    handleValidationErrors,
    noSQLInjection,
    noXSS,
    noPathTraversal,
    strictSanitize
};
