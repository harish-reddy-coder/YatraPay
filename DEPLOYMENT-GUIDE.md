# 🚀 YatraPay Deployment Guide

Complete step-by-step guide for deploying YatraPay to free-tier cloud services.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Deployment (Render)](#backend-deployment-render)
3. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
4. [Database Setup (Supabase)](#database-setup-supabase)
5. [Redis Cache (Upstash)](#redis-cache-upstash)
6. [File Storage (Cloudinary)](#file-storage-cloudinary)
7. [Payments (Razorpay)](#payments-razorpay)
8. [Maps (Mapbox)](#maps-mapbox)
9. [GitHub Integration](#github-integration)
10. [Monitoring & Troubleshooting](#monitoring--troubleshooting)

---

## Prerequisites

### Required Accounts
- GitHub (for source control & CI/CD)
- Render (backend hosting) - https://render.com
- Vercel (frontend hosting) - https://vercel.com
- Supabase (PostgreSQL database) - https://supabase.com
- Upstash (Redis cache) - https://upstash.com
- Cloudinary (file storage) - https://cloudinary.com
- Razorpay (payments) - https://razorpay.com
- Mapbox (maps & routing) - https://mapbox.com

### Local Setup
```bash
# Install Node.js 20 or higher
node --version  # Should be v20.x or higher

# Install Docker (for local testing)
docker --version

# Clone the repository
git clone https://github.com/your-username/yatrapay.git
cd yatrapay

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

## Database Setup (Supabase)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose your organization and project name: `yatrapay`
4. Set a strong database password (save it!)
5. Select region closest to your target users
6. Click "Create new project" (takes 1-2 minutes)

### Step 2: Get Connection Details
1. Go to Project Settings → Database
2. Copy the connection string (PostgreSQL)
3. Note: Host, Port (5432), Username (postgres), Password

### Step 3: Create Database Tables
```bash
# In your local machine, set environment variables
export DATABASE_URL="postgresql://postgres:PASSWORD@HOST:5432/postgres?sslmode=require"

# Run migrations
cd backend
npm run migration:run
```

### Step 4: Configure for Production
Update your Supabase project settings:
- Go to Settings → Database → Connection Pooling
- Enable "PgBouncer" for connection pooling (recommended for serverless)

---

## Redis Cache Setup (Upstash)

### Step 1: Create Upstash Database
1. Go to [upstash.com](https://upstash.com)
2. Click "Create Database"
3. Choose "Redis" database
4. Select region and database name: `yatrapay`
5. Copy the connection details:
   - **UPSTASH_REDIS_REST_URL**
   - **UPSTASH_REDIS_REST_TOKEN**

### Step 2: Enable Geo Commands
In Upstash console:
1. Go to Details tab
2. Verify "GEO" commands are available

### Step 3: Test Connection
```bash
# Test Redis connection
redis-cli -h your-upstash-host -p 6379 -a your-token PING
```

---

## Backend Deployment (Render)

### Step 1: Connect GitHub Repository
1. Go to [render.com](https://render.com)
2. Sign up and click "Dashboard"
3. Click "New" → "Web Service"
4. Select "GitHub" and authorize Render to access your repos
5. Select your `yatrapay` repository

### Step 2: Configure Web Service
```
Service Details:
- Name: yatrapay-backend
- Environment: Node
- Build Command: cd backend && npm install && npm run build
- Start Command: cd backend && npm run start:prod
- Instance Type: Free tier (0.5 CPU, 512 MB RAM)
- Plan: Free
```

### Step 3: Add Environment Variables
In Render dashboard, go to Environment → Add Environment Variable:

```
NODE_ENV = production
PORT = 3000
JWT_SECRET = <generate-random-32-char-string>
DATABASE_HOST = <your-supabase-host>
DATABASE_PORT = 5432
DATABASE_USERNAME = postgres
DATABASE_PASSWORD = <your-supabase-password>
DATABASE_NAME = postgres
DATABASE_SSL = true
REDIS_HOST = <your-upstash-host>
REDIS_PORT = 6379
REDIS_PASSWORD = <your-upstash-token>
RAZORPAY_KEY_ID = <your-razorpay-key>
RAZORPAY_KEY_SECRET = <your-razorpay-secret>
CLOUDINARY_NAME = <your-cloudinary-name>
CLOUDINARY_API_KEY = <your-cloudinary-key>
CLOUDINARY_API_SECRET = <your-cloudinary-secret>
MAPBOX_ACCESS_TOKEN = <your-mapbox-token>
FRONTEND_URL = https://yatrapay.vercel.app
WS_CORS_ORIGIN = https://yatrapay.vercel.app
```

### Step 4: Deploy
1. Click "Deploy" button
2. Wait for build (2-5 minutes)
3. Once deployed, you'll get a URL like: `https://yatrapay-backend.onrender.com`

### Step 5: Verify Deployment
```bash
# Test health endpoint
curl https://yatrapay-backend.onrender.com/health

# Expected response:
# {"status":"ok","timestamp":"2024-01-20T10:30:00.000Z","uptime":123.45}
```

---

## Frontend Deployment (Vercel)

### Step 1: Connect to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js

### Step 2: Configure Project
```
Project Settings:
- Framework: Next.js
- Build Command: cd frontend && npm run build
- Output Directory: frontend/.next
- Install Command: npm install
- Root Directory: .
```

### Step 3: Add Environment Variables
In Vercel dashboard, go to Settings → Environment Variables:

```
NEXT_PUBLIC_API_URL = https://yatrapay-backend.onrender.com
NEXT_PUBLIC_WS_URL = https://yatrapay-backend.onrender.com
NEXT_PUBLIC_MAPBOX_TOKEN = <your-mapbox-token>
NEXT_PUBLIC_RAZORPAY_KEY_ID = <your-razorpay-key>
NEXT_PUBLIC_APP_ENV = production
```

### Step 4: Deploy
1. Click "Deploy" button
2. Wait for build (2-3 minutes)
3. Once deployed, you'll get a URL like: `https://yatrapay.vercel.app`

### Step 5: Update Backend CORS
Go back to Render dashboard and update:
```
FRONTEND_URL = https://yatrapay.vercel.app
WS_CORS_ORIGIN = https://yatrapay.vercel.app
```

---

## File Storage (Cloudinary)

### Step 1: Create Cloudinary Account
1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up and verify email
3. Go to Dashboard
4. Copy your credentials:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

### Step 2: Add to Backend Environment
```
CLOUDINARY_NAME = your-cloud-name
CLOUDINARY_API_KEY = your-api-key
CLOUDINARY_API_SECRET = your-api-secret
```

### Step 3: Test Integration
```bash
# The backend will use Cloudinary for parcel images
# Verify by uploading a test image through the API
```

---

## Payments Integration (Razorpay)

### Step 1: Create Razorpay Account
1. Go to [razorpay.com](https://razorpay.com)
2. Sign up and verify KYC
3. Go to Settings → API Keys
4. Copy your keys:
   - **Key ID** (starts with `rzp_test_`)
   - **Key Secret**

### Step 2: Configure Webhook
1. Go to Settings → Webhooks
2. Add new webhook:
   - **URL**: `https://yatrapay-backend.onrender.com/payments/webhook`
   - **Events**: `payment.authorized`, `payment.failed`
   - **Active**: Yes

### Step 3: Add to Backend Environment
```
RAZORPAY_KEY_ID = rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET = xxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET = whsec_xxxxxxxxxxxx
```

### Step 4: Add to Frontend Environment
```
NEXT_PUBLIC_RAZORPAY_KEY_ID = rzp_test_xxxxxxxxxxxx
```

---

## Maps Integration (Mapbox)

### Step 1: Create Mapbox Account
1. Go to [mapbox.com](https://mapbox.com)
2. Sign up and verify email
3. Go to Account → Tokens
4. Create a new token or copy existing public token
5. Token starts with `pk.`

### Step 2: Add to Environment
```
Backend:
MAPBOX_ACCESS_TOKEN = pk.eyJ1IjoieWF0cmFwYXkiLCJhIjoiY2xzY...

Frontend:
NEXT_PUBLIC_MAPBOX_TOKEN = pk.eyJ1IjoieWF0cmFwYXkiLCJhIjoiY2xzY...
```

---

## GitHub Integration

### Step 1: Push Code to GitHub
```bash
# Add remote repository
git remote add origin https://github.com/your-username/yatrapay.git

# Push code
git branch -M main
git push -u origin main
```

### Step 2: Enable GitHub Actions
1. Go to your GitHub repository
2. Click "Actions" tab
3. Authorize GitHub Actions
4. Workflows will automatically run on each push to `main`

### Step 3: Monitor Deployments
- Backend deploys automatically to Render on `main` push
- Frontend deploys automatically to Vercel on `main` push
- GitHub Actions runs tests and security scans

---

## Local Development

### Run Everything Locally
```bash
# Terminal 1: Start PostgreSQL and Redis
docker-compose up

# Terminal 2: Start Backend
cd backend
npm install
cp .env.example .env
npm run start:dev

# Terminal 3: Start Frontend
cd frontend
npm install
cp .env.example .env
NEXT_PUBLIC_API_URL=http://localhost:3000 npm run dev
```

### Access Locally
- Frontend: http://localhost:3001
- Backend: http://localhost:3000
- Database: localhost:5432

---

## Monitoring & Troubleshooting

### Check Backend Logs
```bash
# Render
go to Dashboard → yatrapay-backend → Logs

# Or via CLI
renderctl logs yatrapay-backend
```

### Check Frontend Logs
```bash
# Vercel
go to Dashboard → yatrapay → Deployments → Logs
```

### Common Issues

**"Cannot connect to database"**
- Verify DATABASE_HOST is correct
- Check DATABASE_SSL=true for Supabase
- Ensure IP whitelist includes Render's IPs

**"Redis connection timeout"**
- Verify REDIS_HOST and password
- Check Upstash database is running
- Test connection: `redis-cli -h <host> PING`

**"CORS errors on frontend"**
- Update FRONTEND_URL in backend environment
- Verify WS_CORS_ORIGIN is set correctly
- Clear browser cache

**"Out of memory on Render"**
- Free tier has 512 MB RAM
- Optimize database queries
- Use Redis for caching
- Consider upgrading to paid plan

### Performance Tips
1. Enable Redis caching for route queries
2. Use Upstash connection pooling
3. Optimize Mapbox requests
4. Implement pagination for API responses
5. Use Cloudinary for image optimization

---

## Post-Deployment Checklist

- [ ] Frontend accessible at vercel.app URL
- [ ] Backend accessible at onrender.com URL
- [ ] Health check passing: `/health`
- [ ] User registration works
- [ ] Login and JWT token generation works
- [ ] Travel routes can be created
- [ ] Parcels can be created
- [ ] Parcel matching works (check Redis)
- [ ] Mapbox maps render correctly
- [ ] Razorpay payment flow works
- [ ] Cloudinary image uploads work
- [ ] WebSocket connections work
- [ ] All environment variables set correctly
- [ ] GitHub Actions workflows passing
- [ ] Logs accessible and monitored

---

## Scaling Beyond Free Tier

When you're ready to scale:

1. **Backend**: Upgrade Render to paid tier (auto-scaling)
2. **Database**: Upgrade Supabase for more connections
3. **Redis**: Upgrade Upstash plan for more operations
4. **Frontend**: Vercel Pro for advanced features
5. **CDN**: Add CloudFlare for caching
6. **Monitoring**: Add DataDog or New Relic

---

## Security Reminders

1. ✅ Never commit `.env` files
2. ✅ Rotate API keys regularly
3. ✅ Enable 2FA on all cloud accounts
4. ✅ Use strong database passwords
5. ✅ Enable HTTPS everywhere
6. ✅ Rate limit API endpoints
7. ✅ Validate all user inputs
8. ✅ Use helmet middleware for security headers
9. ✅ Monitor for suspicious activity
10. ✅ Keep dependencies updated

---

## Support & Documentation

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Upstash Documentation](https://upstash.com/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Last Updated**: January 2024
**Deployment Version**: 1.0.0
