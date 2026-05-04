import type { Response,Request } from 'express';
import type { AuthRequest } from '../middleware/auth.middleware.js';
import User from '../models/user.model.js';
import logger from '../utils/logger.js';
import redisClient from '../config/redis.js';

// logger.info("Normal info");
// logger.warn("Something suspicious");
// logger.error("Something broke");

export const getProfile = async (req: AuthRequest, res: Response) => {
  res.json({
    user: req.user
  });
};


export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // update text fields
    if (name) user.name = name;
    // if (email) user.email = email;

    // image handling (optional)
    if (req.file) {
      user.profileImage = req.file.path; // store path
    }

    const keys = await redisClient.keys("users:*");
    if (keys.length) {
      await redisClient.del(keys);
    }

    const updatedUser = await user.save();
    const { password, ...userObj } = updatedUser.toObject();
    res.json({
      message: "Profile updated",
      user: userObj
    });

  } catch (error: any) {
    res.status(500).json({
      message: error.message || "Server error"
    });
  }
};

export const deleteProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.deleteOne();

    const keys = await redisClient.keys("users:*");
    if (keys.length) {
      await redisClient.del(keys);
    }

    res.json({
      message: "User deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


export const getUsers = async (req: Request, res: Response) => {
  try {
    // query params
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const search = (req.query.search as string) || "";

     // 🔑 Dynamic cache key
    const cacheKey = `users:${page}:${limit}:${search}`;
     // 1. Check Redis
    const cachedData = await redisClient.get(cacheKey);
    if(cachedData) {
      logger.info(`Cache hit for key: ${cacheKey}`);
      return res.json(JSON.parse(cachedData));
    }


    logger.info(`Data from DB`);
    // skip calculation
    const skip = (page - 1) * limit;
    // search filter
    const searchFilter = search
      ? {
          name: { $regex: search, $options: 'i' }
        }
      : {};

    // fetch users
    const users = await User.find(searchFilter)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // total count
    const total = await User.countDocuments(searchFilter);
    const responseData = {
      success: true,
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
    
    // 2. Store in Redis (60 sec expiry)
    await redisClient.set(cacheKey, JSON.stringify(responseData), {
      EX: 60
    });
    res.json(responseData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};