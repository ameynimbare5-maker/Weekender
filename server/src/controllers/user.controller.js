import { User } from '../models/User.js';
import { sendResponse } from '../utils/apiResponse.js';

export const getMe = async (req, res) => {
  return sendResponse(res, {
    statusCode: 200,
    message: 'Profile retrieved successfully',
    data: { user: req.user.toSafeObject() },
  });
};

export const updateMe = async (req, res, next) => {
  try {
    const allowedUpdates = {};
    if (req.body.name !== undefined) allowedUpdates.name = req.body.name;
    if (req.body.bio !== undefined) allowedUpdates.bio = req.body.bio;
    if (req.body.city !== undefined) allowedUpdates.city = req.body.city;

    const updatedUser = await User.findByIdAndUpdate(req.user._id, allowedUpdates, {
      new: true,
      runValidators: true,
    });

    return sendResponse(res, {
      statusCode: 200,
      message: 'Profile updated successfully',
      data: { user: updatedUser.toSafeObject() },
    });
  } catch (error) {
    return next(error);
  }
};
