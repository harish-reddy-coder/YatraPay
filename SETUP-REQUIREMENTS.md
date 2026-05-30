# ⚠️ IMPORTANT: System Requirements Not Met

Your system is missing required software. Please install the following:

## 📦 Required Software

### 1. Node.js (REQUIRED)
**Status:** ❌ Not Installed

**Download & Install:**
1. Visit: https://nodejs.org/
2. Download: **Node.js 20 LTS** (Windows Installer .msi)
3. Run installer with default options
4. Restart your computer
5. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### 2. Docker Desktop (REQUIRED for databases)
**Status:** ❌ Not Installed

**Download & Install:**
1. Visit: https://www.docker.com/products/docker-desktop/
2. Download: **Docker Desktop for Windows**
3. Run installer
4. Start Docker Desktop from Start Menu
5. Wait for "Docker Desktop is running" notification
6. Verify installation:
   ```cmd
   docker --version
   docker compose version
   ```

---

## 🚀 After Installing Requirements

### Step 1: Restart Computer
This ensures all PATH variables are updated.

### Step 2: Start Docker Desktop
- Open Docker Desktop from Start Menu
- Wait for it to fully start (green icon in system tray)

### Step 3: Run Deployment Script

**Option A: PowerShell (Recommended)**
```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\deploy-local.ps1
```

**Option B: Command Prompt**
```cmd
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
scripts\deploy-local.bat
```

**Option C: Manual Setup**
```cmd
# 1. Start Docker services
docker compose up -d

# 2. Setup Backend (new terminal)
cd backend
npm install
npm run start:dev

# 3. Setup Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## 📋 Installation Checklist

- [ ] Node.js 20 LTS installed
- [ ] npm command works in terminal
- [ ] Docker Desktop installed
- [ ] Docker Desktop is running
- [ ] Computer restarted
- [ ] Can run: `docker --version`
- [ ] Can run: `node --version`

Once all items are checked, run the deployment script!

---

## 🎯 Expected Results

After successful setup:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

---

## 💡 Alternative: Online Demo

If you prefer not to install locally, you can:
1. Deploy backend to Heroku/Railway
2. Deploy frontend to Vercel
3. Use managed databases (Supabase, ElephantSQL)

See README.md for cloud deployment instructions.

---

## 🆘 Need Help?

Common issues:
1. **"npm not found"** → Node.js not installed or not in PATH
2. **"docker not found"** → Docker Desktop not installed or not running
3. **Port already in use** → Close other apps using ports 3000, 3001, 5432, 6379

---

**Project Status:** Ready for deployment once requirements are installed.
