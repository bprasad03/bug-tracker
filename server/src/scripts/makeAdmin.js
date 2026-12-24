import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

const email = process.argv[2]?.trim().toLowerCase();

try {
  if (!email) throw new Error('Usage: npm run make-admin -- you@example.com');
  await connectDatabase(env.mongoUri);

  const user = await User.findOneAndUpdate({ email }, { role: 'admin' });
  if (!user) throw new Error(`No account uses ${email}. Register in the app first.`);

  console.log(`${user.name} is now an admin.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
