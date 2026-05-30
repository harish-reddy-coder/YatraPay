# 📂 YatraPay - Complete Project Structure

```
YATRAPAY PROJECT/
│
├── 📄 README.md                          # Main documentation
├── 📄 QUICKSTART.md                      # Quick setup guide
├── 📄 SETUP-REQUIREMENTS.md              # Prerequisites
├── 📄 PROJECT-SUMMARY.md                 # Project overview
├── 📄 DEPLOYMENT-CHECKLIST.md            # Deployment steps
├── 📄 package.json                       # Monorepo root config
├── 📄 docker-compose.yml                 # Docker services config
├── 📄 .gitignore                         # Git ignore rules
│
├── 📁 scripts/                           # Deployment scripts
│   ├── deploy-local.ps1                  # PowerShell deployment
│   ├── deploy-local.bat                  # Batch deployment
│   └── deploy-local.sh                   # Bash deployment
│
├── 📁 backend/                           # NestJS Backend API
│   ├── 📄 package.json                   # Backend dependencies
│   ├── 📄 tsconfig.json                  # TypeScript config
│   ├── 📄 nest-cli.json                  # NestJS CLI config
│   ├── 📄 .env                           # Environment variables
│   ├── 📄 .env.example                   # Environment template
│   │
│   └── 📁 src/
│       ├── 📄 main.ts                    # Application entry point
│       ├── 📄 app.module.ts              # Root module
│       │
│       ├── 📁 auth/                      # Authentication Module
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts           # Login, Register, JWT
│       │   ├── auth.controller.ts        # Auth endpoints
│       │   └── jwt.strategy.ts           # JWT validation
│       │
│       ├── 📁 entities/                  # Database Models
│       │   └── index.ts
│       │       ├── User                  # User entity
│       │       ├── TravelRoute           # Routes entity
│       │       ├── Parcel                # Parcels entity
│       │       ├── Transaction           # Payments entity
│       │       └── TrackingEvent         # Tracking entity
│       │
│       ├── 📁 config/                    # Configuration
│       │   ├── database.module.ts        # Database config
│       │   └── typeorm.config.ts         # TypeORM config
│       │
│       ├── 📁 services/                  # Core Services
│       │   ├── route-matching.service.ts # ⭐ Route-locked matching algorithm
│       │   │   ├── findMatchingRoutes()  # Main matching logic
│       │   │   ├── validateRouteLock()   # Route validation
│       │   │   ├── calculateMatchScore() # Score calculation
│       │   │   ├── indexTravelRoute()    # Redis GEO indexing
│       │   │   └── findNearbyRoutes()    # Spatial queries
│       │   │
│       │   └── trust-score.service.ts    # ⭐ Trust score calculation
│       │       ├── calculateTrustScore() # ML-based scoring
│       │       ├── getTrustScoreFactors()# Feature extraction
│       │       └── updateAfterDelivery() # Score updates
│       │
│       ├── 📁 travel-routes/             # Travel Routes Module
│       │   ├── travel-routes.module.ts
│       │   ├── travel-routes.service.ts  # Route CRUD operations
│       │   └── travel-routes.controller.ts
│       │       ├── POST /travel-routes   # Create route
│       │       ├── GET /travel-routes/my-routes
│       │       └── PUT /travel-routes/:id/complete
│       │
│       ├── 📁 parcels/                   # Parcels Module
│       │   ├── parcels.module.ts
│       │   ├── parcels.service.ts        # Parcel management
│       │   │   ├── createParcel()        # Create parcel
│       │   │   ├── findAndMatchTraveler()# Auto-matching
│       │   │   ├── assignParcelToTraveler()
│       │   │   ├── confirmPickup()       # OTP pickup
│       │   │   └── confirmDelivery()     # OTP delivery
│       │   └── parcels.controller.ts
│       │       ├── POST /parcels         # Create parcel
│       │       ├── PUT /parcels/:id/accept
│       │       ├── PUT /parcels/:id/confirm-pickup
│       │       └── PUT /parcels/:id/confirm-delivery
│       │
│       ├── 📁 payment/                   # Payment Module
│       │   ├── payment.module.ts
│       │   ├── payment.service.ts        # Razorpay integration
│       │   │   ├── createPaymentOrder()  # Create order
│       │   │   ├── verifyAndHoldPayment()# Escrow hold
│       │   │   ├── releasePaymentToTraveler()
│       │   │   └── refundToSender()      # Refund logic
│       │   └── payment.controller.ts
│       │       ├── POST /payments/create-order/:parcelId
│       │       ├── POST /payments/verify
│       │       └── POST /payments/withdraw
│       │
│       └── 📁 events/                    # WebSocket Module
│           ├── events.module.ts
│           └── events.gateway.ts         # Socket.io gateway
│               ├── handleConnection()
│               ├── handleRegister()      # User registration
│               ├── handleLocationUpdate()# Real-time tracking
│               ├── notifyParcelMatched()
│               ├── notifyPickupConfirmed()
│               └── notifyDeliveryCompleted()
│
├── 📁 frontend/                          # Next.js Frontend
│   ├── 📄 package.json                   # Frontend dependencies
│   ├── 📄 tsconfig.json                  # TypeScript config
│   ├── 📄 next.config.js                 # Next.js config
│   ├── 📄 tailwind.config.js             # Tailwind CSS config
│   ├── 📄 postcss.config.js              # PostCSS config
│   │
│   └── 📁 src/
│       ├── 📁 pages/                     # Next.js Pages
│       │   ├── _app.tsx                  # App wrapper
│       │   ├── _document.tsx             # HTML document
│       │   ├── index.tsx                 # ⭐ Landing page
│       │   ├── login.tsx                 # ⭐ Login page
│       │   ├── register.tsx              # ⭐ Registration page
│       │   └── dashboard.tsx             # ⭐ Main dashboard
│       │
│       ├── 📁 lib/                       # Utilities
│       │   └── api.ts                    # ⭐ API client (Axios)
│       │       ├── authAPI               # Auth endpoints
│       │       ├── travelRoutesAPI       # Routes endpoints
│       │       ├── parcelsAPI            # Parcels endpoints
│       │       └── paymentAPI            # Payment endpoints
│       │
│       ├── 📁 store/                     # State Management
│       │   └── index.ts                  # Zustand store
│       │       ├── useAuthStore          # Auth state
│       │       └── useAppStore           # App state
│       │
│       ├── 📁 hooks/                     # Custom Hooks
│       │   └── useWebSocket.ts           # ⭐ WebSocket hook
│       │       ├── Socket.io connection
│       │       ├── Event listeners
│       │       └── Real-time notifications
│       │
│       └── 📁 styles/                    # Styles
│           └── globals.css               # Global CSS + Tailwind
│
├── 📁 mobile/                            # React Native App (Future)
│   └── (To be implemented)
│
└── 📁 logs/                              # Application logs
    ├── backend.log
    └── frontend.log
```

---

## 🎯 Key Components Explained

### Backend Architecture

```
Request Flow:
Client → Controller → Service → Repository → Database
                    ↓
              Business Logic
              (Algorithms)
```

**Example: Parcel Creation**
1. `POST /parcels` → `parcels.controller.ts`
2. `parcelsService.createParcel()` → Business logic
3. `routeMatchingService.findMatchingRoutes()` → Algorithm
4. `parcelRepository.save()` → Database
5. `eventsGateway.notifyParcelMatched()` → WebSocket

### Frontend Architecture

```
User Interaction Flow:
UI Component → API Call → Backend → Response → State Update → Re-render
                                              ↓
                                         WebSocket
                                         (Real-time)
```

**Example: User Login**
1. `login.tsx` → Form submission
2. `authAPI.login()` → API call
3. Backend validates → JWT returned
4. `useAuthStore.setAuth()` → Store user & token
5. `router.push('/dashboard')` → Navigate

---

## 📊 File Count & Statistics

### Backend
- **Total Files:** 25+
- **Lines of Code:** ~3,500
- **Modules:** 6 (Auth, Routes, Parcels, Payment, Events, Config)
- **Services:** 3 core services
- **Controllers:** 4
- **Entities:** 5

### Frontend
- **Total Files:** 15+
- **Lines of Code:** ~1,200
- **Pages:** 4 main pages
- **Components:** Inline components
- **Hooks:** 1 custom hook
- **API Clients:** 4 endpoint groups

### Infrastructure
- **Docker Services:** 3 (PostgreSQL, Redis, Kafka)
- **Deployment Scripts:** 3 (PowerShell, Batch, Bash)
- **Documentation Files:** 5

---

## 🔑 Critical Files

### Must Read First
1. `README.md` - Complete documentation
2. `PROJECT-SUMMARY.md` - Project overview
3. `DEPLOYMENT-CHECKLIST.md` - Setup steps

### Core Algorithm Files
1. `backend/src/services/route-matching.service.ts` - Matching algorithm
2. `backend/src/services/trust-score.service.ts` - Trust scoring
3. `backend/src/parcels/parcels.service.ts` - Parcel management

### Configuration Files
1. `backend/.env` - Backend configuration
2. `docker-compose.yml` - Infrastructure setup
3. `backend/src/entities/index.ts` - Database schema

---

## 🚀 Quick Navigation

### Want to modify...

**Matching Algorithm?**
→ `backend/src/services/route-matching.service.ts`

**Trust Score Calculation?**
→ `backend/src/services/trust-score.service.ts`

**Payment Logic?**
→ `backend/src/payment/payment.service.ts`

**Frontend UI?**
→ `frontend/src/pages/*.tsx`

**Database Schema?**
→ `backend/src/entities/index.ts`

**API Endpoints?**
→ `backend/src/*/\*.controller.ts`

**WebSocket Events?**
→ `backend/src/events/events.gateway.ts`

---

## 📈 Growth Path

### Phase 1 (Current - MVP)
- ✅ Core matching algorithm
- ✅ Basic frontend
- ✅ Payment integration
- ✅ Real-time tracking

### Phase 2 (Future)
- [ ] Mobile app (React Native)
- [ ] AI parcel detection
- [ ] Advanced analytics
- [ ] Multi-language support

### Phase 3 (Scale)
- [ ] Microservices architecture
- [ ] Load balancing
- [ ] Advanced caching
- [ ] CDN integration

---

**📂 Total Project Size:** ~50 MB (excluding node_modules)
**📂 With Dependencies:** ~500 MB

---

## 🎯 Essential Paths for Development

```bash
# Backend Development
cd backend/src/

# Frontend Development  
cd frontend/src/pages/

# Database Migrations
cd backend/src/migrations/

# Configuration
vi backend/.env
vi docker-compose.yml
```

---

**End of Project Structure**
