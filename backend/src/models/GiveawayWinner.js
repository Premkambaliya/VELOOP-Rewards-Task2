import mongoose from 'mongoose';

const winnerSchema = new mongoose.Schema(
  {
    giveawayId: {
      type: String,
      required: true,
      index: true,
    },
    prizeId: {
      type: String,
      required: true,
      index: true,
    },
    slotIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    maskedUserId: {
      type: String,
      required: true,
    },
    prizeName: {
      type: String,
      required: true,
    },
    prizeCategory: {
      type: String,
      required: true,
    },
    prizeType: {
      type: String,
      enum: ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'],
      required: true,
    },
    selectionMethod: {
      type: String,
      default: 'BACKEND_CRYPTO_RANDOM',
    },
    selectedAt: {
      type: Date,
      default: Date.now,
    },
    claimDeadlineAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['SELECTED', 'CLAIMED', 'DELIVERED', 'EXPIRED'],
      default: 'SELECTED',
    },
  },
  { timestamps: true }
);

// Prevent accidental duplicate winner records AND enforce exact winnerCount slot limits
winnerSchema.index({ giveawayId: 1, prizeId: 1, userId: 1 }, { unique: true });
winnerSchema.index({ giveawayId: 1, prizeId: 1, slotIndex: 1 }, { unique: true });

export const GiveawayWinner = mongoose.model('GiveawayWinner', winnerSchema);
