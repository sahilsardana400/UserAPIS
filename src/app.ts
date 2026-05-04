import express from 'express';
import type { Application, Request, Response } from 'express';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 100
});
//so max of 100 requests per 15 mins from same IP

const app: Application = express();
app.set("trust proxy", 1);
const allowedOrigins = ['http://localhost:3000'];
app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps, curl, Postman, etc.)
    if (!origin) return callback(null, true);
    console.log('++ '+origin);
    if (allowedOrigins.includes(origin)) {
      console.log('yess');
      return callback(null, true);
    } else {
       console.log('noooo');
      return callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(helmet());
app.use(limiter);

// middleware
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// test route
app.get('/', (req: Request, res: Response) => {
  res.send("API is running 🚀");
});

// error handler (must be last)
app.use(errorHandler);

export default app;