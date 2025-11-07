# 🚀 SlotSwapper - Quick Start Guide

> Get the API running in less than 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 16+ installed (`node --version`)
- ✅ MongoDB installed or MongoDB Atlas account
- ✅ npm installed (`npm --version`)

---

## ⚡ Quick Setup (5 Minutes)

### Step 1: Clone & Install (1 min)

```bash
cd backend
npm install
```

### Step 2: Configure Environment (1 min)

```bash
cp .env.example .env
```

**For MongoDB Atlas (Recommended):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/slotswapper
JWT_SECRET=your_random_secret_key_here
```

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/slotswapper
JWT_SECRET=your_random_secret_key_here
```

### Step 3: Start Server (1 min)

```bash
npm run dev
```

Expected output:
```
✅ MongoDB Connected: ...
🚀 Server running in development mode on port 5000
```

### Step 4: Verify (30 sec)

```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### Step 5: Test Complete Flow (2 min)

```bash
node test-swap.js
```

This will:
- ✅ Create two users
- ✅ Create events for both
- ✅ Mark events as swappable
- ✅ Create swap request
- ✅ Accept swap
- ✅ Verify ownership exchange

---

## 🎯 Quick Test Endpoints

### 1. Create User

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the `token` from response!

### 2. Create Event

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "description": "Weekly sync",
    "startTime": "2025-11-10T10:00:00.000Z",
    "endTime": "2025-11-10T11:00:00.000Z"
  }'
```

### 3. View Your Events

```bash
curl -X GET http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📱 Using Postman (Alternative)

1. **Import** the base URL: `http://localhost:5000/api`

2. **Create Environment Variable:**
   - Key: `token`
   - Value: (leave empty, will be set after login)

3. **Test Signup:**
   - Method: POST
   - URL: `{{baseUrl}}/auth/signup`
   - Body: (see JSON above)
   - Save token to environment

4. **Use Token:**
   - Add to Headers: `Authorization: Bearer {{token}}`

---

## 🔍 Troubleshooting

### ❌ "MongoDB connection failed"

**Solution 1 - Atlas:**
```bash
# Check your connection string in .env
# Ensure IP is whitelisted in Atlas
# Network Access → Add IP Address → Allow Access from Anywhere
```

**Solution 2 - Local:**
```bash
# Start MongoDB
mongod

# Or check if running
mongosh
```

### ❌ "Port 5000 already in use"

```bash
# Change port in .env
PORT=5001

# Or kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill
```

### ❌ "JWT secret error"

```bash
# Make sure .env has JWT_SECRET set
JWT_SECRET=any_random_string_here_at_least_32_chars
```

---

## 📚 Next Steps

Once server is running:

1. **Read API Docs:** See `API-DOCUMENTATION.md`
2. **Run Tests:** See `TESTING-GUIDE.md`
3. **Explore Code:** Check `README.md` for architecture details

---

## 🎯 Quick Demo Flow

Want to quickly demo the core feature? Run:

```bash
node test-swap.js
```

This automated test will:
1. Create Alice and Bob
2. Each creates an event
3. Both mark events as swappable
4. Alice views marketplace
5. Alice requests swap
6. Bob accepts
7. **Ownership successfully swapped!**

Watch the console for step-by-step progress.

---

## 📊 Available Scripts

```bash
npm run dev      # Development mode (auto-reload)
npm start        # Production mode
npm test         # Run tests
npm run lint     # Check code style
```

---

## 🆘 Need Help?

1. **Check logs** - Server outputs detailed error messages
2. **Review .env** - Ensure all variables are set
3. **MongoDB status** - Verify database is running
4. **Port conflicts** - Try different port
5. **Dependencies** - Run `npm install` again

---

## ✅ Success Checklist

Before moving forward, verify:

- [ ] Server starts without errors
- [ ] `/health` endpoint returns 200
- [ ] Can create user (signup)
- [ ] Can login and get token
- [ ] Can create event with token
- [ ] `test-swap.js` completes successfully

---

## 🚀 Ready to Test!

Your SlotSwapper API is now running!

**Access it at:** `http://localhost:5000/api`

**Health check:** `http://localhost:5000/health`

**Next:** Check `API-DOCUMENTATION.md` for all available endpoints.

---

**Happy Testing! 🎉**