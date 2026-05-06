import { Worker } from "bullmq";
import redisClient from "../config/redis.js";

const worker = new Worker(
  "emailQueue",
  async (job) => {
    console.log("📨 Processing job:", job.name);
    console.log("Data:", job.data);
    const random_no = Math.random();
    console.log("Random number:", random_no);
    // simulate failure randomly
    if (random_no < 0.7) {
      throw new Error("Random failure!");
    }

    console.log("✅ Email sent to:", job.data.email);
    // simulate async work
    // await new Promise((resolve) => setTimeout(resolve, 2000));
    // console.log("✅ Email sent to:", job.data.email);
  },
  {
    connection: 
    {
      host: "127.0.0.1",
      port: 6379
    }
  }
);

worker.on("completed", (job) => {
  console.log(`🎉 Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed after ${job?.attemptsMade}/${job?.opts.attempts} attempts`, err);
});