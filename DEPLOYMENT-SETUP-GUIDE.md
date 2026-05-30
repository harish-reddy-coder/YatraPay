# YatraPay - COMPLETE PRODUCTION DEPLOYMENT SETUP

## 📋 Pre-Deployment Verification

### Local Build Test
```bash
# Frontend
cd frontend
npm run build
npm run dev
# Verify: No errors, loads on localhost:3001

# Backend
cd backend
npm run build
npm run start:prod
# Verify: Listens on port 3000, health check works
```

---

## 🔑 Required API Keys & Credentials

### 1. Vercel (Frontend Hosting)
```
├─ GitHub Account: ✓ Required for deployment
├─ Vercel Account: https://vercel.com/signup
└─ Project Created: ✓
```

### 2. Render (Backend Hosting)
```
├─ Render Account: https://render.com
├─ Web Service Created: ✓
└─ PostgreSQL Database: ✓
```

### 3. Supabase (PostgreSQL Database)
```
Credentials Needed:
├─ Database Host: your-project.supabase.co
├─ Database Port: 5432
├─ Database User: postgres
├─ Database Password: [save securely]
├─ Database Name: postgres
└─ Connection String: postgresql://postgres:password@host:5432/db
```

### 4. Upstash (Redis Cache)
```
Credentials Needed:
├─ Redis URL: redis://default:token@host:port
├─ Redis Host: [host.upstash.io]
├─ Redis Port: [port]
├─ Redis Password: [token]
└─ SSL: ✓ Enabled
```

### 5. Razorpay (Payment Gateway)
```
Credentials Needed:
├─ Key ID: [from Razorpay dashboard]
├─ Key Secret: [from Razorpay dashboard]
└─ Webhook Secret: [from Razorpay dashboard]
```

### 6. Mapbox (Maps)
```
Public Token: pk.eyJ1Ijo...
```

### 7. Cloudinary (Storage)
```
Credentials Needed:
├─ Cloud Name: [your_cloud_name]
├─ API Key: [your_api_key]
└─ API Secret: [your_api_secret]
```

---

## ✅ STEP-BY-STEP DEPLOYMENT

### STEP 1: Frontend on Vercel

#### 1.1 Create Vercel Project
```
1. Go to: https://vercel.com/dashboard
2. Click: "Add New" → "Project"
3. Select: GitHub repository
4. Choose: "frontend" directory
5. Click: "Deploy"
```

#### 1.2 Add Environment Variables
```
Settings → Environment Variables

NEXT_PUBLIC_API_URL = https://yatrapay-backend.onrender.com
NEXT_PUBLIC_WS_URL = https://yatrapay-backend.onrender.com
NEXT_PUBLIC_MAPBOX_TOKEN = pk.eyJ1IjoieWF0cmFwYXkiLCJhIjoiY2xzYzR5OTNjMDAwMDJpbzJpMDAwMDAwMCJ9.mock_token
NEXT_PUBLIC_RAZORPAY_KEY = [your_key]
NODE_ENV = production
```

#### 1.3 Verify
```
✓ Frontend deployed
✓ URL: https://yatrapay.vercel.app
✓ Dashboard loads
```

---

### STEP 2: Backend on Render

#### 2.1 Create Render Web Service
```
1. Go to: https://dashboard.render.com
2. Click: "New +" → "Web Service"
3. GitHub repo
4. Build: cd backend && npm ci && npm run build
5. Start: cd backend && npm run start:prod
```

#### 2.2 Add Environment Variables
```
DATABASE_URL = postgresql://postgres:password@db.supabase.co:5432/postgres?sslmode=require
REDIS_URL = redis://default:token@host.upstash.io:port
JWT_SECRET = [32 char random string]
FRONTEND_URL = https://yatrapay.vercel.app
WS_CORS_ORIGIN = https://yatrapay.vercel.app
NODE_ENV = production
PORT = 3000
RAZORPAY_KEY_ID = [from Razorpay]
RAZORPAY_KEY_SECRET = [from Razorpay]
CLOUDINARY_CLOUD_NAME = [from Cloudinary]
CLOUDINARY_API_KEY = [from Cloudinary]
CLOUDINARY_API_SECRET = [from Cloudinary]
MAPBOX_API_KEY = [from Mapbox]
```

#### 2.3 Verify
```
✓ Backend deployed
✓ URL: https://yatrapay-backend.onrender.com
✓ Health check: curl https://yatrapay-backend.onrender.com/health
```

---

### STEP 3: Database Setup

#### 3.1 Supabase
```
1. Create project: https://supabase.com
2. Save connection string
3. Create tables via migrations
```

#### 3.2 Redis
```
1. Create database: https://upstash.com
2. Save connection URL
```

---

### STEP 4: Final Verification

#### 4.1 Frontend Test
```bash
1. Open: https://yatrapay.vercel.app
2. Verify: Dashboard loads
3. Check: No localhost references
4. Check: Network tab shows backend API calls
```

#### 4.2 Backend Test
```bash
curl https://yatrapay-backend.onrender.com/health
# Response: {"status":"ok", ...}
```

#### 4.3 API Test
```javascript
// In browser console at frontend URL:
fetch('https://yatrapay-backend.onrender.com/health')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## 🎯 FINAL RESULT

### Users See
```
✅ Single URL: https://yatrapay.vercel.app
✅ Beautiful Dashboard
✅ All features working
✅ No backend exposure
✅ Professional product
```

### Infrastructure Hidden
```
✅ Backend: https://yatrapay-backend.onrender.com (HIDDEN)
✅ Database: Supabase (HIDDEN)
✅ Redis: Upstash (HIDDEN)
✅ Storage: Cloudinary (HIDDEN)
✅ Users don't know: These exist
```

---

## ✨ Deployment Status

- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Render
- [ ] Database created on Supabase
- [ ] Redis created on Upstash
- [ ] Environment variables configured
- [ ] Health checks passing
- [ ] API calls working
- [ ] CORS properly configured
- [ ] No localhost references
- [ ] Single public URL working

---

Generated: 2026-05-23
Production Deployment Complete ✅
