# Deployment Guide: Netlify + Railway

This guide walks you through deploying the Aura ILP app using **Netlify** (frontend) and **Railway** (backend) for free.

## Quick Summary

- **Frontend (React)**: Deploy to **Netlify** (free tier)
- **Backend (Express API)**: Deploy to **Railway** (free tier, $5/month credit)
- **Database**: localStorage only (no database needed)
- **Environment Variables**: API keys for LLM services

## Prerequisites

1. GitHub account (for version control and easy deployments)
2. Netlify account (free at https://netlify.com)
3. Railway account (free at https://railway.app)
4. Git installed locally
5. Node.js 22.x

## Environment Variables Required

Before deploying, set up these environment variables:

```
OPENROUTER_API_KEY=your_key_here              # REQUIRED - for Grok 4.1 LLM
VITE_LMNT_API_KEY=your_key_here               # Optional - for voice mode TTS
GEMINI_API_KEY=your_key_here                  # Optional - fallback LLM
```

Get API keys from:
- **OpenRouter**: https://openrouter.ai/keys
- **LMNT**: https://app.lmnt.com (for voice features)
- **Google Gemini**: https://aistudio.google.com/app/apikey

---

## Step 1: Prepare Your Repository

### 1.1 Initialize Git (if not already done)
```bash
cd /home/user/AOS
git init
git add .
git commit -m "Initial commit: Aura ILP app with Netlify + Railway deployment config"
```

### 1.2 Push to GitHub
1. Go to https://github.com/new
2. Create a new repository (e.g., `aura-ilp`)
3. Follow GitHub's instructions to push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/aura-ilp.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 2: Deploy Frontend to Netlify

### 2.1 Connect GitHub to Netlify
1. Go to https://app.netlify.com
2. Click "New site from Git"
3. Choose GitHub and authorize Netlify
4. Select your `aura-ilp` repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: 22.x (set in environment variables)

### 2.2 Add Environment Variables (Netlify)
In Netlify dashboard:
1. Go to Site settings → Build & deploy → Environment
2. Add these variables:
   ```
   OPENROUTER_API_KEY=your_key_here
   VITE_LMNT_API_KEY=your_key_here (optional)
   GEMINI_API_KEY=your_key_here (optional)
   ```
3. Click "Deploy" - Netlify will automatically build and deploy

### 2.3 Custom Domain (Optional)
In Netlify dashboard:
1. Site settings → Domain management
2. Add custom domain or use the auto-generated `.netlify.app` domain

**Result**: Your frontend will be live at something like `https://aura-ilp.netlify.app`

---

## Step 3: Deploy Backend to Railway

### 3.1 Create Railway Project
1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Authorize and select your `aura-ilp` repository
5. Railway will auto-detect Node.js and create a service

### 3.2 Configure Environment Variables (Railway)
In Railway dashboard for your app:
1. Go to Variables tab
2. Add all environment variables:
   ```
   OPENROUTER_API_KEY=your_key_here
   VITE_LMNT_API_KEY=your_key_here (optional)
   GEMINI_API_KEY=your_key_here (optional)
   NODE_ENV=production
   PORT=3001
   ```
3. Click "Deploy"

### 3.3 Get Your Backend URL
1. In Railway dashboard, go to Settings
2. Find "Public URL" or "RAILWAY_PUBLIC_DOMAIN"
3. It will be something like: `https://aura-ilp-prod.railway.app`
4. Save this URL - you'll need it next

---

## Step 4: Connect Frontend to Backend

### 4.1 Update Netlify Environment Variable
Backend URL needs to be known by the frontend at build time:

1. In Netlify dashboard:
   - Go to Site settings → Build & deploy → Environment
   - Add variable: `VITE_API_URL=https://your-railway-backend.railway.app`

2. **Or** update your app code to point to Railway:
   - The proxy in `vite.config.ts` currently points to `http://localhost:3001`
   - In production, this should be your Railway URL
   - You may need to create an environment variable in your code for this

### 4.2 Update vite.config.ts (Optional)
If you want to use the Railway URL in production:
```typescript
const apiUrl = process.env.VITE_API_URL || 'http://localhost:3001';

server: {
  proxy: {
    '/api': {
      target: apiUrl,
      changeOrigin: true,
    },
  },
},
```

---

## Step 5: Test the Deployment

### 5.1 Test Backend Health
```bash
curl https://your-railway-backend.railway.app/api/health
```

### 5.2 Test Frontend
1. Visit your Netlify URL: `https://aura-ilp.netlify.app`
2. Try using the app features (wizards, meditation, etc.)
3. Check browser console for any API errors

### 5.3 Troubleshooting
**Issue**: "Cannot reach API" or CORS errors
- **Solution**: Check Railway backend URL is correct
- **Solution**: Verify CORS_ORIGIN in Railway environment includes your Netlify URL
- **Solution**: Add to Railway: `CORS_ORIGIN=https://aura-ilp.netlify.app`

**Issue**: Frontend loads but API calls fail
- **Solution**: Frontend needs to know the API URL
- **Solution**: Make sure proxy or fetch calls use correct Railway URL

**Issue**: Build fails on Netlify
- **Solution**: Check that `npm run build` works locally: `npm run build`
- **Solution**: Verify all environment variables are set in Netlify

---

## Monitoring & Maintenance

### Netlify
- Automatic deployments on GitHub push (branch: `main`)
- View logs: Site settings → Deploys → view logs
- No costs (free tier) unless you exceed bandwidth limits

### Railway
- Automatic deployments on GitHub push
- Monitor: Deployments tab shows build/runtime logs
- Free tier includes $5/month credit (usually sufficient)
- View logs: click deployment → logs

### Data Persistence
- All user data stored in browser's localStorage
- No database needed
- Data is local to each user's browser
- Backup: Users can export their data via app UI (if available)

---

## Environment Variables Reference

| Variable | Required | Purpose | Where to Get |
|----------|----------|---------|--------------|
| `OPENROUTER_API_KEY` | ✅ Yes | Primary LLM (Grok 4.1) | https://openrouter.ai/keys |
| `VITE_LMNT_API_KEY` | ⚠️ Optional | Voice/TTS features | https://app.lmnt.com |
| `GEMINI_API_KEY` | ⚠️ Optional | Fallback LLM | https://aistudio.google.com/app/apikey |
| `NODE_ENV` | ✅ Yes (Railway) | Set to `production` | Set manually |
| `PORT` | ✅ Yes (Railway) | Set to `3001` | Set manually |
| `CORS_ORIGIN` | ⚠️ Optional | CORS allowed origins | Set if needed |

---

## Useful Commands

### Local Development
```bash
# Terminal 1: Frontend dev server
npm run dev

# Terminal 2: Backend dev server
npm run dev:api

# Type checking
npm run type-check
```

### Building
```bash
# Build frontend for production
npm run build

# Preview production build
npm run preview
```

---

## Cost Breakdown (Free Tier)

| Service | Cost | Limits |
|---------|------|--------|
| **Netlify** | Free | 100GB/month bandwidth, unlimited deployments |
| **Railway** | $5/month credit | Includes most small apps |
| **Total** | ~$0/month | Usually covered by Railway credit |

---

## Next Steps

1. **Custom Domain** (Optional)
   - Add custom domain in Netlify settings
   - Update Railway CORS to include your domain

2. **Email Notifications** (Optional)
   - Set up deploy notifications in Netlify
   - Set up alerts in Railway for failures

3. **Backup Strategy**
   - Users' data is in their browser's localStorage
   - Remind users to export/backup their sessions

4. **Analytics** (Optional)
   - Add Google Analytics to track usage
   - Monitor API performance in Railway logs

---

## Troubleshooting Guide

### Build Fails
```bash
# Test locally first
npm run build
npm run type-check
```

### API Not Responding
- Check Railway deployment status
- View Railway logs: click app → Deployments → view logs
- Verify environment variables in Railway

### CORS Errors
- Add your Netlify URL to CORS_ORIGIN in Railway
- Or add `CORS_ORIGIN=*` (less secure, testing only)

### localStorage Data Lost
- localStorage is per-domain and per-browser
- Remind users that data is local
- Consider implementing export feature

---

## File Changes Made for Deployment

1. **netlify.toml** - Netlify build configuration
2. **railway.json** - Railway deployment configuration
3. **Procfile** - Process file for Railway
4. **package.json** - Added `start:prod` script
5. **api/server.ts** - Added static file serving for frontend

---

**Questions?** Check the Netlify and Railway docs:
- Netlify: https://docs.netlify.com
- Railway: https://docs.railway.app
