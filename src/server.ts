import app from './app.js';
import connectDB from './config/db.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// connect DB
await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});