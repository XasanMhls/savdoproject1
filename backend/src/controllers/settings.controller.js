import { User } from '../models/user.model.js';
import { toPlain } from '../lib/serialize.js';

export async function getProfile(req, res) {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const plainUser = toPlain(user);

  return res.status(200).json({
    id: plainUser.id,
    identifier: plainUser.identifier,
    fullName: plainUser.fullName,
    createdAt: plainUser.createdAt
  });
}

export async function updateProfile(req, res) {
  const fullName = String(req.body.fullName || '').trim();

  const updated = await User.findByIdAndUpdate(
    req.user.userId,
    {
      fullName: fullName || null
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!updated) {
    return res.status(404).json({ message: 'User not found' });
  }

  const plainUser = toPlain(updated);

  return res.status(200).json({
    id: plainUser.id,
    identifier: plainUser.identifier,
    fullName: plainUser.fullName,
    createdAt: plainUser.createdAt
  });
}
