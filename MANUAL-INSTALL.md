# MANUAL INSTALLATION INSTRUCTIONS

If the automated script doesn't work, follow these manual steps:

## Step 1: Install Node.js (5 minutes)

1. Open your web browser
2. Go to: https://nodejs.org/
3. Click "Download Node.js (LTS)" - the green button
4. Run the downloaded file: `node-v20.x.x-x64.msi`
5. Click "Next" through all steps (use default settings)
6. Click "Finish"

## Step 2: Install Docker Desktop (10 minutes)

1. Open your web browser
2. Go to: https://www.docker.com/products/docker-desktop/
3. Click "Download for Windows"
4. Run the downloaded file: `Docker Desktop Installer.exe`
5. Follow installation wizard
6. Click "Finish"
7. **IMPORTANT**: Open Docker Desktop from Start Menu
8. Wait for it to say "Docker is running"

## Step 3: Restart Computer

**CRITICAL**: Restart your computer for PATH variables to update

## Step 4: Verify Installation

Open PowerShell and run:
```powershell
node --version
npm --version
docker --version
```

You should see version numbers (no errors).

## Step 5: Start Docker Desktop

1. Open Docker Desktop from Start Menu
2. Wait for whale icon in taskbar to be steady (not animated)
3. This means Docker is running

## Step 6: Deploy YatraPay

```powershell
cd "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"
.\scripts\deploy-local.ps1
```

## Troubleshooting

**"node is not recognized"**
- Restart PowerShell
- Or restart computer
- Check if Node.js is in: `C:\Program Files\nodejs\`

**"docker is not recognized"**
- Start Docker Desktop application
- Restart PowerShell
- Or restart computer

**"Cannot connect to Docker daemon"**
- Make sure Docker Desktop is running
- Look for whale icon in system tray
- Right-click whale → ensure it says "Docker Desktop is running"

## Need Help?

See [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) for detailed instructions.
