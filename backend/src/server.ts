import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDatabase, getDatabaseMode } from './config/database';
import { seedInitialData } from './seeds/seedData';
import authRoutes from './routes/auth.routes';
import tareaRoutes from './routes/tarea.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3001')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      if (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origen bloqueado por CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Cabeceras de seguridad
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'TaskFlow API REST',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    databaseMode: getDatabaseMode(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tareas', tareaRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    await seedInitialData();
    app.listen(PORT, () => {
      console.log(`🚀 TaskFlow Backend ejecutándose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ No se pudo iniciar TaskFlow Backend:', error);
    process.exit(1);
  }
};

startServer();
