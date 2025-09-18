# Authentication API Documentation

## Overview

The Shop BFF now includes AWS Cognito authentication with role-based access control. There are three user roles:

- **CUSTOMER**: Can view approved products and active categories
- **SUPPLIER**: Can manage their own products and view relevant categories
- **STEWARD**: Full admin access to all products and categories

## Authentication Endpoints

### POST /api/auth/register

Register a new user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CUSTOMER", // Optional, defaults to CUSTOMER
  "companyName": "Company Name" // Required for SUPPLIER role
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "userId": "user-id",
    "email": "user@example.com",
    "role": "CUSTOMER",
    "message": "User registered successfully. Please verify your email."
  }
}
```

### POST /api/auth/login

Login with email and password.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "token": "jwt-token",
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CUSTOMER"
    },
    "expiresIn": "24h"
  }
}
```

### GET /api/auth/profile

Get current user profile (requires authentication).

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "user-id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "CUSTOMER"
  }
}
```

### PUT /api/auth/profile

Update user profile (requires authentication).

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Request Body:**

```json
{
  "firstName": "John Updated",
  "lastName": "Doe Updated",
  "companyName": "New Company" // Optional
}
```

### POST /api/auth/verify-token

Verify JWT token validity.

**Headers:**

```
Authorization: Bearer <jwt-token>
```

### GET /api/auth/roles

Get available user roles (public endpoint).

## Development Test Users

For development, you can use these dummy accounts:

1. **Customer Account:**

   - Email: `customer@example.com`
   - Password: `password123`
   - Role: CUSTOMER

2. **Supplier Account:**

   - Email: `supplier@example.com`
   - Password: `password123`
   - Role: SUPPLIER

3. **Steward Account:**
   - Email: `steward@example.com`
   - Password: `password123`
   - Role: STEWARD

## Role-Based Data Access

### Products Endpoint - GET /api/products

**CUSTOMER (or no auth):**

- Only approved products
- Response: `{ id, name, categoryId, price, stock: "low"|"high", description, imageUrl }`

**SUPPLIER:**

- All their products (in real app, filtered by supplierId)
- Response: `{ id, name, categoryId, price, stockCount, status, description, imageUrl, supplierId, createdAt, updatedAt }`

**STEWARD:**

- All products regardless of status
- Response: Full product details including admin fields

### Categories Endpoint - GET /api/categories

**CUSTOMER (or no auth):**

- Only active categories
- Response: `{ id, name, description, imageUrl }`

**SUPPLIER:**

- Active categories they can use
- Response: `{ id, name, description, imageUrl, status, supplierCommission, createdAt }`

**STEWARD:**

- All categories regardless of status
- Response: Full category details

## Usage Examples

### 1. Login and get products as customer

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "customer@example.com", "password": "password123"}'

# Use the token to get products
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer <your-jwt-token>"
```

### 2. Get products without authentication (customer view)

```bash
curl -X GET http://localhost:3000/api/products
```

### 3. Register a new supplier

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newsupplier@example.com",
    "password": "password123",
    "firstName": "Jane",
    "lastName": "Supplier",
    "role": "SUPPLIER",
    "companyName": "My Supply Company"
  }'
```
