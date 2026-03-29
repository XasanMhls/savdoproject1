import dayjs from 'dayjs';
import { env } from '../config/env.js';
import { User } from '../models/user.model.js';
import { OtpCode } from '../models/otp-code.model.js';
import { signToken } from '../utils/jwt.js';
import { generateOtp, hashOtp } from '../utils/otp.js';
import { getAuthCookieOptions } from '../services/auth.service.js';
import { toPlain } from '../lib/serialize.js';

function normalizeIdentifier(identifier) {
  return String(identifier || '').trim().toLowerCase();
}

export async function sendOtp(req, res) {
  const identifier = normalizeIdentifier(req.body.identifier);

  if (!identifier) {
    return res.status(400).json({ message: 'Identifier is required' });
  }

  let user = await User.findOne({ identifier });
  if (!user) {
    user = await User.create({ identifier });
  }

  const otp = generateOtp();
  const expiresAt = dayjs().add(env.otpExpiresMinutes, 'minute').toDate();

  await OtpCode.create({
    userId: user._id,
    codeHash: hashOtp(otp),
    expiresAt
  });

  const payload = {
    message: 'OTP generated successfully',
    expiresInMinutes: env.otpExpiresMinutes
  };

  if (process.env.NODE_ENV !== 'production') {
    payload.devOtp = otp;
  }

  return res.status(200).json(payload);
}

export async function verifyOtp(req, res) {
  const identifier = normalizeIdentifier(req.body.identifier);
  const code = String(req.body.code || '').trim();

  if (!identifier || !code) {
    return res.status(400).json({ message: 'Identifier and code are required' });
  }

  const user = await User.findOne({ identifier });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const latestOtp = await OtpCode.findOne({
    userId: user._id,
    used: false
  }).sort({ createdAt: -1 });

  if (!latestOtp) {
    return res.status(400).json({ message: 'OTP not found. Request a new one.' });
  }

  if (dayjs(latestOtp.expiresAt).isBefore(dayjs())) {
    return res.status(400).json({ message: 'OTP expired' });
  }

  if (latestOtp.codeHash !== hashOtp(code)) {
    return res.status(400).json({ message: 'Invalid OTP code' });
  }

  latestOtp.used = true;
  await latestOtp.save();

  const token = signToken({ userId: String(user._id), identifier: user.identifier });

  res.cookie('savdo_token', token, getAuthCookieOptions());

  const safeUser = toPlain(user);

  return res.status(200).json({
    message: 'Authenticated successfully',
    token,
    user: {
      id: safeUser.id,
      identifier: safeUser.identifier,
      fullName: safeUser.fullName
    }
  });
}

export function logout(req, res) {
  res.clearCookie('savdo_token', { path: '/' });
  return res.status(200).json({ message: 'Logged out' });
}
