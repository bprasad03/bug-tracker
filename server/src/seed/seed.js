import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Bug } from '../models/Bug.js';
import { sampleBugs } from './sampleBugs.js';

try {
  await connectDatabase(env.mongoUri);

  // Skipping samples that already exist makes the script safe to run again.
  const existingTitles = await Bug.distinct('title');
  const newBugs = sampleBugs.filter((bug) => !existingTitles.includes(bug.title));
  await Bug.create(newBugs);

  console.log(`Added ${newBugs.length} of ${sampleBugs.length} sample bugs.`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
