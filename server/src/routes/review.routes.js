import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Review } from '../models/Review.js';
import { Destination } from '../models/Destination.js';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();

const createReviewSchema = z.object({
  body: z.object({
    destinationId: z.string().min(1),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(600),
  }),
});

router.get('/destination/:destinationId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ destinationId: req.params.destinationId })
      .populate('userId', 'name city')
      .sort({ createdAt: -1 })
      .lean();

    return sendResponse(res, { statusCode: 200, message: 'Reviews retrieved', data: reviews });
  } catch (error) {
    return next(error);
  }
});

router.post('/', authenticate, validate(createReviewSchema), async (req, res, next) => {
  try {
    const { destinationId, rating, comment } = req.body;
    const review = await Review.findOneAndUpdate(
      { userId: req.user._id, destinationId },
      { rating, comment },
      { upsert: true, new: true, runValidators: true }
    );

    const stats = await Review.aggregate([
      { $match: { destinationId: review.destinationId } },
      { $group: { _id: '$destinationId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      await Destination.findByIdAndUpdate(destinationId, {
        avgRating: Number(stats[0].avgRating.toFixed(1)),
        reviewCount: stats[0].count,
      });
    }

    return sendResponse(res, { statusCode: 201, message: 'Review saved', data: review });
  } catch (error) {
    return next(error);
  }
});

export default router;
