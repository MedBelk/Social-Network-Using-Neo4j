# Docker Deployment Guide

This guide covers how to run the Social Network application using Docker locally and deploy it to Railway.

## 📋 Prerequisites

- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)
- Neo4j Aura database (already configured)
- Railway account (for deployment)

## 🏗️ Project Structure

```
social-network-app/
├── client/                 # Next.js frontend
│   ├── Dockerfile
│   ├── .dockerignore
│   └── railway.json
├── server/                 # Express backend
│   ├── Dockerfile
│   ├── .dockerignore
│   └── railway.json
├── docker-compose.yml      # Orchestration file
├── .env                    # Environment variables
└── .env.example           # Template for environment variables
```

## 🚀 Local Development with Docker

### 1. Configure Environment Variables

Copy `.env.example` to `.env` (already done) and update if needed:

```bash
# Neo4j Aura Connection
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password-here

# Session Configuration
SESSION_SECRET=your-super-secret-session-key

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000
```

### 2. Build and Run with Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d --build
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### 4. View Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f server
docker-compose logs -f client
```

### 5. Stop the Application

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (uploaded files)
docker-compose down -v
```

## 🌐 Deploying to Railway

Railway provides free hosting with automatic Docker builds. Follow these steps:

### Step 1: Prepare Your Repository

1. **Initialize Git** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Add Docker configuration"
   ```

2. **Push to GitHub**:
   ```bash
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

### Step 2: Deploy Backend Server

1. Go to [Railway](https://railway.app/) and sign in
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your repository
4. Railway will detect the Dockerfiles automatically
5. Configure the **server** service:
   - **Root Directory**: `server`
   - **Dockerfile Path**: `server/Dockerfile`

6. **Add Environment Variables** in Railway dashboard:
   ```
   NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
   NEO4J_USERNAME=neo4j
   NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
   SESSION_SECRET=your-production-secret-key
   CLIENT_URL=https://your-client-domain.railway.app
   PORT=5000
   ```

7. **Generate Domain**: Railway will provide a public URL (e.g., `https://your-server.railway.app`)

### Step 3: Deploy Frontend Client

1. In the same Railway project, click **"New Service"**
2. Select **"Deploy from GitHub repo"** again
3. Configure the **client** service:
   - **Root Directory**: `client`
   - **Dockerfile Path**: `client/Dockerfile`

4. **Add Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=https://your-server.railway.app
   NODE_ENV=production
   ```

5. **Generate Domain**: Railway will provide a public URL for your frontend

### Step 4: Update CORS Configuration

After getting your Railway frontend URL, update the backend environment variable:
- `CLIENT_URL=https://your-client-domain.railway.app`

### Step 5: Verify Deployment

1. Visit your frontend URL
2. Test login, posting, messaging features
3. Check Railway logs for any errors

## 🔧 Troubleshooting

### Build Failures

```bash
# Clear Docker cache and rebuild
docker-compose build --no-cache
docker-compose up
```

### Port Conflicts

If ports 3000 or 5000 are already in use:

```bash
# Find and kill processes using the ports
# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### Database Connection Issues

Verify Neo4j credentials in `.env` file and ensure your IP is whitelisted in Neo4j Aura.

### Railway Deployment Issues

1. Check build logs in Railway dashboard
2. Verify environment variables are set correctly
3. Ensure Dockerfile paths are correct
4. Check that the repository is properly connected

## 📊 Monitoring

### Docker Stats

```bash
# View resource usage
docker stats

# View running containers
docker ps
```

### Railway Monitoring

- View metrics in Railway dashboard
- Set up alerts for downtime
- Monitor build and deployment logs

## 🔒 Security Best Practices

1. **Never commit `.env` file** - It's already in `.gitignore`
2. **Use strong SESSION_SECRET** in production
3. **Enable HTTPS** - Railway provides this automatically
4. **Rotate credentials** regularly
5. **Set secure cookie options** in production (already configured)

## 🎯 Production Checklist

- [ ] Environment variables configured in Railway
- [ ] Neo4j Aura IP whitelist updated (if needed)
- [ ] Strong SESSION_SECRET set
- [ ] CORS origins properly configured
- [ ] HTTPS enabled (automatic on Railway)
- [ ] Database backups configured
- [ ] Monitoring and alerts set up

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Railway Documentation](https://docs.railway.app/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Neo4j Aura](https://neo4j.com/cloud/aura/)

## 🆘 Getting Help

If you encounter issues:

1. Check the logs: `docker-compose logs -f`
2. Verify environment variables
3. Review Railway deployment logs
4. Check Neo4j connection status
5. Ensure all services are running: `docker-compose ps`
