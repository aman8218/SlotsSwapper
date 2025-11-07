# SlotSwapper Backend API

> A peer-to-peer time-slot scheduling application with atomic swap functionality

[![Node.js](https://img.shields.io/badge/Node.js-16.x-green.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.0-green.svg)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express-4.x-blue.svg)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Key Implementation Details](#key-implementation-details)
- [Testing](#testing)
- [Design Decisions](#design-decisions)
- [Challenges & Solutions](#challenges--solutions)
- [Future Enhancements](#future-enhancements)

## 🎯 Overview

SlotSwapper is a backend API that enables users to manage their calendar events and swap time slots with other users. The core innovation is the **atomic swap mechanism** that ensures data consistency when exchanging event ownership between users.

### The Problem

Users often have conflicting schedules and want to exchange time slots with others. Traditional calendar applications don't support peer-to-peer slot swapping with proper state management and data integrity.

### The Solution

SlotSwapper provides a robust API with:
- Event status lifecycle management (BUSY → SWAPPABLE → SWAP_PENDING → BUSY)
- Atomic transactions for swap operations
- Comprehensive validation and error handling
- Real-time marketplace of available slots

## ✨ Features

### Core Functionality

✅ **User Authentication**
- JWT-based authentication
- Secure password hashing with bcrypt
- Token-based session management

✅ **Event Management**
- CRUD operations for calendar events
- Event status management (BUSY, SWAPPABLE, SWAP_PENDING)
- User-specific event filtering
- Validation for time conflicts and past events

✅ **Swap System** (Core Feature)
- View marketplace of swappable slots from other users
- Create swap requests with validation
- Accept/Reject swap requests
- **Atomic ownership exchange** using MongoDB transactions
- Automatic status updates for involved events
- Request history tracking
- Cancel pending requests

### Technical Features

🔒 **Security**
- Rate limiting (100 requests/15 minutes)
- Helmet.js for HTTP headers security
- CORS configuration
- Input validation and sanitization
- SQL injection protection

⚡ **Performance & Reliability**
- MongoDB indexing for optimized queries
- Database transactions for data consistency
- Async/await error handling
- Graceful shutdown handling

📝 **Code Quality**
- Clean architecture (MVC pattern)
- Separation of concerns
- Reusable middleware
- Comprehensive error handling
- JSDoc comments

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js 16+ |
| **Framework** | Express.js 4.x |
| **Database** | MongoDB 5.0+ |
| **ODM** | Mongoose |
| **Authentication** | JWT (jsonwebtoken) |
| **Password Hashing** | bcryptjs |
| **Validation** | express-validator |
| **Security** | Helmet, CORS, express-rate-limit |
| **Logging** | Morgan |
| **Environment** | dotenv |

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── constants.js         # App constants & enums
│   ├── models/
│   │   ├── User.model.js        # User schema
│   │   ├── Event.model.js       # Event schema
│   │   ├── SwapRequest.model.js # SwapRequest schema
│   │   └── index.js             # Model exports
│   ├── controllers/
│   │   ├── auth.controller.js   # Auth logic
│   │   ├── event.controller.js  # Event CRUD
│   │   └── swap.controller.js   # Swap operations
│   ├── routes/
│   │   ├── auth.routes.js       # Auth endpoints
│   │   ├── event.routes.js      # Event endpoints
│   │   └── swap.routes.js       # Swap endpoints
│   ├── middleware/
│   │   ├── auth.middleware.js   # JWT verification
│   │   ├── errorHandler.js      # Global error handler
│   │   └── validation.middleware.js
│   ├── validators/
│   │   ├── auth.validator.js    # Auth validation rules
│   │   ├── event.validator.js   # Event validation rules
│   │   └── swap.validator.js    # Swap validation rules
│   ├── utils/
│   │   ├── AppError.js          # Custom error class
│   │   └── asyncHandler.js      # Async wrapper
│   ├── app.js                   # Express app setup
│   └── server.js                # Server entry point
├── tests/                       # Test files
├── .env.example                 # Environment template
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 16.0.0
- MongoDB >= 5.0
- npm >= 8.0.0

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd slotswapper-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/slotswapper
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRE=7d
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod

   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env with your Atlas connection string
   ```

5. **Run the application**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

6. **Verify it's running**
   ```bash
   curl http://localhost:5000/health
   ```

   Expected response:
   ```json
   {
     "success": true,
     "message": "Server is running",
     "timestamp": "2025-11-06T10:00:00.000Z"
   }
   ```

## 📚 API Documentation

See [API-DOCUMENTATION.md](./API-DOCUMENTATION.md) for complete API reference.

### Quick Reference

**Base URL:** `http://localhost:5000/api`

#### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user (Protected)
- `PUT /auth/profile` - Update profile (Protected)
- `PUT /auth/change-password` - Change password (Protected)

#### Events
- `POST /events` - Create event (Protected)
- `GET /events` - Get user's events (Protected)
- `GET /events/:id` - Get single event (Protected)
- `PUT /events/:id` - Update event (Protected)
- `DELETE /events/:id` - Delete event (Protected)
- `PATCH /events/:id/status` - Update event status (Protected)
- `GET /events/swappable/mine` - Get user's swappable events (Protected)

#### Swaps
- `GET /swappable-slots` - Get marketplace (Protected)
- `POST /swap-request` - Create swap request (Protected)
- `POST /swap-response/:requestId` - Accept/Reject swap (Protected)
- `GET /swap-requests/incoming` - Get incoming requests (Protected)
- `GET /swap-requests/outgoing` - Get outgoing requests (Protected)
- `GET /swap-requests/history` - Get request history (Protected)
- `DELETE /swap-requests/:requestId` - Cancel request (Protected)

### Example: Complete Swap Flow

```bash
# 1. User A: Mark event as swappable
curl -X PATCH http://localhost:5000/api/events/{eventId}/status \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"status": "SWAPPABLE"}'

# 2. User B: Mark event as swappable
# (same as above with User B's token)

# 3. User A: View available slots
curl -X GET http://localhost:5000/api/swappable-slots \
  -H "Authorization: Bearer {token}"

# 4. User A: Create swap request
curl -X POST http://localhost:5000/api/swap-request \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "mySlotId": "{userAEventId}",
    "theirSlotId": "{userBEventId}",
    "message": "Would love to swap!"
  }'

# 5. User B: Accept swap
curl -X POST http://localhost:5000/api/swap-response/{requestId} \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"accept": true}'
```

## 🔑 Key Implementation Details

### 1. Atomic Swap Transactions

The most critical feature is the swap mechanism, implemented using MongoDB transactions:

```javascript
// Pseudo-code of swap logic
const session = await mongoose.startSession();
session.startTransaction();

try {
  // 1. Verify both slots exist and are SWAPPABLE
  // 2. Exchange ownership
  const tempUserId = slot1.userId;
  slot1.userId = slot2.userId;
  slot2.userId = tempUserId;
  
  // 3. Update statuses to BUSY
  slot1.status = 'BUSY';
  slot2.status = 'BUSY';
  
  // 4. Save changes
  await slot1.save({ session });
  await slot2.save({ session });
  
  // 5. Commit transaction
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
}
```

**Why transactions?**
- Ensures all-or-nothing execution
- Prevents partial updates if something fails
- Maintains data consistency across multiple collections

### 2. Event Status Lifecycle

Events follow a strict state machine:

```
BUSY → SWAPPABLE → SWAP_PENDING → BUSY (on accept)
                        ↓
                   SWAPPABLE (on reject)
```

- **BUSY**: Regular event, not available for swapping
- **SWAPPABLE**: User has marked this for potential swaps
- **SWAP_PENDING**: A swap request is pending for this event
- Events in SWAP_PENDING cannot be modified or deleted

### 3. Validation Layers

Multiple validation layers ensure data integrity:

1. **Schema Validation** (Mongoose)
   - Field types, required fields, string lengths
   
2. **Custom Validators** (express-validator)
   - Business logic validation
   - Time validations (end > start, no past events)
   
3. **Controller Validation**
   - Ownership checks
   - Status checks
   - Relationship validations

### 4. Error Handling Strategy

Centralized error handling with custom error classes:

```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
```

All errors are caught and processed by a global error handler that:
- Formats error responses consistently
- Handles Mongoose errors
- Handles JWT errors
- Provides helpful error messages

## 🧪 Testing

See [TESTING-GUIDE.md](./TESTING-GUIDE.md) for detailed testing instructions.

### Quick Test

Run the manual test suite:

```bash
# Test authentication
node test-auth.js

# Test events
node test-events.js

# Test complete swap flow
node test-swap.js
```

### Test Coverage

The application includes:
- Authentication tests (29 tests)
- Event management tests (26 tests)
- Manual integration tests for swap flow
- Test scripts for quick verification

## 💡 Design Decisions

### 1. Why MongoDB?

**Chosen for:**
- Flexible schema for rapid development
- Excellent support for transactions (since v4.0)
- Native JSON support
- Easy to scale horizontally

**Alternative considered:** PostgreSQL (more rigid, but better for complex queries)

### 2. Why JWT instead of Sessions?

**Advantages:**
- Stateless (no server-side storage needed)
- Works well with microservices architecture
- Easy to scale across multiple servers
- Mobile-friendly

**Trade-off:** Cannot invalidate tokens (mitigated by short expiration times)

### 3. Why Transactions for Swaps?

**Critical because:**
- Swapping involves multiple documents (2 events + 1 request)
- Partial updates would corrupt data
- Need to ensure atomicity

**Alternative considered:** Two-phase commit (too complex for this use case)

### 4. Status Management

**Why three statuses instead of two?**
- SWAP_PENDING prevents race conditions
- Users cannot modify events with pending swaps
- Clear indication of event state to users

## 🎯 Challenges & Solutions

### Challenge 1: Preventing Double Swaps

**Problem:** Two users could simultaneously request the same slot

**Solution:**
- Unique compound index on (requesterSlotId, targetSlotId, status='PENDING')
- MongoDB enforces only one pending request per slot pair
- Transactions ensure atomic state changes

### Challenge 2: Handling Failed Transactions

**Problem:** What if a swap fails midway?

**Solution:**
- MongoDB transactions with automatic rollback
- Try-catch-finally pattern ensures cleanup
- Events return to SWAPPABLE state on failure

### Challenge 3: Time Zone Handling

**Problem:** Users in different time zones

**Solution:**
- Store all times in UTC (ISO 8601 format)
- Let frontend handle time zone conversion
- Validation uses UTC consistently

### Challenge 4: Performance with Large User Base

**Problem:** Querying swappable slots could be slow

**Solution:**
- Database indexes on userId and status
- Compound index on (userId, status, startTime)
- Pagination ready (can be added easily)

## 🚀 Future Enhancements

### High Priority
- [ ] WebSocket support for real-time notifications
- [ ] Email notifications for swap requests
- [ ] Pagination for large result sets
- [ ] Search and filter for marketplace

### Medium Priority
- [ ] User preferences (notification settings)
- [ ] Event categories/tags
- [ ] Recurring events support
- [ ] Time zone preferences per user

### Low Priority
- [ ] Event attachments
- [ ] Comments on swap requests
- [ ] User ratings/reviews
- [ ] Analytics dashboard

### Technical Debt
- [ ] Add more comprehensive test coverage
- [ ] Implement request logging
- [ ] Add API documentation with Swagger
- [ ] Containerize with Docker
- [ ] Set up CI/CD pipeline

## 📝 API Testing Tools

### Postman Collection

Import the Postman collection for easy API testing:

1. Create collection with base URL: `http://localhost:5000/api`
2. Add environment variable: `token`
3. After login/signup, save token to environment
4. Use `{{token}}` in Authorization header

### cURL Examples

See [API-DOCUMENTATION.md](./API-DOCUMENTATION.md) for complete cURL examples.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Aman**
- GitHub: [@aman8218](https://github.com/aman8218/)
- LinkedIn: [aman821](https://www.linkedin.com/in/aman821)
- Email: ak5654707@gmail.com

## 🙏 Acknowledgments

- ServiceHive for the technical challenge
- MongoDB documentation for transaction examples
- Express.js community for best practices
- All open-source contributors

---

## 📊 Project Statistics

- **Lines of Code:** ~2,500+
- **API Endpoints:** 19
- **Database Models:** 3 (User, Event, SwapRequest)
- **Middleware Functions:** 5
- **Validators:** 3 sets
- **Development Time:** ~2 weeks

---

**Built with ❤️ for the ServiceHive Full Stack Internship Challenge**

*For questions or issues, please open an issue on GitHub.*