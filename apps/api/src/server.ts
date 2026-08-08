import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import dotenv from 'dotenv';
import { startWorker } from './worker';
import authRoutes from './routes/auth';
import eventsRoutes from './routes/events';
import sitesRoutes from './routes/sites';
import analyticsRoutes from './routes/analytics';

dotenv.config();

const server = Fastify({
  logger: true,
});

// Configure CORS
server.register(cors, {
  origin: '*', // Allow SDK to send events from any domain (you can restrict this based on registered sites)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Configure JWT & Cookies
server.register(cookie);
server.register(jwt, {
  secret: process.env.JWT_SECRET || 'super-secret-development-key',
  cookie: {
    cookieName: 'token',
    signed: false
  }
});

// Decorate request with authenticate method
server.decorate('authenticate', async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.send(err);
  }
});

// Register routes
server.register(authRoutes, { prefix: '/api/v1/auth' });
server.register(eventsRoutes, { prefix: '/api/v1/events' });
server.register(sitesRoutes, { prefix: '/api/v1/sites' });
server.register(analyticsRoutes, { prefix: '/api/v1/analytics' });

// Health check
server.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});
server.get('/ready', async () => {
  return { status: 'ready' };
});

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 4000;
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on port ${port}`);
    
    // Start background worker
    startWorker();
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
