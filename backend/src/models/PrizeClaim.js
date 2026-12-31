import mongoose from 'mongoose';

const prizeClaimSchema = new mongoose.Schema(
  {
    giveawayId: {
      type: String,
      required: true,
      index: true,
    },
    prizeId: {
      type: String,
      required: true,
    },
    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GiveawayWinner',
      required: true,
      unique: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    prizeType: {
      type: String,
      enum: ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'],
      required: true,
    },
    // Treated as sensitive PII — never exposed in public winner APIs or logs
    fulfillmentDetails: {
      fullName: { type: String, trim: true },
      phone: { type: String, trim: true },
      address: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pinCode: { type: String, trim: true },
      email: { type: String, lowercase: true, trim: true },
    },
    status: {
      type: String,
      enum: ['SUBMITTED', 'PROCESSING', 'COMPLETED', 'EXPIRED'],
      default: 'SUBMITTED',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const PrizeClaim = mongoose.model('PrizeClaim', prizeClaimSchema);
