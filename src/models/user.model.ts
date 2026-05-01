import mongoose, { Schema, Document } from 'mongoose';

// TypeScript Interface
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  profileImage?: string;
  role: 'user' | 'admin';
}

// Schema
const userSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "Please use a valid email"]
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"]
    },
    profileImage: {
      type: String,
      default: null
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  {
    timestamps: true
  }
);

// Model
const User = mongoose.model<IUser>('User', userSchema);
export default User;