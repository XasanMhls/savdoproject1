import app from './app.js';
import { env } from './config/env.js';
import { connectMongo } from './config/mongo.js';

async function bootstrap() {
  await connectMongo();
  app.listen(env.port, () => {
    console.log(`SAVDO API running on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
