import express from 'express';
import type { Application, Request, Response } from 'express';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app: Application = express();

app.use(errorHandler);

// middleware
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// test route
app.get('/', (req: Request, res: Response) => {
  res.send("API is running 🚀");
});

export default app;