import mongoose from 'mongoose';

const prizeSchema = new mongoose.Schema(
  {
    prizeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    giveawayId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['tech', 'voucher'],
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    imageKey: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'],
      required: true,
    },
    currency: {
      type: String,
      enum: ['VEs', 'SVEs', 'Tokens'],
      required: true,
    },
    entryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    winnerCount: {
      type: Number,
      required: true,
      min: 1,
    },
    participantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    estimatedValue: {
      type: String,
      default: '',
    },
    claimDeadlineDays: {
      type: Number,
      default: 7,
      min: 1,
    },
  },
  { timestamps: true }
);

prizeSchema.index({ giveawayId: 1, slug: 1 }, { unique: true });

export const Prize = mongoose.model('Prize', prizeSchema);
