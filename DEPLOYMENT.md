# 🚀 Deployment Guide - Study Material Manager

## ✅ Changes Made for Deployment

Your project is now ready for deployment with these updates:

1. ✅ `server.js` - Updated to use `process.env.PORT` for dynamic port allocation
2. ✅ `app-new.js` - Added automatic API URL detection (localhost vs production)
3. ✅ `.gitignore` - Already configured to exclude node_modules and logs

---

## 🎯 Option 1: Deploy to Render (Recommended - FREE)

Render provides free hosting for Node.js apps with persistent file storage.

### Step-by-Step:

1. **Create a GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy on Render**
   - Go to [render.com](https://render.com) and sign up (free)
   - Click **"New +"** → **"Web Service"**
   - Connect your GitHub repository
   - Configure:
     - **Name**: `study-material-manager`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Plan**: Select **Free**
   - Click **"Create Web Service"**

3. **Access Your App**
   - Your app will be available at: `https://your-app-name.onrender.com`
   - Open: `https://your-app-name.onrender.com/index-new.html`

### ⚠️ Free Tier Limitations:
- App sleeps after 15 minutes of inactivity (wakes up in ~1 minute on first visit)
- 750 hours/month free (enough for most use)

---

## 🎯 Option 2: Deploy to Railway (Alternative - FREE)

Railway offers 500 hours/month free with $5 credit.

### Step-by-Step:

1. **Push to GitHub** (same as above)

2. **Deploy on Railway**
   - Go to [railway.app](https://railway.app) and sign up
   - Click **"New Project"** → **"Deploy from GitHub repo"**
   - Select your repository
   - Railway auto-detects Node.js and deploys
   - Click on your deployment → **"Settings"** → **"Generate Domain"**

3. **Access Your App**
   - Your app will be at: `https://your-app.railway.app`
   - Open: `https://your-app.railway.app/index-new.html`

---

## 🎯 Option 3: Deploy to Vercel (Good for Backend)

Vercel is great but requires slight modifications for API routes.

### Step-by-Step:

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Create `vercel.json`**
   Create this file in your project root:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "server.js"
       },
       {
         "src": "/(.*)",
         "dest": "/$1"
       }
     ]
   }
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Follow prompts**
   - Set up and deploy: `Y`
   - Link to existing project: `N`
   - Project name: `study-material-manager`
   - Directory: `.` (current directory)
   - Override settings: `N`

---

## ❌ Why NOT Netlify?

Netlify is designed for **static sites only**. Your project has:
- ✗ Express server with file system operations
- ✗ Dynamic API endpoints
- ✗ Persistent file storage needs

**If you must use Netlify**, you'd need to:
1. Rewrite the backend as Netlify Functions
2. Use external storage (Firebase, MongoDB) instead of local files
3. Significant code refactoring required

---

## 🧪 Test Your Deployment

After deployment, test these features:

1. ✅ Upload PDF/DOCX/PPTX files
2. ✅ Extract text
3. ✅ Generate e-book
4. ✅ Save to library
5. ✅ View library
6. ✅ Open saved e-books

---

## 📝 Environment Variables (Optional)

If you need to set environment variables on Render/Railway:

- `PORT` - Automatically set by the platform
- `NODE_ENV=production` - Optional, for production mode

---

## 🐛 Troubleshooting

### Problem: "Cannot connect to server"
**Solution**: Check if the API_BASE_URL is correct. Open browser console and check for CORS errors.

### Problem: "E-books not saving"
**Solution**: Make sure the deployment platform supports file system writes. Render and Railway do, Netlify doesn't.

### Problem: "App is slow on first load"
**Solution**: This is normal on free tier. The app "sleeps" after inactivity and takes ~1 minute to wake up.

---

## 🎉 Recommended: Render

For your project, I recommend **Render** because:
- ✅ Free tier with persistent storage
- ✅ Supports Node.js + Express
- ✅ Automatic HTTPS
- ✅ Easy GitHub integration
- ✅ File system operations work perfectly

---

## 📧 Support

If you encounter issues during deployment, check:
1. Render/Railway logs for error messages
2. Browser console for frontend errors
3. Make sure all dependencies are in package.json

Good luck with your deployment! 🚀
