import type { Response,Request } from 'express';
import type { AuthRequest } from '../middleware/auth.middleware.js';
import User from '../models/user.model.js';
import logger from '../utils/logger.js';

logger.info("Normal info");
logger.warn("Something suspicious");
logger.error("Something broke");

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

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};