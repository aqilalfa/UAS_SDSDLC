const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Book = require('../models/Book');
const { requireAuth, redirectIfAuth, setUserData } = require('../middleware/auth');
const { 
    validateUserRegistration, 
    validateUserLogin, 
    validateUserUpdate,
    handleValidationErrorsForPages 
} = require('../middleware/validation');

// Apply user data middleware to all routes
router.use(setUserData);

// Home page
router.get('/', async (req, res) => {
    try {
        res.render('home', { 
            title: 'Library Management System',
            bg: true 
        });
    } catch (error) {
        console.error('Home page error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load home page' 
        });
    }
});

// Sign in page
router.get('/signin', redirectIfAuth, (req, res) => {
    res.render('signin', { title: 'Sign In' });
});

// Sign in POST
router.post('/signin', 
    redirectIfAuth,
    validateUserLogin,
    handleValidationErrorsForPages('signin', { title: 'Sign In' }),
    async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const user = await User.verifyCredentials(email, password);
            
            if (!user) {
                return res.render('signin', { 
                    title: 'Sign In',
                    error: 'Email or password incorrect' 
                });
            }

            if (user.lock) {
                return res.render('signin', { 
                    title: 'Sign In',
                    error: 'Account is locked. Please contact administrator.' 
                });
            }

            req.session.user = user;
            res.redirect('/');
        } catch (error) {
            console.error('Sign in error:', error);
            res.render('signin', { 
                title: 'Sign In',
                error: 'An error occurred during sign in' 
            });
        }
    }
);

// Sign up page
router.get('/signup', redirectIfAuth, (req, res) => {
    res.render('signup', { title: 'Sign Up' });
});

// Sign up POST
router.post('/signup', 
    redirectIfAuth,
    validateUserRegistration,
    handleValidationErrorsForPages('signup', { title: 'Sign Up' }),
    async (req, res) => {
        try {
            const { name, email, password } = req.body;

            // Check if user already exists
            const existingUser = await User.getByEmail(email);
            if (existingUser) {
                return res.render('signup', { 
                    title: 'Sign Up',
                    error: 'User already exists with this email' 
                });
            }

            await User.add({ name, email, password });
            
            res.render('signup', { 
                title: 'Sign Up',
                msg: "You've been registered!" 
            });
        } catch (error) {
            console.error('Sign up error:', error);
            res.render('signup', { 
                title: 'Sign Up',
                error: 'An error occurred during registration' 
            });
        }
    }
);

// Sign out
router.get('/signout', requireAuth, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
        }
        res.redirect('/');
    });
});

// User profile
router.get('/user', requireAuth, async (req, res) => {
    try {
        const userId = req.session.user.id;
        const user = await User.getById(userId);
        const myBooks = await Book.getReservedBooksByUser(userId);

        res.render('profile', { 
            title: 'Profile',
            user: user,
            books: myBooks 
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load profile' 
        });
    }
});

// Update user profile
router.post('/user', 
    requireAuth,
    validateUserUpdate,
    handleValidationErrorsForPages('profile', { title: 'Profile' }),
    async (req, res) => {
        try {
            const userId = req.session.user.id;
            const { name, email, password, bio } = req.body;

            const updateData = { name, email, bio };
            if (password && password.trim() !== '') {
                updateData.password = password;
            }

            await User.update(updateData, userId);

            // Update session data
            req.session.user.name = name;
            req.session.user.email = email;

            const user = await User.getById(userId);
            const myBooks = await Book.getReservedBooksByUser(userId);

            res.render('profile', { 
                title: 'Profile',
                user: user,
                books: myBooks,
                msg: 'Profile updated successfully!' 
            });
        } catch (error) {
            console.error('Profile update error:', error);
            const user = await User.getById(req.session.user.id);
            const myBooks = await Book.getReservedBooksByUser(req.session.user.id);
            
            res.render('profile', { 
                title: 'Profile',
                user: user,
                books: myBooks,
                error: 'Unable to update profile' 
            });
        }
    }
);

module.exports = router;
