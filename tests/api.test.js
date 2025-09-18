const request = require('supertest')
const app = require('../src/app')

describe('API Health Endpoints', () => {
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200)

      expect(response.body).toHaveProperty('success', true)
      expect(response.body).toHaveProperty('message', 'Shop BFF is running')
      expect(response.body).toHaveProperty('timestamp')
      expect(response.body).toHaveProperty('version')
    })
  })

  describe('GET /api/info', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/api/info')
        .expect(200)

      expect(response.body).toHaveProperty('success', true)
      expect(response.body).toHaveProperty('data')
      expect(response.body.data).toHaveProperty('name', 'Shop BFF')
      expect(response.body.data).toHaveProperty('endpoints')
    })
  })

  describe('GET /api/nonexistent', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404)

      expect(response.body).toHaveProperty('success', false)
      expect(response.body.error).toHaveProperty('message')
    })
  })
})
