# Railway Deployment Guide - Social Network App

This guide will help you deploy your social network application to Railway with two separate services: **Client** (Next.js) and **Server** (Express.js + Socket.IO).

---

## 📋 Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Your code should be pushed to GitHub
3. **Neo4j Aura Database**: Already configured (from your .env file)

---

## 🚀 Deployment Steps

### **Step 1: Create a New Railway Project**

1. Go to [railway.app](https://railway.app) and log in
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository: `MedBelk/Social-Network-Using-Neo4j`

---

### **Step 2: Deploy the Server Service**

1. After connecting your repo, Railway will detect it
2. Click **"Add Service"** or configure the initial service
3. **Configure the Server Service:**
   - **Name**: `server` (or `api`)
   - **Root Directory**: `server`
   - **Builder**: Dockerfile (Railway will auto-detect)
   
4. **Add Environment Variables** for the server:
   ```
   NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
   NEO4J_USERNAME=neo4j
   NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
   SESSION_SECRET=your-super-secret-session-key-change-this-in-production
   NODE_ENV=production
   PORT=8080
   ```
   
   ⚠️ **IMPORTANT**: Don't set `CLIENT_URL` yet - we'll add it after deploying the client!

5. Click **"Deploy"**
6. Wait for the deployment to complete
7. **Copy the Server URL** (e.g., `https://server-production-xxxx.up.railway.app`)

---

### **Step 3: Deploy the Client Service**

1. In your Railway project, click **"New Service"**
2. Select **"GitHub Repo"** (same repository)
3. **Configure the Client Service:**
   - **Name**: `client` (or `frontend`)
   - **Root Directory**: `client`
   - **Builder**: Dockerfile (Railway will auto-detect)

4. **Add Environment Variables** for the client:
   ```
   NEXT_PUBLIC_API_URL=<YOUR_SERVER_URL_FROM_STEP_2>
   NODE_ENV=production
   PORT=3000
   ```
   
   Replace `<YOUR_SERVER_URL_FROM_STEP_2>` with the actual server URL you copied earlier.
   
   Example:
   ```
   NEXT_PUBLIC_API_URL=https://server-production-xxxx.up.railway.app
   ```

5. Click **"Deploy"**
6. Wait for the deployment to complete
7. **Copy the Client URL** (e.g., `https://client-production-yyyy.up.railway.app`)

---

### **Step 4: Update Server Environment Variables**

1. Go back to your **Server Service** settings
2. Add/Update the `CLIENT_URL` environment variable:
   ```
   CLIENT_URL=<YOUR_CLIENT_URL_FROM_STEP_3>
   ```
   
   Example:
   ```
   CLIENT_URL=https://client-production-yyyy.up.railway.app
   ```

3. **Redeploy** the server service (Railway should auto-redeploy when you change env vars)

---

### **Step 5: Update Client API Configuration**

You need to update your client code to use the environment variable for API calls.

1. Check your client code files (e.g., `app/lib/api.ts` or wherever you make API calls)
2. Make sure API calls use: `process.env.NEXT_PUBLIC_API_URL`

Example:
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
```

---

## ✅ Verification Steps

After deployment, verify everything works:

1. **Server Health Check**:
   - Visit: `https://your-server-url.railway.app/health`
   - Should return: `{"status":"ok","timestamp":"..."}`

2. **Client Access**:
   - Visit: `https://your-client-url.railway.app`
   - The app should load

3. **Test Features**:
   - Sign up / Log in
   - Create a post
   - Test real-time messaging (Socket.IO)
   - Check notifications

---

## 🔧 Common Issues & Solutions

### Issue 1: CORS Errors
**Solution**: Make sure `CLIENT_URL` in server env vars matches your actual client URL (no trailing slash)

### Issue 2: API Calls Failing
**Solution**: Verify `NEXT_PUBLIC_API_URL` in client env vars is correct

### Issue 3: WebSocket/Socket.IO Not Working
**Solution**: 
- Make sure server URL uses `https://` (Railway provides SSL)
- Update Socket.IO client connection to use the server URL
- Check that CORS credentials are enabled

### Issue 4: Session/Auth Issues
**Solution**: 
- Ensure `SESSION_SECRET` is set
- Check cookie settings (secure: true for production)
- Verify CORS credentials are enabled

### Issue 5: Build Failures
**Solution**:
- Check Railway build logs
- Ensure all dependencies are in `package.json`
- Verify Dockerfile syntax

---

## 📊 Environment Variables Summary

### Server Service
```env
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
CLIENT_URL=https://your-client-url.railway.app
NODE_ENV=production
PORT=8080
```

### Client Service
```env
NEXT_PUBLIC_API_URL=https://your-server-url.railway.app
NODE_ENV=production
PORT=3000
```

---

## 🎯 Next Steps After Deployment

1. **Custom Domain** (Optional):
   - Add custom domains in Railway settings
   - Update environment variables accordingly

2. **Monitoring**:
   - Check Railway logs for errors
   - Monitor resource usage

3. **Database Backups**:
   - Set up Neo4j Aura backups

4. **Security**:
   - Change `SESSION_SECRET` to a strong random string
   - Consider adding rate limiting
   - Enable HTTPS-only cookies

---

## 📝 Quick Reference Commands

### View Logs
```bash
# In Railway dashboard, click on service → "Logs" tab
```

### Redeploy
```bash
# Push to GitHub main branch, or click "Redeploy" in Railway
```

### Rollback
```bash
# In Railway, go to Deployments → Select previous deployment → "Redeploy"
```

---

## 🆘 Need Help?

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- Check Railway build logs for specific error messages

---

**Good luck with your deployment! 🚀**
