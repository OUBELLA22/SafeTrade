/**
 * Authentication Middleware
 */

import { verifyToken, sendError } from '../utils/helpers.js';
import { CONFIG } from '../config/constants.js';
import db from '../config/database.js';

export function authenticate(req, res) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 401, 'Authentication required. Please provide a valid token.');
    return null;
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token, CONFIG.JWT_SECRET);
  
  if (!decoded) {
    sendError(res, 401, 'Invalid or expired token. Please login again.');
    return null;
  }

  const user = db.findById('users', decoded.userId);
  if (!user) {
    sendError(res, 401, 'User not found.');
    return null;
  }

  if (user.banned) {
    sendError(res, 403, 'Your account has been banned.');
    return null;
  }

  return user;
}

export function requireAdmin(req, res) {
  const user = authenticate(req, res);
  if (!user) return null;
  
  if (user.role !== 'admin') {
    sendError(res, 403, 'Admin access required.');
    return null;
  }

  return user;
}

export function requireVerifiedSeller(req, res) {
  const user = authenticate(req, res);
  if (!user) return null;

  if (user.kycLevel < CONFIG.KYC_LEVELS.VERIFIED) {
    sendError(res, 403, 'You must complete KYC verification to sell. Please submit your ID and selfie.');
    return null;
  }

  return user;
}
