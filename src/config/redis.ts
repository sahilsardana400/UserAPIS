import { Redis } from "ioredis";

const redisClient = new Redis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null
});

redisClient.on("connect", () => {
  console.log("✅ Redis connected");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis error:", err);
});

export const connectRedis = async () => {
  try {
    const pong = await redisClient.ping();
    console.log("📡 Redis Ping:", pong);
  } catch (error) {
    console.error("❌ Redis connection failed:", error);
  }
};

export default redisClient;