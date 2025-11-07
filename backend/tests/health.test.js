const request = require('supertest');
const app = require('../src/app');

describe('Health Check', () => {
  it('should return 200 on health endpoint', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Server is running');
    expect(response.body).toHaveProperty('timestamp');
  });

  it('should return 404 for non-existent routes', async () => {
    const response = await request(app).get('/api/nonexistent').expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Route not found');
  });
});