import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { Destination } from '../models/Destination.js';
import { TrekEvent } from '../models/TrekEvent.js';
import { Trip } from '../models/Trip.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/analytics', async (_req, res, next) => {
  try {
    const [totalUsers, totalDestinations, totalEvents, totalTrips] = await Promise.all([
      User.countDocuments(),
      Destination.countDocuments(),
      TrekEvent.countDocuments(),
      Trip.countDocuments(),
    ]);

    return sendResponse(res, {
      statusCode: 200,
      message: 'Admin analytics retrieved successfully',
      data: { totalUsers, totalDestinations, totalEvents, totalTrips },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('name email role city isBlocked createdAt')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return sendResponse(res, {
      statusCode: 200,
      message: 'Users retrieved successfully',
      data: users,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch('/users/:id/block', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    if (user._id.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot block your own admin account', 400));
    }

    user.isBlocked = !user.isBlocked;
    await user.save({ validateBeforeSave: false });

    return sendResponse(res, {
      statusCode: 200,
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      data: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
