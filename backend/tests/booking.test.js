const request = require('supertest');
const app = require('../src/app');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const mongoose = require('mongoose');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Booking API', () => {
  let userToken, ownerToken, garageId, serviceId;

  beforeEach(async () => {
    // Register USER
    let userRes = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'User', email: 'user@example.com', password: 'password123', role: 'USER' });
    userToken = userRes.body.token;

    // Register OWNER
    let ownerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Owner', email: 'owner@example.com', password: 'password123', role: 'GARAGE_OWNER' });
    ownerToken = ownerRes.body.token;

    // Create Garage
    let garageRes = await request(app)
      .post('/api/v1/garages')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Auto Fixers',
        location: { address: 'Address 1' },
        contactNumber: '1234567890'
      });
    garageId = garageRes.body.data._id;

    // Approve Garage (Hardcoding logic since we need the approved state)
    // Note: Our controller for approve requires ADMIN. But here we'll assume we can use it.
    // Or just create it with APPROVED status in the DB directly if we were using mocks
    // But since we want to test the workflow, we'll try through the API.
    
    // Register ADMIN
    let adminRes = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'ADMIN' });
    let adminToken = adminRes.body.token;

    await request(app)
      .patch(`/api/v1/garages/${garageId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'APPROVED' });

    // Create Service
    let serviceRes = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Oil Change',
        description: 'Basic oil modification service',
        price: 50,
        garageId
      });
    serviceId = serviceRes.body.data._id;
  });

  it('should create a new booking', async () => {
    const res = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        garageId,
        serviceId,
        pickupAddress: {
          street: '123 Test St',
          city: 'Portland',
          state: 'OR',
          zipCode: '97201'
        },
        scheduledDate: new Date()
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('PENDING');
  });

  it('should progress booking from PENDING to ACCEPTED', async () => {
    // Create booking
    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        garageId,
        serviceId,
        pickupAddress: { street: 'a', city: 'b', state: 'c', zipCode: 'd' },
        scheduledDate: new Date()
      });

    let bookingId = bookingRes.body.data._id;

    // Update status to ACCEPTED
    const res = await request(app)
      .patch(`/api/v1/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'ACCEPTED' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('ACCEPTED');
  });

  it('should reject invalid status transitions', async () => {
    // Create booking
    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        garageId,
        serviceId,
        pickupAddress: { street: 'a', city: 'b', state: 'c', zipCode: 'd' },
        scheduledDate: new Date()
      });
    
    let bookingId = bookingRes.body.data._id;

    // Try to skip to PICKED_UP from PENDING
    const res = await request(app)
      .patch(`/api/v1/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'PICKED_UP' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
