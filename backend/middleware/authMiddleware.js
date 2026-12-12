import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ensureDbConnected } from '../utils/dbCheck.js';

export const AUTH_COOKIE_NAME = 'feedbackhub_token';

/**
 * Verifies the JWT from the HTTP-only auth cookie (or Bearer header)
 * and attaches the authenticated user document to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401);
      return next(new Error('Authentication required. Please log in.'));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500);
      return next(new Error('JWT_SECRET is not configured on the server.'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      res.status(401);
      if (err.name === 'TokenExpiredError') {
        return next(new Error('Session expired. Please log in again.'));
      }
      return next(new Error('Invalid authentication token. Please log in again.'));
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      res.status(401);
      return next(new Error('User account not found. Please log in again.'));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
