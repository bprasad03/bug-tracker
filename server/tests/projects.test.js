import { beforeEach, describe, expect, test } from '@jest/globals';
import { Bug } from '../src/models/Bug.js';
import { Project } from '../src/models/Project.js';
import { unknownId, useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs, testProjectId } from './testUsers.js';

useTestDatabase();

const details = { name: 'Website', key: 'web', description: 'The main site' };
let admin;

beforeEach(async () => {
  admin = await loginAs('admin');
});

const createProject = async (fields) =>
  (await admin.api.post('/api/projects').send({ ...details, ...fields })).body;

describe('managing projects', () => {
  test('creates a project with an upper-case key', async () => {
    const response = await admin.api.post('/api/projects').send(details);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      ...details,
      key: 'WEB',
      status: 'active',
      owner: { name: 'Test admin' },
      members: [],
    });
  });

  test('rejects invalid details and a key that is already used', async () => {
    const invalid = await admin.api.post('/api/projects').send({ name: 'x', key: '1-A' });
    await createProject();
    const duplicate = await admin.api.post('/api/projects').send(details);

    expect(invalid.status).toBe(400);
    expect(Object.keys(invalid.body.errors).sort()).toEqual(['key', 'name']);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.errors).toHaveProperty('key');
  });

  test('updates details but never the key', async () => {
    const { _id } = await createProject();
    const response = await admin.api
      .patch(`/api/projects/${_id}`)
      .send({ name: 'New name', key: 'NEW' });

    expect(response.body).toMatchObject({ name: 'New name', key: 'WEB', description: 'The main site' });
  });

  test('archiving keeps the bugs but blocks new ones until it is restored', async () => {
    const bug = await Bug.create(bugBy(admin.user));
    const report = () => admin.api.post('/api/bugs').send(bugBy(admin.user));

    const archived = await admin.api.delete(`/api/projects/${testProjectId}`);
    expect(archived.body.status).toBe('archived');
    expect((await admin.api.get(`/api/bugs/${bug.id}`)).status).toBe(200);
    expect((await report()).body.errors).toHaveProperty('project');

    await admin.api.patch(`/api/projects/${testProjectId}`).send({ status: 'active' });
    expect((await report()).status).toBe(201);
  });

  test.each(['developer', 'reporter'])('a %s cannot change projects', async (role) => {
    const { user, api } = await loginAs(role);
    const path = `/api/projects/${testProjectId}`;

    expect((await api.post('/api/projects').send(details)).status).toBe(403);
    expect((await api.patch(path).send({ name: 'Mine' })).status).toBe(403);
    expect((await api.delete(path)).status).toBe(403);
    expect((await api.post(`${path}/members`).send({ userId: user.id })).status).toBe(403);
    expect((await api.delete(`${path}/members/${admin.user.id}`)).status).toBe(403);
  });
});

describe('members', () => {
  test('gain access when added and lose it when removed', async () => {
    const { _id } = await createProject();
    const { user, api } = await loginAs('reporter', { isMember: false });
    const project = `/api/projects/${_id}`;
    const report = () => api.post('/api/bugs').send(bugBy(user, { project: _id }));

    expect((await api.get(project)).status).toBe(404);
    expect((await api.get('/api/projects')).body).toEqual([]);
    expect((await report()).body.errors).toEqual({
      project: 'Choose an active project that you belong to',
    });

    const added = await admin.api.post(`${project}/members`).send({ userId: user.id });
    expect(added.body.members).toEqual([{ _id: user.id, name: user.name, role: 'reporter' }]);
    const bug = (await report()).body;
    expect((await api.get(project)).status).toBe(200);
    expect((await api.get(`/api/bugs/${bug._id}`)).status).toBe(200);

    const removed = await admin.api.delete(`${project}/members/${user.id}`);
    expect(removed.body.members).toEqual([]);
    expect((await api.get(`/api/bugs/${bug._id}`)).status).toBe(404);
    expect((await api.get('/api/bugs')).body.total).toBe(0);
    expect((await api.get('/api/stats')).body.total).toBe(0);
  });

  test('are only added once, and must be real users', async () => {
    const { _id } = await createProject();
    const add = (userId) => admin.api.post(`/api/projects/${_id}/members`).send({ userId });

    await add(admin.user.id);
    expect((await add(admin.user.id)).body.members).toHaveLength(1);
    expect((await add(unknownId)).status).toBe(400);
    expect((await add('nobody')).status).toBe(400);
  });

  test('cannot be removed while they have unfinished bugs', async () => {
    const { user } = await loginAs('developer');
    const bug = await Bug.create(bugBy(admin.user, { assignee: user._id }));
    const remove = () => admin.api.delete(`/api/projects/${testProjectId}/members/${user.id}`);

    expect((await remove()).status).toBe(409);
    await admin.api.patch(`/api/bugs/${bug.id}/status`).send({ status: 'resolved' });
    expect((await remove()).status).toBe(200);
  });

  test('only developers in the project can be assigned its bugs', async () => {
    const { user } = await loginAs('developer', { isMember: false });
    const response = await admin.api
      .post('/api/bugs')
      .send(bugBy(admin.user, { assignee: user.id }));

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty('assignee');
  });
});

describe('issue keys', () => {
  test('stay unique when many bugs are created at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 25 }, () => admin.api.post('/api/bugs').send(bugBy(admin.user))),
    );
    const numbers = responses.map(({ body }) => Number(body.issueKey.replace('TEST-', '')));

    expect(numbers.sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });

  test('count separately per project, and are not reused or wasted', async () => {
    const { _id } = await createProject();
    const report = async (fields) =>
      (await admin.api.post('/api/bugs').send(bugBy(admin.user, fields))).body;

    const first = await report();
    await report({ title: '' });
    await admin.api.delete(`/api/bugs/${first._id}`);

    expect(first.issueKey).toBe('TEST-1');
    expect((await report()).issueKey).toBe('TEST-2');
    expect((await report({ project: _id })).issueKey).toBe('WEB-1');
  });

  test('can be searched, and bugs can be filtered by project', async () => {
    const { _id } = await createProject();
    await Bug.create(bugBy(admin.user));
    await Bug.create(bugBy(admin.user, { project: _id }));
    const keys = async (query) =>
      (await admin.api.get(`/api/bugs?${query}`)).body.bugs.map((bug) => bug.issueKey);

    expect(await keys('q=web-1')).toEqual(['WEB-1']);
    expect(await keys(`project=${testProjectId}`)).toEqual(['TEST-1']);
  });

  test('do not change, because a bug cannot move to another project', async () => {
    const { _id } = await createProject();
    const bug = await Bug.create(bugBy(admin.user));
    const { body } = await admin.api.put(`/api/bugs/${bug.id}`).send({ project: _id });

    expect(body).toMatchObject({ issueKey: 'TEST-1', project: { key: 'TEST' } });
  });
});

test('a bug from before projects existed stays usable and can be given a project', async () => {
  const { user, api } = await loginAs('reporter');
  const { project, ...oldBug } = bugBy(user, { status: 'open', priority: 'low', comments: [] });
  const { insertedId } = await Bug.collection.insertOne({ ...oldBug, createdAt: new Date() });
  const path = `/api/bugs/${insertedId}`;

  expect((await api.get(path)).status).toBe(200);
  expect((await admin.api.patch(`${path}/status`).send({ status: 'resolved' })).status).toBe(200);

  const response = await admin.api.put(path).send({ project });
  expect(response.body).toMatchObject({ issueKey: 'TEST-1', project: { key: 'TEST' } });
  expect(await Project.countDocuments()).toBe(1);
});
