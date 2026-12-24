import { afterAll, afterEach, beforeAll } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { Bug } from '../src/models/Bug.js';

// The first run downloads a MongoDB binary, which can take minutes.
const STARTUP_TIMEOUT_MS = 10 * 60 * 1000;

export const validBug = {
  title: 'Login button is broken',
  description: 'Nothing happens when the button is clicked.',
  reporter: 'Asha',
};

export const unknownId = '64b000000000000000000000';

export function useTestDatabase() {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, STARTUP_TIMEOUT_MS);

  afterEach(() => Bug.deleteMany());

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer?.stop();
  });
}
