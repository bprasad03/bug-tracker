// Must stay first: the modules below read process.env when they load.
import 'dotenv/config';
import { app } from './app.js';
import { connectDatabase } from './config/db.js';
import { assertJwtSecret, env } from './config/env.js';

try {
  assertJwtSecret();
  await connectDatabase(env.mongoUri);
} catch (error) {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
}

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${env.port}`);
});
