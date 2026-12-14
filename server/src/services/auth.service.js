import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const generateTokens = (user) => {
  const accessToken = jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });

  const refreshToken = jwt.sign({ sub: user._id.toString(), type: 'refresh' }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
  });

  return { accessToken, refreshToken };
};

export const getCookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: env.nodeEnv === 'production' ? 'strict' : 'lax',
  maxAge: maxAgeMs,
  path: '/',
});

export const registerUser = async ({ name, email, password, city }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    name,
    email,
    passwordHash: password,
    city: city || '',
  });

  const tokens = generateTokens(user);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return { user: user.toSafeObject(), ...tokens };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash +loginAttempts +lockUntil +refreshTokenHash');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isBlocked) {
    throw new AppError('Your account has been suspended. Contact support.', 403);
  }

  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new AppError('Account temporarily locked due to failed login attempts. Try again later.', 423);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    user.loginAttempts += 1;
    if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      user.loginAttempts = 0;
    }
    await user.save({ validateBeforeSave: false });
    throw new AppError('Invalid email or password', 401);
  }

  user.loginAttempts = 0;
  user.lockUntil = null;

  const tokens = generateTokens(user);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return { user: user.toSafeObject(), ...tokens };
};

export const refreshUserSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token missing', 401);
  }

  const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret);
  const user = await User.findById(decoded.sub).select('+refreshTokenHash');

  if (!user || user.isBlocked || !user.refreshTokenHash) {
    throw new AppError('Invalid refresh session', 401);
  }

  if (user.refreshTokenHash !== hashToken(refreshToken)) {
    // Possible token reuse: revoke stored refresh token
    user.refreshTokenHash = null;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  const tokens = generateTokens(user);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return { user: user.toSafeObject(), ...tokens };
};

export const logoutUser = async (userId) => {
  if (!userId) return;
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
};
