# Library Management System - Express.js with SQL Injection Protection

Konversi aplikasi Library Management System dari Flask (Python) ke Express.js (Node.js) dengan fokus pada pencegahan SQL Injection menggunakan parameterized queries.

## 🔒 SQL Injection Protection Features

### 1. Parameterized Queries
- Menggunakan `mysql2` dengan prepared statements
- Semua query menggunakan placeholder `?` untuk parameter
- Tidak ada string concatenation atau interpolation langsung

### 2. Input Validation
- Implementasi `express-validator` untuk validasi input
- Sanitasi data sebelum diproses
- Type checking dan format validation

### 3. Security Middleware
- Helmet untuk security headers
- CORS configuration
- Session security dengan httpOnly cookies

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 atau lebih baru)
- MySQL Server
- npm atau yarn

### 1. Install Dependencies
```bash
cd library-management-system-express
npm install
```

### 2. Database Setup
Import database schema dari folder asli:
```bash
mysql -u root -p < ../library-management-system/db/lms.sql
```

### 3. Environment Configuration
Copy file `.env` dan sesuaikan dengan konfigurasi database Anda:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=lms
DB_PORT=3306
SESSION_SECRET=#$ab9&^BB00_.
PORT=3000
NODE_ENV=development
```

### 4. Run Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🛡️ SQL Injection Protection Comparison

### ❌ VULNERABLE (Original Flask Code)
```python
# Direct string formatting - VULNERABLE
query = "select * from users where email='{}'".format(email)
h.execute(query)

# String interpolation - VULNERABLE  
query = "INSERT INTO users (name, email, password) VALUES('{}', '{}', '{}');".format(name, email, password)
```

### ✅ SECURE (Express.js Implementation)
```javascript
// Parameterized query - PROTECTED
const query = "SELECT * FROM users WHERE email = ?";
const results = await executeQuery(query, [email]);

// Prepared statement with multiple parameters - PROTECTED
const query = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
const result = await executeQuery(query, [name, email, hashedPassword]);
```

## 🧪 Testing SQL Injection Protection

Jalankan test untuk memverifikasi perlindungan:
```bash
npm test
```

Test akan mencoba berbagai payload SQL injection seperti:
- `' OR '1'='1' --`
- `' UNION SELECT 1,2,3,4,5,6,7,8 --`
- `1 OR 1=1`

Semua test harus menunjukkan bahwa payload berbahaya tidak berhasil.

## 📁 Project Structure

```
library-management-system-express/
├── app.js                 # Main application file
├── package.json          # Dependencies and scripts
├── .env                  # Environment variables
├── config/
│   └── database.js       # Database configuration with security
├── models/
│   ├── User.js          # User model with parameterized queries
│   ├── Book.js          # Book model with parameterized queries
│   └── Admin.js         # Admin model with parameterized queries
├── middleware/
│   ├── auth.js          # Authentication middleware
│   └── validation.js    # Input validation middleware
├── routes/
│   ├── user.js          # User routes with SQL injection protection
│   ├── book.js          # Book routes with SQL injection protection
│   └── admin.js         # Admin routes with SQL injection protection
├── views/               # EJS templates
├── public/              # Static files
└── test/
    └── sql-injection-test.js  # SQL injection protection tests
```

## 🔍 Key Security Features

### 1. Database Layer Protection
```javascript
// Secure connection pool configuration
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: false, // Prevent multiple query execution
    ssl: false, // Enable in production
};

// Parameterized query execution
const executeQuery = async (query, params = []) => {
    const [rows] = await pool.execute(query, params);
    return rows;
};
```

### 2. Input Validation
```javascript
// User registration validation
const validateUserRegistration = [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
];
```

### 3. Authentication & Authorization
```javascript
// Secure session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));
```

## 🎯 API Endpoints

### User Endpoints (Protected)
- `POST /signin` - User login dengan credential validation
- `POST /signup` - User registration dengan input validation
- `GET /user` - User profile (requires authentication)
- `POST /user` - Update profile (requires authentication)

### Book Endpoints (Protected)
- `GET /books` - List all books
- `GET /books/:id` - Book details (ID validation)
- `GET /books/add/:id` - Reserve book (requires authentication)
- `GET /books/return/:id` - Return book (requires authentication)
- `GET /books/search` - Search books dengan protected query

### Admin Endpoints (Protected)
- `POST /admin/signin` - Admin login
- `GET /admin` - Dashboard (requires admin authentication)
- `GET /admin/users` - Manage users
- `POST /admin/books/add` - Add new book
- `POST /admin/books/edit/:id` - Update book

## 🛠️ Migration from Flask

### Database Schema
Schema database tetap sama, tidak ada perubahan struktur tabel.

### Password Hashing
- Flask menggunakan hash function sederhana
- Express.js menggunakan bcryptjs dengan salt rounds 12
- Backward compatibility untuk existing passwords

### Session Management
- Flask menggunakan server-side sessions
- Express.js menggunakan express-session dengan secure configuration

## 🔧 Development vs Production

### Development
```bash
NODE_ENV=development npm run dev
```
- Error details ditampilkan
- CORS diizinkan dari semua origin
- Cookies tidak menggunakan secure flag

### Production
```bash
NODE_ENV=production npm start
```
- Error details disembunyikan
- CORS dibatasi
- Cookies menggunakan secure flag
- SSL direkomendasikan

## 📊 Performance Considerations

### Connection Pooling
```javascript
const pool = mysql.createPool({
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000,
    timeout: 60000
});
```

### Query Optimization
- Prepared statements untuk performance
- Connection reuse
- Proper indexing pada database

## 🚨 Security Best Practices Implemented

1. **Input Validation**: Semua input divalidasi dan disanitasi
2. **Parameterized Queries**: Tidak ada direct SQL string construction
3. **Authentication**: Secure session management
4. **Password Hashing**: bcrypt dengan salt
5. **HTTPS Ready**: SSL configuration support
6. **Security Headers**: Helmet middleware
7. **Error Handling**: No sensitive information leakage
8. **Rate Limiting**: Ready for implementation
9. **CORS**: Proper cross-origin configuration
10. **SQL Injection Prevention**: Comprehensive protection

## 📝 Testing Scenarios

Run the test file to verify protection against:

1. **Basic SQL Injection**: `' OR '1'='1' --`
2. **Union-based Injection**: `' UNION SELECT ...`
3. **Blind SQL Injection**: Time-based and boolean-based
4. **Second-order Injection**: Stored payload execution
5. **Error-based Injection**: Information disclosure

Semua test harus menunjukkan bahwa aplikasi terlindungi dari serangan SQL injection.

## 🏆 Success Criteria

✅ Aplikasi berhasil dikonversi dari Flask ke Express.js
✅ Semua fitur berfungsi dengan baik
✅ Parameterized queries diimplementasi di semua endpoint
✅ Input validation dan sanitization aktif
✅ SQL injection protection terverifikasi
✅ Backward compatibility dengan database existing
✅ Performance optimization dengan connection pooling
✅ Security best practices diimplementasi

---

**Note**: Aplikasi ini merupakan demonstrasi konversi dari Flask ke Express.js dengan fokus pada SQL injection prevention. Semua query menggunakan parameterized statements dan input validation yang ketat.
