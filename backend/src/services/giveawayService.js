import {
  Giveaway,
  GiveawayParticipation,
  GiveawayWinner,
  Prize,
  PrizeClaim,
  User,
} from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

function sanitizePrize(prizeDoc) {
  return {
    id: prizeDoc.prizeId,
    giveawayId: prizeDoc.giveawayId,
    slug: prizeDoc.slug,
    category: prizeDoc.category,
    position: prizeDoc.position,
    name: prizeDoc.name,
    shortDescription: prizeDoc.shortDescription,
    imageKey: prizeDoc.imageKey,
    type: prizeDoc.type,
    currency: prizeDoc.currency,
    entryFee: prizeDoc.entryFee,
    winnerCount: prizeDoc.winnerCount,
    participants: prizeDoc.participantsCount,
    estimatedValue: prizeDoc.estimatedValue,
    claimDeadlineDays: prizeDoc.claimDeadlineDays,
  };
}

function sanitizeWinner(winnerDoc) {
  return {
    id: String(winnerDoc._id),
    giveawayId: winnerDoc.giveawayId,
    prizeId: winnerDoc.prizeId,
    maskedUserId: winnerDoc.maskedUserId,
    prizeName: winnerDoc.prizeName,
    prizeCategory: winnerDoc.prizeCategory,
    prizeType: winnerDoc.prizeType,
    date: new Date(winnerDoc.selectedAt).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    status: winnerDoc.status,
  };
}

export async function getCurrentGiveawayPayload(authUser = null) {
  const now = new Date();
  let giveaway = await Giveaway.findOne({ status: 'ACTIVE' }).sort({ startAt: -1 });
  if (!giveaway) {
    giveaway = await Giveaway.findOne({ status: 'UPCOMING' }).sort({ startAt: 1 });
  }
  if (!giveaway) {
    giveaway = await Giveaway.findOne({ status: 'ENDED' }).sort({ endAt: -1 });
  }

  const [totalGiveaways, totalWinners, allPrizes] = await Promise.all([
    Giveaway.countDocuments({ status: { $in: ['ACTIVE', 'UPCOMING'] } }),
    GiveawayWinner.countDocuments(),
    giveaway ? Prize.find({ giveawayId: giveaway.giveawayId }).sort({ prizeId: 1 }).lean() : [],
  ]);

  let userSummary = null;
  if (authUser) {
    const [freshUser, participations] = await Promise.all([
      User.findOne({ userId: authUser.id }).lean(),
      GiveawayParticipation.find({ userId: authUser.id }).lean(),
    ]);
    if (freshUser) {
      userSummary = {
        isLoggedIn: true,
        currentUserId: freshUser.userId,
        maskedUserId: freshUser.maskedUserId,
        displayName: freshUser.displayName,
        role: freshUser.role,
        balances: freshUser.balances,
        entriesCount: participations.length,
        participatingGiveawayIds: participations.map((p) => p.giveawayId),
        participatingPrizeIds: participations.map((p) => p.prizeId),
      };
    }
  }

  const effectiveStatus = giveaway ? giveaway.getAuthoritativeStatus(now) : null;

  return {
    isMockData: false,
    serverTime: now.toISOString(),
    stats: {
      totalGiveaways: totalGiveaways || 0,
      totalParticipants: giveaway ? giveaway.participantsCount : 0,
      prizesWon: totalWinners,
    },
    currentGiveaway: giveaway
      ? {
          id: giveaway.giveawayId,
          slug: giveaway.slug,
          title: giveaway.title,
          badge: giveaway.badge,
          headline: giveaway.headline,
          description: giveaway.description,
          status: effectiveStatus,
          startDate: giveaway.startAt.toISOString(),
          endDate: giveaway.endAt.toISOString(),
          nextStartDate: giveaway.nextStartAt ? giveaway.nextStartAt.toISOString() : null,
          participants: giveaway.participantsCount,
          rules: giveaway.rules || [],
          participationSettings: giveaway.participationSettings,
          prizes: allPrizes.map(sanitizePrize),
        }
      : null,
    user: userSummary,
  };
}

export async function resolveGiveawayAndPrize(idOrSlug) {
  let giveaway = await Giveaway.findOne({
    $or: [{ giveawayId: idOrSlug }, { slug: idOrSlug }],
  });
  let selectedPrize = null;

  if (!giveaway) {
    selectedPrize = await Prize.findOne({
      $or: [{ prizeId: idOrSlug }, { slug: idOrSlug }],
    }).lean();

    if (selectedPrize) {
      giveaway = await Giveaway.findOne({ giveawayId: selectedPrize.giveawayId });
    }
  }

  if (!giveaway) {
    throw new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Giveaway was not found.');
  }

  const prizes = await Prize.find({ giveawayId: giveaway.giveawayId }).sort({ prizeId: 1 }).lean();
  const now = new Date();
  const authoritativeStatus = giveaway.getAuthoritativeStatus(now);

  return {
    serverTime: now.toISOString(),
    giveaway: {
      id: giveaway.giveawayId,
      slug: giveaway.slug,
      title: giveaway.title,
      badge: giveaway.badge,
      headline: giveaway.headline,
      description: giveaway.description,
      status: authoritativeStatus,
      startDate: giveaway.startAt.toISOString(),
      endDate: giveaway.endAt.toISOString(),
      participants: giveaway.participantsCount,
      rules: giveaway.rules || [],
      participationSettings: giveaway.participationSettings,
      prizes: prizes.map(sanitizePrize),
    },
    prize: selectedPrize ? sanitizePrize(selectedPrize) : prizes[0] ? sanitizePrize(prizes[0]) : null,
  };
}

export async function getGiveawayWinnersById(idOrSlug) {
  const { giveaway, serverTime } = await resolveGiveawayAndPrize(idOrSlug);

  // Strict lifecycle rule: NEVER expose winners while ACTIVE or UPCOMING
  if (giveaway.status === 'ACTIVE' || giveaway.status === 'UPCOMING') {
    return {
      serverTime,
      giveawayId: giveaway.id,
      status: giveaway.status,
      finalized: false,
      message: 'Winners have not yet been finalized. Winner announcement is coming after the giveaway ends.',
      winners: [],
    };
  }

  const winners = await GiveawayWinner.find({ giveawayId: giveaway.id })
    .sort({ prizeId: 1, selectedAt: 1 })
    .lean();

  return {
    serverTime,
    giveawayId: giveaway.id,
    status: giveaway.status,
    finalized: true,
    winners: winners.map(sanitizeWinner),
  };
}

export async function getPreviousGiveawaysAndWinners() {
  const previousGiveaways = await Giveaway.find({
    status: { $in: ['ARCHIVED', 'ENDED'] },
  })
    .sort({ endAt: -1 })
    .lean();

  const ids = previousGiveaways.map((g) => g.giveawayId);
  const titleById = new Map(previousGiveaways.map((g) => [g.giveawayId, g.title]));

  const winners = await GiveawayWinner.find({ giveawayId: { $in: ids } })
    .sort({ selectedAt: -1 })
    .lean();

  return {
    serverTime: new Date().toISOString(),
    giveaways: previousGiveaways.map((g) => ({
      id: g.giveawayId,
      slug: g.slug,
      title: g.title,
      status: g.status,
      startDate: g.startAt,
      endDate: g.endAt,
      participants: g.participantsCount,
    })),
    previousWinners: winners.map((w) => ({
      ...sanitizeWinner(w),
      giveawayName: titleById.get(w.giveawayId) || w.giveawayId,
    })),
  };
}

export async function getUserGiveawayStatus(idOrSlug, authUser) {
  const { giveaway, serverTime } = await resolveGiveawayAndPrize(idOrSlug);

  const [freshUser, participation] = await Promise.all([
    User.findOne({ userId: authUser.id }).lean(),
    GiveawayParticipation.findOne({
      userId: authUser.id,
      giveawayId: giveaway.id,
    }).lean(),
  ]);

  let isWinner = false;
  let matchedWinner = null;
  let claimStatus = 'NOT_SUBMITTED';

  if (giveaway.status === 'ENDED' || giveaway.status === 'ARCHIVED') {
    const winDoc = await GiveawayWinner.findOne({
      giveawayId: giveaway.id,
      userId: authUser.id,
    }).lean();

    if (winDoc) {
      isWinner = true;
      matchedWinner = {
        ...sanitizeWinner(winDoc),
        claimDeadlineAt: winDoc.claimDeadlineAt,
      };
      const claimDoc = await PrizeClaim.findOne({
        winnerId: winDoc._id,
        userId: authUser.id,
      }).lean();
      if (claimDoc) {
        claimStatus = claimDoc.status;
      } else if (new Date() > new Date(winDoc.claimDeadlineAt)) {
        claimStatus = 'EXPIRED';
      }
    }
  }

  return {
    serverTime,
    giveawayId: giveaway.id,
    giveawayStatus: giveaway.status,
    userId: authUser.id,
    maskedUserId: authUser.maskedUserId,
    balances: freshUser ? freshUser.balances : authUser.balances,
    hasParticipated: Boolean(participation),
    participation: participation
      ? {
          prizeId: participation.prizeId,
          entryCurrency: participation.entryCurrency,
          entryAmount: participation.entryAmount,
          joinedAt: participation.joinedAt,
          transactionId: participation.transactionId,
        }
      : null,
    isWinner,
    matchedWinner,
    claimStatus,
  };
}
