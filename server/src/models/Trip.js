import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    time: { type: String, required: true },
    activity: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    userId: {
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
    },
    startLocation: {
      type: String,
      required: true,
      trim: true,
    },
    travelDate: {
      type: Date,
      required: true,
    },
    travellersCount: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    travelMethod: {
      type: String,
      enum: ['car', 'bike', 'bus', 'train'],
      default: 'car',
    },
    itinerary: [itineraryItemSchema],
    budgetBreakdown: {
      transport: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      entryTickets: { type: Number, default: 0 },
      accommodation: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      totalPerPerson: { type: Number, default: 0 },
      isEstimated: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

tripSchema.index({ userId: 1, createdAt: -1 });

export const Trip = mongoose.model('Trip', tripSchema);
