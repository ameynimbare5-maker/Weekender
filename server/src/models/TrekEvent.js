import mongoose from 'mongoose';

const trekEventSchema = new mongoose.Schema(
  {
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destinationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    meetingPoint: {
      type: String,
      required: true,
      trim: true,
    },
    departureDateTime: {
      type: Date,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'moderate', 'hard'],
      default: 'moderate',
    },
    maxParticipants: {
      type: Number,
      required: true,
      min: 2,
      max: 100,
    },
    estimatedCostPerPerson: {
      type: Number,
      required: true,
      min: 0,
    },
    joiningRequirements: {
      type: String,
      default: 'Basic fitness required. Carry 2L water and trekking shoes.',
    },
    status: {
      type: String,
      enum: ['open', 'full', 'cancelled', 'completed'],
      default: 'open',
    },
    organizerType: {
      type: String,
      enum: ['community', 'agency'],
      default: 'community',
    },
    agencyName: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

trekEventSchema.index({ status: 1, departureDateTime: 1 });
trekEventSchema.index({ organizerId: 1 });

export const TrekEvent = mongoose.model('TrekEvent', trekEventSchema);
