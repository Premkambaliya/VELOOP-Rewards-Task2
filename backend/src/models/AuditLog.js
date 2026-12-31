import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    giveawayId: {
      type: String,
      index: true,
    },
    prizeId: {
      type: String,
    },
    amount: {
      type: Number,
    },
    currency: {
      type: String,
    },
    result: {
      type: String,
      enum: ['SUCCESS', 'REJECTED', 'FLAGGED', 'ERROR'],
      required: true,
    },
    requestId: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
    },
    deviceHash: {
      type: String,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
