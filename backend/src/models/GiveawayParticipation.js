import mongoose from 'mongoose';

const participationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
    },
    giveawayId: {
      type: String,
      required: true,
      trim: true,
    },
    prizeId: {
      type: String,
      required: true,
      trim: true,
    },
    entryCurrency: {
      type: String,
      enum: ['VEs', 'SVEs', 'Tokens'],
      required: true,
    },
    entryAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    deviceHash: {
      type: String,
      default: 'unknown',
      index: true,
    },
    ipAddress: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['CONFIRMED', 'FLAGGED', 'BLOCKED'],
      default: 'CONFIRMED',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

/**
 * Mandatory database-level protection:
 * Guarantees one user can participate only once per giveaway event, even under race conditions.
 */
participationSchema.index({ userId: 1, giveawayId: 1 }, { unique: true });
participationSchema.index({ giveawayId: 1, deviceHash: 1 });

export const GiveawayParticipation = mongoose.model('GiveawayParticipation', participationSchema);
