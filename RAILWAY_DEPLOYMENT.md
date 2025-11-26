# Railway Deployment Guide

Quick guide for deploying your Social Network app to Railway.

## 🚂 Quick Deploy to Railway

### Option 1: Deploy via Railway Dashboard (Recommended)

#### 1. Create Railway Account
- Go to [railway.app](https://railway.app)
- Sign up with GitHub

#### 2. Create New Project
- Click **"New Project"**
- Select **"Deploy from GitHub repo"**
- Authorize Railway to access your repository
- Select your `social-network-app` repository

#### 3. Deploy Backend (Server)

Railway will auto-detect your project. Configure the backend service:

**Service Settings:**
- **Service Name**: `backend` or `server`
- **Root Directory**: Leave empty (Railway will find the server Dockerfile)
- **Dockerfile Path**: `server/Dockerfile`

**Environment Variables** (Add in Settings → Variables):
```
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
SESSION_SECRET=your-random-secret-key-here-make-it-long-and-secure
PORT=5000
```

**Generate Domain:**
- Go to **Settings → Networking**
- Click **"Generate Domain"**
- Copy the URL (e.g., `https://backend-production-xxxx.up.railway.app`)

#### 4. Deploy Frontend (Client)

Add another service to the same project:

- Click **"New Service"** in your project
- Select **"GitHub Repo"** → Same repository
- Configure:

**Service Settings:**
- **Service Name**: `frontend` or `client`
- **Root Directory**: Leave empty
- **Dockerfile Path**: `client/Dockerfile`

**Environment Variables:**
```
NEXT_PUBLIC_API_URL=https://your-backend-url.up.railway.app
NODE_ENV=production
```
*(Replace with your actual backend URL from step 3)*

**Generate Domain:**
- Go to **Settings → Networking**
- Click **"Generate Domain"**
- Copy the URL (e.g., `https://client-production-xxxx.up.railway.app`)

#### 5. Update Backend CORS

Go back to your **backend service** and add/update:
```
CLIENT_URL=https://your-frontend-url.up.railway.app
```
*(Replace with your actual frontend URL from step 4)*

The backend will automatically redeploy.

### Option 2: Deploy via Railway CLI

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy backend
cd server
railway up

# Deploy frontend (in new terminal)
cd client
railway up
```

## 🔧 Configuration Details

### Backend Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEO4J_URI` | Neo4j Aura connection string | `neo4j+s://xxxxx.databases.neo4j.io` |
| `NEO4J_USERNAME` | Neo4j username | `neo4j` |
| `NEO4J_PASSWORD` | Neo4j password | Your Aura password |
| `SESSION_SECRET` | Express session secret | Random secure string |
| `CLIENT_URL` | Frontend URL for CORS | `https://your-app.railway.app` |
| `PORT` | Server port (Railway sets automatically) | `5000` |

### Frontend Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `https://backend.railway.app` |
| `NODE_ENV` | Environment mode | `production` |

## 📋 Deployment Checklist

- [ ] GitHub repository is up to date
- [ ] Railway account created and connected to GitHub
- [ ] Backend service deployed with all environment variables
- [ ] Backend domain generated and noted
- [ ] Frontend service deployed with backend URL
- [ ] Frontend domain generated
- [ ] Backend `CLIENT_URL` updated with frontend domain
- [ ] Test login functionality
- [ ] Test posting and messaging features
- [ ] Verify WebSocket connections work

## 🎯 Post-Deployment Testing

1. **Visit your frontend URL**
2. **Test Authentication:**
   - Login with credentials
   - Verify session persistence

3. **Test Core Features:**
   - Create a post
   - Upload an image
   - Like/comment on posts
   - Send messages
   - Check notifications

4. **Check Real-time Features:**
   - Open app in two browsers
   - Send a message
   - Verify it appears instantly

## 🐛 Troubleshooting

### Build Fails

**Check build logs:**
- Go to service → Deployments → Click on failed deployment
- Review build logs for errors

**Common issues:**
- Missing dependencies in package.json
- Incorrect Dockerfile path
- Build timeout (increase in settings)

### Runtime Errors

**Check application logs:**
- Go to service → Deployments → View Logs

**Common issues:**
- Missing environment variables
- Database connection failures
- CORS errors (check CLIENT_URL)

### CORS Errors

If you see CORS errors in browser console:

1. Verify `CLIENT_URL` in backend matches your frontend domain exactly
2. Ensure both services are deployed
3. Check that credentials are enabled in CORS config

### WebSocket Connection Issues

If real-time features don't work:

1. Railway supports WebSockets by default
2. Check that Socket.IO is connecting to the correct backend URL
3. Verify CORS settings allow WebSocket connections

### Database Connection Fails

1. Verify Neo4j Aura credentials
2. Check if your IP needs to be whitelisted in Neo4j Aura
3. Test connection from Railway logs

## 💰 Railway Free Tier Limits

- **$5 free credit per month**
- **500 hours of usage**
- **100 GB bandwidth**
- **1 GB RAM per service**

This is sufficient for development and small-scale production use.

## 🔄 Updating Your Deployment

Railway auto-deploys on every push to your main branch:

```bash
# Make changes locally
git add .
git commit -m "Update feature"
git push origin main
```

Railway will automatically:
1. Detect the push
2. Build new Docker images
3. Deploy updates
4. Zero-downtime deployment

## 📊 Monitoring

### View Metrics
- Go to your service in Railway
- Click **"Metrics"** tab
- Monitor CPU, Memory, Network usage

### View Logs
- Click **"Deployments"** tab
- Select active deployment
- View real-time logs

### Set Up Alerts
- Go to **Settings → Notifications**
- Configure deployment notifications
- Get alerts on failures

## 🔒 Security Best Practices

1. **Use Strong Secrets:**
   ```bash
   # Generate secure session secret
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Environment Variables:**
   - Never commit `.env` files
   - Use Railway's environment variable management
   - Rotate secrets regularly

3. **Database Security:**
   - Use strong Neo4j password
   - Enable IP whitelisting if needed
   - Regular backups

## 🎓 Additional Resources

- [Railway Documentation](https://docs.railway.app/)
- [Railway Templates](https://railway.app/templates)
- [Railway Discord Community](https://discord.gg/railway)
- [Railway Status Page](https://status.railway.app/)

## 🆘 Need Help?

1. **Check Railway Docs**: https://docs.railway.app/
2. **Railway Discord**: Active community support
3. **GitHub Issues**: Report bugs in your repository
4. **Railway Support**: help@railway.app

---

**Your app should now be live! 🎉**

Frontend: `https://your-frontend.up.railway.app`
Backend: `https://your-backend.up.railway.app`
