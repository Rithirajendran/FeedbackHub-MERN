import mongoose from 'mongoose';

/**
 * Ensures MongoDB is connected before executing database operations.
 */
export const ensureDbConnected = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is not connected. Please configure MONGODB_URI and try again.',
    });
    return false;
  }
  return true;
};
