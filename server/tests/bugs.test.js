import { describe, expect, jest, test } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.js';
import { Bug } from '../src/models/Bug.js';
import { unknownId, useTestDatabase, validBug } from './testDatabase.js';

useTestDatabase();

describe('POST /api/bugs', () => {
  test('creates a bug with default values', async () => {
    const response = await request(app).post('/api/bugs').send(validBug);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      ...validBug,
      status: 'open',
      priority: 'medium',
      resolvedAt: null,
      comments: [],
    });
    expect(await Bug.countDocuments()).toBe(1);
  });

  test('rejects a missing title', async () => {
    const { title, ...bugWithoutTitle } = validBug;
    const response = await request(app).post('/api/bugs').send(bugWithoutTitle);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: 'Some fields are invalid',
      errors: { title: 'Title is required' },
    });
  });

  test('reports every invalid field', async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send({ title: 'ab', description: '  ', reporter: { a: 1 }, status: 'done', priority: null });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors).sort()).toEqual([
      'description',
      'priority',
      'reporter',
      'status',
      'title',
    ]);
  });

  test('rejects a missing body and malformed JSON', async () => {
    const empty = await request(app).post('/api/bugs');
    const malformed = await request(app)
      .post('/api/bugs')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(empty.status).toBe(400);
    expect(malformed.status).toBe(400);
    expect(malformed.body).toEqual({ message: expect.any(String), errors: {} });
  });

  test('ignores fields that clients may not set', async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send({ ...validBug, resolvedAt: '2020-01-01', comments: [{ author: 'A', text: 'B' }] });

    expect(response.body).toMatchObject({ resolvedAt: null, comments: [] });
  });
});

describe('GET /api/bugs', () => {
  const list = (query) => request(app).get('/api/bugs').query(query);
  const titles = (response) => response.body.bugs.map((bug) => bug.title);

  test('filters by status and priority', async () => {
    await Bug.create([
      { ...validBug, title: 'Open high', priority: 'high' },
      { ...validBug, title: 'Open low', priority: 'low' },
      { ...validBug, title: 'Closed high', priority: 'high', status: 'closed' },
    ]);

    const response = await list({ status: 'open', priority: 'high' });

    expect(response.status).toBe(200);
    expect(titles(response)).toEqual(['Open high']);
    expect(response.body.total).toBe(1);
  });

  test('treats special characters in a search as plain text', async () => {
    await Bug.create([
      { ...validBug, title: 'Total (USD) is wrong' },
      { ...validBug, title: 'Something else' },
    ]);

    expect(titles(await list({ q: '(usd)' }))).toEqual(['Total (USD) is wrong']);
    expect(titles(await list({ q: '.*' }))).toEqual([]);
  });

  test('sorts by priority, most urgent first', async () => {
    const priorities = ['medium', 'critical', 'low', 'high'];
    await Bug.create(priorities.map((priority) => ({ ...validBug, title: priority, priority })));

    expect(titles(await list({ sort: 'priority' }))).toEqual(['critical', 'high', 'medium', 'low']);
  });

  test('returns one page at a time', async () => {
    await Bug.create([1, 2, 3].map((number) => ({ ...validBug, title: `Bug ${number}` })));

    const response = await list({ page: 2, limit: 2 });

    expect(response.body.bugs).toHaveLength(1);
    expect(response.body).toMatchObject({ total: 3, page: 2, limit: 2, totalPages: 2 });
  });

  test.each([
    ['limit', 'limit=101'],
    ['page', 'page=0'],
    ['status', 'status=done'],
    ['sort', 'sort=random'],
    ['q', 'q=%00'],
    ['q', 'q=a&q=b'],
  ])('rejects an invalid %s (%s)', async (field, query) => {
    const response = await request(app).get(`/api/bugs?${query}`);

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty(field);
  });
});

describe('/api/bugs/:id', () => {
  test('returns 400 for an invalid ID', async () => {
    const response = await request(app).get('/api/bugs/not-an-id');

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty('id');
  });

  test('returns 404 when the bug does not exist', async () => {
    const response = await request(app).get(`/api/bugs/${unknownId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Bug not found', errors: {} });
  });

  test('returns 500 without leaking details when the database fails', async () => {
    const findById = jest.spyOn(Bug, 'findById').mockRejectedValue(new Error('secret detail'));
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(app).get(`/api/bugs/${unknownId}`);
    findById.mockRestore();
    consoleError.mockRestore();

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Internal server error', errors: {} });
  });

  test('updates a bug and validates the changes', async () => {
    const bug = await Bug.create(validBug);
    const update = (body) => request(app).put(`/api/bugs/${bug.id}`).send(body);

    const updated = await update({ ...validBug, title: 'New title', assignee: 'Ben' });
    const rejected = await update({ ...validBug, title: '' });

    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ title: 'New title', assignee: 'Ben' });
    expect(rejected.status).toBe(400);
    expect(rejected.body.errors).toHaveProperty('title');
  });

  test('deletes a bug', async () => {
    const bug = await Bug.create(validBug);

    expect((await request(app).delete(`/api/bugs/${bug.id}`)).status).toBe(204);
    expect((await request(app).get(`/api/bugs/${bug.id}`)).status).toBe(404);
  });
});

describe('PATCH /api/bugs/:id/status', () => {
  test('sets, keeps and clears resolvedAt', async () => {
    const bug = await Bug.create(validBug);
    const setStatus = (status) => request(app).patch(`/api/bugs/${bug.id}/status`).send({ status });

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
    const bug = await Bug.create(validBug);
    const response = await request(app).patch(`/api/bugs/${bug.id}/status`).send(body);

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty('status');
  });
});
