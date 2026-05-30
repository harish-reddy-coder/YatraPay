#!/bin/bash
# YatraPay - Quick Production Deployment Script
# This script automates pushing code to GitHub

echo "=================================================="
echo "  YatraPay - Production Deployment Automation"
echo "=================================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    echo "   Download: https://git-scm.com/download/win"
    exit 1
fi

# Check if in correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found!"
    echo "   Make sure you're in the YatraPay project root directory"
    exit 1
fi

echo "[1/5] Checking Git status..."
git status > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "[+] Initializing Git repository..."
    git init
    git config user.name "YatraPay Developer"
    git config user.email "developer@yatrapay.com"
fi

echo "[✓] Git is ready"
echo ""

echo "[2/5] Staging all files..."
git add .
echo "[✓] Files staged"
echo ""

echo "[3/5] Creating commit..."
read -p "Enter commit message (default: 'Production deployment'): " commit_msg
commit_msg=${commit_msg:-"Production deployment - $(date +'%Y-%m-%d')"}
git commit -m "$commit_msg"
echo "[✓] Commit created"
echo ""

echo "[4/5] Checking branch..."
current_branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$current_branch" != "main" ]; then
    echo "[+] Renaming branch to 'main'..."
    git branch -M main
fi
echo "[✓] On main branch"
echo ""

echo "[5/5] Ready to push..."
echo ""
echo "=================================================="
echo "  📋 Next Steps for GitHub:"
echo "=================================================="
echo ""
echo "1. Go to: https://github.com/new"
echo "2. Create repository named: 'yatrapay'"
echo "3. Copy the repository URL"
echo ""
read -p "Paste your GitHub repository URL (https://github.com/...): " github_url

if [ -z "$github_url" ]; then
    echo "❌ No URL provided. Exiting."
    exit 1
fi

echo ""
echo "[+] Adding remote: $github_url"
git remote remove origin 2>/dev/null
git remote add origin "$github_url"

echo "[+] Pushing to GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "=================================================="
    echo "  ✅ SUCCESS! Code pushed to GitHub!"
    echo "=================================================="
    echo ""
    echo "  📱 Your repository: $github_url"
    echo "  🔗 Visit: $github_url"
    echo ""
    echo "  📝 Next steps:"
    echo "     1. Deploy Frontend to Vercel: https://vercel.com"
    echo "     2. Deploy Backend to Render: https://render.com"
    echo "     3. Setup Database: https://supabase.com"
    echo "     4. Setup Cache: https://upstash.com"
    echo ""
    echo "  📖 Read: PRODUCTION-DEPLOYMENT-QUICK-START.md"
    echo ""
else
    echo "❌ Failed to push. Make sure your GitHub URL is correct."
    exit 1
fi
