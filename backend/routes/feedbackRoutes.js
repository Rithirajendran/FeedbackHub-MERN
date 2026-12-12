import express from 'express';
import {
  createFeedback,
  getAllFeedback,
  getFeedbackStats,
  getFeedbackById,
  updateFeedback,
  deleteFeedback,
} from '../controllers/feedbackController.js';

const router = express.Router();

// Note: /stats must come before /:id so "stats" is not treated as an ID
router.get('/stats', getFeedbackStats);
router.route('/').get(getAllFeedback).post(createFeedback);
router.route('/:id').get(getFeedbackById).put(updateFeedback).delete(deleteFeedback);

export default router;
