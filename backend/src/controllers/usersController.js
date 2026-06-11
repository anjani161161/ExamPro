const bcrypt = require('bcryptjs');
const { z } = require('zod');

const { User } = require('../models');

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(6),
  role: z.enum(['student', 'teacher', 'admin']).optional().default('student')
});

async function getUsers(_req, res) {
  const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
  res.json({ users });
}

async function getProfile(req, res) {
  const userId = req.user?.id;
  const user = await User.findById(userId, { password: 0 });
  if (!user) return res.status(404).json({ message: 'Profile not found' });
  return res.json({ user });
}

async function updateProfile(req, res) {
  const userId = req.user?.id;
  const schema = z.object({
    name: z.string().min(2).max(100).optional(),
    password: z.string().min(6).optional()
  });

  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten().fieldErrors });

  const update = {};
  if (parsed.data.name) update.name = parsed.data.name;
  if (parsed.data.password) update.password = await bcrypt.hash(parsed.data.password, 10);

  const user = await User.findByIdAndUpdate(userId, update, { new: true, projection: { password: 0 } });
  return res.json({ user });
}

module.exports = {
  getUsers,
  getProfile,
  updateProfile,
  registerSchema
};

