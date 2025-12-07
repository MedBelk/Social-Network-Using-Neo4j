# 🚀 Railway Deployment Quick Reference

## Step-by-Step Checklist

### 1️⃣ Push to GitHub
```bash
git add .
git commit -m "Prepare for Railway deployment"
git push origin main
```

### 2️⃣ Create Railway Project
- Go to [railway.app](https://railway.app)
- Click "New Project" → "Deploy from GitHub repo"
- Select your repository

### 3️⃣ Deploy Server Service
**Root Directory:** `server`

**Environment Variables:**
```env
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
NODE_ENV=production
PORT=8080
```

**After deployment, copy the server URL!** 📋

### 4️⃣ Deploy Client Service
**Root Directory:** `client`

**Environment Variables:**
```env
NEXT_PUBLIC_API_URL=https://your-server-url.railway.app
NODE_ENV=production
PORT=3000
```

**After deployment, copy the client URL!** 📋

### 5️⃣ Update Server with Client URL
Go back to **Server Service** → Add:
```env
CLIENT_URL=https://your-client-url.railway.app
```

### 6️⃣ Test Your Deployment
✅ Server health: `https://your-server-url.railway.app/health`
✅ Client app: `https://your-client-url.railway.app`

---

## 🔍 Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Verify `CLIENT_URL` matches exactly (no trailing slash) |
| API calls fail | Check `NEXT_PUBLIC_API_URL` is correct |
| Build fails | Check Railway logs, verify all dependencies in package.json |
| Socket.IO not working | Ensure server URL uses `https://` |

---

## 📁 Files Created for Deployment

✅ `server/Dockerfile` - Server container configuration
✅ `client/Dockerfile` - Client container configuration  
✅ `server/.dockerignore` - Exclude unnecessary files
✅ `client/.dockerignore` - Exclude unnecessary files
✅ `server/railway.json` - Railway build config
✅ `client/railway.json` - Railway build config
✅ `server/index.js` - Updated for standalone deployment

---

## 🎯 Important Notes

1. **Two Separate Services**: Client and Server are deployed independently
2. **Environment Variables**: Must be set in Railway dashboard for each service
3. **URLs**: Update after each service is deployed
4. **Neo4j**: Already configured, no changes needed
5. **Socket.IO**: Will work automatically with correct API URL

---

**Need detailed instructions?** See `RAILWAY_DEPLOYMENT.md`
