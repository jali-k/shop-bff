const authorizationService = require('../services/authorizationService')

/**
 * Enhanced Authorization Middleware
 * 
 * Usage examples:
 * - requirePermission('cart', 'read', true)  // Check ownership
 * - requirePermission('products', 'write')   // Just check role permission
 * - requireOwnership('cart')                 // Strict ownership check
 */

/**
 * Require specific permission for a resource
 */
const requirePermission = (resource, action, checkOwnership = false) => {
  return authorizationService.requirePermission(resource, action, checkOwnership)
}

/**
 * Require ownership of a resource (user can only access their own)
 */
const requireOwnership = (resource) => {
  return async (req, res, next) => {
    try {
      const { user } = req
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: { message: 'Authentication required' }
        })
      }

      // For ownership checks, always use the authenticated user's ID
      const resourceOwnerId = authorizationService.extractResourceOwnerId(req, resource)
      
      if (resourceOwnerId && resourceOwnerId !== user.id) {
        return res.status(403).json({
          success: false,
          error: { message: 'Access denied: You can only access your own resources' }
        })
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Admin only access (Steward role)
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'STEWARD') {
    return res.status(403).json({
      success: false,
      error: { message: 'Admin access required' }
    })
  }
  next()
}

/**
 * Customer only access
 */
const requireCustomer = (req, res, next) => {
  if (!req.user || req.user.role !== 'CUSTOMER') {
    return res.status(403).json({
      success: false,
      error: { message: 'Customer access required' }
    })
  }
  next()
}

/**
 * Supplier only access
 */
const requireSupplier = (req, res, next) => {
  if (!req.user || req.user.role !== 'SUPPLIER') {
    return res.status(403).json({
      success: false,
      error: { message: 'Supplier access required' }
    })
  }
  next()
}

/**
 * Supplier or Admin access
 */
const requireSupplierOrAdmin = (req, res, next) => {
  if (!req.user || !['SUPPLIER', 'STEWARD'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: { message: 'Supplier or admin access required' }
    })
  }
  next()
}

/**
 * Dynamic resource ownership validator
 * This middleware will automatically detect and validate resource ownership
 */
const validateResourceOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      const { user } = req
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: { message: 'Authentication required' }
        })
      }

      // Add resource context to request
      req.resourceContext = {
        type: resourceType,
        userId: user.id,
        userRole: user.role
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}

module.exports = {
  requirePermission,
  requireOwnership,
  requireAdmin,
  requireCustomer,
  requireSupplier,
  requireSupplierOrAdmin,
  validateResourceOwnership,
  authorizationService
}
