import { afterAll, afterEach, beforeAll } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Bug } from '../src/models/Bug.js';
import { Project } from '../src/models/Project.js';
import { ProjectCounter } from '../src/models/ProjectCounter.js';
import { User } from '../src/models/User.js';

// The first run downloads a MongoDB binary, which can take minutes.
const STARTUP_TIMEOUT_MS = 10 * 60 * 1000;

export const unknownId = '64b000000000000000000000';

export function useTestDatabase() {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, STARTUP_TIMEOUT_MS);

  afterEach(() =>
    Promise.all([Bug, Project, ProjectCounter, User].map((model) => model.deleteMany())),
  );

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer?.stop();
  });
}
