import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

let mongoServer;
let authAgent;
let authUser;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_jest_suite_only';
  process.env.JWT_EXPIRES_IN = '7d';
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Feedback.deleteMany({});
  await User.deleteMany({});

  authAgent = request.agent(app);
  await authAgent.post('/api/auth/register').send({
    name: 'Test Owner',
    email: 'owner@example.com',
    password: 'Password123!',
    confirmPassword: 'Password123!',
  });
  const loginRes = await authAgent.post('/api/auth/login').send({
    email: 'owner@example.com',
    password: 'Password123!',
  });
  authUser = loginRes.body.data.user;
});

describe('FeedbackHub REST API Tests', () => {
  test('1. GET /api/health returns backend status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  test('2. POST /api/feedback creates feedback successfully', async () => {
    const payload = {
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      rating: 5,
      message: 'Great customer support and smooth onboarding experience!',
    };

    const res = await authAgent.post('/api/feedback').send(payload);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Aarav Sharma');
    expect(res.body.data.email).toBe('aarav@example.com');
    expect(res.body.data.rating).toBe(5);
    expect(res.body.data.userId).toBe(authUser._id);
    expect(res.body.data._id).toBeDefined();
  });

  test('3. POST /api/feedback rejects invalid email', async () => {
    const res = await authAgent.post('/api/feedback').send({
      name: 'Priya Nair',
      email: 'not-an-email',
      rating: 4,
      message: 'Testing invalid email validation behavior.',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/valid email/i);
  });

  test('4. POST /api/feedback rejects missing fields', async () => {
    const res = await authAgent.post('/api/feedback').send({
      name: 'Kiran Rao',
      email: 'kiran@example.com',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/required/i);
  });

  test('5. POST /api/feedback rejects invalid rating (outside 1-5 or non-integer)', async () => {
    const tooHigh = await authAgent.post('/api/feedback').send({
      name: 'Rohan Verma',
      email: 'rohan@example.com',
      rating: 6,
      message: 'Rating is above maximum allowed value.',
    });
    expect(tooHigh.statusCode).toBe(400);
    expect(tooHigh.body.success).toBe(false);

    const tooLow = await authAgent.post('/api/feedback').send({
      name: 'Rohan Verma',
      email: 'rohan@example.com',
      rating: 0,
      message: 'Rating is below minimum allowed value.',
    });
    expect(tooLow.statusCode).toBe(400);
    expect(tooLow.body.success).toBe(false);

    const decimal = await authAgent.post('/api/feedback').send({
      name: 'Rohan Verma',
      email: 'rohan@example.com',
      rating: 3.5,
      message: 'Rating must be an integer value.',
    });
    expect(decimal.statusCode).toBe(400);
    expect(decimal.body.success).toBe(false);
  });

  test('6. GET /api/feedback retrieves all feedback', async () => {
    await Feedback.create([
      {
        name: 'User One',
        email: 'one@example.com',
        rating: 5,
        message: 'First feedback record saved in database.',
        userId: authUser._id,
      },
      {
        name: 'User Two',
        email: 'two@example.com',
        rating: 3,
        message: 'Second feedback record saved in database.',
      },
    ]);

    const res = await authAgent.get('/api/feedback');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(2);
    expect(res.body.data).toHaveLength(2);
  });

  test('7. GET /api/feedback?search= searches by customer name or email', async () => {
    await Feedback.create([
      {
        name: 'Meera Krishnan',
        email: 'meera.k@company.com',
        rating: 5,
        message: 'Excellent dashboard interface and fast load times.',
        userId: authUser._id,
      },
      {
        name: 'Vikram Patel',
        email: 'vikram@other.org',
        rating: 2,
        message: 'Search feature needs improvement on mobile.',
        userId: authUser._id,
      },
    ]);

    const byName = await authAgent.get('/api/feedback?search=Meera');
    expect(byName.statusCode).toBe(200);
    expect(byName.body.count).toBe(1);
    expect(byName.body.data[0].name).toBe('Meera Krishnan');

    const byEmail = await authAgent.get('/api/feedback?search=other.org');
    expect(byEmail.statusCode).toBe(200);
    expect(byEmail.body.count).toBe(1);
    expect(byEmail.body.data[0].email).toBe('vikram@other.org');
  });

  test('8. GET /api/feedback?rating= filters feedback by star rating', async () => {
    await Feedback.create([
      {
        name: 'Alice',
        email: 'alice@example.com',
        rating: 5,
        message: 'Five star experience with the team!',
        userId: authUser._id,
      },
      {
        name: 'Bob',
        email: 'bob@example.com',
        rating: 1,
        message: 'Very disappointed with response time.',
        userId: authUser._id,
      },
    ]);

    const res = await authAgent.get('/api/feedback?rating=5');
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].rating).toBe(5);
    expect(res.body.data[0].name).toBe('Alice');
  });

  test('9. GET /api/feedback/:id retrieves a single feedback record', async () => {
    const created = await Feedback.create({
      name: 'Sneha Gupta',
      email: 'sneha@example.com',
      rating: 4,
      message: 'Very clean user interface and helpful workflow.',
      userId: authUser._id,
    });

    const res = await authAgent.get(`/api/feedback/${created._id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(String(created._id));
    expect(res.body.data.name).toBe('Sneha Gupta');
  });

  test('10. PUT /api/feedback/:id updates an existing feedback record owned by user', async () => {
    const created = await Feedback.create({
      name: 'Arjun Mehta',
      email: 'arjun@example.com',
      rating: 3,
      message: 'Initial feedback before update test.',
      userId: authUser._id,
    });

    const res = await authAgent
      .put(`/api/feedback/${created._id}`)
      .send({
        name: 'Arjun Mehta',
        email: 'arjun.updated@example.com',
        rating: 5,
        message: 'Updated feedback after issue was resolved quickly!',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.rating).toBe(5);
    expect(res.body.data.email).toBe('arjun.updated@example.com');
  });

  test('11. DELETE /api/feedback/:id deletes an existing feedback record owned by user', async () => {
    const created = await Feedback.create({
      name: 'Divya Iyer',
      email: 'divya@example.com',
      rating: 4,
      message: 'Record created for delete endpoint verification.',
      userId: authUser._id,
    });

    const res = await authAgent.delete(`/api/feedback/${created._id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await Feedback.findById(created._id);
    expect(check).toBeNull();
  });

  test('12. Handles invalid feedback ID with 400 status', async () => {
    const getRes = await authAgent.get('/api/feedback/invalid-id-123');
    expect(getRes.statusCode).toBe(400);
    expect(getRes.body.success).toBe(false);
    expect(getRes.body.message).toMatch(/invalid feedback id/i);

    const putRes = await authAgent.put('/api/feedback/invalid-id-123').send({
      name: 'Test User',
      email: 'test@example.com',
      rating: 4,
      message: 'Testing invalid ID on update route.',
    });
    expect(putRes.statusCode).toBe(400);

    const delRes = await authAgent.delete('/api/feedback/invalid-id-123');
    expect(delRes.statusCode).toBe(400);
  });

  test('13. Handles non-existing feedback ID with 404 status', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();

    const getRes = await authAgent.get(`/api/feedback/${nonExistentId}`);
    expect(getRes.statusCode).toBe(404);
    expect(getRes.body.success).toBe(false);
    expect(getRes.body.message).toMatch(/not found/i);

    const putRes = await authAgent.put(`/api/feedback/${nonExistentId}`).send({
      name: 'Test User',
      email: 'test@example.com',
      rating: 4,
      message: 'Testing missing record on update route.',
    });
    expect(putRes.statusCode).toBe(404);

    const delRes = await authAgent.delete(`/api/feedback/${nonExistentId}`);
    expect(delRes.statusCode).toBe(404);
  });

  test('14. GET /api/feedback/stats computes accurate dashboard statistics from MongoDB', async () => {
    await Feedback.create([
      {
        name: 'C1',
        email: 'c1@example.com',
        rating: 5,
        message: 'Amazing service, five stars!',
        userId: authUser._id,
      },
      {
        name: 'C2',
        email: 'c2@example.com',
        rating: 5,
        message: 'Loved the experience overall.',
        userId: authUser._id,
      },
      {
        name: 'C3',
        email: 'c3@example.com',
        rating: 2,
        message: 'Needs better documentation.',
      },
      {
        name: 'C4',
        email: 'c4@example.com',
        rating: 1,
        message: 'Encountered several bugs today.',
      },
    ]);

    const res = await authAgent.get('/api/feedback/stats');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalFeedback).toBe(4);
    expect(res.body.data.averageRating).toBe(3.3); // (5+5+2+1)/4 = 3.25 -> 3.3
    expect(res.body.data.fiveStarCount).toBe(2);
    expect(res.body.data.lowRatingCount).toBe(2);
    expect(res.body.data.recentFeedback).toHaveLength(4);
  });
});
