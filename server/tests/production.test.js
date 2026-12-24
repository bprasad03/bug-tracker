import { expect, test } from '@jest/globals';
import { existsSync } from 'node:fs';
import path from 'node:path';
import request from 'supertest';

// env.js reads NODE_ENV once, so set it before the app is first imported.
process.env.NODE_ENV = 'production';
const { app, clientDist } = await import('../src/app.js');
const { useTestDatabase } = await import('./testDatabase.js');
const { loginAs } = await import('./testUsers.js');

useTestDatabase();

const hasBuild = existsSync(path.join(clientDist, 'index.html'));

test('keeps the JSON 404 for unknown API routes', async () => {
  const { api } = await loginAs('reporter');
  const response = await api.get('/api/unknown');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({ message: 'Route not found', errors: {} });
});

test('still serves the API', async () => {
  const response = await request(app).get('/api/health');

  expect(response.status).toBe(200);
  expect(response.body.status).toBe('ok');
});

// Needs the client built first: cd client && npm run build
(hasBuild ? test : test.skip)('serves the built client for page routes', async () => {
  for (const page of ['/', '/projects/abc', '/bugs/123/edit']) {
    const response = await request(app).get(page);

    expect(response.status).toBe(200);
    expect(response.type).toBe('text/html');
    expect(response.text).toContain('<div id="root">');
  }
});
