import mongoose from 'mongoose';

const groupMembershipSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TrekEvent',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'left'],
      default: 'pending',
    },
    joinedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

groupMembershipSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export const GroupMembership = mongoose.model('GroupMembership', groupMembershipSchema);
