import request from 'supertest';
import { app } from '../src/app.js';
import { User } from '../src/models/User.js';
import { createToken, SESSION_COOKIE } from '../src/utils/session.js';

let userCount = 0;

/** Creates a user and an HTTP client that is logged in as that user. */
export async function loginAs(role) {
  userCount += 1;
  // insertMany skips the slow password hashing, which these users do not need.
  const [user] = await User.insertMany([
    {
      name: `Test ${role}`,
      email: `${role}${userCount}@example.com`,
      password: 'not-a-hash',
      role,
    },
  ]);
  const api = request.agent(app).set('Cookie', `${SESSION_COOKIE}=${createToken(user._id)}`);
  return { user, api };
}

export function bugBy(user, fields = {}) {
  return {
    title: 'Login button is broken',
    description: 'Nothing happens when the button is clicked.',
    reporter: user._id,
    ...fields,
  };
}
