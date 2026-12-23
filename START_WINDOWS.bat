@echo off
echo =========================================
echo University Resource Management System
echo Windows Startup Script
echo =========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo ✅ Node.js and Python are installed
echo.

REM Check if we're in the right directory
if not exist "backend\server.js" (
    echo ❌ ERROR: Please run this script from the gestion-ressource-communs folder
    echo The folder should contain a 'backend' subfolder with server.js
    pause
    exit /b 1
)

echo 📁 Correct project directory detected
echo.

REM Start MongoDB if not already running
netstat -an | findstr ":27017" | findstr "LISTENING" >nul 2>&1
if %errorlevel% neq 0 (
    echo 📦 Starting MongoDB...
    if not exist "backend\mongodb-data" mkdir "backend\mongodb-data"
    set "MONGOD_PATH=C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
    if not exist "%MONGOD_PATH%" set "MONGOD_PATH=C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
    start "MongoDB" cmd /k ""%MONGOD_PATH%" --dbpath "%CD%\backend\mongodb-data" --port 27017 --bind_ip 127.0.0.1"
    timeout /t 3 /nobreak >nul
    echo ✅ MongoDB started
) else (
    echo ✅ MongoDB already running
)
echo.

REM Install backend dependencies if needed
if not exist "backend\node_modules" (
    echo 📦 Installing backend dependencies...
    cd backend
    npm install
    cd ..
    echo ✅ Dependencies installed
    echo.
)

REM Create .env file if it doesn't exist
if not exist "backend\.env" (
    echo 🔧 Creating default .env configuration...
    echo MONGODB_URI=mongodb://localhost:27017/gestion-ressources > backend\.env
    echo JWT_SECRET=university-resource-management-secret-key >> backend\.env
    echo NODE_ENV=development >> backend\.env
    echo PORT=8080 >> backend\.env
    echo ✅ Configuration file created
    echo.
)

echo 🚀 Starting the application...
echo.
echo This will open 2 Command Prompt windows:
echo   - Backend Server (port 8080)
echo   - Frontend Server (port 3002)
echo.
echo After both servers start, open your browser to:
echo   👉 http://localhost:3002/login.html
echo.
echo Default admin login:
echo   📧 Email: admin@university.ma
REM Note: run "node seed-data.js" in backend folder for default accounts
echo   🔑 Password: admin123
echo.

pause

REM Start backend server in new window
echo Starting backend server...
start "Backend Server" cmd /k "cd backend && npm start"

REM Wait a moment
timeout /t 3 /nobreak >nul

REM Start frontend server in new window
echo Starting frontend server...
start "Frontend Server" cmd /k "cd front && python -m http.server 3002"

REM Wait a moment
timeout /t 3 /nobreak >nul

echo.
echo ✅ Both servers should be starting...
echo.
echo 🌐 Open your browser to: http://localhost:3002/login.html
echo.
echo To stop the servers: Close both Command Prompt windows
echo or press Ctrl+C in each window
echo.

pause
