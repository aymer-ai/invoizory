import { app } from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { startCronJobs } from './services/cron.service.js';

async function bootstrap(): Promise<void> {
  // 1. Connect to Database
  await connectDB();

  // 2. Start Cron Jobs
  startCronJobs();

  // 3. Listen on Port
  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Invoizory Backend running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
    console.log(`🩺 Health liveness check: http://localhost:${env.PORT}/health`);
    console.log(`🩺 Health readiness check: http://localhost:${env.PORT}/ready`);
  });

  // 4. Graceful Shutdown Handlers
  const gracefulShutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
    
    server.close(async () => {
      console.log('💼 HTTP server closed.');
      await disconnectDB();
      console.log('👋 Clean exit. Goodbye!');
      process.exit(0);
    });

    // Force close after 10s if connections refuse to terminate
    setTimeout(() => {
      console.error('⚠️ Force shutting down: server connections could not close in time.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

bootstrap().catch((error) => {
  console.error('❌ Failed to bootstrap backend server:', error);
  process.exit(1);
});
