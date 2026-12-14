import mongoose from 'mongoose';

const favouriteSchema = new mongoose.Schema(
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
  },
  { timestamps: true }
);

favouriteSchema.index({ userId: 1, destinationId: 1 }, { unique: true });

export const Favourite = mongoose.model('Favourite', favouriteSchema);
