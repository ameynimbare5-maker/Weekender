import { TrekEvent } from '../models/TrekEvent.js';
import { GroupMembership } from '../models/GroupMembership.js';
import { Destination } from '../models/Destination.js';
import { AppError } from '../utils/AppError.js';

export const listTrekEvents = async () => {
  return TrekEvent.find({ status: { $in: ['open', 'full'] } })
    .populate('destinationId', 'name slug address images')
    .populate('organizerId', 'name city')
    .sort({ departureDateTime: 1 })
    .lean();
};

export const getTrekEventDetails = async (eventId, currentUserId) => {
  const event = await TrekEvent.findById(eventId)
    .populate('destinationId', 'name slug address images')
    .populate('organizerId', 'name city')
    .lean();

  if (!event) {
    throw new AppError('Trek event not found', 404);
  }

  const memberships = await GroupMembership.find({ eventId })
    .populate('userId', 'name city')
    .lean();

  const approvedMembers = memberships.filter((m) => m.status === 'approved');
  const pendingRequests =
    currentUserId && event.organizerId._id.toString() === currentUserId.toString()
      ? memberships.filter((m) => m.status === 'pending')
      : [];

  const myMembership = currentUserId
    ? memberships.find((m) => m.userId._id.toString() === currentUserId.toString()) || null
    : null;

  return {
    event,
    approvedMembers,
    pendingRequests,
    myMembership,
  };
};

export const createTrekEvent = async (organizerId, payload) => {
  const destination = await Destination.findById(payload.destinationId);
  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  const event = await TrekEvent.create({
    ...payload,
    organizerId,
    departureDateTime: new Date(payload.departureDateTime),
  });

  // Automatically add organizer as approved member
  await GroupMembership.create({
    eventId: event._id,
    userId: organizerId,
    status: 'approved',
    joinedAt: new Date(),
  });

  return event.populate('destinationId', 'name slug address images');
};

export const requestJoinEvent = async (eventId, userId) => {
  const event = await TrekEvent.findById(eventId);
  if (!event || event.status !== 'open') {
    throw new AppError('This trekking event is not open for joining', 400);
  }

  const existing = await GroupMembership.findOne({ eventId, userId });
  if (existing && ['pending', 'approved'].includes(existing.status)) {
    throw new AppError(`You already have a ${existing.status} membership for this event`, 409);
  }

  if (existing) {
    existing.status = 'pending';
    await existing.save();
    return existing;
  }

  return GroupMembership.create({ eventId, userId, status: 'pending' });
};

export const updateMembershipStatus = async (eventId, organizerId, targetUserId, status) => {
  const event = await TrekEvent.findById(eventId);
  if (!event) {
    throw new AppError('Trek event not found', 404);
  }

  if (event.organizerId.toString() !== organizerId.toString()) {
    throw new AppError('Only the event organizer can manage join requests', 403);
  }

  const membership = await GroupMembership.findOne({ eventId, userId: targetUserId });
  if (!membership) {
    throw new AppError('Join request not found', 404);
  }

  if (status === 'approved') {
    const approvedCount = await GroupMembership.countDocuments({ eventId, status: 'approved' });
    if (approvedCount >= event.maxParticipants) {
      throw new AppError('Event has reached maximum participants', 400);
    }
    membership.joinedAt = new Date();
  }

  membership.status = status;
  await membership.save();

  const newApprovedCount = await GroupMembership.countDocuments({ eventId, status: 'approved' });
  if (newApprovedCount >= event.maxParticipants && event.status === 'open') {
    event.status = 'full';
    await event.save();
  }

  return membership;
};

export const leaveEvent = async (eventId, userId) => {
  const membership = await GroupMembership.findOne({ eventId, userId });
  if (!membership || membership.status === 'left') {
    throw new AppError('You are not an active member of this event', 400);
  }

  membership.status = 'left';
  await membership.save();

  const event = await TrekEvent.findById(eventId);
  if (event && event.status === 'full') {
    event.status = 'open';
    await event.save();
  }

  return membership;
};
