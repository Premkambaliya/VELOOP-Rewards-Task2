import mongoose from 'mongoose';

const giveawaySchema = new mongoose.Schema(
  {
    giveawayId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    badge: {
      type: String,
      default: 'EXCLUSIVE GIVEAWAY',
    },
    headline: {
      type: String,
      default: 'Giveaway Rewards',
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'ACTIVE', 'ENDED', 'ARCHIVED'],
      default: 'UPCOMING',
      index: true,
    },
    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    nextStartAt: {
      type: Date,
    },
    rules: [
      {
        id: String,
        title: String,
        detail: String,
      },
    ],
    eligibility: {
      minAccountAgeDays: { type: Number, default: 0 },
      requireVerifiedAccount: { type: Boolean, default: true },
    },
    participationSettings: {
      onePerUser: { type: Boolean, default: true },
      allowMultipleEntries: { type: Boolean, default: false },
      allowReEntryAfterEnd: { type: Boolean, default: true },
      maxEntriesPerUser: { type: Number, default: 1 },
    },
    participantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

/**
 * Authoritative status resolution against current server time.
 * Prevents stale status flags or client clock manipulation.
 */
giveawaySchema.methods.getAuthoritativeStatus = function getAuthoritativeStatus(now = new Date()) {
  if (this.status === 'ARCHIVED') return 'ARCHIVED';
  if (this.status === 'ENDED' || now > this.endAt) return 'ENDED';
  if (now < this.startAt || this.status === 'UPCOMING') return 'UPCOMING';
  return 'ACTIVE';
};

export const Giveaway = mongoose.model('Giveaway', giveawaySchema);
