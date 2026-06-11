const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const { User } = require('../models');

function signToken(user) {
  return jwt.sign(
    {
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
}

async function register(req, res) {
  const { name, email, password, role } = req.body || {};

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) return res.status(409).json({ message: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role
  });

  const token = signToken(user);

  return res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user);

  return res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
}

async function logout(_req, res) {
  // Stateless JWT: client simply discards token.
  return res.status(200).json({ message: 'Logged out' });
}

module.exports = { register, login, logout };

