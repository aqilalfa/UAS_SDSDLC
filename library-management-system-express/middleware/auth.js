// Authentication middleware for users
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    next();
};

// Redirect authenticated users (for signin/signup pages)
const redirectIfAuth = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/');
    }
    next();
};

// Authentication middleware for admin
const requireAdmin = (req, res, next) => {
    if (!req.session.admin) {
        return res.redirect('/admin/signin');
    }
    next();
};

// Redirect authenticated admin (for admin signin)
const redirectIfAdminAuth = (req, res, next) => {
    if (req.session.admin) {
        return res.redirect('/admin');
    }
    next();
};

// Set user data in locals for templates
const setUserData = (req, res, next) => {
    if (req.session.user) {
        res.locals.user = req.session.user;
        res.locals.isLoggedIn = true;
    } else {
        res.locals.user = null;
        res.locals.isLoggedIn = false;
    }
    next();
};

// Set admin data in locals for templates
const setAdminData = (req, res, next) => {
    if (req.session.admin) {
        res.locals.admin = req.session.admin;
        res.locals.isAdminLoggedIn = true;
    } else {
        res.locals.admin = null;
        res.locals.isAdminLoggedIn = false;
    }
    next();
};

module.exports = {
    requireAuth,
    redirectIfAuth,
    requireAdmin,
    redirectIfAdminAuth,
    setUserData,
    setAdminData
};
