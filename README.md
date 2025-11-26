# 🌐 Social Network Application

A full-stack social networking application built with Next.js, Express, and Neo4j, featuring real-time messaging, posts, likes, comments, and notifications.

## 🏗️ Architecture

- **Frontend**: Next.js 16 with React 19, TypeScript, and Tailwind CSS
- **Backend**: Express.js with Socket.IO for real-time features
- **Database**: Neo4j Aura (Graph Database)
- **Deployment**: Docker containers on Railway

## ✨ Features

- 🔐 User authentication and sessions
- 👤 User profiles with customizable bio, profile pictures, and cover photos
- 📝 Create, like, and comment on posts
- 💬 Real-time messaging with online/offline status
- 🔔 Real-time notifications
- 👥 Follow/unfollow users
- 📊 Activity feed showing friend activities
- 🔍 User search functionality
- 📱 Responsive design

## 🚀 Quick Start with Docker

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed
- Neo4j Aura account (free tier available)

### Option 1: Automated Start (Windows)

```powershell
.\start-docker.ps1
```

### Option 2: Manual Start

```bash
# Copy environment variables
cp .env.example .env

# Edit .env with your Neo4j credentials (if needed)

# Build and start containers
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Stop the Application

```bash
docker-compose down
```

## 🛠️ Local Development (Without Docker)

### Backend Setup

```bash
cd server
npm install
npm start
```

Server runs on http://localhost:5000

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

Client runs on http://localhost:3000

## 📦 Environment Variables

### Backend (.env)

```env
NEO4J_URI=neo4j+s://your-instance.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password
SESSION_SECRET=your-secret-key
CLIENT_URL=http://localhost:3000
PORT=5000
```

### Frontend

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 🌍 Deployment

### Deploy to Railway

See [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) for detailed deployment instructions.

**Quick Steps:**

1. Push code to GitHub
2. Connect Railway to your repository
3. Deploy backend service with environment variables
4. Deploy frontend service with backend URL
5. Update CORS settings

### Other Deployment Options

See [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md) for comprehensive Docker deployment guide.

## 📚 Documentation

- [Docker Deployment Guide](./DOCKER_DEPLOYMENT.md) - Comprehensive Docker setup
- [Railway Deployment Guide](./RAILWAY_DEPLOYMENT.md) - Railway-specific deployment
- [Messaging System](./MESSAGING_SYSTEM.md) - Real-time messaging architecture
- [Quick Start Messaging](./QUICK_START_MESSAGING.md) - Messaging feature guide
- [Real-time Fixes](./REALTIME_FIXES.md) - Real-time feature implementation

## 🗂️ Project Structure

```
social-network-app/
├── client/                      # Next.js frontend
│   ├── app/
│   │   ├── components/         # React components
│   │   ├── utils/              # Utilities and API client
│   │   ├── login/              # Login page
│   │   ├── profile/            # Profile pages
│   │   └── page.tsx            # Home page
│   ├── Dockerfile              # Client Docker config
│   └── package.json
│
├── server/                      # Express backend
│   ├── controllers/            # Route controllers
│   ├── routes/                 # API routes
│   ├── db/                     # Database configuration
│   ├── middleware/             # Express middleware
│   ├── socket/                 # Socket.IO handlers
│   ├── Dockerfile              # Server Docker config
│   └── index.js                # Entry point
│
├── docker-compose.yml          # Docker orchestration
├── .env.example                # Environment template
└── README.md                   # This file
```

## 🔧 Available Scripts

### Backend

- `npm start` - Start production server
- `npm run dev` - Start development server

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### Docker Issues

```bash
# Clear Docker cache
docker-compose down -v
docker-compose build --no-cache
docker-compose up

# View logs
docker-compose logs -f

# Check container status
docker-compose ps
```

### Port Conflicts

```powershell
# Windows - Kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Windows - Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### Database Connection

- Verify Neo4j Aura credentials in `.env`
- Check if IP is whitelisted in Neo4j Aura console
- Ensure database is running

## 🔒 Security

- Environment variables for sensitive data
- Session-based authentication
- CORS protection
- HTTP-only cookies
- Secure password hashing with bcrypt

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues and questions:

1. Check the documentation files
2. Review troubleshooting section
3. Check existing GitHub issues
4. Create a new issue with details

## 🎯 Roadmap

- [ ] Video/audio calls
- [ ] Group messaging
- [ ] Post sharing
- [ ] Hashtags and trending topics
- [ ] Advanced search filters
- [ ] Dark mode toggle
- [ ] Email notifications
- [ ] Mobile app (React Native)

---

Built with ❤️ using Next.js, Express, and Neo4j
