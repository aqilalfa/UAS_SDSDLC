const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const User = require('../models/User');
const Book = require('../models/Book');
const { requireAdmin, redirectIfAdminAuth, setAdminData } = require('../middleware/auth');
const { 
    validateAdminLogin, 
    validateBook,
    handleValidationErrorsForPages 
} = require('../middleware/validation');

// Apply admin data middleware to all routes
router.use(setAdminData);

// Admin home
router.get('/', requireAdmin, async (req, res) => {
    try {
        const users = await User.list();
        const books = await Book.getBooksWithReservations();
        
        res.render('admin/home', { 
            title: 'Admin Dashboard',
            users: users,
            books: books,
            layout: 'admin/admin_layout' 
        });
    } catch (error) {
        console.error('Admin home error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load admin dashboard' 
        });
    }
});

// Admin sign in page
router.get('/signin', redirectIfAdminAuth, (req, res) => {
    res.render('admin/signin', { 
        title: 'Admin Sign In',
        layout: 'admin/admin_layout' 
    });
});

// Admin sign in POST
router.post('/signin', 
    redirectIfAdminAuth,
    validateAdminLogin,
    handleValidationErrorsForPages('admin/signin', { title: 'Admin Sign In', layout: 'admin/admin_layout' }),
    async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const admin = await Admin.verifyCredentials(email, password);
            
            if (!admin) {
                return res.render('admin/signin', { 
                    title: 'Admin Sign In',
                    layout: 'admin/admin_layout',
                    error: 'Email or password incorrect' 
                });
            }

            req.session.admin = admin;
            res.redirect('/admin');
        } catch (error) {
            console.error('Admin sign in error:', error);
            res.render('admin/signin', { 
                title: 'Admin Sign In',
                layout: 'admin/admin_layout',
                error: 'An error occurred during sign in' 
            });
        }
    }
);

// Admin sign out
router.get('/signout', requireAdmin, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
        }
        res.redirect('/admin/signin');
    });
});

// Users management
router.get('/users', requireAdmin, async (req, res) => {
    try {
        const users = await User.list();
        
        res.render('admin/users', { 
            title: 'Manage Users',
            users: users,
            layout: 'admin/admin_layout' 
        });
    } catch (error) {
        console.error('Users management error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load users' 
        });
    }
});

// Toggle user lock status (SQL injection protected)
router.post('/users/toggle-lock/:id', requireAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Validate userId is numeric
        if (!/^\d+$/.test(userId)) {
            return res.redirect('/admin/users?error=Invalid user ID');
        }

        const user = await User.getById(userId);
        if (!user) {
            return res.redirect('/admin/users?error=User not found');
        }

        const newLockStatus = !user.lock;
        await User.toggleLock(userId, newLockStatus);

        const action = newLockStatus ? 'locked' : 'unlocked';
        res.redirect(`/admin/users?msg=User ${action} successfully`);
    } catch (error) {
        console.error('Toggle user lock error:', error);
        res.redirect('/admin/users?error=Unable to update user status');
    }
});

// Books management
router.get('/books', requireAdmin, async (req, res) => {
    try {
        const books = await Book.getBooksWithReservations();
        
        res.render('admin/books/views', { 
            title: 'Manage Books',
            books: books,
            layout: 'admin/admin_layout' 
        });
    } catch (error) {
        console.error('Books management error:', error);
        res.render('error', { 
            title: 'Error',
            error: 'Unable to load books' 
        });
    }
});

// Add book page
router.get('/books/add', requireAdmin, (req, res) => {
    res.render('admin/books/add', { 
        title: 'Add New Book',
        layout: 'admin/admin_layout' 
    });
});

// Add book POST (SQL injection protected)
router.post('/books/add', 
    requireAdmin,
    validateBook,
    handleValidationErrorsForPages('admin/books/add', { title: 'Add New Book', layout: 'admin/admin_layout' }),
    async (req, res) => {
        try {
            const { name, desc, author, edition, count } = req.body;

            await Book.add({ name, desc, author, edition, count: parseInt(count) });
            
            res.redirect('/admin/books?msg=Book added successfully');
        } catch (error) {
            console.error('Add book error:', error);
            res.render('admin/books/add', { 
                title: 'Add New Book',
                layout: 'admin/admin_layout',
                error: 'Unable to add book',
                ...req.body
            });
        }
    }
);

// Edit book page (SQL injection protected)
router.get('/books/edit/:id', requireAdmin, async (req, res) => {
    try {
        const bookId = req.params.id;
        
        // Validate bookId is numeric
        if (!/^\d+$/.test(bookId)) {
            return res.redirect('/admin/books?error=Invalid book ID');
        }

        const book = await Book.getById(bookId);
        
        if (!book) {
            return res.redirect('/admin/books?error=Book not found');
        }

        res.render('admin/books/edit', { 
            title: 'Edit Book',
            layout: 'admin/admin_layout',
            book: book 
        });
    } catch (error) {
        console.error('Edit book page error:', error);
        res.redirect('/admin/books?error=Unable to load book');
    }
});

// Update book POST (SQL injection protected)
router.post('/books/edit/:id', 
    requireAdmin,
    validateBook,
    handleValidationErrorsForPages('admin/books/edit', { title: 'Edit Book', layout: 'admin/admin_layout' }),
    async (req, res) => {
        try {
            const bookId = req.params.id;
            const { name, desc, author, edition, count } = req.body;

            // Validate bookId is numeric
            if (!/^\d+$/.test(bookId)) {
                return res.redirect('/admin/books?error=Invalid book ID');
            }

            const updated = await Book.update({ name, desc, author, edition, count: parseInt(count) }, bookId);
            
            if (!updated) {
                return res.redirect('/admin/books?error=Book not found or not updated');
            }
            
            res.redirect('/admin/books?msg=Book updated successfully');
        } catch (error) {
            console.error('Update book error:', error);
            const book = await Book.getById(req.params.id);
            res.render('admin/books/edit', { 
                title: 'Edit Book',
                layout: 'admin/admin_layout',
                book: book,
                error: 'Unable to update book',
                ...req.body
            });
        }
    }
);

// Delete book (SQL injection protected)
router.post('/books/delete/:id', requireAdmin, async (req, res) => {
    try {
        const bookId = req.params.id;
        
        // Validate bookId is numeric
        if (!/^\d+$/.test(bookId)) {
            return res.redirect('/admin/books?error=Invalid book ID');
        }

        const deleted = await Book.delete(bookId);
        
        if (!deleted) {
            return res.redirect('/admin/books?error=Book not found or not deleted');
        }
        
        res.redirect('/admin/books?msg=Book deleted successfully');
    } catch (error) {
        console.error('Delete book error:', error);
        res.redirect('/admin/books?error=Unable to delete book');
    }
});

// View book detail (SQL injection protected)
router.get('/books/view/:id', requireAdmin, async (req, res) => {
    try {
        const bookId = req.params.id;
        
        // Validate bookId is numeric
        if (!/^\d+$/.test(bookId)) {
            return res.redirect('/admin/books?error=Invalid book ID');
        }

        const book = await Book.getById(bookId);
        const users = await User.getUsersByBook(bookId);
        
        if (!book) {
            return res.redirect('/admin/books?error=Book not found');
        }

        res.render('admin/books/book_view', { 
            title: book.name,
            layout: 'admin/admin_layout',
            book: book,
            users: users 
        });
    } catch (error) {
        console.error('View book error:', error);
        res.redirect('/admin/books?error=Unable to load book');
    }
});

module.exports = router;
