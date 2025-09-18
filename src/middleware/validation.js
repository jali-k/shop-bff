const Joi = require('joi')

const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const dataToValidate = property === 'query' ? req.query : req.body
    const { error, value } = schema.validate(dataToValidate)
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: error.details[0].message
        }
      })
    }
    
    // Replace the data with validated and potentially transformed data
    if (property === 'query') {
      req.query = value
    } else {
      req.body = value
    }
    
    next()
  }
}

const validateQuery = (schema) => validate(schema, 'query')
const validateBody = (schema) => validate(schema, 'body')

// Validation schemas
const schemas = {
  productQuery: Joi.object({
    categoryId: Joi.number().integer().min(1).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  }),
  categoryQuery: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
}

module.exports = {
  validate,
  validateQuery,
  validateBody,
  schemas
}
