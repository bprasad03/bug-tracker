import { expect, test } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.js';
import { Bug } from '../src/models/Bug.js';
import { unknownId, useTestDatabase, validBug } from './testDatabase.js';

useTestDatabase();

test('adds a comment', async () => {
  const bug = await Bug.create(validBug);
  const response = await request(app)
    .post(`/api/bugs/${bug.id}/comments`)
    .send({ author: 'Ben', text: 'I can reproduce this.' });

  expect(response.status).toBe(201);
  expect(response.body.comments).toEqual([
    {
      _id: expect.any(String),
      author: 'Ben',
      text: 'I can reproduce this.',
      createdAt: expect.any(String),
    },
  ]);
});

test.each([
  [{}, ['author', 'text']],
  [{ author: 'Ben', text: 'x'.repeat(2001) }, ['text']],
  [{ author: { a: 1 }, text: 'Hello' }, ['author']],
])('rejects an invalid comment (case %#)', async (comment, invalidFields) => {
  const bug = await Bug.create(validBug);
  const response = await request(app).post(`/api/bugs/${bug.id}/comments`).send(comment);

  expect(response.status).toBe(400);
  expect(Object.keys(response.body.errors).sort()).toEqual(invalidFields);
});

test('deletes only the chosen comment', async () => {
  const bug = await Bug.create({
    ...validBug,
    comments: [
      { author: 'Ben', text: 'First' },
      { author: 'Asha', text: 'Second' },
    ],
  });
  const response = await request(app).delete(`/api/bugs/${bug.id}/comments/${bug.comments[0].id}`);

  expect(response.status).toBe(200);
  expect(response.body.comments.map((comment) => comment.text)).toEqual(['Second']);
});

test('returns 404 for an unknown comment and 400 for an invalid comment ID', async () => {
  const bug = await Bug.create(validBug);
  const unknown = await request(app).delete(`/api/bugs/${bug.id}/comments/${unknownId}`);
  const invalid = await request(app).delete(`/api/bugs/${bug.id}/comments/nope`);

  expect(unknown.status).toBe(404);
  expect(invalid.status).toBe(400);
});
