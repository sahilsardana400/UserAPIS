import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { emailQueue } from "../queues/email.queue.js";
import { Job } from 'bullmq';

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // 🔹 check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email"
      });
    }

    // 🔹 hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔹 create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // 🔹 remove password from response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email
    };

    const job = await emailQueue.add("sendWelcomeEmail", 
        {
          email: user.email,
          name: user.name
        },
        {
          attempts: 3, // retry 3 times
          backoff: {
            type: "exponential",
            delay: 2000 // 2 sec → 4 sec → 8 sec
          },
          removeOnComplete: true,
          removeOnFail: false
        }
    );


    console.log('✅ Welcome email job added to queue for:', user.email, job.id);

    res.status(201).json({
      message: "User created successfully",
      user: userResponse
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error
    });
  }
};

// LOGIN API
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // check user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    // generate token
    const token = jwt.sign(
      { 
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
};