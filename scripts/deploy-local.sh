#!/bin/bash

echo "================================================"
echo "  YatraPay - Local Deployment Script"
echo "================================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
echo "${BLUE}[1/7]${NC} Checking Docker..."
if ! docker info > /dev/null 2>&1; then
    echo "${RED}Error: Docker is not running. Please start Docker and try again.${NC}"
    exit 1
fi
echo "${GREEN}✓ Docker is running${NC}"
echo ""

# Start Docker services
echo "${BLUE}[2/7]${NC} Starting Docker services (PostgreSQL, Redis, Kafka)..."
docker-compose up -d
sleep 5
echo "${GREEN}✓ Docker services started${NC}"
echo ""

# Install backend dependencies
echo "${BLUE}[3/7]${NC} Installing backend dependencies..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
fi
echo "${GREEN}✓ Backend dependencies installed${NC}"
echo ""

# Start backend
echo "${BLUE}[4/7]${NC} Starting backend server..."
npm run start:dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "${GREEN}✓ Backend starting (PID: $BACKEND_PID)${NC}"
echo ""

# Install frontend dependencies
echo "${BLUE}[5/7]${NC} Installing frontend dependencies..."
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install
fi
echo "${GREEN}✓ Frontend dependencies installed${NC}"
echo ""

# Start frontend
echo "${BLUE}[6/7]${NC} Starting frontend server..."
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "${GREEN}✓ Frontend starting (PID: $FRONTEND_PID)${NC}"
echo ""

# Wait for services to start
echo "${BLUE}[7/7]${NC} Waiting for services to initialize..."
sleep 10
echo ""

echo "================================================"
echo "${GREEN}  🚀 YatraPay is now running!${NC}"
echo "================================================"
echo ""
echo "  📱 Frontend:  http://localhost:3001"
echo "  🔧 Backend:   http://localhost:3000"
echo "  🗄️  Database:  localhost:5432"
echo "  ⚡ Redis:     localhost:6379"
echo ""
echo "  Logs:"
echo "    Backend:  logs/backend.log"
echo "    Frontend: logs/frontend.log"
echo ""
echo "  To stop services:"
echo "    ./scripts/stop.sh"
echo ""
echo "================================================"
