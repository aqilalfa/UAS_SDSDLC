# Library Management System - Express.js

Library Management System yang dikonversi dari Flask (Python) ke Express.js (Node.js) dengan SQLite database.

## 🚀 Features

### Admin Features
- **Admin Authentication**: Login/logout sistem untuk admin
- **User Management**: Lihat dan kelola semua user
- **Book Management**: Lihat, tambah, edit, dan hapus buku
- **Borrow Management**: Monitor peminjaman buku
- **Dashboard**: Overview sistem secara keseluruhan

### User Features  
- **User Registration/Login**: Sistem registrasi dan login user
- **Book Browsing**: Lihat koleksi buku yang tersedia
- **Book Details**: Informasi detail setiap buku
- **User Profile**: Profil user dan riwayat peminjaman
- **Borrowing History**: Riwayat peminjaman buku

## 🛠️ Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: SQLite dengan Sequelize ORM
- **Authentication**: bcryptjs untuk password hashing
- **Session**: express-session untuk manajemen session
- **Template Engine**: EJS
- **UI Framework**: Bootstrap 5
- **Time Formatting**: Moment.js

## 📁 Project Structure

```
library_express/
├── app.js                 # Main Express application
├── package.json          # Dependencies dan scripts
├── init-db.js            # Database initialization script
├── library.db            # SQLite database file
│
├── models/
│   └── index.js          # Sequelize models (User, Admin, Book, Borrow)
│
├── views/                # EJS templates
│   ├── admin/           # Admin templates
│   │   ├── signin.ejs   # Admin login
│   │   ├── home.ejs     # Admin dashboard
│   │   ├── users.ejs    # User management
│   │   └── books.ejs    # Book management
│   ├── signin.ejs       # User login
│   ├── signup.ejs       # User registration
│   ├── home.ejs         # User dashboard
│   ├── books.ejs        # Book listing
│   └── profile.ejs      # User profile
│
└── public/              # Static assets (CSS, JS, images)
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v14 atau lebih baru)
- npm atau yarn

### 1. Install Dependencies
```bash
cd library_express
npm install
```

### 2. Initialize Database
```bash
npm run init-db
```

Ini akan:
- Membuat tabel database
- Menambahkan admin default
- Menambahkan sample users dan books
- Menampilkan credentials login

### 3. Start Server
```bash
# Development mode (dengan nodemon)
npm run dev

# Production mode
npm start
```

Server akan berjalan di: `http://localhost:3000`

## 🔑 Default Login Credentials

### Admin Login (`/admin/signin`)
```
Email: admin@example.com
Password: test
```

### User Login (`/signin`)
```
Email: user@example.com
Password: test

Email: testuser@example.com  
Password: test

Email: aqilkediri@example.com
Password: test
```

## 📋 API Routes

### Admin Routes
- `GET /admin` - Admin dashboard
- `GET /admin/signin` - Admin login page
- `POST /admin/signin` - Admin login process
- `GET /admin/signout` - Admin logout
- `GET /admin/users/view` - User management
- `GET /admin/books` - Book management
- `GET /admin/books/:id` - Book detail view

### User Routes
- `GET /` - Home redirect
- `GET /signin` - User login page
- `POST /signin` - User login process
- `GET /signup` - User registration page
- `POST /signup` - User registration process
- `GET /home` - User dashboard
- `GET /profile` - User profile
- `GET /signout` - User logout

### Book Routes
- `GET /books` - Book listing
- `GET /books/:id` - Book detail

## 🗄️ Database Schema

### Users Table
```sql
- id (INTEGER, PRIMARY KEY)
- name (STRING, NOT NULL)
- email (STRING, UNIQUE, NOT NULL) 
- password (STRING, NOT NULL)
- bio (TEXT, NULLABLE)
- createdAt (DATE)
- updatedAt (DATE)
```

### Admin Table
```sql
- id (INTEGER, PRIMARY KEY)
- email (STRING, UNIQUE, NOT NULL)
- password (STRING, NOT NULL)
- createdAt (DATE)
- updatedAt (DATE)
```

### Books Table
```sql
- id (INTEGER, PRIMARY KEY)
- title (STRING, NOT NULL)
- author (STRING, NOT NULL)
- isbn (STRING, UNIQUE, NOT NULL)
- available (BOOLEAN, DEFAULT true)
- createdAt (DATE)
- updatedAt (DATE)
```

### Borrow Table
```sql
- id (INTEGER, PRIMARY KEY)
- userId (INTEGER, FOREIGN KEY)
- bookId (INTEGER, FOREIGN KEY)
- borrowDate (DATE, DEFAULT NOW)
- returnDate (DATE, NULLABLE)
- createdAt (DATE)
- updatedAt (DATE)
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs dengan salt rounds 12
- **Session Management**: Secure session configuration
- **Authentication Middleware**: Route protection
- **SQL Injection Prevention**: Sequelize ORM parameterized queries
- **XSS Prevention**: EJS template escaping

## 🔄 Migration dari Flask

Sistem ini dikonversi dari Flask (Python) dengan mempertahankan:
- ✅ Same database schema dan data structure
- ✅ Same authentication flow dan session management  
- ✅ Same UI/UX dan template structure
- ✅ Same route naming convention
- ✅ Same security practices
- ✅ Same default credentials (admin@example.com/test)

### Key Differences:
- **Framework**: Flask → Express.js
- **Language**: Python → Node.js
- **ORM**: SQLAlchemy → Sequelize
- **Template**: Jinja2 → EJS
- **Password**: werkzeug.security → bcryptjs

## 🚀 Development Commands

```bash
# Install dependencies
npm install

# Initialize/reset database dengan sample data
npm run init-db

# Start development server (auto-reload)
npm run dev

# Start production server
npm start
```

## 📝 Notes

1. **Session Configuration**: 7 hari session lifetime (sama dengan Flask app)
2. **Database**: SQLite untuk kemudahan development 
3. **Password Security**: bcrypt dengan 12 salt rounds
4. **Time Display**: Moment.js untuk "time ago" format
5. **Bootstrap UI**: Responsive design dengan Bootstrap 5

## 🐛 Troubleshooting

### Database Issues
```bash
# Reset database
npm run init-db
```

### Permission Issues
```bash
# Make sure to have write permission for library.db
chmod 666 library.db
```

### Port Issues
```bash
# Change PORT in app.js or use environment variable
PORT=3001 npm start
```

## 📞 Support

Jika ada pertanyaan atau masalah, silakan buat issue atau hubungi developer.

---

🎉 **Library Management System Express.js** - Converted from Flask with ❤️
