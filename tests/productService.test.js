const productService = require('../src/services/productService')

describe('ProductService', () => {
  describe('transformStockCount', () => {
    it('should return "low" for stock count <= 10', () => {
      expect(productService.transformStockCount(5)).toBe('low')
      expect(productService.transformStockCount(10)).toBe('low')
      expect(productService.transformStockCount(0)).toBe('low')
    })

    it('should return "high" for stock count > 10', () => {
      expect(productService.transformStockCount(11)).toBe('high')
      expect(productService.transformStockCount(50)).toBe('high')
      expect(productService.transformStockCount(100)).toBe('high')
    })
  })

  describe('transformProduct', () => {
    it('should transform product data correctly', () => {
      const mockProduct = {
        id: 1,
        name: 'Test Product',
        categoryId: 2,
        price: 99.99,
        stockCount: 15,
        status: 'approved',
        description: 'This should be removed'
      }

      const transformed = productService.transformProduct(mockProduct)

      expect(transformed).toEqual({
        id: 1,
        name: 'Test Product',
        categoryId: 2,
        price: 99.99,
        stock: 'high'
      })

      expect(transformed).not.toHaveProperty('status')
      expect(transformed).not.toHaveProperty('stockCount')
      expect(transformed).not.toHaveProperty('description')
    })
  })
})
