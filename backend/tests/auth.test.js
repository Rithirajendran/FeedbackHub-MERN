import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_jest_suite_only';
  process.env.JWT_EXPIRES_IN = '7d';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Feedback.deleteMany({});
});

const registerAndLogin = async ({ name, email, password = 'Password123!' }) => {
  const agent = request.agent(app);
  const regRes = await agent.post('/api/auth/register').send({
    name,
    email,
    password,
    confirmPassword: password,
  });
  expect(regRes.statusCode).toBe(201);

  const loginRes = await agent.post('/api/auth/login').send({ email, password });
  expect(loginRes.statusCode).toBe(200);

  return { agent, user: loginRes.body.data.user };
};

describe('FeedbackHub Authentication & Shared Feedback Permissions', () => {
  test('1. Registers a new user and hashes password with bcrypt', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('aarav@example.com');
    expect(res.body.data.user.password).toBeUndefined();

    const storedUser = await User.findOne({ email: 'aarav@example.com' }).select('+password');
    expect(storedUser).not.toBeNull();
    expect(storedUser.password).not.toBe('Password123!');
    expect(storedUser.password).toMatch(/^\$2[aby]\$/);
  });

  test('2. Rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'dup@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'DUP@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    expect(dupRes.statusCode).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.message).toMatch(/already registered/i);
  });

  test('3. Logs in successfully with HTTP-only cookie and fetches /api/auth/me', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Priya Nair',
      email: 'priya@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const loginRes = await agent.post('/api/auth/login').send({
      email: 'priya@example.com',
      password: 'Password123!',
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.user.name).toBe('Priya Nair');
    expect(loginRes.body.data.user.password).toBeUndefined();

    const setCookieHeader = loginRes.headers['set-cookie']?.join(';') || '';
    expect(setCookieHeader).toContain('feedbackhub_token=');
    expect(setCookieHeader).toContain('HttpOnly');

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.data.user.email).toBe('priya@example.com');
    expect(meRes.body.data.user.password).toBeUndefined();
  });

  test('4. Rejects invalid login credentials with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Kiran Rao',
      email: 'kiran@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'kiran@example.com',
      password: 'WrongPassword!',
    });
    expect(wrongPass.statusCode).toBe(401);
    expect(wrongPass.body.success).toBe(false);

    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123!',
    });
    expect(unknownEmail.statusCode).toBe(401);
    expect(unknownEmail.body.success).toBe(false);
  });

  test('5. Rejects unauthenticated requests to protected APIs and handles expired tokens', async () => {
    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.statusCode).toBe(401);

    const listRes = await request(app).get('/api/feedback');
    expect(listRes.statusCode).toBe(401);

    const statsRes = await request(app).get('/api/feedback/stats');
    expect(statsRes.statusCode).toBe(401);

    const createRes = await request(app).post('/api/feedback').send({
      name: 'Anon',
      email: 'anon@example.com',
      rating: 5,
      message: 'Attempting unauthenticated submission.',
    });
    expect(createRes.statusCode).toBe(401);

    const expiredToken = jwt.sign(
      { userId: new mongoose.Types.ObjectId().toString() },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`feedbackhub_token=${expiredToken}`]);
    expect(expiredRes.statusCode).toBe(401);
    expect(expiredRes.body.message).toMatch(/expired/i);
  });

  test('6. Logs out and clears the authentication cookie', async () => {
    const { agent } = await registerAndLogin({
      name: 'Rohan Verma',
      email: 'rohan@example.com',
    });

    const beforeLogout = await agent.get('/api/auth/me');
    expect(beforeLogout.statusCode).toBe(200);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.statusCode).toBe(200);
    expect(logoutRes.body.success).toBe(true);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.statusCode).toBe(401);
  });

  test('7. Shared platform: all users see all feedback and stats, including legacy records without userId', async () => {
    // Legacy feedback without userId
    const legacy = await Feedback.create({
      name: 'Legacy Customer',
      email: 'legacy@example.com',
      rating: 4,
      message: 'Legacy feedback record created before authentication existed.',
    });

    const userA = await registerAndLogin({
      name: 'Alice',
      email: 'alice@example.com',
    });
    const userB = await registerAndLogin({
      name: 'Bob',
      email: 'bob@example.com',
    });

    const createA = await userA.agent.post('/api/feedback').send({
      name: 'Alice',
      email: 'alice@example.com',
      rating: 5,
      message: 'Alice submitted this five-star review.',
    });
    expect(createA.statusCode).toBe(201);
    expect(createA.body.data.userId).toBe(userA.user._id);

    const createB = await userB.agent.post('/api/feedback').send({
      name: 'Bob',
      email: 'bob@example.com',
      rating: 2,
      message: 'Bob submitted this two-star review.',
    });
    expect(createB.statusCode).toBe(201);
    expect(createB.body.data.userId).toBe(userB.user._id);

    // Both users receive the exact same 3 records (Alice + Bob + Legacy)
    const listA = await userA.agent.get('/api/feedback');
    const listB = await userB.agent.get('/api/feedback');
    expect(listA.statusCode).toBe(200);
    expect(listB.statusCode).toBe(200);
    expect(listA.body.count).toBe(3);
    expect(listB.body.count).toBe(3);

    const idsForB = listB.body.data.map((f) => f._id);
    expect(idsForB).toContain(String(legacy._id));
    expect(idsForB).toContain(createA.body.data._id);
    expect(idsForB).toContain(createB.body.data._id);

    // Both users see identical global stats
    const statsA = await userA.agent.get('/api/feedback/stats');
    const statsB = await userB.agent.get('/api/feedback/stats');
    expect(statsA.body.data.totalFeedback).toBe(3);
    expect(statsB.body.data.totalFeedback).toBe(3);
    expect(statsA.body.data.averageRating).toBe(statsB.body.data.averageRating);
  });

  test('8. Ownership enforcement: users can edit/delete own feedback, not others or legacy records', async () => {
    const legacy = await Feedback.create({
      name: 'Legacy Customer',
      email: 'legacy@example.com',
      rating: 3,
      message: 'Legacy record without userId should not be editable.',
    });

    const userA = await registerAndLogin({
      name: 'Alice',
      email: 'alice@example.com',
    });
    const userB = await registerAndLogin({
      name: 'Bob',
      email: 'bob@example.com',
    });

    const createdA = await userA.agent.post('/api/feedback').send({
      name: 'Alice',
      email: 'alice@example.com',
      rating: 4,
      message: 'Original feedback authored by Alice.',
    });
    const feedbackAId = createdA.body.data._id;

    // User B cannot edit User A's feedback
    const forbiddenEdit = await userB.agent.put(`/api/feedback/${feedbackAId}`).send({
      name: 'Bob Hack',
      email: 'bob@example.com',
      rating: 1,
      message: 'Attempted unauthorized edit by Bob.',
    });
    expect(forbiddenEdit.statusCode).toBe(403);

    // User B cannot delete User A's feedback
    const forbiddenDelete = await userB.agent.delete(`/api/feedback/${feedbackAId}`);
    expect(forbiddenDelete.statusCode).toBe(403);

    // Neither user can edit or delete legacy feedback without userId (returns 403 safely)
    const legacyEdit = await userA.agent.put(`/api/feedback/${legacy._id}`).send({
      name: 'Alice',
      email: 'alice@example.com',
      rating: 5,
      message: 'Attempted edit on legacy record without owner.',
    });
    expect(legacyEdit.statusCode).toBe(403);

    const legacyDelete = await userA.agent.delete(`/api/feedback/${legacy._id}`);
    expect(legacyDelete.statusCode).toBe(403);

    // User A can edit their own feedback
    const ownEdit = await userA.agent.put(`/api/feedback/${feedbackAId}`).send({
      name: 'Alice Updated',
      email: 'alice@example.com',
      rating: 5,
      message: 'Updated feedback authored by Alice herself.',
    });
    expect(ownEdit.statusCode).toBe(200);
    expect(ownEdit.body.data.name).toBe('Alice Updated');
    expect(ownEdit.body.data.rating).toBe(5);

    // User A can delete their own feedback
    const ownDelete = await userA.agent.delete(`/api/feedback/${feedbackAId}`);
    expect(ownDelete.statusCode).toBe(200);

    const checkDeleted = await Feedback.findById(feedbackAId);
    expect(checkDeleted).toBeNull();
  });
});
