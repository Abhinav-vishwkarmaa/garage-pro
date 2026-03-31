const request = require('supertest');
const app = require('../src/app');
const { connect, closeDatabase, clearDatabase } = require('./setup');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Garage API', () => {
  let ownerToken;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Owner',
        email: 'owner@example.com',
        password: 'password123',
        role: 'GARAGE_OWNER'
      });
    ownerToken = res.body.token;
  });

  it('should create a new garage profile', async () => {
    const res = await request(app)
      .post('/api/v1/garages')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Auto Fixers',
        location: {
          address: '123 Repair Street',
        },
        contactNumber: '1234567890'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.approvalStatus).toBe('PENDING');
  });

  it('should only list approved garages', async () => {
    // Create garage
    await request(app)
      .post('/api/v1/garages')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Auto Fixers',
        location: { address: 'Address 1' },
        contactNumber: '1234567890'
      });
    
    // Check approved list
    const res = await request(app).get('/api/v1/garages');
    expect(res.body.data.length).toBe(0);
  });
});
