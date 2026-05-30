# 🚀 Quick Start Guide - YatraPay

## Prerequisites Installation

### 1. Install Docker Desktop (Required for databases)
- Download: https://www.docker.com/products/docker-desktop/
- Install and start Docker Desktop
- Verify: Open terminal and run `docker --version`

### 2. Install Node.js (Required)
- Download Node.js 20 LTS: https://nodejs.org/
- Verify: `node --version` (should be 20+)

### 3. Alternative: Manual Database Setup (Without Docker)

If you don't want to use Docker:

#### PostgreSQL
```bash
# Download PostgreSQL 15: https://www.postgresql.org/download/
# Create database:
psql -U postgres
CREATE DATABASE yatrapay;
CREATE USER yatrapay WITH PASSWORD 'yatrapay123';
GRANT ALL PRIVILEGES ON DATABASE yatrapay TO yatrapay;
```

#### Redis
```bash
# Download Redis: https://github.com/tporadowski/redis/releases
# Start Redis server
redis-server
```

---

## 🎯 Option 1: Automated Setup (Recommended)

### Windows (PowerShell)
```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
.\scripts\deploy-local.ps1
```

### Windows (Command Prompt)
```cmd
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
scripts\deploy-local.bat
```

---

## 🛠 Option 2: Manual Setup

### Step 1: Start Docker Services
```bash
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
docker compose up -d
```

Wait for services to start (30 seconds).

### Step 2: Setup Backend
```bash
cd backend

# Install dependencies
npm install

# Start backend server
npm run start:dev
```

Keep this terminal open. Backend runs on **http://localhost:3000**

### Step 3: Setup Frontend (New Terminal)
```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Keep this terminal open. Frontend runs on **http://localhost:3001**

---

## ✅ Verify Installation

1. Open browser: **http://localhost:3001**
2. You should see YatraPay landing page
3. Click "Get Started" to register
4. Check backend logs for database connection

---

## 🔧 Troubleshooting

### Error: "Cannot connect to database"
- Ensure Docker is running: `docker ps`
- Check PostgreSQL container: `docker logs yatrapay-postgres`
- Verify `.env` file in backend folder

### Error: "Port 3000 already in use"
- Stop other apps using port 3000
- Or change PORT in backend/.env

### Error: "npm install fails"
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

### Error: "Redis connection failed"
- Check Redis container: `docker logs yatrapay-redis`
- Verify REDIS_HOST in backend/.env

---

## 📊 Default Credentials

After registration, you can use:
- Email: test@yatrapay.com
- Password: Test@123

---

## 🎯 Next Steps

1. **Register an account** at http://localhost:3001/register
2. **Complete KYC** (for now, any data works in development)
3. **Post a travel route** from the dashboard
4. **Send a parcel** to test matching algorithm

---

## 🛑 Stop Services

### Docker
```bash
docker compose down
```

### Backend/Frontend
- Press `Ctrl + C` in each terminal

---

## 📱 Mobile App (Future)

Mobile app setup will be added in mobile/ folder with React Native.

---

## 💡 Development Tips

### View Logs
```bash
# Backend logs
cd backend
npm run start:dev

# Database logs
docker logs yatrapay-postgres -f

# Redis logs
docker logs yatrapay-redis -f
```

### Database Access
```bash
# Connect to PostgreSQL
docker exec -it yatrapay-postgres psql -U yatrapay -d yatrapay

# Connect to Redis
docker exec -it yatrapay-redis redis-cli
```

### Reset Database
```bash
# Stop containers
docker compose down -v

# Start fresh
docker compose up -d
```

---

## 🚀 Production Deployment

See main README.md for production deployment instructions.

---

**Need help?** Check logs in backend/frontend terminals or Docker logs.
