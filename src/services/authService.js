const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const config = require('../config')

// User roles
const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  SUPPLIER: 'SUPPLIER',
  STEWARD: 'STEWARD'
}

// Simple toggle for development
const USE_MOCK_AUTH = process.env.USE_MOCK_AUTH === 'true'

// Mock users for development
const MOCK_USERS = [
  {
    id: 'cust-001',
    email: 'customer@test.com',
    password: '$2b$10$ZyTF7CZOaXtQu8.KsJYnPOEHkVP6vBxkMxFgCZNJ5kFy3mXKrQ8sG', // password123
    firstName: 'John',
    lastName: 'Customer',
    role: USER_ROLES.CUSTOMER,
    isActive: true
  },
  {
    id: 'supp-001',
    email: 'supplier@test.com',
    password: '$2b$10$ZyTF7CZOaXtQu8.KsJYnPOEHkVP6vBxkMxFgCZNJ5kFy3mXKrQ8sG', // password123
    firstName: 'Jane',
    lastName: 'Supplier',
    role: USER_ROLES.SUPPLIER,
    companyName: 'ABC Supplies',
    isActive: true
  },
  {
    id: 'stew-001',
    email: 'steward@test.com',
    password: '$2b$10$ZyTF7CZOaXtQu8.KsJYnPOEHkVP6vBxkMxFgCZNJ5kFy3mXKrQ8sG', // password123
    firstName: 'Admin',
    lastName: 'Steward',
    role: USER_ROLES.STEWARD,
    isActive: true
  }
]

class AuthService {
  constructor() {
    this.jwtSecret = config.auth.jwtSecret
    console.log(`Auth Service initialized in ${USE_MOCK_AUTH ? 'MOCK' : 'PRODUCTION'} mode`)
  }

  async login(email, password) {
    if (USE_MOCK_AUTH) {
      return this.mockLogin(email, password)
    } else {
      throw new Error('Real Cognito implementation not yet implemented')
    }
  }

  async mockLogin(email, password) {
    const user = MOCK_USERS.find(u => u.email === email)
    
    if (!user) {
      throw new Error('Invalid credentials')
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      throw new Error('Invalid credentials')
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated')
    }

    const token = this.generateJWTToken(user)

    return {
      token,
      user: this.sanitizeUser(user),
      expiresIn: '24h'
    }
  }

  async verifyToken(token) {
    const decoded = jwt.verify(token, this.jwtSecret)
    
    if (USE_MOCK_AUTH) {
      const user = MOCK_USERS.find(u => u.id === decoded.userId)
      if (!user || !user.isActive) {
        throw new Error('Invalid token')
      }
      return {
        user: this.sanitizeUser(user),
        decoded
      }
    } else {
      return { user: decoded, decoded }
    }
  }

  generateJWTToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }
    return jwt.sign(payload, this.jwtSecret)
  }

  sanitizeUser(user) {
    const { password, ...sanitizedUser } = user
    return sanitizedUser
  }
}

module.exports = {
  AuthService: new AuthService(),
  USER_ROLES
}
