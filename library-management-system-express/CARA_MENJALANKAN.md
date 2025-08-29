# 🚀 CARA MENJALANKAN APLIKASI EXPRESS.JS LIBRARY MANAGEMENT

## ✅ STATUS APLIKASI SAAT INI
- **Server**: ✅ BERJALAN di http://localhost:3000
- **Database**: ✅ TERHUBUNG ke MySQL
- **User Login**: ✅ BERHASIL DIPERBAIKI
- **SQL Injection Protection**: ✅ AKTIF

---

## 🔐 INFORMASI LOGIN YANG SUDAH DIPERBAIKI

### User: `aqilkediri@example.com`
- **Email**: `aqilkediri@example.com`
- **Password**: `test`
- **Status**: ✅ Password sudah di-upgrade ke bcrypt
- **Test Login**: ✅ BERHASIL

---

## 🛠️ LANGKAH-LANGKAH MENJALANKAN APLIKASI

### 1. **Masuk ke Direktori Aplikasi**
```bash
cd "d:\POLTEK SSN\SEMESTER 6\SSDLC\paper\library-management-system-express"
```

### 2. **Install Dependencies (Jika Belum)**
```bash
npm install
```

### 3. **Cek Koneksi Database**
```bash
node init-db.js
```
Expected Output:
```
✅ Database connected successfully
📊 Checking database tables...
✅ Users table: 593 records
✅ Books table: 2 records
✅ Admin table: 1 records
✅ Reserve table: 2 records
🎉 Database initialization successful!
```

### 4. **Test SQL Injection Protection**
```bash
npm test
# atau
node test/sql-injection-test.js
```

### 5. **Jalankan Server**
```bash
npm start
# atau
node app.js
```

Server akan berjalan di: **http://localhost:3000**

---

## 🌐 CARA MENGGUNAKAN APLIKASI

### **A. Akses Aplikasi**
1. Buka browser
2. Kunjungi: **http://localhost:3000**
3. Halaman home akan muncul dengan search bar

### **B. Login User**
1. Klik **"Sign In"** di navigation
2. Masukkan kredensial:
   - **Email**: `aqilkediri@example.com`
   - **Password**: `test`
3. Klik **"Sign In"**
4. ✅ Login berhasil, redirect ke dashboard

### **C. Fitur Setelah Login**
- **Profile Management**: Update nama, email, bio
- **Book Browsing**: Lihat semua buku tersedia
- **Book Reservation**: Reserve buku yang tersedia
- **Search Books**: Cari buku berdasarkan nama/author
- **Return Books**: Return buku yang sudah dipinjam

### **D. Admin Access**
1. Kunjungi: **http://localhost:3000/admin/signin**
2. Login dengan kredensial admin (check database)
3. Akses: Users management, Books management

---

## 🧪 TESTING & VALIDASI

### **Test Login Functionality**
```bash
node test-specific-login.js
```

### **Test SQL Injection Protection**
```bash
node test/sql-injection-test.js
```

### **Check User Database Status**
```bash
node check-users.js
```

### **Update Password User Lain (Jika Diperlukan)**
```bash
node check-users.js "email@example.com" "new_password"
```

---

## 🔧 TROUBLESHOOTING

### **Jika Login Gagal untuk User Lain:**
1. Cek format password lama:
   ```bash
   node check-users.js
   ```

2. Update password ke bcrypt:
   ```bash
   node check-users.js "email@example.com" "password_yang_benar"
   ```

### **Jika Database Connection Error:**
1. Cek MySQL service berjalan
2. Cek file `.env` configuration:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=lms
   ```

### **Jika Port 3000 Sudah Digunakan:**
1. Ubah PORT di `.env`:
   ```env
   PORT=3001
   ```

---

## 📊 MONITORING & LOGS

### **Real-time Server Logs**
Server akan menampilkan:
- Request logs (Morgan)
- Database queries (jika error)
- Authentication attempts
- Security events

### **Example Log Output:**
```
Server running on http://localhost:3000
Environment: development
::1 - - [21/Aug/2025:07:19:53 +0000] "GET / HTTP/1.1" 200 1991
::1 - - [21/Aug/2025:07:20:01 +0000] "POST /signin HTTP/1.1" 302 -
🔄 Password upgraded to bcrypt for user: hamza@gmail.com
```

---

## 🎯 TESTING SCENARIO YANG BERHASIL

### ✅ **User Authentication Test**
- Login dengan `aqilkediri@example.com` / `test` ✅ BERHASIL
- Automatic password upgrade dari old hash ke bcrypt ✅ BERHASIL
- Session management ✅ BERHASIL

### ✅ **SQL Injection Protection Test**
- Basic injection (`' OR '1'='1' --`) ✅ BLOCKED
- UNION SELECT injection ✅ BLOCKED
- ID parameter injection ✅ BLOCKED
- Search injection ✅ BLOCKED

### ✅ **Functionality Test**
- Book browsing ✅ BERHASIL
- Book search ✅ BERHASIL
- User registration ✅ BERHASIL
- Profile management ✅ BERHASIL

---

## 🏆 APLIKASI SIAP DIGUNAKAN!

**Status**: ✅ **FULLY FUNCTIONAL**

**Kredensial Login yang Valid:**
- **Email**: `aqilkediri@example.com`
- **Password**: `test`

**URL Akses**: http://localhost:3000

**Security**: ✅ **SQL Injection Protected dengan Parameterized Queries**

---

*Aplikasi Express.js Library Management System dengan SQL Injection Protection sudah siap digunakan!* 🎉
