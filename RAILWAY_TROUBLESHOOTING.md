# Railway Deployment Troubleshooting

## Current Status
- ✅ Dockerfiles updated with explicit file copying
- ✅ Using Node 20
- ✅ Simplified build stages

## If Build Still Fails

### Check Railway Service Settings

**For BOTH Server and Client services:**

1. **Go to Service → Settings → Build**
2. **Verify these settings:**
   - **Builder:** `DOCKERFILE`
   - **Dockerfile Path:** `Dockerfile` (not `./Dockerfile` or `/Dockerfile`)
   - **Root Directory:** 
     - Server: `server`
     - Client: `client`
   - **Watch Paths:** Leave empty or set to `/`

### Common Issues

#### Issue: "Cannot find module '/app/index.js'"
**Solution:**
- The Dockerfile isn't copying files correctly
- Check that Root Directory is set to `server` (not `/server` or `./server`)
- Verify `.dockerignore` isn't blocking necessary files

#### Issue: "node_modules not found" in multi-stage build
**Solution:**
- The deps stage failed to install packages
- Check build logs for npm errors
- Ensure package.json and package-lock.json are being copied

#### Issue: Build uses wrong Node version
**Solution:**
- Railway is using Railpack instead of Dockerfile
- Manually set Builder to "DOCKERFILE" in settings
- Remove any `nixpacks.toml` or `railway.toml` files

## Alternative: Single-Stage Builds

If multi-stage builds keep failing, try these simpler Dockerfiles:

### Server (Simple)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install --production
RUN mkdir -p uploads
EXPOSE 8080
CMD ["node", "index.js"]
```

### Client (Simple)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

## Verify Deployment

### Server Health Check
```bash
curl https://your-server-url.railway.app/health
```

Should return:
```json
{"status":"ok","timestamp":"..."}
```

### Client Check
```bash
curl https://your-client-url.railway.app
```

Should return HTML content.

## Environment Variables Checklist

### Server
- [ ] NEO4J_URI
- [ ] NEO4J_USERNAME
- [ ] NEO4J_PASSWORD
- [ ] SESSION_SECRET
- [ ] CLIENT_URL (add AFTER client is deployed)
- [ ] NODE_ENV=production
- [ ] PORT=8080

### Client
- [ ] NEXT_PUBLIC_API_URL (your server URL)
- [ ] NODE_ENV=production
- [ ] PORT=3000

## Still Not Working?

Try deploying with simpler Dockerfiles first, then optimize later:

1. Delete both services in Railway
2. Create server service with simple Dockerfile
3. Wait for it to deploy successfully
4. Create client service with simple Dockerfile
5. Update environment variables
6. Test the deployment

## Contact Points

- Railway Logs: Check for specific error messages
- Build Logs: Look for npm install failures
- Runtime Logs: Check for missing files or modules
