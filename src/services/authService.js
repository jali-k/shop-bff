const AWS = require('aws-sdk')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')
const config = require('../config')

// User roles enum
const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  SUPPLIER: 'SUPPLIER',
  STEWARD: 'STEWARD'
}

// Dummy users for development (replace with actual Cognito integration)
const DUMMY_USERS = [
  {
    id: '1',
    email: 'customer@example.com',
    password: '$2a$10$dummy.hash.for.password123', // password123
    role: USER_ROLES.CUSTOMER,
    firstName: 'John',
    lastName: 'Customer',
    isActive: true
  },
  {
    id: '2',
    email: 'supplier@example.com',
    password: '$2a$10$dummy.hash.for.password123', // password123
    role: USER_ROLES.SUPPLIER,
    firstName: 'Jane',
    lastName: 'Supplier',
    companyName: 'Supplier Co.',
    isActive: true
  },
  {
    id: '3',
    email: 'steward@example.com',
    password: '$2a$10$dummy.hash.for.password123', // password123
    role: USER_ROLES.STEWARD,
    firstName: 'Admin',
    lastName: 'Steward',
    permissions: ['manage_products', 'manage_users', 'view_analytics'],
    isActive: true
  }
]

class AuthService {
  constructor() {
    // Initialize AWS Cognito (dummy for now)
    this.cognitoIdentityServiceProvider = new AWS.CognitoIdentityServiceProvider({
      region: config.auth.cognitoRegion
    })
    
    this.userPoolId = config.auth.cognitoUserPoolId
    this.clientId = config.auth.cognitoClientId
    this.jwtSecret = config.auth.jwtSecret
  }

  /**
   * Register a new user
   */
  async register(userData) {
    try {
      const { email, password, firstName, lastName, role = USER_ROLES.CUSTOMER, companyName } = userData

      // Validate role
      if (!Object.values(USER_ROLES).includes(role)) {
        throw new Error('Invalid user role')
      }

      // Check if user already exists (dummy check)
      const existingUser = DUMMY_USERS.find(user => user.email === email)
      if (existingUser) {
        throw new Error('User already exists')
      }

      // In real implementation, this would call Cognito
      const hashedPassword = await bcrypt.hash(password, 10)
      const newUser = {
        id: uuidv4(),
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role,
        ...(companyName && { companyName }),
        isActive: false, // Would need email verification
        createdAt: new Date().toISOString()
      }

      // For development, just log the user creation
      console.log('New user registered (dummy):', { ...newUser, password: '[REDACTED]' })

      return {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        message: 'User registered successfully. Please verify your email.'
      }
    } catch (error) {
      console.error('Registration error:', error.message)
      throw error
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      // For development, use dummy users
      const user = DUMMY_USERS.find(u => u.email === email)
      
      if (!user) {
        throw new Error('Invalid credentials')
      }

      // For dummy users, just check if password is 'password123'
      if (password !== 'password123') {
        throw new Error('Invalid credentials')
      }

      if (!user.isActive) {
        throw new Error('Account not verified')
      }

      // Generate JWT token
      const token = this.generateJWTToken(user)

      return {
        token,
        user: this.sanitizeUser(user),
        expiresIn: '24h'
      }
    } catch (error) {
      console.error('Login error:', error.message)
      throw error
    }
  }

  /**
   * Verify JWT token
   */
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret)
      
      // Find user by ID (in real app, might query Cognito or DB)
      const user = DUMMY_USERS.find(u => u.id === decoded.userId)
      
      if (!user || !user.isActive) {
        throw new Error('Invalid token')
      }

      return {
        user: this.sanitizeUser(user),
        decoded
      }
    } catch (error) {
      console.error('Token verification error:', error.message)
      throw error
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    try {
      const user = DUMMY_USERS.find(u => u.id === userId)
      
      if (!user) {
        throw new Error('User not found')
      }

      return this.sanitizeUser(user)
    } catch (error) {
      console.error('Get user profile error:', error.message)
      throw error
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    try {
      const userIndex = DUMMY_USERS.findIndex(u => u.id === userId)
      
      if (userIndex === -1) {
        throw new Error('User not found')
      }

      // Update allowed fields
      const allowedFields = ['firstName', 'lastName', 'companyName']
      const updates = {}
      
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field]
        }
      })

      Object.assign(DUMMY_USERS[userIndex], updates)

      return this.sanitizeUser(DUMMY_USERS[userIndex])
    } catch (error) {
      console.error('Update profile error:', error.message)
      throw error
    }
  }

  /**
   * Generate JWT token
   */
  generateJWTToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }

    return jwt.sign(payload, this.jwtSecret)
  }

  /**
   * Remove sensitive data from user object
   */
  sanitizeUser(user) {
    const { password, ...sanitizedUser } = user
    return sanitizedUser
  }

  /**
   * Check if user has specific role
   */
  hasRole(user, role) {
    return user.role === role
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(user, roles) {
    return roles.includes(user.role)
  }
}

module.exports = {
  AuthService: new AuthService(),
  USER_ROLES
}
