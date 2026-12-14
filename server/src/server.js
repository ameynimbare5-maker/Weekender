import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSocketServer } from './sockets/index.js';

const startServer = async () => {
  await connectDB();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  httpServer.listen(env.port, () => {
    console.log(`Weekender server running in ${env.nodeEnv} mode on port ${env.port}`);
  });
};

startServer();
