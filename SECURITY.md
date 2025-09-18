# Cart Security Documentation

## 🚨 The Security Problem You Identified

**Scenario**: Customer B tries to access Customer A's cart

**Vulnerable Approach** (what we DON'T do):

```javascript
// BAD - Direct cart access by ID
GET /api/carts/:cartId  // Customer B could use Customer A's cart ID
```

**Attack Example**:

```bash
# Customer B with their own token accessing Customer A's cart
curl -X GET http://localhost:3000/api/carts/123 \
  -H "Authorization: Bearer <customer-b-token>"
```

## 🔒 Our Security Solution

### 1. **User-Based Resource Access** (Not Resource-Based)

Instead of exposing cart IDs, we use the authenticated user's ID:

```javascript
// SECURE - Always use authenticated user's ID
GET / api / cart; // Gets current user's cart only
```

### 2. **JWT Token Validation**

```javascript
// In middleware/auth.js
const token = authHeader.substring(7);
const { user } = await AuthService.verifyToken(token);
req.user = user; // Contains user.id, user.role, etc.
```

### 3. **Service-Level Authorization**

```javascript
// In cartService.js
async getUserCart(userId, userRole) {
  // Always use the userId from JWT token
  if (userRole === USER_ROLES.CUSTOMER) {
    // Customers can ONLY access their own cart
    return await httpService.getCartByUserId(userId)
  }
}
```

### 4. **Double Authorization Checks**

Even when we need to access specific items, we verify ownership:

```javascript
async updateCartItem(userId, itemId, quantity, userRole) {
  // First verify the item belongs to the user's cart
  const userCart = await this.getUserCart(userId, userRole)
  const itemExists = userCart?.items?.some(item => item.id === itemId)

  if (!itemExists) {
    throw new Error('Cart item not found or unauthorized')
  }
  // ... proceed with update
}
```

## 🛡️ Security Measures Implemented

### 1. **Authentication Required**

```javascript
router.get("/", authenticate, async (req, res, next) => {
  // req.user.id comes from verified JWT token
  const cart = await cartService.getUserCart(req.user.id, req.user.role);
});
```

### 2. **Role-Based Access Control**

```javascript
router.post('/items', authenticate, requireCustomer, ...)
// Only customers can add items to cart
```

### 3. **Resource Ownership Validation**

```javascript
// Service verifies that cart items belong to the requesting user
const itemExists = userCart?.items?.some((item) => item.id === itemId);
if (!itemExists) {
  throw new Error("Cart item not found or unauthorized");
}
```

### 4. **Admin Override (Steward Only)**

```javascript
router.get("/admin/:userId", authenticate, async (req, res, next) => {
  if (req.user.role !== "STEWARD") {
    return res.status(403).json({
      error: { message: "Admin access required" },
    });
  }
  // Only stewards can access other users' carts
});
```

## ✅ Secure API Endpoints

### Customer Cart Operations

```bash
# Get my cart (secure - uses JWT user ID)
GET /api/cart
Authorization: Bearer <token>

# Add item to my cart (secure - uses JWT user ID)
POST /api/cart/items
Authorization: Bearer <token>
{
  "productId": 123,
  "quantity": 2
}

# Update my cart item (secure - validates ownership)
PUT /api/cart/items/456
Authorization: Bearer <token>
{
  "quantity": 3
}

# Remove my cart item (secure - validates ownership)
DELETE /api/cart/items/456
Authorization: Bearer <token>

# Clear my cart (secure - uses JWT user ID)
DELETE /api/cart
Authorization: Bearer <token>
```

### Admin Operations (Steward Only)

```bash
# Admin access to any user's cart
GET /api/cart/admin/user123
Authorization: Bearer <steward-token>
```

## 🚫 What Customer B CANNOT Do

1. **Cannot access other carts directly**:

   ```bash
   # This endpoint doesn't exist
   GET /api/carts/123  ❌
   ```

2. **Cannot modify other users' items**:

   ```bash
   # Even if they know the item ID, ownership is validated
   PUT /api/cart/items/456  ❌ (if item belongs to Customer A)
   ```

3. **Cannot bypass authentication**:
   ```bash
   # All cart endpoints require valid JWT
   GET /api/cart  ❌ (without Authorization header)
   ```

## 🔍 Testing the Security

### Test 1: Customer B tries to access Customer A's data

```bash
# Customer B gets their own cart (secure)
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer <customer-b-token>"
# Result: Only Customer B's cart data

# Customer B tries to modify item that belongs to Customer A
curl -X PUT http://localhost:3000/api/cart/items/123 \
  -H "Authorization: Bearer <customer-b-token>" \
  -d '{"quantity": 5}'
# Result: 403 Unauthorized - item doesn't belong to Customer B
```

### Test 2: Admin access

```bash
# Steward can access any cart for admin purposes
curl -X GET http://localhost:3000/api/cart/admin/customer-a-id \
  -H "Authorization: Bearer <steward-token>"
# Result: Customer A's cart (admin access)
```

## 🎯 Key Takeaway

**The answer to your question**: Customer B **CANNOT** access Customer A's cart because:

1. There's no direct cart ID endpoint exposure
2. All operations use the authenticated user's ID from JWT
3. Item-level operations validate ownership
4. Proper authorization checks prevent cross-user access

The system is designed with **"user-centric" security** rather than **"resource-centric" security**.
