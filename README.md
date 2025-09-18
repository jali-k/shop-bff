# Shop BFF (Backend for Frontend)

A Node.js Backend for Frontend service that acts as an intermediary between the React frontend and Spring Boot microservices, featuring AWS Cognito authentication and role-based access control.

## Features

- **Authentication**: AWS Cognito integration with JWT tokens
- **Role-Based Access Control**: CUSTOMER, SUPPLIER, STEWARD roles
- **Product Management**: Role-based filtering and transformation of product data
- **Category Management**: Role-based category access from product service
- **Data Transformation**: Converts stock counts to high/low levels for customers
- **Security**: Includes CORS, rate limiting, helmet protection, and JWT authentication
- **Error Handling**: Comprehensive error handling with proper HTTP status codes
- **Logging**: Request/response logging for debugging
- **Validation**: Input validation using Joi

## Architecture

```
React Frontend ↔ BFF (Node.js + Auth) ↔ Spring Boot Product Service
```

### User Roles

1. **CUSTOMER**:

   - Views approved products only
   - Stock count transformed to "low"/"high"
   - Access to active categories only

2. **SUPPLIER**:

   - Views and manages their own products
   - Sees actual stock counts and status
   - Access to categories with supplier information

3. **STEWARD**:
   - Full admin access to all products and categories
   - Can see all data regardless of status

### Data Flow

#### Products Endpoint

- **Microservice Response**: `{ id, name, categoryId, price, stockCount, status }`
- **BFF Transformation**:
  - Filters only `approved` products
  - Transforms `stockCount` to `stock: 'low' | 'high'`
  - Returns: `{ id, name, categoryId, price, stock }`

#### Categories Endpoint

- **Microservice Response**: Passed through unchanged to frontend

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (authenticated)
- `PUT /api/auth/profile` - Update user profile (authenticated)
- `POST /api/auth/verify-token` - Verify JWT token
- `GET /api/auth/roles` - Get available user roles

### Health & Info

- `GET /api/health` - Health check
- `GET /api/info` - API information

### Products (Role-based responses)

- `GET /api/products` - Get products (filtered by role)
- `GET /api/products/:id` - Get single product (filtered by role)

### Categories (Role-based responses)

- `GET /api/categories` - Get categories (filtered by role)
- `GET /api/categories/:id` - Get single category (filtered by role)

## Project Structure

```
src/
├── config/           # Configuration files
├── middleware/       # Express middleware
├── routes/          # Route handlers
├── services/        # Business logic and external service calls
├── utils/           # Utility functions
└── app.js          # Main application file
```

## Setup

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn

### Installation

1. Clone the repository

```bash
cd d:\Projects\Shop-BFF
```

2. Install dependencies

```bash
npm install
```

3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` file with your microservice URLs:

```env
NODE_ENV=development
PORT=3000
PRODUCT_SERVICE_URL=http://localhost:8081
CATEGORY_SERVICE_URL=http://localhost:8082
REQUEST_TIMEOUT=5000
```

### Running the Application

#### Development Mode

```bash
npm run dev
```

#### Production Mode

```bash
npm start
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Linting

```bash
# Check for linting errors
npm run lint

# Fix linting errors automatically
npm run lint:fix
```

## Configuration

### Environment Variables

| Variable                  | Description                     | Default                 |
| ------------------------- | ------------------------------- | ----------------------- |
| `NODE_ENV`                | Application environment         | `development`           |
| `PORT`                    | Server port                     | `3000`                  |
| `PRODUCT_SERVICE_URL`     | Product microservice URL        | `http://localhost:8081` |
| `CATEGORY_SERVICE_URL`    | Category microservice URL       | `http://localhost:8082` |
| `REQUEST_TIMEOUT`         | Request timeout in milliseconds | `5000`                  |
| `RATE_LIMIT_WINDOW_MS`    | Rate limit window               | `900000` (15 min)       |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window         | `100`                   |

### Stock Level Transformation

The BFF transforms numeric stock counts to categorical levels:

- `stockCount <= 10`: `"low"`
- `stockCount > 10`: `"high"`

This threshold can be modified in `src/services/productService.js`.

## Error Handling

The BFF includes comprehensive error handling:

- **400 Bad Request**: Invalid request parameters
- **404 Not Found**: Resource not found
- **503 Service Unavailable**: Microservice unavailable
- **504 Gateway Timeout**: Microservice timeout
- **500 Internal Server Error**: Unexpected errors

## Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: Prevents abuse
- **Input Validation**: Validates query parameters

## Monitoring

### Logs

- Request/response logging
- Error logging with stack traces (development only)
- Microservice call logging

### Health Check

Visit `http://localhost:3000/api/health` to check service status.

## Development

### Adding New Endpoints

1. Create route handler in `src/routes/`
2. Add business logic in `src/services/`
3. Add validation schema in `src/middleware/validation.js`
4. Register route in `src/app.js`

### Adding New Microservice Clients

1. Add configuration in `src/config/index.js`
2. Add client in `src/services/httpService.js`
3. Create service class in `src/services/`

## Deployment

### Docker (Optional)

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment-specific Configuration

For production deployment:

1. Set `NODE_ENV=production`
2. Configure appropriate microservice URLs
3. Set up monitoring and logging
4. Configure load balancer if needed

## Troubleshooting

### Common Issues

1. **Microservice Connection Errors**

   - Check microservice URLs in `.env`
   - Verify microservices are running
   - Check network connectivity

2. **CORS Errors**

   - Update CORS configuration in `src/config/index.js`
   - Check frontend origin

3. **Rate Limiting**
   - Adjust rate limit configuration
   - Check if legitimate traffic is being blocked

### Debugging

Enable debug logging by setting `NODE_ENV=development` in your `.env` file.

## Contributing

1. Follow the existing code structure
2. Add tests for new features
3. Run linting before committing
4. Update documentation for API changes
