# 🚀 How to Run Route Rover - Complete Guide

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## 📁 Project Structure

```
route-rover-main/
├── server/                 # Backend (Node.js + Express)
│   ├── controllers/        # API controllers
│   ├── routes/            # API routes
│   ├── config/            # Database configuration
│   ├── package.json       # Backend dependencies
│   └── server.js          # Main server file
├── src/                   # Frontend (React + Vite)
│   ├── components/        # React components
│   ├── pages/            # React pages
│   ├── services/         # API services
│   └── data/             # Static data
├── package.json          # Frontend dependencies
└── README.md
```

## 🔧 Installation Steps

### Step 1: Clone the Repository (if not already done)
```bash
git clone <repository-url>
cd route-rover-main
```

### Step 2: Install Frontend Dependencies
```bash
# In the root directory (route-rover-main)
npm install
```

### Step 3: Install Backend Dependencies
```bash
# Navigate to server directory
cd server
npm install
cd ..
```

## 🚀 Running the Application

### Method 1: Run Both Frontend and Backend Separately

#### 🖥️ **Running the Backend Server**

1. **Open Terminal/Command Prompt**
2. **Navigate to the server directory:**
   ```bash
   cd route-rover-main/server
   ```

3. **Start the backend server:**
   ```bash
   npm start
   ```

4. **Verify backend is running:**
   - You should see: `Server running on http://localhost:5000`
   - The server will display registered routes:
     ```
     Registered routes:
       - /api/trains/*
       - /api/bookings/*
       - /api/ai/*
       - /api/payments/*
       - /api/register (POST)
       - /api/login (POST)
     ```

#### 🌐 **Running the Frontend Application**

1. **Open a NEW Terminal/Command Prompt** (keep backend running)
2. **Navigate to the root directory:**
   ```bash
   cd route-rover-main
   ```

3. **Start the frontend development server:**
   ```bash
   npm run dev
   ```

4. **Verify frontend is running:**
   - You should see: `Local: http://localhost:5173/`
   - The application will automatically open in your browser

### Method 2: Quick Start Commands

#### For Windows (PowerShell/CMD):
```bash
# Terminal 1 - Backend
cd route-rover-main\server
npm start

# Terminal 2 - Frontend (open new terminal)
cd route-rover-main
npm run dev
```

#### For macOS/Linux:
```bash
# Terminal 1 - Backend
cd route-rover-main/server
npm start

# Terminal 2 - Frontend (open new terminal)
cd route-rover-main
npm run dev
```

## 🌐 Accessing the Application

Once both servers are running:

- **Frontend (React App)**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Documentation**: Available at backend endpoints

## 🔍 Verification Steps

### ✅ Backend Verification
1. **Check server logs** - Should show "Server running on http://localhost:5000"
2. **Test API endpoint** - Visit: http://localhost:5000/api/trains/all
3. **Database connection** - Should see train data in JSON format

### ✅ Frontend Verification
1. **Check browser** - Application should load at http://localhost:5173
2. **Test navigation** - All pages should be accessible
3. **Test API calls** - Train search should work properly

## 🛠️ Troubleshooting

### Common Issues and Solutions

#### ❌ **Port Already in Use**
```bash
# If port 5000 is busy (backend)
Error: listen EADDRINUSE: address already in use :::5000

# Solution: Kill the process or use different port
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

```bash
# If port 5173 is busy (frontend)
Error: Port 5173 is in use

# Solution: Vite will automatically suggest another port
# Press 'y' to use the suggested port (usually 5174)
```

#### ❌ **Module Not Found**
```bash
Error: Cannot find module 'express'

# Solution: Install dependencies
cd server
npm install
```

#### ❌ **Database Connection Issues**
```bash
# If you see SQLite errors
# Solution: Database will be created automatically
# Check if server/database.sqlite file exists
```

#### ❌ **CORS Issues**
```bash
# If frontend can't connect to backend
# Solution: Backend is configured for CORS
# Ensure both servers are running on correct ports
```

## 📊 System Health Check

### Quick Test Commands

#### Test Backend APIs:
```bash
# Test train search
curl http://localhost:5000/api/trains/all

# Test specific train
curl "http://localhost:5000/api/trains?searchOption=SEARCH%20by%20number&number=12301"
```

#### Test Frontend:
- Open browser to http://localhost:5173
- Try searching for trains
- Test booking flow
- Check payment system

## 🔄 Development Workflow

### For Development:
1. **Keep both servers running** during development
2. **Frontend auto-reloads** when you make changes
3. **Backend requires restart** for server-side changes
4. **Database changes** may require server restart

### Making Changes:
- **Frontend changes**: Saved automatically, browser refreshes
- **Backend changes**: Restart server with `Ctrl+C` then `npm start`
- **Database changes**: May need to delete `server/database.sqlite` to reset

## 🎯 Features Available

Once running, you can access:

### ✅ **Core Features**
- 🔍 Train search (by number, name, or stations)
- 🎫 Class-wise ticket booking (1A, 2A, 3A, SL, General)
- 💳 Payment processing (UPI, Card, Net Banking, Wallet)
- 📱 Real-time train tracking
- 🤖 AI Assistant with voice support
- 📊 Booking history and management
- 🚉 Station information with details

### ✅ **Advanced Features**
- 📧 User registration and login
- 🎫 Digital ticket generation
- 💰 Class-wise fare calculation
- 🔔 Real-time notifications
- 📱 Mobile-responsive design
- 🌐 Multi-language support (English + Hindi)

## 📞 Support

If you encounter any issues:

1. **Check both terminals** for error messages
2. **Verify ports** are not blocked by firewall
3. **Ensure Node.js version** is 16 or higher
4. **Clear browser cache** if frontend issues persist
5. **Restart both servers** if problems continue

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Backend shows "Server running on http://localhost:5000"
- ✅ Frontend loads at http://localhost:5173
- ✅ Train search returns results
- ✅ Booking flow works end-to-end
- ✅ Payment system processes transactions
- ✅ AI Assistant responds to queries

---

**🚀 You're all set! The complete Route Rover train reservation system with payment gateway is now running!**