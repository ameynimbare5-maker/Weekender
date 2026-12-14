import * as trekEventService from '../services/trekEvent.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export const getEvents = async (_req, res, next) => {
  try {
    const events = await trekEventService.listTrekEvents();
    return sendResponse(res, {
      statusCode: 200,
      message: 'Trek events retrieved successfully',
      data: events,
    });
  } catch (error) {
    return next(error);
  }
};

export const getEventDetails = async (req, res, next) => {
  try {
    const details = await trekEventService.getTrekEventDetails(req.params.id, req.user?._id);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Trek event details retrieved successfully',
      data: details,
    });
  } catch (error) {
    return next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const event = await trekEventService.createTrekEvent(req.user._id, req.body);
    return sendResponse(res, {
      statusCode: 201,
      message: 'Trek event created successfully',
      data: event,
    });
  } catch (error) {
    return next(error);
  }
};

export const joinEvent = async (req, res, next) => {
  try {
    const membership = await trekEventService.requestJoinEvent(req.params.id, req.user._id);
    return sendResponse(res, {
      statusCode: 201,
      message: 'Join request submitted',
      data: membership,
    });
  } catch (error) {
    return next(error);
  }
};

export const manageMember = async (req, res, next) => {
  try {
    const membership = await trekEventService.updateMembershipStatus(
      req.params.id,
      req.user._id,
      req.params.userId,
      req.body.status
    );
    return sendResponse(res, {
      statusCode: 200,
      message: `Member ${req.body.status}`,
      data: membership,
    });
  } catch (error) {
    return next(error);
  }
};

export const leaveEvent = async (req, res, next) => {
  try {
    const membership = await trekEventService.leaveEvent(req.params.id, req.user._id);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Left trekking group',
      data: membership,
    });
  } catch (error) {
    return next(error);
  }
};
