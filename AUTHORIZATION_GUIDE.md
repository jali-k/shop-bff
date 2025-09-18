# Authorization Best Practices Guide

## 🏗️ Multi-Layer Security Architecture

### Layer 1: Authentication (Who are you?)

```javascript
// JWT token validation
const { user } = await AuthService.verifyToken(token);
req.user = user; // { id, email, role, ... }
```

### Layer 2: Role-Based Authorization (What can you do?)

```javascript
// Check if role has permission
authorizationService.hasPermission(userRole, "cart:write:own");
```

### Layer 3: Resource Ownership (Can you access THIS resource?)

```javascript
// Validate that user owns the resource
if (cart.userId !== req.user.id) {
  throw new Error("Unauthorized");
}
```

## 🎯 Best Practice Implementation

### 1. **Centralized Permission System**

Define all permissions in one place:

```javascript
const ROLE_PERMISSIONS = {
  CUSTOMER: {
    "cart:read:own": true, // Can read their own cart
    "cart:write:own": true, // Can modify their own cart
    "cart:read:any": false, // Cannot read others' carts
    "orders:read:own": true,
    "products:read": true,
    "products:write": false,
  },
  SUPPLIER: {
    "products:write:own": true, // Can edit their own products
    "products:read": true,
    "cart:read:own": false, // Suppliers don't have carts
  },
  STEWARD: {
    // Admin - can do everything
    "cart:read:any": true,
    "cart:write:any": true,
    "orders:read:any": true,
    "products:write:any": true,
  },
};
```

### 2. **Consistent Route Protection Pattern**

Apply the same pattern across ALL routes:

```javascript
// Pattern: authenticate → authorize → validate → execute
router.get(
  "/resource/:id",
  authenticate, // Who are you?
  requirePermission("resource", "read", true), // What can you do?
  validateOwnership, // Do you own this?
  async (req, res, next) => {
    // Execute action
    // Business logic here
  }
);
```

### 3. **Service-Level Authorization**

Even if routes are protected, services should double-check:

```javascript
class CartService {
  async getUserCart(userId, userRole) {
    // Service-level authorization
    if (userRole === "SUPPLIER") {
      throw new Error("Suppliers cannot access carts");
    }

    // Always filter by authenticated user ID
    return await httpService.getCartByUserId(userId);
  }
}
```

## 🔐 Security Patterns by Resource Type

### **Cart/User-Specific Resources**

```javascript
// ✅ SECURE - User-centric approach
GET /api/cart                    // Gets authenticated user's cart
POST /api/cart/items            // Adds to authenticated user's cart
PUT /api/cart/items/:itemId     // Updates user's cart item (validates ownership)

// ❌ INSECURE - Resource-centric approach
GET /api/carts/:cartId          // Exposes cart IDs
PUT /api/carts/:cartId/items    // Allows accessing other carts
```

### **Products/Public Resources**

```javascript
// ✅ SECURE - Role-based filtering
GET /api/products               // Different data based on role
PUT /api/products/:id           // Only supplier (owner) or admin

// Apply at route level:
router.put('/products/:id',
  authenticate,
  requirePermission('products', 'write', true), // Check ownership
  async (req, res, next) => {
    // Service validates the product belongs to the supplier
    await productService.updateProduct(req.params.id, req.body, req.user)
  }
)
```

### **Admin Resources**

```javascript
// ✅ SECURE - Admin-only with clear separation
GET /api/admin/users            // Only stewards
GET /api/admin/orders           // Only stewards
GET /api/admin/cart/:userId     // Admin access to any cart

router.get('/admin/*',
  authenticate,
  requireAdmin,                 // Simple admin check
  // ... business logic
)
```

## 🛡️ Implementation Strategy

### Step 1: Define Your Permission Matrix

Create a comprehensive table:

| Resource | Action    | Customer | Supplier | Steward |
| -------- | --------- | -------- | -------- | ------- |
| Cart     | Read Own  | ✅       | ❌       | ✅      |
| Cart     | Read Any  | ❌       | ❌       | ✅      |
| Products | Read All  | ✅       | ✅       | ✅      |
| Products | Write Own | ❌       | ✅       | ✅      |
| Products | Write Any | ❌       | ❌       | ✅      |
| Orders   | Read Own  | ✅       | ✅       | ✅      |
| Orders   | Read Any  | ❌       | ❌       | ✅      |

### Step 2: Create Middleware Chain

```javascript
// Standard protection chain
const protectResource = (resource, action, checkOwnership = false) => [
  authenticate,
  requirePermission(resource, action, checkOwnership),
  validateInput, // Optional validation
];

// Usage
router.get("/cart", ...protectResource("cart", "read", true), handler);
router.post(
  "/products",
  ...protectResource("products", "write", true),
  handler
);
```

### Step 3: Apply Consistently

Every route should follow the same pattern:

```javascript
// Template for all routes
router.method(
  "/endpoint",
  authenticate, // Always first
  requirePermission(resource, action, ownership), // Authorization
  validateInput, // Input validation
  async (req, res, next) => {
    // Business logic
    try {
      // Use req.user.id (from JWT)
      // Never trust client-provided user IDs
      const result = await service.method(req.user.id, req.body, req.user.role);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
);
```

## ✅ Security Checklist

For every endpoint, ask:

1. **Authentication**: Is the user logged in? ✅
2. **Authorization**: Does their role allow this action? ✅
3. **Ownership**: If it's a user resource, do they own it? ✅
4. **Input Validation**: Is the input safe and valid? ✅
5. **Service Validation**: Does the service double-check permissions? ✅

## 🚨 Common Pitfalls to Avoid

### ❌ **Trusting Client Data**

```javascript
// DON'T DO THIS
const userId = req.body.userId; // Client can lie about this
```

### ❌ **Inconsistent Protection**

```javascript
// DON'T DO THIS - Some routes protected, others not
router.get("/cart", authenticate, handler); // Protected
router.post("/cart/items", handler); // NOT protected ❌
```

### ❌ **Role Hardcoding**

```javascript
// DON'T DO THIS
if (req.user.role === "CUSTOMER") {
  // Hardcoded role check scattered everywhere
}

// DO THIS INSTEAD
requirePermission("cart", "read", true); // Centralized permission system
```

### ❌ **Resource ID Exposure**

```javascript
// DON'T DO THIS
GET /api/carts/:cartId         // Exposes cart IDs

// DO THIS INSTEAD
GET /api/cart                  // User's own cart only
```

## 🎯 Answer to Your Question

**"What is the best practice to implement this?"**

**The answer is: Multi-layer authorization with:**

1. **Centralized Permission System** - One place to define who can do what
2. **Consistent Middleware Chain** - Same protection pattern for all routes
3. **User-Centric API Design** - Routes based on "my resources" not "resource IDs"
4. **Service-Level Validation** - Double-check at the service layer
5. **Clear Separation** - Different endpoints for different access levels

This approach ensures that **Customer B can NEVER access Customer A's data** across ALL services, not just the cart!
