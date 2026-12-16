import dotenv from 'dotenv';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedSampleTasksIfEmpty } from './seed/sampleTasks.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5001;

async function start() {
  try {
    await connectDB();
    if (process.env.AUTO_SEED !== 'false') {
      await seedSampleTasksIfEmpty();
    }

    const server = app.listen(PORT, () => {
      console.log(`API server listening on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
