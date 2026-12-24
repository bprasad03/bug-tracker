import { expect, test } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.js';
import { Bug } from '../src/models/Bug.js';
import { useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs } from './testUsers.js';

useTestDatabase();

test('reports health and database state', async () => {
  const response = await request(app).get('/api/health');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: 'ok', database: 'connected' });
});

test('returns 404 in the shared error format for an unknown route', async () => {
  const { api } = await loginAs('reporter');
  const response = await api.get('/api/unknown');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({ message: 'Route not found', errors: {} });
});

test('returns totals, counts and the five newest bugs', async () => {
  const { user, api } = await loginAs('admin');
  await Bug.create(
    [1, 2, 3, 4, 5, 6].map((day) =>
      bugBy(user, {
        title: `Bug ${day}`,
        status: day === 1 ? 'closed' : 'open',
        priority: day <= 2 ? 'high' : 'low',
        createdAt: new Date(2026, 0, day),
      }),
    ),
  );

  const { body } = await api.get('/api/stats');

  expect(body.total).toBe(6);
  expect(body.byStatus).toEqual({ open: 5, in_progress: 0, resolved: 0, closed: 1 });
  expect(body.byPriority).toEqual({ low: 4, medium: 0, high: 2, critical: 0 });
  expect(body.newest.map((bug) => bug.title)).toEqual(['Bug 6', 'Bug 5', 'Bug 4', 'Bug 3', 'Bug 2']);
});
