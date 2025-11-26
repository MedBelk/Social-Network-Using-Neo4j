# 🚀 Quick Reference - Docker Commands

## Local Development

### Start Application
```bash
# Automated (Windows)
.\start-docker.ps1

# Manual - Build and start
docker-compose up --build

# Start in background
docker-compose up -d --build

# Start without rebuilding
docker-compose up
```

### Stop Application
```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f server
docker-compose logs -f client

# Last 100 lines
docker-compose logs --tail=100
```

### Container Management
```bash
# List running containers
docker-compose ps

# View resource usage
docker stats

# Restart a service
docker-compose restart server
docker-compose restart client

# Rebuild specific service
docker-compose up -d --build server
```

### Troubleshooting
```bash
# Clear everything and rebuild
docker-compose down -v
docker-compose build --no-cache
docker-compose up

# Enter container shell
docker-compose exec server sh
docker-compose exec client sh

# View container details
docker inspect social-network-server
docker inspect social-network-client
```

## Environment Variables

### Local (.env file)
```env
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
SESSION_SECRET=your-secret-key
CLIENT_URL=http://localhost:3000
```

### Railway Backend
```env
NEO4J_URI=neo4j+s://f91f87b7.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA
SESSION_SECRET=production-secret-key
CLIENT_URL=https://your-frontend.railway.app
PORT=5000
```

### Railway Frontend
```env
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
NODE_ENV=production
```

## Port Management (Windows)

### Find Process Using Port
```powershell
# Port 5000
Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess

# Port 3000
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess
```

### Kill Process
```powershell
# Kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

## Railway Deployment

### Deploy Backend
1. Create new project on Railway
2. Connect GitHub repository
3. Set root directory: `server/`
4. Add environment variables (see above)
5. Generate domain

### Deploy Frontend
1. Add new service to project
2. Connect same repository
3. Set root directory: `client/`
4. Add environment variables (see above)
5. Generate domain

### Update After Changes
```bash
git add .
git commit -m "Your changes"
git push origin main
```
Railway auto-deploys on push!

## Useful URLs

### Local
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Neo4j Aura: https://console.neo4j.io

### Production (Railway)
- Frontend: https://your-app.up.railway.app
- Backend: https://your-api.up.railway.app

## Health Checks

### Backend
```bash
# Local
curl http://localhost:5000/

# Production
curl https://your-backend.railway.app/
```

### Frontend
```bash
# Local
curl http://localhost:3000/

# Production
curl https://your-frontend.railway.app/
```

## Docker Cleanup

### Remove Unused Resources
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune

# Remove everything unused
docker system prune -a
```

### Free Up Space
```bash
# See disk usage
docker system df

# Clean up everything (careful!)
docker system prune -a --volumes
```

## Common Issues & Fixes

### "Port already in use"
```powershell
# Kill the process using the port
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

### "Cannot connect to Docker daemon"
- Start Docker Desktop
- Wait for it to fully start
- Try command again

### "Build failed"
```bash
# Clear cache and rebuild
docker-compose build --no-cache
```

### "Database connection failed"
- Check Neo4j Aura is running
- Verify credentials in .env
- Check IP whitelist in Neo4j console

### "CORS error"
- Verify CLIENT_URL matches frontend URL exactly
- Check both services are running
- Restart backend after changing CLIENT_URL

## Development Workflow

### Making Changes

1. **Edit code** in your IDE
2. **Rebuild** if needed:
   ```bash
   docker-compose up -d --build
   ```
3. **View logs** to check:
   ```bash
   docker-compose logs -f
   ```
4. **Test** at http://localhost:3000

### Deploying Changes

1. **Commit changes**:
   ```bash
   git add .
   git commit -m "Description"
   ```
2. **Push to GitHub**:
   ```bash
   git push origin main
   ```
3. **Railway auto-deploys** - check dashboard

## Monitoring

### View Logs
```bash
# Real-time logs
docker-compose logs -f

# Search logs
docker-compose logs | grep "error"
```

### Check Status
```bash
# Container status
docker-compose ps

# Resource usage
docker stats

# Health status
docker inspect --format='{{.State.Health.Status}}' social-network-server
```

## Quick Fixes

### Restart Everything
```bash
docker-compose restart
```

### Rebuild One Service
```bash
docker-compose up -d --build server
```

### Reset Database Connection
```bash
docker-compose restart server
```

### Clear All Data
```bash
docker-compose down -v
docker-compose up --build
```

---

**💡 Pro Tip**: Bookmark this file for quick reference!

For detailed guides, see:
- [README.md](./README.md)
- [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md)
- [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md)
