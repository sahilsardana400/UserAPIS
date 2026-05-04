import app from './app.js';
import connectDB from './config/db.js';
import dotenv from 'dotenv';
import { connectRedis } from './config/redis.js';

import { swaggerSpec } from './config/swagger.js';
import swaggerUi from 'swagger-ui-express';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Connect DB
    await connectDB();
    console.log("✅ MongoDB connected");

    // Connect Redis
    await connectRedis();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  } catch (error) {
    console.error("❌ Server startup error:", error);
    process.exit(1);
  }
};

startServer();



