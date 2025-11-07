# SlotSwapper API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require a JWT token. Include it in the Authorization header:
```
Authorization: Bearer <your_token_here>
```

---

## Authentication Endpoints

### 1. Sign Up
Create a new user account.

**Endpoint:** `POST /auth/signup`  
**Access:** Public  

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation Rules:**
- `name`: 2-50 characters, required
- `email`: Valid email format, required, unique
- `password`: Min 6 characters, must contain at least one number, required

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-11-05T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (409 - Conflict):**
```json
{
  "success": false,
  "error": "User with this email already exists"
}
```

**Error Response (400 - Validation Error):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

---

### 2. Login
Authenticate an existing user.

**Endpoint:** `POST /auth/login`  
**Access:** Public  

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-11-05T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 - Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

---

### 3. Get Current User
Get the profile of the currently authenticated user.

**Endpoint:** `GET /auth/me`  
**Access:** Private (requires authentication)  

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-11-05T10:30:00.000Z"
    }
  }
}
```

**Error Response (401 - Unauthorized):**
```json
{
  "success": false,
  "error": "You are not logged in. Please log in to access this resource."
}
```

---

### 4. Update Profile
Update the current user's profile information.

**Endpoint:** `PUT /auth/profile`  
**Access:** Private (requires authentication)  

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Smith"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Smith",
      "email": "john@example.com",
      "createdAt": "2025-11-05T10:30:00.000Z"
    }
  }
}
```

---

### 5. Change Password
Change the current user's password.

**Endpoint:** `PUT /auth/change-password`  
**Access:** Private (requires authentication)  

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```

**Validation Rules:**
- `currentPassword`: Required
- `newPassword`: Min 6 characters, must contain at least one number

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Current password is incorrect"
}
```

---

## Error Responses

### Common Error Codes

| Status Code | Description |
|------------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Not allowed to access resource |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 500 | Internal Server Error |

### Error Response Format
```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## Testing with cURL

### Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Testing with Postman

1. Import these as requests in Postman
2. Create an environment variable `token` 
3. After login/signup, save the token to the environment
4. Use `{{token}}` in the Authorization header for protected routes

---

## Rate Limiting

- **Window:** 15 minutes (configurable)
- **Max Requests:** 100 per window (configurable)
- **Scope:** Per IP address for `/api/*` routes

When rate limit is exceeded:
```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later."
}
```

---

## Security Features

✅ Password hashing with bcrypt  
✅ JWT token-based authentication  
✅ Token expiration (7 days default)  
✅ Rate limiting  
✅ Helmet security headers  
✅ CORS configuration  
✅ Input validation and sanitization  
✅ MongoDB injection protection  

---

## Event Management Endpoints

### 1. Create Event
Create a new calendar event/slot.

**Endpoint:** `POST /events`  
**Access:** Private (requires authentication)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Team Meeting",
  "description": "Weekly sync meeting",
  "startTime": "2025-11-10T10:00:00.000Z",
  "endTime": "2025-11-10T11:00:00.000Z"
}
```

**Validation Rules:**
- `title`: 3-100 characters, required
- `description`: Max 500 characters, optional
- `startTime`: Valid ISO 8601 date, cannot be in the past, required
- `endTime`: Valid ISO 8601 date, must be after startTime, required

**Success Response (201):**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "event": {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Team Meeting",
      "description": "Weekly sync meeting",
      "startTime": "2025-11-10T10:00:00.000Z",
      "endTime": "2025-11-10T11:00:00.000Z",
      "status": "BUSY",
      "userId": "507f1f77bcf86cd799439012",
      "createdAt": "2025-11-05T10:30:00.000Z",
      "updatedAt": "2025-11-05T10:30:00.000Z"
    }
  }
}
```

---

### 2. Get My Events
Get all events for the authenticated user.

**Endpoint:** `GET /events`  
**Access:** Private

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "events": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "Team Meeting",
        "startTime": "2025-11-10T10:00:00.000Z",
        "endTime": "2025-11-10T11:00:00.000Z",
        "status": "BUSY",
        "userId": "507f1f77bcf86cd799439012"
      }
    ]
  }
}
```

---

### 3. Get Event by ID
Get a single event by its ID.

**Endpoint:** `GET /events/:id`  
**Access:** Private (user must own the event)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "event": {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Team Meeting",
      "description": "Weekly sync",
      "startTime": "2025-11-10T10:00:00.000Z",
      "endTime": "2025-11-10T11:00:00.000Z",
      "status": "BUSY"
    }
  }
}
```

**Error Response (403):**
```json
{
  "success": false,
  "error": "You do not have permission to view this event"
}
```

---

### 4. Update Event
Update an existing event.

**Endpoint:** `PUT /events/:id`  
**Access:** Private (user must own the event)

**Request Body (all fields optional):**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "startTime": "2025-11-10T14:00:00.000Z",
  "endTime": "2025-11-10T15:00:00.000Z",
  "status": "SWAPPABLE"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "event": { ... }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "Cannot update event with pending swap request"
}
```

---

### 5. Delete Event
Delete an event.

**Endpoint:** `DELETE /events/:id`  
**Access:** Private (user must own the event)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

---

### 6. Update Event Status
Change event status between BUSY and SWAPPABLE.

**Endpoint:** `PATCH /events/:id/status`  
**Access:** Private (user must own the event)

**Request Body:**
```json
{
  "status": "SWAPPABLE"
}
```

**Valid Status Values:**
- `BUSY` - Normal event, not available for swapping
- `SWAPPABLE` - Available for other users to request a swap

**Success Response (200):**
```json
{
  "success": true,
  "message": "Event marked as swappable",
  "data": {
    "event": {
      "_id": "507f1f77bcf86cd799439011",
      "status": "SWAPPABLE",
      ...
    }
  }
}
```

---

### 7. Get My Swappable Events
Get only the swappable events for the authenticated user.

**Endpoint:** `GET /events/swappable/mine`  
**Access:** Private

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "events": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "Focus Block",
        "status": "SWAPPABLE",
        ...
      }
    ]
  }
}
```

---

## Event Status Flow

```
BUSY ←→ SWAPPABLE → SWAP_PENDING → BUSY (after swap accepted)
                                 ↓
                            SWAPPABLE (after swap rejected)
```

**Status Descriptions:**
- **BUSY**: Regular event, not available for swapping
- **SWAPPABLE**: User has marked this slot as available for swapping
- **SWAP_PENDING**: A swap request is pending for this slot (auto-managed)

---

## Testing Events with cURL

### Create Event
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "description": "Weekly sync",
    "startTime": "2025-11-10T10:00:00.000Z",
    "endTime": "2025-11-10T11:00:00.000Z"
  }'
```

### Get My Events
```bash
curl -X GET http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mark Event as Swappable
```bash
curl -X PATCH http://localhost:5000/api/events/EVENT_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "SWAPPABLE"}'
```

### Delete Event
```bash
curl -X DELETE http://localhost:5000/api/events/EVENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Swap Request Endpoints

### 1. Get Swappable Slots (Marketplace)
Get all available slots from other users that are marked as swappable.

**Endpoint:** `GET /swappable-slots`  
**Access:** Private

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "slots": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "Focus Block",
        "description": "Deep work",
        "startTime": "2025-11-12T14:00:00.000Z",
        "endTime": "2025-11-12T16:00:00.000Z",
        "status": "SWAPPABLE",
        "userId": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "Bob Smith",
          "email": "bob@example.com"
        }
      }
    ]
  }
}
```

---

### 2. Create Swap Request
Request to swap your slot with another user's slot.

**Endpoint:** `POST /swap-request`  
**Access:** Private

**Request Body:**
```json
{
  "mySlotId": "507f1f77bcf86cd799439013",
  "theirSlotId": "507f1f77bcf86cd799439014",
  "message": "Would love to swap! Works better for my schedule."
}
```

**Validation:**
- Both slots must exist
- You must own `mySlotId`
- You cannot own `theirSlotId` (can't swap with yourself)
- Both slots must be `SWAPPABLE`
- No existing pending request for these slots

**Success Response (201):**
```json
{
  "success": true,
  "message": "Swap request created successfully",
  "data": {
    "swapRequest": {
      "_id": "507f1f77bcf86cd799439015",
      "requesterId": {...},
      "requesterSlotId": {...},
      "targetUserId": {...},
      "targetSlotId": {...},
      "status": "PENDING",
      "message": "Would love to swap!",
      "createdAt": "2025-11-06T10:00:00.000Z"
    }
  }
}
```

**What Happens:**
1. Swap request created with `PENDING` status
2. Both slots' status changed to `SWAP_PENDING`
3. Slots cannot be modified until request is resolved

---

### 3. Respond to Swap Request
Accept or reject an incoming swap request.

**Endpoint:** `POST /swap-response/:requestId`  
**Access:** Private (target user only)

**Request Body:**
```json
{
  "accept": true
}
```

**If ACCEPTED (accept: true):**
1. Slot ownership is exchanged
2. Both slots set to `BUSY`
3. Request status set to `ACCEPTED`

**If REJECTED (accept: false):**
1. Both slots set back to `SWAPPABLE`
2. Request status set to `REJECTED`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Swap request accepted successfully",
  "data": {
    "swapRequest": {
      "_id": "507f1f77bcf86cd799439015",
      "status": "ACCEPTED",
      "respondedAt": "2025-11-06T10:30:00.000Z"
    }
  }
}
```

---

### 4. Get Incoming Requests
View swap requests that others have sent to you.

**Endpoint:** `GET /swap-requests/incoming`  
**Access:** Private

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "requests": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "requesterId": {
          "name": "Alice",
          "email": "alice@example.com"
        },
        "requesterSlotId": {
          "title": "Team Meeting",
          "startTime": "2025-11-10T10:00:00.000Z"
        },
        "targetSlotId": {
          "title": "Focus Block",
          "startTime": "2025-11-12T14:00:00.000Z"
        },
        "status": "PENDING",
        "message": "Would love to swap!",
        "createdAt": "2025-11-06T10:00:00.000Z"
      }
    ]
  }
}
```

---

### 5. Get Outgoing Requests
View swap requests that you have sent to others.

**Endpoint:** `GET /swap-requests/outgoing`  
**Access:** Private

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "requests": [...]
  }
}
```

---

### 6. Get Request History
View all your swap requests (both incoming and outgoing), including completed ones.

**Endpoint:** `GET /swap-requests/history`  
**Access:** Private

**Success Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": {
    "history": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "status": "ACCEPTED",
        "createdAt": "2025-11-06T10:00:00.000Z",
        "respondedAt": "2025-11-06T10:30:00.000Z"
      }
    ]
  }
}
```

---

### 7. Cancel Swap Request
Cancel a pending swap request (requester only).

**Endpoint:** `DELETE /swap-requests/:requestId`  
**Access:** Private (requester only)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Swap request cancelled successfully",
  "data": null
}
```

**What Happens:**
1. Swap request is deleted
2. Both slots set back to `SWAPPABLE`

---

## Complete Swap Flow Example

### Scenario: Alice wants to swap with Bob

**1. Alice marks her event as swappable:**
```bash
PATCH /api/events/{aliceEventId}/status
Body: { "status": "SWAPPABLE" }
```

**2. Bob marks his event as swappable:**
```bash
PATCH /api/events/{bobEventId}/status
Body: { "status": "SWAPPABLE" }
```

**3. Alice views available slots:**
```bash
GET /api/swappable-slots
```

**4. Alice requests a swap:**
```bash
POST /api/swap-request
Body: {
  "mySlotId": "{aliceEventId}",
  "theirSlotId": "{bobEventId}",
  "message": "Would love to swap!"
}
```
→ Both events now have status `SWAP_PENDING`

**5. Bob views incoming requests:**
```bash
GET /api/swap-requests/incoming
```

**6. Bob accepts the swap:**
```bash
POST /api/swap-response/{requestId}
Body: { "accept": true }
```
→ Ownership exchanged!  
→ Alice now owns Bob's event  
→ Bob now owns Alice's event  
→ Both events set to `BUSY`

---

## Testing Swap System with cURL

### Create Swap Request
```bash
curl -X POST http://localhost:5000/api/swap-request \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "mySlotId": "EVENT_ID_1",
    "theirSlotId": "EVENT_ID_2",
    "message": "Would love to swap!"
  }'
```

### Accept Swap
```bash
curl -X POST http://localhost:5000/api/swap-response/REQUEST_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"accept": true}'
```

### Reject Swap
```bash
curl -X POST http://localhost:5000/api/swap-response/REQUEST_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"accept": false}'
```

---

## Status Flow Diagram

```
Event Creation
      ↓
    BUSY ←──────────────┐
      ↓                  │
   SWAPPABLE            │
      ↓                  │
  SWAP_PENDING          │
      ↓                  │
   [Accept] → BUSY ─────┘
      or
   [Reject] → SWAPPABLE
```

---

*API Complete! 🎉*