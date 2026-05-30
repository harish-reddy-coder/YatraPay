# 🚀 YatraPay - Deployment Checklist

## ✅ Pre-Deployment Setup

### System Requirements
- [ ] Windows 10/11 or Linux/Mac
- [ ] 8GB RAM minimum (16GB recommended)
- [ ] 10GB free disk space
- [ ] Internet connection

### Software Installation
- [ ] Node.js 20 LTS installed
  - Verify: `node --version` (should show v20.x.x)
  - Download: https://nodejs.org/
  
- [ ] npm installed
  - Verify: `npm --version`
  - Comes with Node.js
  
- [ ] Docker Desktop installed and running
  - Verify: `docker --version`
  - Verify: `docker compose version`
  - Download: https://www.docker.com/products/docker-desktop/
  
- [ ] Git installed (optional, for version control)
  - Verify: `git --version`
  - Download: https://git-scm.com/

---

## 📋 Deployment Steps

### Step 1: Verify Installation
```powershell
# Check Node.js
node --version

# Check npm
npm --version

# Check Docker
docker --version
docker compose version

# Check Docker is running
docker ps
```

**Expected Output:**
- Node: v20.x.x
- npm: 10.x.x
- Docker: 24.x.x or higher
- Docker Compose: v2.x.x
- docker ps: List of running containers (or empty)

---

### Step 2: Start Docker Services

```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
docker compose up -d
```

**Wait 30 seconds** for services to initialize.

**Verify:**
```powershell
docker ps
```

Should show 3 containers running:
- yatrapay-postgres
- yatrapay-redis
- yatrapay-kafka

---

### Step 3: Install Backend Dependencies

Open a new terminal:

```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT\backend"
npm install
```

**Expected:**
- Installation takes 2-5 minutes
- No error messages
- `node_modules` folder created

---

### Step 4: Start Backend Server

In the same backend terminal:

```powershell
npm run start:dev
```

**Expected Output:**
```
[Nest] Nest application successfully started
🚀 YatraPay Backend is running on: http://localhost:3000
📡 WebSocket server is ready
```

**Keep this terminal open.**

---

### Step 5: Install Frontend Dependencies

Open a new terminal:

```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT\frontend"
npm install
```

**Expected:**
- Installation takes 2-5 minutes
- No error messages
- `node_modules` folder created

---

### Step 6: Start Frontend Server

In the same frontend terminal:

```powershell
npm run dev
```

**Expected Output:**
```
- ready started server on 0.0.0.0:3001
- Local: http://localhost:3001
- Network: http://192.168.x.x:3001
```

**Keep this terminal open.**

---

### Step 7: Access Application

1. Open browser (Chrome/Edge recommended)
2. Navigate to: **http://localhost:3001**
3. You should see YatraPay landing page

---

## ✅ Verification Checklist

### Backend Verification
- [ ] Backend running on http://localhost:3000
- [ ] No error messages in backend terminal
- [ ] Database connection successful (check logs)
- [ ] Redis connection successful (check logs)

Test API:
```powershell
# In a new terminal
curl http://localhost:3000
```

### Frontend Verification
- [ ] Frontend running on http://localhost:3001
- [ ] Landing page loads correctly
- [ ] No console errors (Press F12 → Console tab)
- [ ] Can navigate to login/register pages

### Docker Services Verification
```powershell
# Check all containers are running
docker ps

# Check PostgreSQL logs
docker logs yatrapay-postgres

# Check Redis logs
docker logs yatrapay-redis

# Should see no error messages
```

---

## 🎯 Test the Application

### 1. Register a User
1. Go to http://localhost:3001
2. Click "Get Started" or "Register"
3. Fill in:
   - Full Name: Test User
   - Email: test@yatrapay.com
   - Phone: +919876543210
   - Password: Test@123
4. Click "Create Account"

**Expected:**
- Successful registration
- Redirect to dashboard
- See user stats (wallet, trust score, etc.)

### 2. Test Dashboard
- [ ] Dashboard loads at http://localhost:3001/dashboard
- [ ] User stats visible
- [ ] "Post Travel Route" button works
- [ ] "Send Parcel" button works
- [ ] No console errors

### 3. Test Real-time Connection
- [ ] Check browser console: "WebSocket connected"
- [ ] No WebSocket errors

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"
**Solution:**
1. Check Docker is running: `docker ps`
2. Restart PostgreSQL: `docker restart yatrapay-postgres`
3. Check backend .env file has correct DATABASE_HOST

### Issue: "Port 3000 already in use"
**Solution:**
1. Find process: `netstat -ano | findstr :3000`
2. Kill process or change PORT in backend/.env

### Issue: "Port 3001 already in use"
**Solution:**
1. Find process: `netstat -ano | findstr :3001`
2. Kill process or change port in frontend/package.json

### Issue: "npm install fails"
**Solution:**
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm cache clean --force`
4. Run `npm install` again

### Issue: "Docker containers not starting"
**Solution:**
1. Check Docker Desktop is running
2. Restart Docker Desktop
3. Run: `docker compose down -v`
4. Run: `docker compose up -d`

### Issue: "Frontend shows blank page"
**Solution:**
1. Check browser console (F12)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Restart frontend server
4. Check API connection to backend

---

## 📊 Expected Behavior

### Successful Deployment Indicators

✅ **3 terminals running:**
1. Backend: `npm run start:dev`
2. Frontend: `npm run dev`
3. Docker: `docker compose up -d`

✅ **3 Docker containers:**
- yatrapay-postgres (port 5432)
- yatrapay-redis (port 6379)
- yatrapay-kafka (port 9092)

✅ **2 web servers:**
- Backend API: http://localhost:3000
- Frontend App: http://localhost:3001

✅ **No errors in:**
- Backend terminal
- Frontend terminal
- Browser console

---

## 🛑 Stop Services

### Stop Backend & Frontend
- Press `Ctrl + C` in each terminal

### Stop Docker Services
```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
docker compose down
```

### Stop All (Complete Shutdown)
```powershell
# Stop backend/frontend (Ctrl+C in terminals)
# Then stop Docker
docker compose down -v  # -v removes volumes (reset database)
```

---

## 🔄 Restart Services

### Quick Restart
```powershell
# Terminal 1
docker compose up -d

# Terminal 2
cd backend
npm run start:dev

# Terminal 3
cd frontend
npm run dev
```

---

## 📝 Deployment Log

**Date:** _______________
**Deployed By:** _______________

- [ ] System requirements met
- [ ] Software installed
- [ ] Docker services started
- [ ] Backend running
- [ ] Frontend running
- [ ] Application tested
- [ ] User registered successfully

**Notes:**
_______________________________________
_______________________________________
_______________________________________

---

## 🎉 Success!

If all checkboxes are ticked, you have successfully deployed YatraPay locally!

**Next Steps:**
1. Explore the application
2. Test posting travel routes
3. Test sending parcels
4. Review the code in VS Code
5. Check README.md for API documentation

---

## 📞 Support Resources

- **README.md** - Full documentation
- **QUICKSTART.md** - Quick setup guide
- **SETUP-REQUIREMENTS.md** - Installation help
- **PROJECT-SUMMARY.md** - Project overview

---

**🚀 YatraPay is Ready!**

Access: http://localhost:3001
