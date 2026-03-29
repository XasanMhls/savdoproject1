import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, default: null }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
