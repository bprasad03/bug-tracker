import { expect, test } from '@jest/globals';
import { unknownId, useTestDatabase } from './testDatabase.js';
import { loginAs } from './testUsers.js';

useTestDatabase();

test('an admin can list users and change a role', async () => {
  const admin = await loginAs('admin');
  const { user } = await loginAs('reporter');

  const list = await admin.api.get('/api/users');
  const updated = await admin.api.patch(`/api/users/${user.id}`).send({ role: 'developer' });

  expect(list.body).toHaveLength(2);
  expect(list.body[0]).not.toHaveProperty('password');
  expect(updated.status).toBe(200);
  expect(updated.body.role).toBe('developer');
});

test('an admin cannot change their own role or access', async () => {
  const { user, api } = await loginAs('admin');

  expect((await api.patch(`/api/users/${user.id}`).send({ role: 'reporter' })).status).toBe(403);
});

test('rejects an unknown role and an unknown user', async () => {
  const { api } = await loginAs('admin');

  expect((await api.patch(`/api/users/${unknownId}`).send({ role: 'owner' })).status).toBe(400);
  expect((await api.patch(`/api/users/${unknownId}`).send({ role: 'admin' })).status).toBe(404);
});

test.each(['developer', 'reporter'])('a %s cannot manage users', async (role) => {
  const { user, api } = await loginAs(role);

  expect((await api.get('/api/users')).status).toBe(403);
  expect((await api.patch(`/api/users/${user.id}`).send({ role: 'admin' })).status).toBe(403);
});
