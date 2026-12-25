import { describe, expect, test } from '@jest/globals';
import { Bug } from '../src/models/Bug.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';
import { unknownId, useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs } from './testUsers.js';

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

describe('people with unfinished bugs', () => {
  const reassignFirst = (count) => ({
    message: `Reassign this person's unfinished bugs first (${count})`,
    errors: {},
  });

  test.each([
    ['deactivating', { isActive: false }],
    ['demoting to reporter', { role: 'reporter' }],
  ])('blocks %s them', async (name, change) => {
    const admin = await loginAs('admin');
    const { user: developer } = await loginAs('developer');
    await Bug.create([
      bugBy(admin.user, { title: 'Open bug', assignee: developer._id }),
      bugBy(admin.user, { title: 'Busy bug', assignee: developer._id, status: 'in_progress' }),
      bugBy(admin.user, { title: 'Done bug', assignee: developer._id, status: 'resolved' }),
    ]);

    const response = await admin.api.patch(`/api/users/${developer.id}`).send(change);

    expect(response.status).toBe(409);
    expect(response.body).toEqual(reassignFirst(2));
    expect(await User.findById(developer.id)).toMatchObject({ isActive: true, role: 'developer' });
  });

  test.each([
    ['deactivating', { isActive: false }, { isActive: false }],
    ['demoting to reporter', { role: 'reporter' }, { role: 'reporter' }],
  ])('allows %s them when all their bugs are finished', async (name, change, expected) => {
    const admin = await loginAs('admin');
    const { user: developer } = await loginAs('developer');
    await Bug.create(bugBy(admin.user, { assignee: developer._id, status: 'closed' }));

    const response = await admin.api.patch(`/api/users/${developer.id}`).send(change);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject(expected);
  });

  test('allows making an admin a developer when their bugs are in their projects', async () => {
    const admin = await loginAs('admin');
    const { user: otherAdmin } = await loginAs('admin');
    await Bug.create(bugBy(admin.user, { assignee: otherAdmin._id }));

    const response = await admin.api.patch(`/api/users/${otherAdmin.id}`).send({ role: 'developer' });

    expect(response.status).toBe(200);
    expect(response.body.role).toBe('developer');
  });

  test('blocks making an admin a developer with bugs outside their projects', async () => {
    const admin = await loginAs('admin');
    const { user: otherAdmin } = await loginAs('admin');
    const otherProject = await Project.create({ name: 'Other', key: 'OTHER', owner: admin.user._id });
    await Bug.create([
      bugBy(admin.user, { title: 'In their project', assignee: otherAdmin._id }),
      bugBy(admin.user, { title: 'Elsewhere', project: otherProject._id, assignee: otherAdmin._id }),
    ]);

    const response = await admin.api.patch(`/api/users/${otherAdmin.id}`).send({ role: 'developer' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual(reassignFirst(1));
  });

  test('never blocks reactivating or promoting', async () => {
    const admin = await loginAs('admin');
    const { user: developer } = await loginAs('developer');
    await Bug.create(bugBy(admin.user, { assignee: developer._id }));
    await User.updateOne({ _id: developer._id }, { isActive: false });

    const reactivated = await admin.api.patch(`/api/users/${developer.id}`).send({ isActive: true });
    const promoted = await admin.api.patch(`/api/users/${developer.id}`).send({ role: 'admin' });

    expect(reactivated.status).toBe(200);
    expect(promoted.status).toBe(200);
    expect(promoted.body).toMatchObject({ isActive: true, role: 'admin' });
  });
});

test.each(['developer', 'reporter'])('a %s cannot manage users', async (role) => {
  const { user, api } = await loginAs(role);

  expect((await api.get('/api/users')).status).toBe(403);
  expect((await api.patch(`/api/users/${user.id}`).send({ role: 'admin' })).status).toBe(403);
});
