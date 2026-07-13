import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import { User } from '../models/User.js';
import { generateToken } from '../utils/jwt.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('Authentication service is temporarily unavailable. Please try again shortly.');
    error.statusCode = 503;
    throw error;
  }
}

export async function registerUser(username, password) {
  ensureDatabaseReady();
  const existing = await User.findOne({ username: username.toLowerCase() });
  if (existing) {
    const error = new Error('Username already exists');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, config.bcryptSaltRounds);
  const user = await User.create({ username, password: hashedPassword });
  const token = generateToken(user._id);
  return { user, token };
}

export async function loginUser(username, password) {
  ensureDatabaseReady();
  const user = await User.findOne({ username: username.toLowerCase() }).select('+password username').lean();
  if (!user) {
    const error = new Error('Invalid username or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid username or password');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user._id);
  return { user, token };
}

export async function getProfile(userId) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('-password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
}

export async function updateUsername(userId, newUsername) {
  ensureDatabaseReady();
  const existing = await User.findOne({
    username: newUsername.toLowerCase(),
    _id: { $ne: userId },
  });
  if (existing) {
    const error = new Error('Username already exists');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { username: newUsername },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
}

export async function changePassword(userId, currentPassword, newPassword) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    const error = new Error('Current password is incorrect');
    error.statusCode = 400;
    throw error;
  }

  user.password = await bcrypt.hash(newPassword, config.bcryptSaltRounds);
  await user.save();
}
