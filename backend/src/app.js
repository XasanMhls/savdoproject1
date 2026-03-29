import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import 'express-async-errors';

import { env } from './config/env.js';
import { authMiddleware } from './middlewares/auth.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';

import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import salesRoutes from './routes/sales.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

const app = express();

function isAllowedOrigin(origin) {
  if (!origin) return true;

  if (origin === env.clientUrl) return true;

  try {
    const url = new URL(origin);
    const isLocalhost = ['localhost', '127.0.0.1'].includes(url.hostname);
    return process.env.NODE_ENV !== 'production' && isLocalhost;
  } catch {
    return false;
  }
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', authMiddleware, productRoutes);
app.use('/api/sales', authMiddleware, salesRoutes);
app.use('/api/reports', authMiddleware, reportsRoutes);
app.use('/api/settings', authMiddleware, settingsRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
