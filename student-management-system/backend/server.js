/**
 * Entry point: loads config, connects to MongoDB, then starts the HTTP server.
 */
const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');
const mongoose = require('mongoose');

async function start() {
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(`🚀 API running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
    console.log(`   Health check: http://localhost:${env.port}/api/health`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      console.log('HTTP server and MongoDB connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err);
    server.close(() => process.exit(1));
  });
}

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  process.exit(1);
});

start();
