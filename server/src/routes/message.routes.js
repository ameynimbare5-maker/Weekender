import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { GroupMembership } from '../models/GroupMembership.js';
import { Message } from '../models/Message.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();

router.get('/:eventId', authenticate, async (req, res, next) => {
  try {
    const membership = await GroupMembership.findOne({
      eventId: req.params.eventId,
      userId: req.user._id,
      status: 'approved',
    });

    if (!membership) {
      return next(new AppError('Only approved group members can access group chat', 403));
    }

    const messages = await Message.find({ eventId: req.params.eventId })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    return sendResponse(res, {
      statusCode: 200,
      message: 'Messages retrieved successfully',
      data: messages,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
