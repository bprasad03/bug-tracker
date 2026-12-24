import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Bug } from '../models/Bug.js';
import { User } from '../models/User.js';
import { registerSchema } from '../validators/userValidators.js';
import { sampleBugs } from './sampleBugs.js';
import { sampleUsers } from './sampleUsers.js';

function readSeedPassword() {
  const result = registerSchema.shape.password.safeParse(process.env.SEED_PASSWORD);
  if (!result.success) {
    throw new Error(`Set SEED_PASSWORD in .env. ${result.error.issues[0].message}.`);
  }
  return result.data;
}

/** Existing accounts are kept as they are. Returns the ID of each sample user by name. */
async function addUsers(password) {
  const ids = new Map();
  for (const sample of sampleUsers) {
    const user =
      (await User.findOne({ email: sample.email })) ?? (await User.create({ ...sample, password }));
    ids.set(sample.name, user._id);
  }
  return ids;
}

/** Skipping samples that already exist makes the script safe to run again. */
async function addBugs(userIds) {
  const existingTitles = await Bug.distinct('title');
  const newBugs = sampleBugs
    .filter((bug) => !existingTitles.includes(bug.title))
    .map((bug) => ({
      ...bug,
      reporter: userIds.get(bug.reporter),
      assignee: userIds.get(bug.assignee) ?? null,
      comments: bug.comments?.map((comment) => ({
        ...comment,
        author: userIds.get(comment.author),
      })),
    }));
  await Bug.create(newBugs);
  return newBugs.length;
}

try {
  const password = readSeedPassword();
  await connectDatabase(env.mongoUri);

  const userIds = await addUsers(password);
  const bugCount = await addBugs(userIds);

  console.log(`Added ${bugCount} of ${sampleBugs.length} sample bugs.`);
  console.log(`Demo accounts: ${sampleUsers.map((user) => user.email).join(', ')}`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
