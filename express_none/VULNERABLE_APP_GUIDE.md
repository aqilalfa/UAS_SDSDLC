# EXPRESS.JS VULNERABLE APPLICATION - SECURITY TESTING

## 📋 **OVERVIEW**
Aplikasi Express.js dengan **SEMUA PROTEKSI KEAMANAN DINONAKTIFKAN** untuk keperluan security testing. Menggunakan database MySQL `lms` yang sama dengan aplikasi Flask.

---

## 🚨 **WARNING: FOR SECURITY TESTING ONLY!**
**JANGAN GUNAKAN DI PRODUCTION!** 
Aplikasi ini sengaja dibuat vulnerable untuk testing penetrasi dan pembelajaran keamanan.

---

## 🛠 **SETUP & INSTALLATION**

### Prerequisites:
- Node.js dan npm terinstall
- MySQL server berjalan dengan database `lms`
- Database sama dengan yang digunakan Flask applications

### Install Dependencies:
```bash
cd express_none
npm install
```

### Start Application:
```bash
# Vulnerable version (Port 3001)
node app_vulnerable.js

# Secure version (Port 3000) 
node app_secure_v2.js
```

---

## 🏃 **RUNNING APPLICATIONS**

### Vulnerable Express.js:
- **URL:** http://localhost:3001
- **Database:** MySQL `lms` (shared dengan Flask)
- **Security:** ALL DISABLED ⚠️

### Secure Express.js:
- **URL:** http://localhost:3000  
- **Database:** SQLite `library.db`
- **Security:** ENABLED ✅

### Flask Applications:
- **flask_sqli (Secure):** http://localhost:5001
- **flask_none (Vulnerable):** http://localhost:5000
- **Database:** MySQL `lms` (shared)

---

## 🔓 **VULNERABILITIES IMPLEMENTED**

### 1. **SQL INJECTION**
```javascript
// VULNERABLE: Raw SQL concatenation
const query = `SELECT * FROM users WHERE email = '${email}' AND password = '${password}'`;

// Test payload: admin@test.com' OR '1'='1' --
```

### 2. **CROSS-SITE SCRIPTING (XSS)**
```javascript
// VULNERABLE: No input sanitization
res.render('template', {
    userData: userData // Raw user data - XSS possible
});

// Test payload: <script>alert('XSS')</script>
```

### 3. **CROSS-SITE REQUEST FORGERY (CSRF)**
```javascript
// VULNERABLE: No CSRF protection
app.post('/borrow', (req, res) => {
    // No token validation
    const { book_id } = req.body;
    // Process request without verification
});
```

### 4. **SESSION SECURITY**
```javascript
// VULNERABLE: Insecure session configuration
app.use(session({
    secret: '12345', // Weak secret
    cookie: {
        secure: false,    // No HTTPS requirement
        httpOnly: false,  // XSS accessible
        maxAge: null      // Never expires
    }
}));
```

### 5. **INFORMATION DISCLOSURE**
```javascript
// VULNERABLE: Detailed error messages
app.use((err, req, res, next) => {
    res.status(500).send(`
        <h1>Internal Server Error</h1>
        <p><strong>Error Details:</strong> ${err.message}</p>
        <p><strong>Stack Trace:</strong></p>
        <pre>${err.stack}</pre>
    `);
});
```

### 6. **BROKEN ACCESS CONTROL**
```javascript
// VULNERABLE: No role-based access control
app.get('/admin', (req, res) => {
    // Any logged-in user can access admin panel
    if (!req.session.user) {
        return res.redirect('/signin');
    }
    // No admin role check!
});
```

---

## 🎯 **TESTING SCENARIOS**

### SQL Injection Tests:
```bash
# Login bypass
Email: admin@test.com' OR '1'='1' --
Password: anything

# Data extraction
Email: ' UNION SELECT 1,2,3,4,5,6,7,8 --
Password: anything

# Database information
Email: ' UNION SELECT @@version,user(),database(),4,5,6,7,8 --
Password: anything
```

### XSS Tests:
```bash
# Reflected XSS (Search)
http://localhost:3001/search?q=<script>alert('XSS')</script>

# Stored XSS (Registration)
Name: <script>alert('Stored XSS')</script>
Bio: <img src=x onerror=alert('XSS')>
```

### CSRF Tests:
```html
<!-- CSRF attack form -->
<form action="http://localhost:3001/borrow" method="POST">
    <input type="hidden" name="book_id" value="1">
    <input type="submit" value="Click me!">
</form>
```

---

## 📊 **DATABASE STRUCTURE** 

### MySQL Database: `lms`
```sql
-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    bio TEXT,
    mob VARCHAR(20),
    `lock` TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Books table  
CREATE TABLE books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    quantity INT DEFAULT 1,
    availability TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reservations table
CREATE TABLE reservations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    book_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);
```

---

## 🔄 **COMPARISON: SECURE vs VULNERABLE**

| Feature | Secure App | Vulnerable App |
|---------|------------|----------------|
| SQL Queries | ✅ Parameterized | ❌ Raw concatenation |
| Input Validation | ✅ Sanitized | ❌ No validation |
| CSRF Protection | ✅ Token validation | ❌ No protection |
| XSS Prevention | ✅ Output encoding | ❌ Raw output |
| Session Security | ✅ Secure config | ❌ Insecure config |
| Error Handling | ✅ Generic errors | ❌ Detailed errors |
| Access Control | ✅ Role-based | ❌ Broken control |
| Security Headers | ✅ Helmet.js | ❌ No headers |

---

## 🛡 **SECURITY TESTING CHECKLIST**

### ✅ **Automated Testing:**
- [ ] SQL Injection scanner (SQLMap)
- [ ] XSS scanner (XSSer, OWASP ZAP)
- [ ] CSRF testing tools
- [ ] Security header analysis
- [ ] Session management testing

### ✅ **Manual Testing:**
- [ ] Authentication bypass
- [ ] Authorization flaws  
- [ ] Input validation bypasses
- [ ] Session hijacking
- [ ] Information disclosure
- [ ] Business logic flaws

---

## 📝 **LOGGING & MONITORING**

### Vulnerable App Logging:
```javascript
// All SQL queries logged to console
console.log('🚨 VULNERABLE SQL Query:', query);

// Detailed error information exposed
console.error('Error:', err);
```

### Security Events to Monitor:
- SQL injection attempts
- XSS payloads in requests
- Multiple failed login attempts
- Admin panel access attempts
- Unusual user-agent strings
- Suspicious query parameters

---

## 🎓 **EDUCATIONAL VALUE**

### Learning Objectives:
1. **Understand common web vulnerabilities**
2. **Practice secure coding techniques** 
3. **Learn penetration testing methods**
4. **Compare secure vs vulnerable implementations**
5. **Develop security awareness**

### Real-world Applications:
- Security training programs
- Penetration testing practice
- Code review training
- Vulnerability assessment
- Security awareness workshops

---

## ⚠️ **DISCLAIMER**

**IMPORTANT:** Aplikasi ini dibuat khusus untuk:
- 🎯 **Security testing dan penetration testing**
- 📚 **Educational purposes dan training**
- 🔍 **Vulnerability research**

**TIDAK UNTUK:**
- ❌ Production environments
- ❌ Real user data
- ❌ Internet-facing deployments

---

## 📞 **SUPPORT & CONTRIBUTIONS**

Untuk pertanyaan atau kontribusi:
- 📧 **Email:** your-email@domain.com
- 🔧 **Issues:** Create GitHub issue
- 📖 **Documentation:** Check README files

---

**🏁 HAPPY SECURITY TESTING! 🏁**
