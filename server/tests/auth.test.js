import { describe, expect, test } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.js';
import { User } from '../src/models/User.js';
import { useTestDatabase } from './testDatabase.js';
import { loginAs } from './testUsers.js';

useTestDatabase();

const account = { name: 'Asha', email: 'asha@example.com', password: 'Password123' };
const register = (body) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);

describe('register', () => {
  test('creates a reporter, logs in and never returns the password', async () => {
    const api = request.agent(app);
    const response = await api
      .post('/api/auth/register')
      .send({ ...account, email: ' Asha@Example.com ', role: 'admin' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Asha', email: account.email, role: 'reporter' });
    expect(response.body).not.toHaveProperty('password');
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly; SameSite=Strict/);
    expect((await api.get('/api/auth/me')).body).toEqual(response.body);

    const saved = await User.findOne().select('+password');
    expect(saved.password).toMatch(/^\$2/);
  });

  test('rejects an email that is already used', async () => {
    await register(account);
    const response = await register({ ...account, email: 'ASHA@example.com' });

    expect(response.status).toBe(409);
    expect(response.body.errors).toEqual({ email: 'This email is already used' });
  });

  test.each([
    [{}, ['email', 'name', 'password']],
    [{ ...account, email: 'nope', password: 'short' }, ['email', 'password']],
    [{ ...account, password: 'é'.repeat(40) }, ['password']],
  ])('rejects invalid data (case %#)', async (body, fields) => {
    const response = await register(body);

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors).sort()).toEqual(fields);
  });
});

describe('login', () => {
  test('accepts the right password', async () => {
    await register(account);
    const response = await login({ email: 'ASHA@example.com', password: account.password });

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty('password');
    expect(response.headers['set-cookie']).toHaveLength(1);
  });

  test('gives the same answer for a wrong password and an unknown email', async () => {
    await register(account);
    const wrongPassword = await login({ ...account, password: 'wrong-password' });
    const unknownEmail = await login({ ...account, email: 'nobody@example.com' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  test('rejects query objects in place of text', async () => {
    const response = await login({ email: { $ne: null }, password: { $ne: null } });

    expect(response.status).toBe(400);
  });

  test('rejects a deactivated account', async () => {
    await register(account);
    await User.updateOne({}, { isActive: false });

    expect((await login(account)).status).toBe(403);
  });
});

describe('session', () => {
  test.each(['/api/bugs', '/api/stats', '/api/users', '/api/auth/me'])(
    '%s needs a login',
    async (path) => {
      const missing = await request(app).get(path);
      const forged = await request(app).get(path).set('Cookie', 'session=not-a-token');

      expect(missing.status).toBe(401);
      expect(forged.status).toBe(401);
    },
  );

  test('ends after logout', async () => {
    const api = request.agent(app);
    await api.post('/api/auth/register').send(account);

    expect((await api.post('/api/auth/logout')).status).toBe(204);
    expect((await api.get('/api/auth/me')).status).toBe(401);
  });

  test('stops working as soon as the account is deactivated', async () => {
    const { user, api } = await loginAs('developer');
    await User.updateOne({ _id: user._id }, { isActive: false });

    expect((await api.get('/api/bugs')).status).toBe(401);
  });
});

// Keep this last: it uses up the login attempts of this test file.
test('blocks repeated failed logins', async () => {
  let response;
  for (let attempt = 0; attempt < 11; attempt += 1) {
    response = await login({ email: 'nobody@example.com', password: 'guess' });
  }

  expect(response.status).toBe(429);
  expect(response.body).toEqual({ message: expect.any(String), errors: {} });
});
