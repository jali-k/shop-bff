# Public API Access Documentation

## 🌐 Public Endpoints (No Authentication Required)

The following endpoints are **publicly accessible** and do not require authentication tokens:

### **Products API**

```bash
# Get all products (public view)
GET /api/products

# Get single product (public view)
GET /api/products/:id

# With query parameters
GET /api/products?categoryId=1&page=1&limit=10
```

### **Categories API**

```bash
# Get all categories (public view)
GET /api/categories

# Get single category (public view)
GET /api/categories/:id

# With query parameters
GET /api/categories?page=1&limit=10
```

## 🔄 How Public Access Works

### **1. Optional Authentication**

Both products and categories use `optionalAuth` middleware:

- **With Token**: Returns role-based filtered data
- **Without Token**: Returns public/customer view

### **2. Public Data View**

When accessed without authentication, users get:

**Products:**

- Only **approved** products
- Stock count transformed to "low" or "high"
- Basic product information: `id, name, categoryId, price, stock, description, imageUrl`

**Categories:**

- Only **active** categories
- Basic category information: `id, name, description, imageUrl`

### **3. Enhanced Data with Authentication**

When accessed with valid tokens, users get role-specific data:

**Customers** (authenticated): Same as public view
**Suppliers** (authenticated): Their own products with full details
**Stewards** (authenticated): All products/categories with admin details

## 📝 Usage Examples

### **Public Access (No Token)**

```bash
# Anyone can access these without registration
curl -X GET http://localhost:3000/api/products
curl -X GET http://localhost:3000/api/categories
curl -X GET http://localhost:3000/api/products/123
```

**Response** (public view):

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Product Name",
      "categoryId": 2,
      "price": 29.99,
      "stock": "high",
      "description": "Product description",
      "imageUrl": "https://example.com/image.jpg"
    }
  ],
  "count": 1
}
```

### **Authenticated Access**

```bash
# With authentication token
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer <token>"
```

**Response** (role-based view):

- **Customer**: Same as public
- **Supplier**: Includes their products with `stockCount`, `status`, `supplierId`
- **Steward**: All products with full admin details

## 🔐 Protected Endpoints

These endpoints **require authentication**:

### **Authentication**

```bash
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
GET /api/auth/profile      # Get user profile
PUT /api/auth/profile      # Update user profile
```

### **Cart (Customer Only)**

```bash
GET /api/cart              # Get my cart
POST /api/cart/items       # Add item to cart
PUT /api/cart/items/:id    # Update cart item
DELETE /api/cart/items/:id # Remove cart item
DELETE /api/cart           # Clear cart
```

### **Admin (Steward Only)**

```bash
GET /api/cart/admin/:userId # Admin access to user carts
```

## ✅ Benefits of This Design

1. **SEO Friendly**: Search engines can crawl product/category data
2. **User Experience**: Browsing without forced registration
3. **Performance**: Cached public data doesn't need token validation
4. **Security**: Sensitive operations still require authentication
5. **Flexibility**: Enhanced features available with authentication

## 🎯 Summary

- **Products & Categories**: ✅ Public access (no token needed)
- **Cart Operations**: 🔒 Authentication required
- **User Management**: 🔒 Authentication required
- **Admin Functions**: 🔒 Admin authentication required

This design allows for a modern e-commerce experience where users can browse products freely but need to authenticate for personalized features like cart management!
