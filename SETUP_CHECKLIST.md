# ✅ Quick Setup Checklist for Windows

## Before You Start

- [ ] Extract the project files to a folder like `C:\Projects\gestion-ressource-communs`
- [ ] Make sure you have internet connection (for downloading software)

## Software Installation (One-time setup)

- [ ] **Install Node.js** from https://nodejs.org/ (Choose LTS version)
  - ⚠️ **IMPORTANT**: Check "Add to PATH" during installation
- [ ] **Install Python** from https://www.python.org/downloads/ (Version 3.8+)
  - ⚠️ **IMPORTANT**: Check "Add Python to PATH" during installation
- [ ] **Install MongoDB** (Choose one option):
  - Option A: Local MongoDB from https://www.mongodb.com/try/download/community
  - Option B: Create free MongoDB Atlas account at https://www.mongodb.com/cloud/atlas

## Easy Start Method 🎯

1. [ ] Open the project folder in File Explorer
2. [ ] **Double-click `START_WINDOWS.bat`**
3. [ ] Wait for 2 Command Prompt windows to open
4. [ ] Open browser and go to: **http://localhost:3002/login.html**
5. [ ] Login with: **admin@test.com** / **admin123**

## If Easy Start Doesn't Work 🔧

Follow the detailed guide in `WINDOWS_SETUP_GUIDE.md`

## Test the Application ✨

- [ ] Can you login successfully?
- [ ] Can you see the admin dashboard?
- [ ] Try creating a new resource (room or equipment)
- [ ] Try making a reservation as a student

## Default Login Accounts

- **Admin**: admin@test.com / admin123
- **Teacher**: teacher@test.com / teacher123
- **Student**: student@test.com / student123

## Common Issues & Solutions 🚨

### "npm is not recognized"

- ✅ Reinstall Node.js and check "Add to PATH"

### "python is not recognized"

- ✅ Reinstall Python and check "Add Python to PATH"

### Backend won't start

- ✅ Make sure MongoDB is running
- ✅ Check the `.env` file exists in backend folder

### Can't access localhost:3002

- ✅ Try http://127.0.0.1:3002 instead
- ✅ Make sure frontend server is running

## Need More Help? 📞

1. Check `WINDOWS_SETUP_GUIDE.md` for detailed instructions
2. Look at error messages in the Command Prompt windows
3. Contact your friend who sent you this project

---

**🎉 Once everything works, you'll have a full university resource management system running!**
