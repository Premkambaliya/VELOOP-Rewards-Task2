import mongoose from 'mongoose';

const fraudEventSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      index: true,
    },
    giveawayId: {
      type: String,
      index: true,
    },
    deviceHash: {
      type: String,
      index: true,
    },
    ipAddress: {
      type: String,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    classification: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    signals: {
      type: [String],
      default: [],
    },
    action: {
      type: String,
      enum: ['ALLOWED', 'FLAGGED', 'BLOCKED'],
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const FraudEvent = mongoose.model('FraudEvent', fraudEventSchema);
