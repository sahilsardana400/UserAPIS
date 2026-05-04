import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
});

// Events
redisClient.on("connect", () => {
  console.log("✅ Redis connected");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis error:", err);
});

// Connect function (IMPORTANT for TS + ESM)
export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }

    const pong = await redisClient.ping();
    console.log("📡 Redis Ping:", pong);

  } catch (error) {
    console.error("❌ Redis connection failed:", error);
  }
};

export default redisClient;