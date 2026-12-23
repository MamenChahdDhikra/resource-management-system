# 🎯 University Resource Management System - Windows Setup Guide

## 📋 Complete Setup Instructions for Windows

This guide will help you set up and run the University Resource Management System on your Windows machine.

---

## 📦 Step 1: Download and Extract the Project

1. **Download the project files** (zip file from your friend)
2. **Extract** the zip file to a folder like `C:\Projects\gestion-ressource-communs`
3. **Open Command Prompt or PowerShell** as Administrator

---

## 🛠️ Step 2: Install Required Software

### Install Node.js

1. Go to https://nodejs.org/
2. Download the **LTS version** (recommended for most users)
3. Run the installer and follow the setup wizard
4. **Important**: Make sure to check "Add to PATH" during installation

### Install Python (for frontend server)

1. Go to https://www.python.org/downloads/
2. Download Python 3.8 or higher
3. **IMPORTANT**: During installation, check "Add Python to PATH"
4. Click "Install Now"

### Install MongoDB

**Option A - MongoDB Community Server (Recommended):**

1. Go to https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server for Windows
3. Run the installer
4. Choose "Complete" installation
5. Install as a Windows Service (default)
6. Install MongoDB Compass (optional GUI tool)

**Option B - MongoDB Atlas (Cloud - Easier):**

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a free cluster
4. Get your connection string
5. Skip local MongoDB installation

---

## 🚀 Step 3: Setup the Project

### Open Command Prompt

1. Press `Windows + R`
2. Type `cmd` and press Enter
3. Navigate to your project folder:

```cmd
cd C:\Projects\gestion-ressource-communs
```

### Install Backend Dependencies

```cmd
cd backend
npm install
```

### Install Root Dependencies (optional test tools)

```cmd
cd ..
npm install
```

---

## 🔧 Step 4: Configure the Database

### If using MongoDB Atlas (Cloud):

1. In the `backend` folder, create a file called `.env`
2. Add your MongoDB connection string:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gestion-ressources
JWT_SECRET=your-super-secret-key-here
NODE_ENV=development
PORT=8080
```

### If using Local MongoDB:

1. Make sure MongoDB service is running (should start automatically)
2. In the `backend` folder, create a file called `.env`
3. Add:

```
MONGODB_URI=mongodb://localhost:27017/gestion-ressources
JWT_SECRET=your-super-secret-key-here
NODE_ENV=development
PORT=8080
```

---

## 🎬 Step 5: Start the Application

### Start Backend Server

Open Command Prompt and run:

```cmd
cd C:\Projects\gestion-ressource-communs\backend
npm start
```

You should see:

```
🚀 Serveur démarré sur le port 8080
✅ MongoDB Connected
```

### Start Frontend Server

Open **another** Command Prompt window and run:

```cmd
cd C:\Projects\gestion-ressource-communs\front
python -m http.server 3002
```

You should see:

```
Serving HTTP on 0.0.0.0 port 3002 (http://0.0.0.0:3002/) ...
```

---

## 🌐 Step 6: Access the Application

Open your web browser and go to:

- **Main Application**: http://localhost:3002
- **Admin Login**: http://localhost:3002/login.html

### Default Login Credentials:

- **Email**: admin@test.com
- **Password**: admin123

---

## 🧪 Step 7: Test the System

### Test Backend API:

Open browser and go to: http://localhost:8080/api/health

You should see:

```json
{
  "success": true,
  "message": "Serveur de gestion des ressources actif"
}
```

### Test the Application:

1. Go to http://localhost:3002/login.html
2. Login with admin@test.com / admin123
3. Try creating a resource
4. Try making a reservation

---

## 🔧 Troubleshooting Common Issues

### Issue: "npm is not recognized"

**Solution**: Reinstall Node.js and make sure "Add to PATH" is checked

### Issue: "python is not recognized"

**Solution**: Reinstall Python and check "Add Python to PATH"

### Issue: MongoDB connection error

**Solutions**:

- Make sure MongoDB service is running
- Check your connection string in `.env`
- For Atlas: Check your network access and database user permissions

### Issue: Port already in use

**Solutions**:

- Close other applications using ports 8080 or 3002
- Or change ports in the configuration

### Issue: Cannot access localhost:3002

**Solution**: Try http://127.0.0.1:3002 instead

---

## 📁 Project Structure

```
gestion-ressource-communs/
├── backend/                 # Node.js API server
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── ...
├── front/                  # Frontend files
│   ├── index.html          # Main page
│   ├── login.html          # Login page
│   ├── admin-dashboard.html # Admin dashboard
│   └── ...
└── README.md              # This file
```

---

## 🎯 Quick Start Commands Summary

1. **Install software**: Node.js, Python, MongoDB
2. **Open 2 Command Prompt windows**
3. **Window 1 (Backend)**:
   ```cmd
   cd C:\Projects\gestion-ressource-communs\backend
   npm install
   npm start
   ```
4. **Window 2 (Frontend)**:
   ```cmd
   cd C:\Projects\gestion-ressource-communs\front
   python -m http.server 3002
   ```
5. **Open browser**: http://localhost:3002/login.html

---

## 📞 Need Help?

If you encounter any issues:

1. Check that all software is properly installed
2. Make sure both Command Prompt windows are running
3. Check the error messages in the Command Prompt
4. Contact your friend who sent you this project

---

## 🔄 To Stop the Application

1. In both Command Prompt windows, press `Ctrl + C`
2. Type `Y` when asked to terminate the process

---

**🎉 That's it! You should now have the University Resource Management System running on your Windows machine.**
