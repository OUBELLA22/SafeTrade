/**
 * Authentication Controller
 * Handles: Register, Login, Profile, Password Change
 */

import db from '../config/database.js';
import { CONFIG } from '../config/constants.js';
import {
  generateId, hashPassword, verifyPassword, createToken,
  validateEmail, validatePhone, sanitizeInput, sendSuccess, sendError
} from '../utils/helpers.js';

export function register(body, res) {
  const { username, email, password, phone, fullName, role } = body;

  if (!username || !email || !password || !fullName) {
    return sendError(res, 400, 'Missing required fields: username, email, password, fullName');
  }
  if (password.length < 8) {
    return sendError(res, 400, 'Password must be at least 8 characters long');
  }
  if (!validateEmail(email)) {
    return sendError(res, 400, 'Invalid email format');
  }
  if (phone && !validatePhone(phone)) {
    return sendError(res, 400, 'Invalid phone number format');
  }
  if (db.findOne('users', { email: email.toLowerCase() })) {
    return sendError(res, 409, 'Email already registered');
  }
  if (db.findOne('users', { username: sanitizeInput(username).toLowerCase() })) {
    return sendError(res, 409, 'Username already taken');
  }

  const user = {
    id: generateId(),
    username: sanitizeInput(username).toLowerCase(),
    email: email.toLowerCase(),
    password: hashPassword(password),
    fullName: sanitizeInput(fullName),
    phone: phone || null,
    role: role === 'admin' ? 'user' : (role || 'user'),
    kycLevel: phone ? CONFIG.KYC_LEVELS.BASIC : CONFIG.KYC_LEVELS.NONE,
    kycStatus: 'none',
    trustScore: 0,
    totalTrades: 0,
    successfulTrades: 0,
    balance: 0,
    banned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.insert('users', user);
  const token = createToken({ userId: user.id, role: user.role }, CONFIG.JWT_SECRET);
  sendSuccess(res, { token, user: sanitizeUser(user) }, 'Registration successful! Welcome to SafeTrade.');
}

// Track failed login attempts
const loginAttempts = new Map();

export function login(body, res) {
  const { email, password } = body;
  if (!email || !password) return sendError(res, 400, 'Email and password are required');

  // Check if account is temporarily locked
  const key = email.toLowerCase();
  const attempts = loginAttempts.get(key) || { count: 0, lockedUntil: null };
  if (attempts.lockedUntil && attempts.lockedUntil > Date.now()) {
    const minutesLeft = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
    return sendError(res, 429, `Account temporarily locked. Try again in ${minutesLeft} minutes.`);
  }

  const user = db.findOne('users', { email: key });
  if (!user || !verifyPassword(password, user.password)) {
    // Track failed attempt
    attempts.count++;
    if (attempts.count >= 5) {
      attempts.lockedUntil = Date.now() + (15 * 60 * 1000); // Lock for 15 minutes
      attempts.count = 0;
    }
    loginAttempts.set(key, attempts);
    return sendError(res, 401, 'Invalid email or password');
  }
  if (user.banned) return sendError(res, 403, 'Your account has been banned. Contact support.');

  // Reset attempts on successful login
  loginAttempts.delete(key);

  const token = createToken({ userId: user.id, role: user.role }, CONFIG.JWT_SECRET);
  db.update('users', user.id, { lastLogin: new Date().toISOString() });
  sendSuccess(res, { token, user: sanitizeUser(user) }, 'Login successful');
}

export function getProfile(user, res) {
  const kycData = db.findOne('kyc_verifications', { userId: user.id });
  sendSuccess(res, {
    user: sanitizeUser(user),
    kyc: kycData ? { status: kycData.status, level: kycData.level, submittedAt: kycData.createdAt, reviewedAt: kycData.reviewedAt, rejectionReason: kycData.rejectionReason } : null
  });
}

export function updateProfile(user, body, res) {
  const allowedUpdates = ['fullName', 'phone', 'bio', 'avatar'];
  const updates = {};
  allowedUpdates.forEach(field => { if (body[field] !== undefined) updates[field] = sanitizeInput(body[field]); });
  if (body.phone && !validatePhone(body.phone)) return sendError(res, 400, 'Invalid phone number format');
  if (body.phone && user.kycLevel === CONFIG.KYC_LEVELS.NONE) updates.kycLevel = CONFIG.KYC_LEVELS.BASIC;
  const updated = db.update('users', user.id, updates);
  sendSuccess(res, { user: sanitizeUser(updated) }, 'Profile updated successfully');
}

export function changePassword(user, body, res) {
  const { currentPassword, newPassword } = body;
  if (!currentPassword || !newPassword) return sendError(res, 400, 'Current password and new password are required');
  if (newPassword.length < 8) return sendError(res, 400, 'New password must be at least 8 characters');
  if (!verifyPassword(currentPassword, user.password)) return sendError(res, 401, 'Current password is incorrect');
  db.update('users', user.id, { password: hashPassword(newPassword) });
  sendSuccess(res, {}, 'Password changed successfully');
}

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}
