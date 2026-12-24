import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Bug } from '../models/Bug.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { registerSchema } from '../validators/userValidators.js';
import { sampleBugs } from './sampleBugs.js';
import { sampleProjects } from './sampleProjects.js';
import { sampleUsers } from './sampleUsers.js';

const OWNER_NAME = 'Demo Admin';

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

/** Existing demo projects are kept as they are. Returns the ID of each project by key. */
async function addProjects(userIds) {
  const owner = userIds.get(OWNER_NAME);
  const ids = new Map();
  for (const sample of sampleProjects) {
    const members = sample.members.map((name) => userIds.get(name));
    const project =
      (await Project.findOne({ key: sample.key, owner })) ??
      (await Project.create({ ...sample, owner, members }));
    ids.set(sample.key, project._id);
  }
  return ids;
}

/** Skipping samples that already exist makes the script safe to run again. */
async function addBugs(userIds, projectIds) {
  const existingTitles = await Bug.distinct('title');
  const newBugs = sampleBugs
    .filter((bug) => !existingTitles.includes(bug.title))
    .map((bug) => ({
      ...bug,
      project: projectIds.get(bug.project),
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

/** Moves sample bugs from an older seed, which had no projects, into the demo projects. */
async function addProjectsToOldSamples(userIds, projectIds) {
  const oldBugs = await Bug.find({
    project: null,
    title: { $in: sampleBugs.map((bug) => bug.title) },
    reporter: { $in: [...userIds.values()] },
  });
  for (const bug of oldBugs) {
    const sample = sampleBugs.find(({ title }) => title === bug.title);
    bug.project = projectIds.get(sample.project);
    await bug.save();
  }
  return oldBugs.length;
}

try {
  const password = readSeedPassword();
  await connectDatabase(env.mongoUri);

  const userIds = await addUsers(password);
  const projectIds = await addProjects(userIds);
  const movedCount = await addProjectsToOldSamples(userIds, projectIds);
  const addedCount = await addBugs(userIds, projectIds);

  console.log(`Added ${addedCount} of ${sampleBugs.length} sample bugs.`);
  if (movedCount > 0) console.log(`Gave ${movedCount} older sample bugs a project.`);
  console.log(`Demo accounts: ${sampleUsers.map((user) => user.email).join(', ')}`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
