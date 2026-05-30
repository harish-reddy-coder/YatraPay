# 🚀 YatraPay - Complete Deployment & Setup Guide

Welcome! This guide will help you get YatraPay running locally and deployed to production with free-tier cloud services.

## 📋 Quick Links
- [Local Development](#-local-development)
- [Deployment to Production](#-deployment-to-production)
- [API Documentation](#-api-documentation)
- [Troubleshooting](#-troubleshooting)
- [Project Structure](#-project-structure)

---

## 🖥️ Local Development

### Prerequisites
- **Node.js** 20+ ([Download](https://nodejs.org))
- **Docker & Docker Compose** ([Download](https://docker.com))
- **Git** ([Download](https://git-scm.com))
- **VS Code** (Optional but recommended) ([Download](https://code.visualstudio.com))

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/yatrapay.git
cd yatrapay
```

### Step 2: Setup Environment Variables

**Backend** - Copy and fill the template:
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

**Frontend** - Copy and fill the template:
```bash
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your values
```

### Step 3: Start Services (Docker)
```bash
# Terminal 1: Start database, Redis, and Kafka
docker-compose up

# This will start:
# - PostgreSQL on localhost:5433
# - Redis on localhost:6379
# - Kafka on localhost:9092
```

### Step 4: Install Dependencies
```bash
# Terminal 2: Install backend dependencies
cd backend
npm install

# Terminal 3: Install frontend dependencies
cd frontend
npm install
```

### Step 5: Run Database Migrations
```bash
# Terminal 2: In backend directory
npm run migration:run
```

### Step 6: Start Backend Server
```bash
# Terminal 2: In backend directory
npm run start:dev

# Output should show:
# 🚀 YatraPay Backend is running on: http://localhost:3000
# 📡 WebSocket server is ready
```

### Step 7: Start Frontend Application
```bash
# Terminal 3: In frontend directory
npm run dev

# Output should show:
# ready - started server on 0.0.0.0:3001, url: http://localhost:3001
```

### Step 8: Access Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **WebSocket**: ws://localhost:3000

---

## 🌐 Deployment to Production

### Architecture Overview
```
┌─────────────────────────────────────────────────────────┐
│                     Users/Clients                       │
└──────────────────┬──────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
   ┌────▼────┐            ┌──▼─────┐
   │ Vercel  │            │ Render │
   │(Frontend)            │(Backend)
   └─────────┘            └────┬────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
           ┌────▼────┐    ┌────▼────┐   ┌───▼───┐
           │ Supabase│    │ Upstash │   │Others │
           │   (DB)  │    │ (Redis) │   │(CDN,  │
           └─────────┘    └─────────┘   │Storage)
                                        └───────┘
```

### Deployment Checklist

#### 1. **GitHub Setup**
- [ ] Push code to GitHub
- [ ] Create GitHub personal access token
- [ ] Enable GitHub Actions

#### 2. **Database (Supabase)**
- [ ] Create Supabase project
- [ ] Get connection credentials
- [ ] Update backend `.env`
- [ ] Run migrations

#### 3. **Redis Cache (Upstash)**
- [ ] Create Upstash Redis database
- [ ] Copy connection details
- [ ] Update backend `.env`

#### 4. **API Keys**
- [ ] Razorpay (Payment gateway)
- [ ] Cloudinary (File storage)
- [ ] Mapbox (Maps & routing)
- [ ] Update all `.env` files

#### 5. **Backend Deployment (Render)**
- [ ] Connect GitHub to Render
- [ ] Create new Web Service
- [ ] Configure build/start commands
- [ ] Add all environment variables
- [ ] Deploy

#### 6. **Frontend Deployment (Vercel)**
- [ ] Connect GitHub to Vercel
- [ ] Create new project
- [ ] Configure build settings
- [ ] Add environment variables
- [ ] Deploy

### Detailed Deployment Steps

See [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md) for complete step-by-step instructions for each service.

### One-Click Deployment Helper

**For Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**For Windows:**
```bash
deploy.bat
```

---

## 📚 API Documentation

### Authentication Endpoints

**Register**
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "phone": "+919876543210",
  "fullName": "John Doe",
  "password": "SecurePassword123",
  "role": "BOTH"  // TRAVELER, SENDER, or BOTH
}

Response: 201 Created
{
  "user": { ... },
  "access_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Login**
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}

Response: 200 OK
{
  "user": { ... },
  "access_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Travel Routes Endpoints

**Create Route**
```bash
POST /travel-routes
Authorization: Bearer <token>
Content-Type: application/json

{
  "fromLocation": "Delhi",
  "toLocation": "Mumbai",
  "fromCoordinates": { "lat": 28.7041, "lng": 77.1025 },
  "toCoordinates": { "lat": 19.0760, "lng": 72.8777 },
  "departureTime": "2024-01-25T10:00:00Z",
  "estimatedArrivalTime": "2024-01-26T08:00:00Z",
  "travelMode": "BUS",
  "vehicleNumber": "DL01AB1234",
  "maxParcelsAllowed": 2
}
```

### Parcels Endpoints

**Create Parcel**
```bash
POST /parcels
Authorization: Bearer <token>
Content-Type: application/json

{
  "pickupLocation": "Delhi",
  "dropLocation": "Mumbai",
  "pickupCoordinates": { "lat": 28.7041, "lng": 77.1025 },
  "dropCoordinates": { "lat": 19.0760, "lng": 72.8777 },
  "weightKg": 1.5,
  "category": "DOCUMENTS",
  "description": "Important documents",
  "imageUrls": ["https://..."],
  "requiredByTime": "2024-01-26T08:00:00Z",
  "isUrgent": false
}
```

### WebSocket Events

**Connect**
```javascript
const socket = io('http://localhost:3000', {
  auth: { token: accessToken }
});

// Receive parcel matches
socket.on('parcel:matched', (data) => {
  console.log('Parcel matched:', data);
});

// Receive location updates
socket.on('location:updated', (data) => {
  console.log('Location:', data);
});
```

See [API-REFERENCE.md](./API-REFERENCE.md) for complete API documentation.

---

## 🛠️ Troubleshooting

### Backend Won't Start

**Error: "Cannot connect to database"**
```bash
# Check database is running
docker ps

# Check connection string in .env
cat backend/.env | grep DATABASE_

# Verify database credentials
psql -h localhost -p 5433 -U yatrapay -d yatrapay
```

**Error: "Port 3000 already in use"**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change port in .env
PORT=3001
```

### Frontend Won't Connect to Backend

**CORS error in browser console**
```
Access-Control-Allow-Origin: http://localhost:3001
```

Check in `backend/src/main.ts`:
- CORS is enabled for frontend URL
- `WS_CORS_ORIGIN` is set correctly

### Database Migrations Failed

```bash
# Check TypeORM config
cat backend/src/config/typeorm.config.ts

# Verify database connection
npm run typeorm migration:show

# Run migrations step by step
npm run migration:run
```

### Redis Connection Issues

```bash
# Test Redis connection
redis-cli -h localhost ping
# Should return: PONG

# Check Redis is running
docker ps | grep redis

# Test with Node
node -e "const redis = require('redis'); const c = redis.createClient(); c.ping((err, res) => { console.log(res); process.exit(); });"
```

See [Troubleshooting Guide](./DEPLOYMENT-GUIDE.md#monitoring--troubleshooting) for more issues.

---

## 📁 Project Structure

```
yatrapay/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── auth/              # Authentication
│   │   ├── parcels/           # Parcel management
│   │   ├── travel-routes/     # Travel route management
│   │   ├── payment/           # Payment processing
│   │   ├── events/            # WebSocket events
│   │   ├── services/          # Business logic
│   │   ├── config/            # Database & config
│   │   └── entities/          # TypeORM entities
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/                   # Next.js Frontend
│   ├── src/
│   │   ├── pages/            # Next.js pages
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilities
│   │   ├── store/            # Zustand store
│   │   └── styles/           # Tailwind CSS
│   ├── package.json
│   ├── next.config.js
│   └── .env.example
│
├── docker-compose.yml         # Local services
├── Dockerfile                 # Backend production image
├── vercel.json               # Vercel config
├── render.yaml               # Render config
├── .github/workflows/        # GitHub Actions CI/CD
└── DEPLOYMENT-GUIDE.md       # Detailed deployment guide
```

---

## 📝 Environment Variables

### Backend `.env`
```bash
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=yatrapay
DATABASE_PASSWORD=yatrapay123
DATABASE_NAME=yatrapay

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRATION=24h

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Payment (Razorpay)
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# Storage (Cloudinary)
CLOUDINARY_NAME=xxxxx
CLOUDINARY_API_KEY=xxxxx
CLOUDINARY_API_SECRET=xxxxx

# Maps (Mapbox)
MAPBOX_ACCESS_TOKEN=pk.xxxxx

# Frontend URL
FRONTEND_URL=http://localhost:3001
```

### Frontend `.env`
```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=http://localhost:3000
NEXT_PUBLIC_MAPBOX_TOKEN=pk.xxxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxx
```

---

## 🚀 Production Deployment Tips

### Performance Optimization
1. Enable Redis caching for all queries
2. Use connection pooling (Supabase PgBouncer)
3. Optimize Mapbox requests with caching
4. Implement pagination for API responses
5. Use CDN for static assets

### Security Best Practices
1. Never commit `.env` files
2. Rotate API keys regularly
3. Enable HTTPS on all endpoints
4. Use strong passwords (min 20 chars)
5. Implement rate limiting
6. Enable security headers (Helmet)
7. Validate all user inputs
8. Monitor for suspicious activity

### Monitoring & Logging
1. Enable application logging
2. Monitor database performance
3. Track API response times
4. Alert on errors
5. Monitor server resource usage
6. Track deployment status

---

## 🤝 Support

- **Documentation**: [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md)
- **API Reference**: [API-REFERENCE.md](./API-REFERENCE.md)
- **GitHub Issues**: Create an issue for bugs
- **Community**: Check existing discussions

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🎯 Next Steps

1. ✅ Setup local development environment
2. ✅ Test all features locally
3. ✅ Deploy to Render (backend)
4. ✅ Deploy to Vercel (frontend)
5. ✅ Configure all API keys
6. ✅ Test production deployment
7. ✅ Monitor application health
8. ✅ Gather user feedback

---

**Happy coding! 🎉**

For questions, check the documentation or create an issue on GitHub.
