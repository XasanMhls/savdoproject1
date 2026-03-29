import mongoose from 'mongoose';

const otpCodeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false }
  },
  { timestamps: true }
);

otpCodeSchema.index({ userId: 1, createdAt: -1 });

export const OtpCode = mongoose.model('OtpCode', otpCodeSchema);
