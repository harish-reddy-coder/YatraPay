# 📡 YatraPay - Complete API Reference

**Base URL:** `http://localhost:3000`

**Authentication:** Bearer Token (JWT)

---

## 📑 Table of Contents
1. [Authentication](#authentication)
2. [Travel Routes](#travel-routes)
3. [Parcels](#parcels)
4. [Payments](#payments)
5. [WebSocket Events](#websocket-events)

---

## 🔐 Authentication

### POST `/auth/register`
Register a new user.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+919876543210",
  "password": "SecurePass123",
  "role": "BOTH"  // Optional: TRAVELER, SENDER, BOTH
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "fullName": "John Doe",
    "phone": "+919876543210",
    "role": "BOTH",
    "kycStatus": "PENDING",
    "trustScore": 5.0,
    "walletBalance": 0,
    "totalEarnings": 0,
    "createdAt": "2026-01-23T10:00:00Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `400` - User already exists
- `400` - Validation error

---

### POST `/auth/login`
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:** `200 OK`
```json
{
  "user": { /* User object */ },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401` - Invalid credentials

---

## 🗺️ Travel Routes

### POST `/travel-routes`
Create a new travel route.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fromLocation": "Delhi Railway Station",
  "toLocation": "Mumbai Central",
  "fromCoordinates": {
    "lat": 28.6428,
    "lng": 77.2197
  },
  "toCoordinates": {
    "lat": 19.0760,
    "lng": 72.8777
  },
  "routePolyline": {
    "type": "LineString",
    "coordinates": [
      [77.2197, 28.6428],
      [77.2500, 28.6500],
      // ... more coordinates
      [72.8777, 19.0760]
    ]
  },
  "departureTime": "2026-01-25T10:00:00Z",
  "estimatedArrivalTime": "2026-01-25T22:00:00Z",
  "travelMode": "TRAIN",  // BUS, TRAIN, FLIGHT, CAR, BIKE
  "vehicleNumber": "12345",  // Optional
  "ticketDocumentUrl": "https://...",  // Optional
  "maxParcelsAllowed": 2  // Optional, default: 2
}
```

**Response:** `201 Created`
```json
{
  "id": "route-uuid",
  "travelerId": "user-uuid",
  "fromLocation": "Delhi Railway Station",
  "toLocation": "Mumbai Central",
  "departureTime": "2026-01-25T10:00:00Z",
  "isActive": true,
  "currentParcelsCount": 0,
  "maxParcelsAllowed": 2,
  "createdAt": "2026-01-23T10:00:00Z"
}
```

**Errors:**
- `400` - KYC not verified
- `401` - Unauthorized

---

### GET `/travel-routes/my-routes`
Get user's active travel routes.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
[
  {
    "id": "route-uuid",
    "fromLocation": "Delhi Railway Station",
    "toLocation": "Mumbai Central",
    "departureTime": "2026-01-25T10:00:00Z",
    "currentParcelsCount": 1,
    "maxParcelsAllowed": 2,
    "isActive": true
  }
]
```

---

### GET `/travel-routes/:id`
Get specific travel route details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "id": "route-uuid",
  "travelerId": "user-uuid",
  "fromLocation": "Delhi Railway Station",
  "toLocation": "Mumbai Central",
  "fromCoordinates": { "lat": 28.6428, "lng": 77.2197 },
  "toCoordinates": { "lat": 19.0760, "lng": 72.8777 },
  "routePolyline": { /* GeoJSON */ },
  "departureTime": "2026-01-25T10:00:00Z",
  "estimatedArrivalTime": "2026-01-25T22:00:00Z",
  "currentParcelsCount": 1,
  "maxParcelsAllowed": 2,
  "isActive": true
}
```

**Errors:**
- `404` - Route not found

---

### PUT `/travel-routes/:id/complete`
Mark route as completed.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Route completed successfully"
}
```

---

### DELETE `/travel-routes/:id`
Cancel a travel route.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Route cancelled successfully"
}
```

**Errors:**
- `400` - Cannot cancel route with assigned parcels

---

## 📦 Parcels

### POST `/parcels`
Create a parcel delivery request.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "pickupLocation": "Connaught Place, Delhi",
  "dropLocation": "Colaba, Mumbai",
  "pickupCoordinates": {
    "lat": 28.6315,
    "lng": 77.2167
  },
  "dropCoordinates": {
    "lat": 18.9220,
    "lng": 72.8347
  },
  "weightKg": 1.5,
  "category": "DOCUMENTS",  // DOCUMENTS, ELECTRONICS_SMALL, CLOTHES, BOOKS, GIFTS, FOOD_PACKAGED, MEDICINE
  "description": "Important documents for office",
  "imageUrls": ["https://..."],  // Optional
  "requiredByTime": "2026-01-26T10:00:00Z",
  "isUrgent": false  // Optional
}
```

**Response:** `201 Created`
```json
{
  "id": "parcel-uuid",
  "senderId": "user-uuid",
  "pickupLocation": "Connaught Place, Delhi",
  "dropLocation": "Colaba, Mumbai",
  "status": "PENDING_MATCH",
  "deliveryFee": 150,
  "travelerEarning": 127.50,
  "platformFee": 22.50,
  "pickupOTP": "123456",
  "deliveryOTP": "789012",
  "createdAt": "2026-01-23T10:00:00Z"
}
```

**Errors:**
- `400` - Weight exceeds 2kg
- `400` - Invalid category

---

### GET `/parcels/my-parcels`
Get all user's parcels (sent or assigned).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
[
  {
    "id": "parcel-uuid",
    "pickupLocation": "Connaught Place, Delhi",
    "dropLocation": "Colaba, Mumbai",
    "status": "MATCHED",
    "deliveryFee": 150,
    "assignedTravelerId": "traveler-uuid",
    "createdAt": "2026-01-23T10:00:00Z"
  }
]
```

---

### GET `/parcels/active`
Get traveler's active parcels.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
[
  {
    "id": "parcel-uuid",
    "pickupLocation": "Connaught Place, Delhi",
    "dropLocation": "Colaba, Mumbai",
    "status": "ACCEPTED",
    "weightKg": 1.5,
    "category": "DOCUMENTS",
    "travelerEarning": 127.50,
    "pickupOTP": "123456",
    "deliveryOTP": "789012"
  }
]
```

---

### PUT `/parcels/:id/accept`
Accept a matched parcel (traveler).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Parcel accepted successfully"
}
```

**Errors:**
- `400` - Not authorized
- `404` - Parcel not found

---

### PUT `/parcels/:id/confirm-pickup`
Confirm parcel pickup with OTP.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "otp": "123456"
}
```

**Response:** `200 OK`
```json
{
  "message": "Pickup confirmed successfully"
}
```

**Errors:**
- `400` - Invalid OTP

---

### PUT `/parcels/:id/confirm-delivery`
Confirm parcel delivery with OTP (releases payment).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "otp": "789012"
}
```

**Response:** `200 OK`
```json
{
  "message": "Delivery confirmed successfully"
}
```

**Errors:**
- `400` - Invalid OTP

---

## 💳 Payments

### POST `/payments/create-order/:parcelId`
Create Razorpay payment order.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "orderId": "order_abc123",
  "amount": 150,
  "currency": "INR",
  "key": "rzp_test_xxx"
}
```

---

### POST `/payments/verify`
Verify payment and hold in escrow.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "parcelId": "parcel-uuid",
  "paymentId": "pay_abc123",
  "signature": "signature_hash"
}
```

**Response:** `200 OK`
```json
{
  "message": "Payment verified and held in escrow"
}
```

---

### POST `/payments/withdraw`
Withdraw wallet balance to bank.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amount": 500
}
```

**Response:** `200 OK`
```json
{
  "message": "Withdrawal initiated successfully"
}
```

**Errors:**
- `400` - Insufficient balance

---

### GET `/payments/transactions`
Get transaction history.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
[
  {
    "id": "txn-uuid",
    "type": "CREDIT",
    "amount": 127.50,
    "balanceAfter": 127.50,
    "description": "Delivery payment for parcel xxx",
    "status": "COMPLETED",
    "createdAt": "2026-01-23T10:00:00Z"
  }
]
```

---

## 🔌 WebSocket Events

**Connection URL:** `ws://localhost:3000`

### Client → Server

#### `register`
Register user with WebSocket server.

**Emit:**
```javascript
socket.emit('register', {
  userId: 'user-uuid'
});
```

**Response:**
```javascript
{
  status: 'registered'
}
```

---

#### `updateLocation`
Send real-time location update.

**Emit:**
```javascript
socket.emit('updateLocation', {
  userId: 'user-uuid',
  location: {
    lat: 28.6428,
    lng: 77.2197
  }
});
```

---

### Server → Client

#### `parcelMatched`
Notify traveler of new matched parcel.

**Receive:**
```javascript
socket.on('parcelMatched', (data) => {
  console.log(data);
  // {
  //   message: 'New parcel matched to your route',
  //   parcel: { /* parcel object */ }
  // }
});
```

---

#### `parcelAccepted`
Notify sender that parcel was accepted.

**Receive:**
```javascript
socket.on('parcelAccepted', (data) => {
  console.log(data);
  // {
  //   message: 'Your parcel has been accepted',
  //   parcel: { /* parcel object */ }
  // }
});
```

---

#### `pickupConfirmed`
Notify sender of pickup confirmation.

**Receive:**
```javascript
socket.on('pickupConfirmed', (data) => {
  console.log(data);
  // {
  //   message: 'Parcel picked up successfully',
  //   parcel: { /* parcel object */ }
  // }
});
```

---

#### `deliveryCompleted`
Notify both parties of successful delivery.

**Receive:**
```javascript
socket.on('deliveryCompleted', (data) => {
  console.log(data);
  // {
  //   message: 'Parcel delivered successfully',
  //   parcel: { /* parcel object */ }
  // }
});
```

---

#### `locationUpdate`
Receive real-time location updates.

**Receive:**
```javascript
socket.on('locationUpdate', (data) => {
  console.log(data);
  // {
  //   userId: 'user-uuid',
  //   location: { lat: 28.6428, lng: 77.2197 }
  // }
});
```

---

## 🔑 Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

---

## 🏷️ Enum Values

### ParcelStatus
- `PENDING_MATCH` - Waiting for traveler match
- `MATCHED` - Matched with traveler
- `ACCEPTED` - Traveler accepted
- `PICKUP_CONFIRMED` - Picked up (OTP verified)
- `IN_TRANSIT` - In transit
- `DELIVERED` - Delivered successfully
- `CANCELLED` - Cancelled
- `FAILED` - Delivery failed

### ParcelCategory
- `DOCUMENTS`
- `ELECTRONICS_SMALL`
- `CLOTHES`
- `BOOKS`
- `GIFTS`
- `FOOD_PACKAGED`
- `MEDICINE`
- `OTHER`

### UserRole
- `TRAVELER`
- `SENDER`
- `BOTH`

### KYCStatus
- `PENDING`
- `VERIFIED`
- `REJECTED`

### TravelMode
- `BUS`
- `TRAIN`
- `FLIGHT`
- `CAR`
- `BIKE`

---

## 📝 Example Usage (JavaScript)

```javascript
// Register user
const response = await fetch('http://localhost:3000/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+919876543210',
    password: 'SecurePass123'
  })
});

const { user, access_token } = await response.json();

// Create parcel with token
const parcelResponse = await fetch('http://localhost:3000/parcels', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${access_token}`
  },
  body: JSON.stringify({
    pickupLocation: 'Delhi',
    dropLocation: 'Mumbai',
    pickupCoordinates: { lat: 28.6428, lng: 77.2197 },
    dropCoordinates: { lat: 19.0760, lng: 72.8777 },
    weightKg: 1.5,
    category: 'DOCUMENTS',
    description: 'Important documents',
    requiredByTime: '2026-01-26T10:00:00Z'
  })
});

const parcel = await parcelResponse.json();
```

---

## 🔐 Authentication Flow

```
1. Register/Login → Receive JWT token
2. Store token in localStorage/cookies
3. Add token to Authorization header for all requests
4. Token expires in 7 days (configurable)
5. Re-login when token expires
```

---

## 🎯 Rate Limiting

Currently not implemented. In production:
- 100 requests/minute per IP
- 1000 requests/hour per user

---

## 🛠️ Testing with cURL

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"John","email":"john@test.com","phone":"+919999999999","password":"Test@123"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"Test@123"}'

# Get routes (with token)
curl http://localhost:3000/travel-routes/my-routes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

**End of API Reference**

For more details, see README.md and PROJECT-SUMMARY.md
