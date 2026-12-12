import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import { ensureDbConnected } from '../utils/dbCheck.js';

/**
 * Escapes special regex characters in user search strings to prevent regex errors.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates and normalizes feedback input fields.
 */
const parseFeedbackPayload = (body) => {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const rating = Number(body.rating);

  return { name, email, rating, message };
};

/**
 * @desc    Create a new feedback entry
 * @route   POST /api/feedback
 */
export const createFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { name, email, rating, message } = parseFeedbackPayload(req.body || {});

    if (!name || !email || !message || req.body?.rating === undefined || req.body?.rating === '') {
      res.status(400);
      return next(new Error('All fields (name, email, rating, message) are required'));
    }

    const feedback = await Feedback.create({
      name,
      email,
      rating,
      message,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback with optional search (name/email) and rating filter
 * @route   GET /api/feedback
 */
export const getAllFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { search, rating } = req.query;
    const query = {};

    if (typeof search === 'string' && search.trim() !== '') {
      const safeSearch = escapeRegex(search.trim());
      const searchRegex = new RegExp(safeSearch, 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    if (rating !== undefined && rating !== '') {
      const parsedRating = Number(rating);
      if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        res.status(400);
        return next(new Error('Rating filter must be a whole number between 1 and 5'));
      }
      query.rating = parsedRating;
    }

    const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard statistics from MongoDB
 * @route   GET /api/feedback/stats
 */
export const getFeedbackStats = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const [aggregationResult, recentFeedback] = await Promise.all([
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            totalFeedback: { $sum: 1 },
            averageRating: { $avg: '$rating' },
            fiveStarCount: {
              $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] },
            },
            lowRatingCount: {
              $sum: { $cond: [{ $lte: ['$rating', 2] }, 1, 0] },
            },
          },
        },
      ]),
      Feedback.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const summary = aggregationResult[0] || {
      totalFeedback: 0,
      averageRating: 0,
      fiveStarCount: 0,
      lowRatingCount: 0,
    };

    const averageRating = summary.totalFeedback > 0
      ? Math.round(summary.averageRating * 10) / 10
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalFeedback: summary.totalFeedback,
        averageRating,
        fiveStarCount: summary.fiveStarCount,
        lowRatingCount: summary.lowRatingCount,
        recentFeedback,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single feedback by ID
 * @route   GET /api/feedback/:id
 */
export const getFeedbackById = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid feedback ID format'));
    }

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      res.status(404);
      return next(new Error('Feedback not found'));
    }

    res.status(200).json({
      success: true,
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update feedback by ID
 * @route   PUT /api/feedback/:id
 */
export const updateFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid feedback ID format'));
    }

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      res.status(404);
      return next(new Error('Feedback not found'));
    }

    if (!feedback.userId || feedback.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('You are not authorized to edit this feedback'));
    }

    const { name, email, rating, message } = parseFeedbackPayload(req.body || {});

    if (!name || !email || !message || req.body?.rating === undefined || req.body?.rating === '') {
      res.status(400);
      return next(new Error('All fields (name, email, rating, message) are required'));
    }

    feedback.name = name;
    feedback.email = email;
    feedback.rating = rating;
    feedback.message = message;

    const updatedFeedback = await feedback.save();

    res.status(200).json({
      success: true,
      message: 'Feedback updated successfully',
      data: updatedFeedback,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete feedback by ID
 * @route   DELETE /api/feedback/:id
 */
export const deleteFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      return next(new Error('Invalid feedback ID format'));
    }

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      res.status(404);
      return next(new Error('Feedback not found'));
    }

    if (!feedback.userId || feedback.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('You are not authorized to delete this feedback'));
    }

    await feedback.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
};
