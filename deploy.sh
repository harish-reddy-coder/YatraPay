#!/bin/bash

##############################################################################
# YatraPay Quick Deployment Script
# This script helps you deploy YatraPay to free-tier cloud services
##############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║         YatraPay Deployment Assistant v1.0                ║${NC}"
echo -e "${BLUE}║  Quick Setup for Vercel, Render, Supabase, and Upstash   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"

# Check prerequisites
echo -e "\n${YELLOW}Checking prerequisites...${NC}"

check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓ $1 found${NC}"
        return 0
    else
        echo -e "${RED}✗ $1 not found${NC}"
        return 1
    fi
}

check_command "node"
check_command "npm"
check_command "git"

# Menu
echo -e "\n${BLUE}What would you like to do?${NC}"
echo "1. Setup local environment"
echo "2. Deploy backend to Render"
echo "3. Deploy frontend to Vercel"
echo "4. Setup database (Supabase)"
echo "5. Setup Redis cache (Upstash)"
echo "6. Deploy everything (full setup)"
echo "7. Generate environment variables template"
echo "0. Exit"

read -p "Enter your choice (0-7): " choice

case $choice in
    1)
        echo -e "\n${YELLOW}Setting up local environment...${NC}"
        
        # Backend setup
        echo -e "\n${BLUE}Installing backend dependencies...${NC}"
        cd backend
        npm install
        
        # Frontend setup
        echo -e "\n${BLUE}Installing frontend dependencies...${NC}"
        cd ../frontend
        npm install
        
        echo -e "\n${GREEN}✓ Local environment setup complete!${NC}"
        echo -e "${YELLOW}Next steps:${NC}"
        echo "1. Copy backend/.env.example to backend/.env and fill in values"
        echo "2. Copy frontend/.env.example to frontend/.env and fill in values"
        echo "3. Run: docker-compose up (in a separate terminal)"
        echo "4. Run: npm run start:dev in backend/ directory"
        echo "5. Run: npm run dev in frontend/ directory"
        ;;
        
    2)
        echo -e "\n${YELLOW}Backend deployment to Render...${NC}"
        echo -e "${BLUE}Steps to deploy backend to Render:${NC}"
        echo "1. Go to https://render.com and sign up"
        echo "2. Click 'New' → 'Web Service'"
        echo "3. Connect your GitHub repository"
        echo "4. Configure:"
        echo "   - Name: yatrapay-backend"
        echo "   - Environment: Node"
        echo "   - Build Command: cd backend && npm install && npm run build"
        echo "   - Start Command: cd backend && npm run start:prod"
        echo "5. Add all environment variables from backend/.env.example"
        echo "6. Click 'Deploy'"
        echo -e "\n${GREEN}✓ Save your Render URL for later use${NC}"
        ;;
        
    3)
        echo -e "\n${YELLOW}Frontend deployment to Vercel...${NC}"
        echo -e "${BLUE}Steps to deploy frontend to Vercel:${NC}"
        echo "1. Go to https://vercel.com and sign up"
        echo "2. Click 'Add New' → 'Project'"
        echo "3. Import your GitHub repository"
        echo "4. Vercel will auto-detect Next.js"
        echo "5. Configure:"
        echo "   - Framework: Next.js"
        echo "   - Build Command: cd frontend && npm run build"
        echo "   - Output Directory: frontend/.next"
        echo "6. Add environment variables from frontend/.env.example"
        echo "7. Click 'Deploy'"
        echo -e "\n${GREEN}✓ Your frontend will be live!${NC}"
        ;;
        
    4)
        echo -e "\n${YELLOW}Database setup (Supabase)...${NC}"
        echo -e "${BLUE}Steps to setup Supabase:${NC}"
        echo "1. Go to https://supabase.com and sign up"
        echo "2. Click 'New Project'"
        echo "3. Configure:"
        echo "   - Organization: Create new"
        echo "   - Project name: yatrapay"
        echo "   - Password: Generate strong password"
        echo "   - Region: Choose closest to users"
        echo "4. Wait for project creation (1-2 minutes)"
        echo "5. Go to Settings → Database"
        echo "6. Copy connection string"
        echo "7. Update DATABASE_HOST, DATABASE_USERNAME, DATABASE_PASSWORD in backend/.env"
        echo "8. Run: npm run migration:run"
        echo -e "\n${GREEN}✓ Database setup complete!${NC}"
        ;;
        
    5)
        echo -e "\n${YELLOW}Redis cache setup (Upstash)...${NC}"
        echo -e "${BLUE}Steps to setup Upstash:${NC}"
        echo "1. Go to https://upstash.com and sign up"
        echo "2. Click 'Create Database'"
        echo "3. Select Redis"
        echo "4. Configure:"
        echo "   - Name: yatrapay-redis"
        echo "   - Region: Pick closest region"
        echo "5. Copy connection details"
        echo "6. Update REDIS_HOST, REDIS_PORT, REDIS_PASSWORD in backend/.env"
        echo -e "\n${GREEN}✓ Redis setup complete!${NC}"
        ;;
        
    6)
        echo -e "\n${YELLOW}Full deployment setup...${NC}"
        echo -e "${BLUE}This will guide you through complete setup${NC}"
        
        echo -e "\n${YELLOW}Step 1: Clone repository${NC}"
        echo "Make sure your code is pushed to GitHub"
        
        echo -e "\n${YELLOW}Step 2: Setup Supabase${NC}"
        echo "Go to https://supabase.com and create a new project"
        read -p "Press Enter after creating Supabase project..."
        
        echo -e "\n${YELLOW}Step 3: Setup Upstash Redis${NC}"
        echo "Go to https://upstash.com and create Redis database"
        read -p "Press Enter after creating Upstash Redis..."
        
        echo -e "\n${YELLOW}Step 4: Setup API Keys${NC}"
        echo "Gather these API keys:"
        echo "- Razorpay (https://razorpay.com)"
        echo "- Cloudinary (https://cloudinary.com)"
        echo "- Mapbox (https://mapbox.com)"
        read -p "Press Enter after gathering API keys..."
        
        echo -e "\n${YELLOW}Step 5: Deploy Backend to Render${NC}"
        echo "Go to https://render.com"
        read -p "Press Enter after deploying backend..."
        
        echo -e "\n${YELLOW}Step 6: Deploy Frontend to Vercel${NC}"
        echo "Go to https://vercel.com"
        read -p "Press Enter after deploying frontend..."
        
        echo -e "\n${GREEN}✓ Full deployment complete!${NC}"
        echo -e "${BLUE}Your application is now live!${NC}"
        ;;
        
    7)
        echo -e "\n${YELLOW}Generating environment variables template...${NC}"
        
        echo -e "\n${BLUE}Backend Environment Variables (.env):${NC}"
        cat backend/.env.example
        
        echo -e "\n${BLUE}Frontend Environment Variables (.env):${NC}"
        cat frontend/.env.example
        
        echo -e "\n${YELLOW}Save these to your cloud provider's environment variables section${NC}"
        ;;
        
    0)
        echo -e "\n${GREEN}Goodbye!${NC}"
        exit 0
        ;;
        
    *)
        echo -e "\n${RED}Invalid choice${NC}"
        ;;
esac

echo -e "\n${BLUE}For detailed deployment guide, see DEPLOYMENT-GUIDE.md${NC}"
echo -e "${GREEN}Need help? Check the documentation or create an issue on GitHub${NC}\n"
