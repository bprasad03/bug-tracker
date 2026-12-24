import request from 'supertest';
import { app } from '../src/app.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';
import { createToken, SESSION_COOKIE } from '../src/utils/session.js';

export const testProjectId = '64b0000000000000000000aa';

let userCount = 0;

/** Everyone from loginAs joins this project, so tests about other things can ignore projects. */
function joinTestProject(user) {
  return Project.updateOne(
    { _id: testProjectId },
    {
      $addToSet: { members: user._id },
      $setOnInsert: { name: 'Test project', key: 'TEST', owner: user._id },
    },
    { upsert: true },
  );
}

/** Creates a user and an HTTP client that is logged in as that user. */
export async function loginAs(role, { isMember = true } = {}) {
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
  if (isMember) await joinTestProject(user);
  const api = request.agent(app).set('Cookie', `${SESSION_COOKIE}=${createToken(user._id)}`);
  return { user, api };
}

export function bugBy(user, fields = {}) {
  return {
    project: testProjectId,
    title: 'Login button is broken',
    description: 'Nothing happens when the button is clicked.',
    reporter: user._id,
    ...fields,
  };
}
