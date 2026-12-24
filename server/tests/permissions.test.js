import { beforeEach, describe, expect, test } from '@jest/globals';
import { Bug } from '../src/models/Bug.js';
import { useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs } from './testUsers.js';

useTestDatabase();

let admin;
let developer;
let reporter;
let bug;

beforeEach(async () => {
  [admin, developer, reporter] = await Promise.all(
    ['admin', 'developer', 'reporter'].map((role) => loginAs(role)),
  );
  bug = await Bug.create(bugBy(reporter.user, { assignee: developer.user._id }));
});

describe('visibility', () => {
  test('people outside a bug cannot see it anywhere', async () => {
    for (const role of ['developer', 'reporter']) {
      const { api } = await loginAs(role);

      expect((await api.get(`/api/bugs/${bug.id}`)).status).toBe(404);
      expect((await api.patch(`/api/bugs/${bug.id}/status`).send({ status: 'closed' })).status).toBe(404);
      expect((await api.post(`/api/bugs/${bug.id}/comments`).send({ text: 'Hi' })).status).toBe(404);
      expect((await api.get('/api/bugs?q=login')).body.total).toBe(0);
      expect((await api.get('/api/stats')).body).toMatchObject({
        total: 0,
        byStatus: { open: 0 },
        newest: [],
      });
    }
  });

  test('the reporter, the assignee and admins can see it, with names but no emails', async () => {
    for (const { api } of [admin, developer, reporter]) {
      const { body } = await api.get('/api/bugs?q=login');

      expect(body.total).toBe(1);
      expect(body.bugs[0].reporter).toEqual({ _id: reporter.user.id, name: 'Test reporter' });
      expect(body.bugs[0].assignee).toEqual({ _id: developer.user.id, name: 'Test developer' });
    }
  });
});

describe('creating', () => {
  test('a developer cannot report bugs', async () => {
    expect((await developer.api.post('/api/bugs').send(bugBy(developer.user))).status).toBe(403);
  });

  test('a reporter cannot choose the reporter, status or assignee', async () => {
    const response = await reporter.api
      .post('/api/bugs')
      .send(bugBy(admin.user, { status: 'closed', assignee: developer.user.id }));

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ status: 'open', assignee: null });
    expect(response.body.reporter._id).toBe(reporter.user.id);
  });
});

describe('changing', () => {
  const setStatus = ({ api }) => api.patch(`/api/bugs/${bug.id}/status`).send({ status: 'resolved' });

  test('only the assigned developer and admins can change the status', async () => {
    expect((await setStatus(reporter)).status).toBe(403);
    expect((await setStatus(developer)).status).toBe(200);
    expect((await setStatus(admin)).status).toBe(200);
  });

  test('only admins can edit or delete', async () => {
    for (const { api } of [developer, reporter]) {
      expect((await api.put(`/api/bugs/${bug.id}`).send({ title: 'Changed' })).status).toBe(403);
      expect((await api.delete(`/api/bugs/${bug.id}`)).status).toBe(403);
    }
    expect((await Bug.findById(bug.id)).title).toBe(bug.title);
  });

  test('bugs can only be assigned to developers and admins', async () => {
    const assign = (assignee) => admin.api.put(`/api/bugs/${bug.id}`).send({ assignee });

    const toReporter = await assign(reporter.user.id);
    expect(toReporter.status).toBe(400);
    expect(toReporter.body.errors).toHaveProperty('assignee');
    expect((await assign('nobody')).status).toBe(400);
    expect((await assign(admin.user.id)).body.assignee.name).toBe('Test admin');
    expect((await assign(null)).body.assignee).toBeNull();
  });
});

describe('comments', () => {
  test('can be deleted by their author and by admins only', async () => {
    const add = async () => {
      const { body } = await reporter.api.post(`/api/bugs/${bug.id}/comments`).send({ text: 'Hi' });
      return `/api/bugs/${bug.id}/comments/${body.comments[0]._id}`;
    };

    const first = await add();
    expect((await developer.api.delete(first)).status).toBe(403);
    expect((await reporter.api.delete(first)).status).toBe(200);
    expect((await admin.api.delete(await add())).status).toBe(200);
  });
});

test('bugs saved before accounts existed can still be read', async () => {
  await Bug.collection.insertOne({
    title: 'Old bug',
    description: 'Saved with typed names',
    status: 'open',
    priority: 'low',
    reporter: 'Priya Nair',
    assignee: '',
    comments: [{ author: 'Ben', text: 'Hi' }],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const list = await admin.api.get('/api/bugs?q=old');
  expect(list.status).toBe(200);
  expect((await admin.api.get(`/api/bugs/${list.body.bugs[0]._id}`)).status).toBe(200);
  expect((await admin.api.get('/api/stats')).status).toBe(200);
});
