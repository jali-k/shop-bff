const { AuthService, USER_ROLES } = require('../services/authService')

/**
 * Middleware to authenticate JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Access token required'
        }
      })
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    
    const { user } = await AuthService.verifyToken(token)
    
    // Add user to request object
    req.user = user
    req.userRole = user.role
    
    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Invalid or expired token'
      }
    })
  }
}

/**
 * Middleware to check if user has required role
 */
const requireRole = (roles) => {
  // Ensure roles is an array
  const allowedRoles = Array.isArray(roles) ? roles : [roles]
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required'
        }
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Insufficient permissions'
        }
      })
    }

    next()
  }
}

/**
 * Middleware for customer-only access
 */
const requireCustomer = requireRole(USER_ROLES.CUSTOMER)

/**
 * Middleware for supplier-only access
 */
const requireSupplier = requireRole(USER_ROLES.SUPPLIER)

/**
 * Middleware for steward-only access
 */
const requireSteward = requireRole(USER_ROLES.STEWARD)

/**
 * Middleware for supplier or steward access
 */
const requireSupplierOrSteward = requireRole([USER_ROLES.SUPPLIER, USER_ROLES.STEWARD])

/**
 * Optional authentication - doesn't fail if no token, but adds user if token exists
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      const { user } = await AuthService.verifyToken(token)
      req.user = user
      req.userRole = user.role
    }
    
    next()
  } catch (error) {
    // Continue without authentication
    next()
  }
}

module.exports = {
  authenticate,
  requireRole,
  requireCustomer,
  requireSupplier,
  requireSteward,
  requireSupplierOrSteward,
  optionalAuth
}
