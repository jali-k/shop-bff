# Manual Typing & Understanding Guide

## Building the Shop BFF from Scratch

This guide will help you understand the Shop BFF architecture by manually typing each file in the correct order. This hands-on approach will give you deep insights into enterprise Node.js patterns.

## 🎯 Learning Objectives

By manually typing this project, you'll understand:

- **Multi-layer security architecture** (Authentication → Authorization → Business Logic)
- **Role-based access control** (CUSTOMER, SUPPLIER, STEWARD)
- **Secure API design** patterns
- **Microservice communication** patterns
- **Enterprise error handling** and validation
- **Configuration management** best practices

## 📋 File Creation Order & Learning Focus

### **Phase 1: Project Foundation**

_Focus: Understanding project structure and dependencies_

1. **`package.json`**

   - 📚 **Learn**: Node.js project configuration, dependency management
   - 🔍 **Pay attention to**: Security packages (helmet, cors), auth packages (aws-sdk, jsonwebtoken)

2. **`.env.example`** & **`.env`**

   - 📚 **Learn**: Environment-based configuration
   - 🔍 **Pay attention to**: Separation of secrets, different environments

3. **`.gitignore`**

   - 📚 **Learn**: Version control best practices
   - 🔍 **Pay attention to**: What should never be committed (secrets, node_modules)

4. **`.eslintrc.js`**
   - 📚 **Learn**: Code quality and consistency
   - 🔍 **Pay attention to**: Standard JavaScript practices

### **Phase 2: Core Configuration**

_Focus: Centralized configuration pattern_

5. **`src/config/index.js`**

   - 📚 **Learn**: Configuration centralization pattern
   - 🔍 **Pay attention to**: How environment variables are structured
   - 💡 **Key insight**: Single source of truth for all settings

6. **`src/middleware/errorHandler.js`**

   - 📚 **Learn**: Express error handling middleware
   - 🔍 **Pay attention to**: Different error types, production vs development responses
   - 💡 **Key insight**: Centralized error handling prevents code duplication

7. **`src/middleware/validation.js`**
   - 📚 **Learn**: Input validation with Joi
   - 🔍 **Pay attention to**: Schema definitions, validation middleware pattern
   - 💡 **Key insight**: Validate early, fail fast

### **Phase 3: Authentication Foundation**

_Focus: Security layer implementation_

8. **`src/services/authService.js`**

   - 📚 **Learn**: JWT tokens, password hashing, user roles
   - 🔍 **Pay attention to**: Dummy users for development, role definitions
   - 💡 **Key insight**: This is where "Who are you?" is answered
   - ⚠️ **Important**: Notice how sensitive data is handled

9. **`src/middleware/auth.js`**

   - 📚 **Learn**: Authentication middleware patterns
   - 🔍 **Pay attention to**: `authenticate` vs `optionalAuth` vs role-specific middleware
   - 💡 **Key insight**: Middleware chain determines security flow

10. **`src/services/authorizationService.js`**

    - 📚 **Learn**: Role-based access control (RBAC)
    - 🔍 **Pay attention to**: Permission matrix, resource ownership logic
    - 💡 **Key insight**: This is where "What can you do?" is answered
    - ⚠️ **Critical**: Understand the permission patterns

11. **`src/middleware/authorization.js`**
    - 📚 **Learn**: Authorization middleware implementation
    - 🔍 **Pay attention to**: How permissions are enforced at route level
    - 💡 **Key insight**: Multiple authorization strategies for different needs

### **Phase 4: HTTP Communication**

_Focus: Microservice integration patterns_

12. **`src/services/httpService.js`**
    - 📚 **Learn**: Axios configuration, interceptors, error handling
    - 🔍 **Pay attention to**: Request/response logging, timeout handling
    - 💡 **Key insight**: Abstraction layer for external service calls
    - ⚠️ **Important**: Notice how errors are propagated

### **Phase 5: Business Services**

_Focus: Business logic and data transformation_

13. **`src/services/productService.js`**

    - 📚 **Learn**: Role-based data filtering, business logic separation
    - 🔍 **Pay attention to**: Different views for different roles
    - 💡 **Key insight**: Same data, different presentations based on user role
    - ⚠️ **Critical**: See how security is enforced at service level

14. **`src/services/categoryService.js`**

    - 📚 **Learn**: Consistent service patterns
    - 🔍 **Pay attention to**: Similar structure to productService
    - 💡 **Key insight**: Reusable patterns across services

15. **`src/services/cartService.js`**
    - 📚 **Learn**: Resource ownership validation, user-centric design
    - 🔍 **Pay attention to**: How ownership is validated at every operation
    - 💡 **Key insight**: This is the answer to "Can Customer B access Customer A's cart?"
    - ⚠️ **Critical**: Study the security patterns here

### **Phase 6: Routes (API Layer)**

_Focus: HTTP API design and middleware orchestration_

16. **`src/routes/index.js`**

    - 📚 **Learn**: Health check patterns, API information endpoints
    - 🔍 **Pay attention to**: Simple route structure

17. **`src/routes/auth.js`**

    - 📚 **Learn**: Authentication API design
    - 🔍 **Pay attention to**: Validation schemas, error responses
    - 💡 **Key insight**: Clean separation of concerns

18. **`src/routes/products.js`**

    - 📚 **Learn**: Public API design with optional authentication
    - 🔍 **Pay attention to**: `optionalAuth` usage, role-based responses
    - 💡 **Key insight**: Same endpoint, different data based on authentication
    - ⚠️ **Important**: Notice public access pattern

19. **`src/routes/categories.js`**

    - 📚 **Learn**: Consistent route patterns
    - 🔍 **Pay attention to**: Similar structure to products
    - 💡 **Key insight**: Pattern reusability

20. **`src/routes/cart.js`**
    - 📚 **Learn**: Secure resource management
    - 🔍 **Pay attention to**: Authentication requirements, ownership validation
    - 💡 **Key insight**: User-centric API design (no resource ID exposure)
    - ⚠️ **Critical**: Study the security middleware chain

### **Phase 7: Main Application**

_Focus: Application orchestration and integration_

21. **`src/app.js`**
    - 📚 **Learn**: Express application setup, middleware ordering
    - 🔍 **Pay attention to**: Middleware order (security → parsing → routes → error handling)
    - 💡 **Key insight**: Middleware order matters for security
    - ⚠️ **Important**: Notice graceful shutdown handling

## 🧪 Testing Strategy

### **After Each Phase, Test:**

**Phase 2 (Config):**

```bash
npm install
node src/app.js
# Should start without errors
```

**Phase 3 (Auth):**

```bash
# Test health endpoint
curl http://localhost:3000/api/health
```

**Phase 6 (Routes):**

```bash
# Test public access
curl http://localhost:3000/api/products
curl http://localhost:3000/api/categories

# Test authentication
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "customer@example.com", "password": "password123"}'
```

**Phase 7 (Complete):**

```bash
# Test authenticated cart access
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer <token-from-login>"

# Test unauthorized cart access (should fail)
curl -X GET http://localhost:3000/api/cart
```

## 💡 Key Concepts to Master

### **1. Security Layers**

```
HTTP Request → Authentication → Authorization → Business Logic → Response
```

### **2. Permission Matrix Understanding**

```
Resource | Action | Customer | Supplier | Steward
Cart     | Read   | Own Only | No       | Any
Products | Read   | Public   | All      | All
Products | Write  | No       | Own Only | Any
```

### **3. API Design Patterns**

```bash
# ✅ SECURE - User-centric
GET /api/cart              # My cart only

# ❌ INSECURE - Resource-centric
GET /api/carts/:cartId     # Any cart by ID
```

### **4. Middleware Chain Pattern**

```javascript
router.get(
  "/resource",
  authenticate, // Who are you?
  requirePermission(), // What can you do?
  validateInput, // Is input valid?
  businessLogic // Execute action
);
```

## 🎯 Focus Questions While Typing

Ask yourself these questions as you type each file:

### **Configuration Files:**

- How are secrets managed?
- How does environment configuration work?

### **Authentication:**

- How is user identity established?
- Where are passwords stored/verified?
- How do JWT tokens work?

### **Authorization:**

- How are permissions defined?
- How is resource ownership validated?
- What happens when permission is denied?

### **Services:**

- How is business logic separated from HTTP handling?
- How are different user roles handled?
- How are external services called?

### **Routes:**

- How is the middleware chain structured?
- What makes an endpoint public vs private?
- How are errors handled and returned?

## 🚀 Completion Checklist

After typing everything, you should understand:

- [ ] How JWT authentication works
- [ ] How role-based permissions are enforced
- [ ] Why Customer B can't access Customer A's cart
- [ ] How public endpoints work without authentication
- [ ] How different roles see different data
- [ ] How microservice communication is handled
- [ ] How errors are caught and returned
- [ ] How input validation works
- [ ] How configuration is managed
- [ ] How the middleware chain provides security

## 🎖️ Mastery Test

Can you answer these questions?

1. **Security**: What are the 3 layers of security in this system?
2. **Access**: Why can't a supplier access cart endpoints?
3. **Data**: Why do customers see stock as "low/high" but suppliers see actual numbers?
4. **Design**: Why is `GET /api/cart` secure but `GET /api/carts/:id` wouldn't be?
5. **Architecture**: How does the middleware chain enforce security?

If you can answer these confidently after typing, you've mastered the architecture! 🏆

## 📚 Additional Learning

After completing the manual typing:

1. Try modifying user roles and permissions
2. Add a new protected endpoint
3. Implement a new business service
4. Add additional validation rules
5. Extend the authentication system

**Remember**: The goal isn't just to type code, but to understand the **why** behind each design decision. Every line serves a security, maintainability, or scalability purpose! 🧠💡
