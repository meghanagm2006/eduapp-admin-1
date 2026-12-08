/**
 * Authentication controller: register, login, current user.
 */
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
    algorithm: 'HS256',
  });

/**
 * POST /api/auth/register
 * Body: { name, email, password }
 */
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = new User({ name, email });
  await user.setPassword(password);
  user.lastLogin = new Date();
  user.loginCount = 1;
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user, token: signToken(user) },
  });
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash +failedLoginAttempts +lockUntil');

  if (user && user.isLocked) {
    const minutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw new ApiError(423, `Account locked due to too many failed attempts. Try again in ${minutes} minute(s).`);
  }

  const valid = user ? await user.comparePassword(password) : false;
  if (!user || !valid) {
    if (user) await user.registerFailedLogin();
    // Same message for unknown email and wrong password (no user enumeration)
    throw ApiError.unauthorized('Invalid email or password');
  }

  await user.registerSuccessfulLogin();

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token: signToken(user) },
  });
});

/**
 * GET /api/auth/me  (protected)
 */
exports.getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});
