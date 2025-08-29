@echo off
echo 🚀 LIBRARY EXPRESS SECURE STARTUP SCRIPT
echo.

echo 📁 Setting up environment...
cd /d "d:\POLTEK SSN\SEMESTER 6\SSDLC\paper\library_express"

echo 🔍 Current directory: %CD%

echo.
echo 🧪 Running security tests...
node test_security.js

echo.
echo 🔧 Starting secure Express.js server...
echo 📱 Server will be available at: http://localhost:3000
echo 🔐 Admin login: http://localhost:3000/admin/signin
echo.

node app_secure_v2.js

pause
