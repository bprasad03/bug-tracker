import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { Bug } from '../src/models/Bug.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';
import { unknownId, useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs, testProjectId } from './testUsers.js';

useTestDatabase();

const report = {
  project: testProjectId,
  title: 'Login button is broken',
  description: 'Nothing happens when the button is clicked.',
};

let admin;
let api;

beforeEach(async () => {
  ({ user: admin, api } = await loginAs('admin'));
});

describe('POST /api/bugs', () => {
  test('creates a bug with default values', async () => {
    const response = await api.post('/api/bugs').send(report);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      ...report,
      issueKey: 'TEST-1',
      project: { _id: testProjectId, key: 'TEST', name: 'Test project' },
      status: 'open',
      priority: 'medium',
      resolvedAt: null,
      comments: [],
    });
    expect(await Bug.countDocuments()).toBe(1);
  });

  test('rejects a missing title', async () => {
    const { title, ...bugWithoutTitle } = report;
    const response = await api.post('/api/bugs').send(bugWithoutTitle);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: 'Some fields are invalid',
      errors: { title: 'Title is required' },
    });
  });

  test('limits steps to reproduce to 5000 characters', async () => {
    const atLimit = await api.post('/api/bugs').send({ ...report, stepsToReproduce: 'x'.repeat(5000) });
    const tooLong = await api.post('/api/bugs').send({ ...report, stepsToReproduce: 'x'.repeat(5001) });

    expect(atLimit.status).toBe(201);
    expect(tooLong.status).toBe(400);
    expect(tooLong.body).toEqual({
      message: 'Some fields are invalid',
      errors: { stepsToReproduce: 'Steps to reproduce must be at most 5000 characters' },
    });
  });

  test('reports every invalid field', async () => {
    const response = await api
      .post('/api/bugs')
      .send({ title: 'ab', description: '  ', assignee: { a: 1 }, status: 'done', priority: null });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors).sort()).toEqual([
      'assignee',
      'description',
      'priority',
      'project',
      'status',
      'title',
    ]);
  });

  test('rejects a missing body and malformed JSON', async () => {
    const empty = await api.post('/api/bugs');
    const malformed = await api
      .post('/api/bugs')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(empty.status).toBe(400);
    expect(malformed.status).toBe(400);
    expect(malformed.body).toEqual({ message: expect.any(String), errors: {} });
  });

  test('ignores fields that clients may not set', async () => {
    const response = await api
      .post('/api/bugs')
      .send({ ...report, resolvedAt: '2020-01-01', comments: [{ text: 'B' }] });

    expect(response.body).toMatchObject({ resolvedAt: null, comments: [] });
  });
});

describe('GET /api/bugs', () => {
  const list = (query) => api.get('/api/bugs').query(query);
  const titles = (response) => response.body.bugs.map((bug) => bug.title);

  test('filters by status and priority', async () => {
    await Bug.create([
      bugBy(admin, { title: 'Open high', priority: 'high' }),
      bugBy(admin, { title: 'Open low', priority: 'low' }),
      bugBy(admin, { title: 'Closed high', priority: 'high', status: 'closed' }),
    ]);

    const response = await list({ status: 'open', priority: 'high' });

    expect(response.status).toBe(200);
    expect(titles(response)).toEqual(['Open high']);
    expect(response.body.total).toBe(1);
  });

  test('treats special characters in a search as plain text', async () => {
    await Bug.create([
      bugBy(admin, { title: 'Total (USD) is wrong' }),
      bugBy(admin, { title: 'Something else' }),
    ]);

    expect(titles(await list({ q: '(usd)' }))).toEqual(['Total (USD) is wrong']);
    expect(titles(await list({ q: '.*' }))).toEqual([]);
  });

  test('sorts by priority, most urgent first', async () => {
    const priorities = ['medium', 'critical', 'low', 'high'];
    await Bug.create(priorities.map((priority) => bugBy(admin, { title: priority, priority })));

    expect(titles(await list({ sort: 'priority' }))).toEqual(['critical', 'high', 'medium', 'low']);
  });

  test('returns one page at a time', async () => {
    await Bug.create([1, 2, 3].map((number) => bugBy(admin, { title: `Bug ${number}` })));

    const response = await list({ page: 2, limit: 2 });

    expect(response.body.bugs).toHaveLength(1);
    expect(response.body).toMatchObject({ total: 3, page: 2, limit: 2, totalPages: 2 });
  });

  describe('assignedToMe', () => {
    test('shows only bugs assigned to the logged-in user', async () => {
      const { user: developer } = await loginAs('developer');
      await Bug.create([
        bugBy(admin, { title: 'Mine', assignee: admin._id }),
        bugBy(admin, { title: 'Unassigned' }),
        bugBy(admin, { title: 'Theirs', assignee: developer._id }),
      ]);

      const response = await list({ assignedToMe: 'true' });

      expect(response.status).toBe(200);
      expect(titles(response)).toEqual(['Mine']);
      expect(response.body.total).toBe(1);
      expect((await list({ assignedToMe: 'false' })).body.total).toBe(3);
    });

    test('keeps the permission rules', async () => {
      const { user: developer, api: developerApi } = await loginAs('developer');
      const otherProject = await Project.create({
        name: 'Other project',
        key: 'OTHER',
        owner: admin._id,
        members: [developer._id],
      });
      await Bug.create([
        bugBy(admin, { title: 'In my project', assignee: developer._id }),
        bugBy(admin, { title: 'In a project I left', project: otherProject._id, assignee: developer._id }),
      ]);
      // Assignees must be members when assigned, so remove the developer afterwards.
      await Project.updateOne({ _id: otherProject._id }, { $pull: { members: developer._id } });

      const response = await developerApi.get('/api/bugs').query({ assignedToMe: 'true' });

      expect(response.status).toBe(200);
      expect(titles(response)).toEqual(['In my project']);
    });

    test('combines with other filters', async () => {
      await Bug.create([
        bugBy(admin, { title: 'Mine open', assignee: admin._id }),
        bugBy(admin, { title: 'Mine closed', assignee: admin._id, status: 'closed' }),
        bugBy(admin, { title: 'Unassigned open' }),
      ]);

      expect(titles(await list({ assignedToMe: 'true', status: 'open' }))).toEqual(['Mine open']);
    });
  });

  test.each([
    ['assignedToMe', 'assignedToMe=yes'],
    ['limit', 'limit=101'],
    ['page', 'page=0'],
    ['status', 'status=done'],
    ['sort', 'sort=random'],
    ['project', 'project=abc'],
    ['q', 'q=%00'],
    ['q', 'q=a&q=b'],
  ])('rejects an invalid %s (%s)', async (field, query) => {
    const response = await api.get(`/api/bugs?${query}`);

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty(field);
  });
});

describe('an unfinished bug never stays with someone who cannot work on it', () => {
  const assigneeError = { assignee: 'Assignee must be an admin or a developer in the project' };
  let developer;

  beforeEach(async () => {
    ({ user: developer } = await loginAs('developer'));
  });

  const leaveTestProject = () =>
    Project.updateOne({ _id: testProjectId }, { $pull: { members: developer._id } });

  test.each([
    ['PATCH /status', (id) => api.patch(`/api/bugs/${id}/status`).send({ status: 'open' })],
    ['PUT', (id) => api.put(`/api/bugs/${id}`).send({ status: 'open' })],
  ])('rejects reopening a bug whose assignee left the project (%s)', async (name, reopen) => {
    const bug = await Bug.create(bugBy(admin, { assignee: developer._id, status: 'resolved' }));
    await leaveTestProject();

    const response = await reopen(bug.id);

    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(assigneeError);
    expect((await Bug.findById(bug.id)).status).toBe('resolved');
  });

  test('rejects editing an open bug whose assignee was deactivated', async () => {
    const bug = await Bug.create(bugBy(admin, { assignee: developer._id }));
    await User.updateOne({ _id: developer._id }, { isActive: false });

    const response = await api.put(`/api/bugs/${bug.id}`).send({ title: 'A new title' });

    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(assigneeError);
  });

  test('rejects giving a bug a project its assignee is not in', async () => {
    const otherProject = await Project.create({ name: 'Other', key: 'OTHER', owner: admin._id });
    // Bugs saved before projects existed have none, which the model no longer allows for new bugs.
    const { insertedId } = await Bug.collection.insertOne({
      title: 'Old bug',
      description: 'Saved before projects existed.',
      status: 'open',
      priority: 'medium',
      reporter: admin._id,
      assignee: developer._id,
      comments: [],
    });

    const response = await api.put(`/api/bugs/${insertedId}`).send({ project: otherProject.id });

    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(assigneeError);
    expect((await Bug.findById(insertedId)).project).toBeUndefined();
  });

  test('still allows closing such a bug and commenting on it', async () => {
    const resolved = await Bug.create(bugBy(admin, { assignee: developer._id, status: 'resolved' }));
    const open = await Bug.create(bugBy(admin, { title: 'Open bug', assignee: developer._id }));
    await leaveTestProject();

    const closed = await api.patch(`/api/bugs/${resolved.id}/status`).send({ status: 'closed' });
    const comment = await api.post(`/api/bugs/${open.id}/comments`).send({ text: 'Who has this?' });

    expect({ status: closed.status, body: closed.body }).toMatchObject({
      status: 200,
      body: { status: 'closed' },
    });
    expect({ status: comment.status, body: comment.body }).toMatchObject({ status: 201 });
  });

  test('allows reopening once the bug is reassigned', async () => {
    const bug = await Bug.create(bugBy(admin, { assignee: developer._id, status: 'resolved' }));
    await leaveTestProject();

    const response = await api.put(`/api/bugs/${bug.id}`).send({ status: 'open', assignee: admin.id });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: 'open', assignee: { _id: admin.id } });
  });
});

describe('/api/bugs/:id', () => {
  test('returns 400 for an invalid ID', async () => {
    const response = await api.get('/api/bugs/not-an-id');

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty('id');
  });

  test('returns 404 when the bug does not exist', async () => {
    const response = await api.get(`/api/bugs/${unknownId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Bug not found', errors: {} });
  });

  test('returns 500 without leaking details when the database fails', async () => {
    const findOne = jest.spyOn(Bug, 'findOne').mockRejectedValue(new Error('secret detail'));
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await api.get(`/api/bugs/${unknownId}`);
    findOne.mockRestore();
    consoleError.mockRestore();

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Internal server error', errors: {} });
  });

  test('updates a bug and validates the changes', async () => {
    const bug = await Bug.create(bugBy(admin));
    const update = (body) => api.put(`/api/bugs/${bug.id}`).send(body);

    const updated = await update({ ...report, title: 'New title', assignee: admin.id });
    const rejected = await update({ ...report, title: '' });

    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ title: 'New title', assignee: { _id: admin.id } });
    expect(rejected.status).toBe(400);
    expect(rejected.body.errors).toHaveProperty('title');
  });

  test('deletes a bug', async () => {
    const bug = await Bug.create(bugBy(admin));

    expect((await api.delete(`/api/bugs/${bug.id}`)).status).toBe(204);
    expect((await api.get(`/api/bugs/${bug.id}`)).status).toBe(404);
  });
});

describe('PATCH /api/bugs/:id/status', () => {
  test('sets, keeps and clears resolvedAt', async () => {
    const bug = await Bug.create(bugBy(admin));
    const setStatus = (status) => api.patch(`/api/bugs/${bug.id}/status`).send({ status });

    const resolved = await setStatus('resolved');
    const closed = await setStatus('closed');
    const reopened = await setStatus('open');

    expect(resolved.status).toBe(200);
    expect(resolved.body.status).toBe('resolved');
    expect(resolved.body.resolvedAt).toEqual(expect.any(String));
    expect(closed.body.resolvedAt).toBe(resolved.body.resolvedAt);
    expect(reopened.body).toMatchObject({ status: 'open', resolvedAt: null });
  });

  test.each([[{}], [{ status: 'done' }]])('rejects %j', async (body) => {
    const bug = await Bug.create(bugBy(admin));
    const response = await api.patch(`/api/bugs/${bug.id}/status`).send(body);

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty('status');
  });
});
