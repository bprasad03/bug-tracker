import mongoose from 'mongoose';
import { Bug } from '../models/Bug.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env first.');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  // Waits for the unique indexes, which prevent duplicate emails, project keys and issue keys.
  await Promise.all([User.init(), Project.init(), Bug.init()]);
}
