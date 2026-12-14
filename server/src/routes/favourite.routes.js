import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { Favourite } from '../models/Favourite.js';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const favs = await Favourite.find({ userId: req.user._id })
      .populate('destinationId', 'name slug address category estimatedCost images avgRating')
      .sort({ createdAt: -1 })
      .lean();
    return sendResponse(res, { statusCode: 200, message: 'Favourites retrieved', data: favs });
  } catch (error) {
    return next(error);
  }
});

router.post('/:destinationId', async (req, res, next) => {
  try {
    const fav = await Favourite.findOneAndUpdate(
      { userId: req.user._id, destinationId: req.params.destinationId },
      { userId: req.user._id, destinationId: req.params.destinationId },
      { upsert: true, new: true }
    );
    return sendResponse(res, { statusCode: 201, message: 'Added to favourites', data: fav });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:destinationId', async (req, res, next) => {
  try {
    await Favourite.findOneAndDelete({
      userId: req.user._id,
      destinationId: req.params.destinationId,
    });
    return sendResponse(res, { statusCode: 200, message: 'Removed from favourites' });
  } catch (error) {
    return next(error);
  }
});

export default router;
