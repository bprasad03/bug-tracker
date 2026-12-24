import { beforeEach, expect, test } from '@jest/globals';
import { Bug } from '../src/models/Bug.js';
import { unknownId, useTestDatabase } from './testDatabase.js';
import { bugBy, loginAs } from './testUsers.js';

useTestDatabase();

let user;
let api;

beforeEach(async () => {
  ({ user, api } = await loginAs('reporter'));
});

test('adds a comment in the name of the logged-in user', async () => {
  const bug = await Bug.create(bugBy(user));
  const response = await api
    .post(`/api/bugs/${bug.id}/comments`)
    .send({ author: unknownId, text: 'I can reproduce this.' });

  expect(response.status).toBe(201);
  expect(response.body.comments).toEqual([
    {
      _id: expect.any(String),
      author: { _id: user.id, name: user.name },
      text: 'I can reproduce this.',
      createdAt: expect.any(String),
    },
  ]);
});

test.each([[{}], [{ text: '  ' }], [{ text: 'x'.repeat(2001) }], [{ text: { a: 1 } }]])(
  'rejects an invalid comment (case %#)',
  async (comment) => {
    const bug = await Bug.create(bugBy(user));
    const response = await api.post(`/api/bugs/${bug.id}/comments`).send(comment);

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors)).toEqual(['text']);
  },
);

test('deletes only the chosen comment', async () => {
  const comments = ['First', 'Second'].map((text) => ({ author: user._id, text }));
  const bug = await Bug.create(bugBy(user, { comments }));
  const response = await api.delete(`/api/bugs/${bug.id}/comments/${bug.comments[0].id}`);

  expect(response.status).toBe(200);
  expect(response.body.comments.map((comment) => comment.text)).toEqual(['Second']);
});

test('returns 404 for an unknown comment and 400 for an invalid comment ID', async () => {
  const bug = await Bug.create(bugBy(user));
  const unknown = await api.delete(`/api/bugs/${bug.id}/comments/${unknownId}`);
  const invalid = await api.delete(`/api/bugs/${bug.id}/comments/nope`);

  expect(unknown.status).toBe(404);
  expect(invalid.status).toBe(400);
});
