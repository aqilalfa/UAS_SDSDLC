const { body, validationResult } = require('express-validator');

// User registration validation
const validateUserRegistration = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .escape(),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
];

// User login validation
const validateUserLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// User profile update validation
const validateUserUpdate = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .escape(),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('bio')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Bio must be less than 500 characters')
        .escape(),
    body('password')
        .optional()
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
];

// Book creation/update validation
const validateBook = [
    body('name')
        .trim()
        .isLength({ min: 1, max: 255 })
        .withMessage('Book name is required and must be less than 255 characters')
        .escape(),
    body('desc')
        .trim()
        .isLength({ min: 1 })
        .withMessage('Book description is required')
        .escape(),
    body('author')
        .trim()
        .isLength({ min: 1, max: 255 })
        .withMessage('Author name is required and must be less than 255 characters')
        .escape(),
    body('edition')
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('Edition is required and must be less than 50 characters')
        .escape(),
    body('count')
        .isInt({ min: 0 })
        .withMessage('Count must be a non-negative integer')
];

// Search validation
const validateSearch = [
    body('keyword')
        .optional()
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Search keyword must be between 1 and 100 characters')
        .escape()
];

// ID parameter validation
const validateId = [
    body('id')
        .optional()
        .isInt({ min: 1 })
        .withMessage('ID must be a positive integer')
];

// Admin login validation
const validateAdminLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => error.msg);
        req.validationErrors = errorMessages;
        return res.status(400).json({
            success: false,
            errors: errorMessages
        });
    }
    next();
};

// Handle validation errors for rendered pages
const handleValidationErrorsForPages = (template, additionalData = {}) => {
    return (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const errorMessages = errors.array().map(error => error.msg);
            return res.render(template, {
                error: errorMessages.join(', '),
                ...additionalData,
                ...req.body
            });
        }
        next();
    };
};

module.exports = {
    validateUserRegistration,
    validateUserLogin,
    validateUserUpdate,
    validateBook,
    validateSearch,
    validateId,
    validateAdminLogin,
    handleValidationErrors,
    handleValidationErrorsForPages
};
