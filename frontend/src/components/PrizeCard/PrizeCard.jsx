import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Coins, Trophy, Users } from 'lucide-react';
import {
  GIVEAWAY_STATUS,
  checkBalanceEligibility,
  formatCompactMetric,
  formatEntryCost,
  formatShortRemaining,
} from '../../utils/prizeHelpers';
import styles from './PrizeCard.module.css';

function getPositionTone(position = '') {
  const lower = position.toLowerCase();
  if (lower.includes('1st')) return styles.posGold;
  if (lower.includes('2nd')) return styles.posBlue;
  if (lower.includes('3rd')) return styles.posEmerald;
  return styles.posAmber;
}

export default function PrizeCard({ prize, giveawayId, giveawayStatus, endDate, userStatus }) {
  const isLoggedIn = Boolean(userStatus?.isLoggedIn);
  const hasJoined = Boolean(userStatus?.participatingPrizeIds?.includes(prize.id));
  const eventId = prize.giveawayId || giveawayId;
  const hasJoinedOtherInEvent = Boolean(
    !hasJoined && eventId && userStatus?.participatingGiveawayIds?.includes(eventId)
  );
  const hasEventParticipation = hasJoined || hasJoinedOtherInEvent;
  const balanceInfo = checkBalanceEligibility(userStatus?.balances, prize);
  const remainingText = formatShortRemaining(endDate, giveawayStatus);
  const isActive = giveawayStatus === GIVEAWAY_STATUS.ACTIVE;

  return (
    <article className={styles.card}>
      {/* Top Visual Stage */}
      <div className={styles.mediaStage}>
        <div className={styles.cardTopMeta}>
          <span className={`${styles.positionBadge} ${getPositionTone(prize.position)}`}>
            {prize.position}
          </span>
          <span className={styles.winnerPill}>
            <Trophy size={12} aria-hidden="true" />
            {prize.winnerCount} {prize.winnerCount === 1 ? 'Winner' : 'Winners'}
          </span>
        </div>

        <div className={styles.imageWrap}>
          <img
            src={prize.image}
            alt={prize.name}
            className={styles.prizeImage}
            loading="lazy"
          />
          {prize.estimatedValue && (
            <span className={`${styles.valuePill} tabular-nums`}>
              Value {prize.estimatedValue}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className={styles.body}>
        <h3 className={styles.title}>{prize.name}</h3>
        <p className={styles.description}>{prize.shortDescription}</p>

        {/* Metrics Row */}
        <div className={styles.metricsRow}>
          <span className={`${styles.metricItem} tabular-nums`}>
            <Users size={14} aria-hidden="true" />
            {formatCompactMetric(prize.participants)} Participants
          </span>
          <span className={`${styles.metricItem} tabular-nums`}>
            <Clock size={14} aria-hidden="true" />
            {remainingText}
          </span>
        </div>

        {/* Entry Requirement Box */}
        <div className={styles.entryBox}>
          <div>
            <span className={styles.entryLabel}>Entry Requirement</span>
            <strong className={`${styles.entryCost} tabular-nums`}>
              <Coins size={14} aria-hidden="true" />
              {formatEntryCost(prize.entryFee, prize.currency)}
            </strong>
          </div>

          {isLoggedIn && isActive && (
            <span
              className={`${styles.balanceBadge} ${
                hasEventParticipation || balanceInfo.isSufficient ? styles.balanceOk : styles.balanceLow
              }`}
            >
              {hasJoined
                ? 'Participating ✓'
                : hasJoinedOtherInEvent
                  ? 'Event Entry Used'
                  : balanceInfo.isSufficient
                    ? 'Eligible Balance'
                    : `Need ${balanceInfo.deficit.toLocaleString('en-IN')} ${balanceInfo.currency}`}
            </span>
          )}
        </div>

        {/* Mandatory Individual Details Page Route */}
        <Link
          to={`/giveaway/${prize.slug}`}
          className={styles.ctaButton}
          aria-label={`${hasJoined ? 'View Entry' : hasJoinedOtherInEvent ? 'View Event Entry' : isActive ? 'Join Now' : 'View Details'} for ${prize.name}`}
        >
          {hasJoined ? (
            <>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Participating — View Status</span>
            </>
          ) : hasJoinedOtherInEvent ? (
            <>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Entry Used — View Details</span>
            </>
          ) : (
            <>
              <span>{isActive ? 'Join Now' : 'View Details'}</span>
              <ArrowRight size={16} className={styles.ctaArrow} aria-hidden="true" />
            </>
          )}
        </Link>
      </div>
    </article>
  );
}
