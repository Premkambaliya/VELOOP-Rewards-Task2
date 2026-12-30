import { ArrowRight, CheckCircle2, Clock, Gift, ShieldCheck, Trophy } from 'lucide-react';
import {
  CLAIM_STATUS,
  CLAIM_STATUS_META,
  GIVEAWAY_STATUS,
  PRIZE_TYPE_CONFIG,
} from '../../utils/prizeHelpers';
import styles from './WinnerClaimArea.module.css';

export default function WinnerClaimArea({
  giveaway,
  matchedWinner,
  claimStatus,
  onOpenClaimModal,
  onExploreNext,
}) {
  if (giveaway?.status !== GIVEAWAY_STATUS.ENDED) {
    return null;
  }

  // Non-Winner Experience (PDF Section 33 & 58): NEVER show claim form
  if (!matchedWinner) {
    return (
      <section className={styles.section} aria-label="Giveaway Result Status">
        <div className="container">
          <div className={styles.nonWinnerCard}>
            <div className={styles.nonWinnerBody}>
              <div className={styles.nonWinnerIcon}>
                <Gift size={22} aria-hidden="true" />
              </div>
              <div>
                <h2 className={styles.nonWinnerTitle}>
                  Thanks for participating! Winners have been announced.
                </h2>
                <p className={styles.nonWinnerText}>
                  Didn&apos;t win this time? Better luck next time — keep participating for the next
                  giveaway!
                </p>
              </div>
            </div>
            <button type="button" className={styles.exploreBtn} onClick={onExploreNext}>
              <span>Explore Next Giveaway</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Winner Experience (PDF Sections 26–32, 57)
  const claimMeta = CLAIM_STATUS_META[claimStatus] || CLAIM_STATUS_META[CLAIM_STATUS.NOT_SUBMITTED];
  const typeMeta = PRIZE_TYPE_CONFIG[matchedWinner.prizeType] || PRIZE_TYPE_CONFIG.PHYSICAL;
  const canOpenClaimForm = claimStatus === CLAIM_STATUS.NOT_SUBMITTED;

  return (
    <section id="winner-claim-area" className={styles.section} aria-labelledby="winner-congrats-title">
      <div className="container">
        <div className={styles.winnerCard}>
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className={styles.congratsBadge}>
                <Trophy size={14} aria-hidden="true" />
                Verified Winner Match ({matchedWinner.maskedUserId})
              </span>
              <h2 id="winner-congrats-title" className={styles.winnerTitle}>
                Congratulations! You won {matchedWinner.prizeName}!
              </h2>
              <p className={styles.winnerSub}>
                Your account ID matched the finalized winner list for{' '}
                <strong>{giveaway.title}</strong>. Review your verification summary before claiming.
              </p>

              {/* Section 27: Winner Verification Summary */}
              <div className={styles.verificationGrid}>
                <div className={styles.verifyItem}>
                  <span>Prize</span>
                  <strong>{matchedWinner.prizeName}</strong>
                </div>
                <div className={styles.verifyItem}>
                  <span>Giveaway</span>
                  <strong>{giveaway.title}</strong>
                </div>
                <div className={styles.verifyItem}>
                  <span>Winner Status</span>
                  <strong className={styles.verifiedGreen}>
                    <CheckCircle2 size={14} aria-hidden="true" /> Winner ✓
                  </strong>
                </div>
                <div className={styles.verifyItem}>
                  <span>Claim Deadline</span>
                  <strong>
                    <Clock size={14} aria-hidden="true" /> Claim within: 7 days
                  </strong>
                </div>
                <div className={styles.verifyItem}>
                  <span>Required Information</span>
                  <strong>{typeMeta.claimMethod}</strong>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className={styles.claimStatusBox}>
                <span className={`${styles.claimBadge} ${styles[`tone_${claimMeta.tone}`]}`}>
                  <ShieldCheck size={14} aria-hidden="true" />
                  {claimMeta.label}
                </span>
                <h3 className={styles.claimBoxTitle}>{claimMeta.headline}</h3>
                <p className={styles.claimBoxDesc}>{claimMeta.description}</p>

                {canOpenClaimForm && (
                  <button
                    type="button"
                    className={styles.claimBtn}
                    onClick={onOpenClaimModal}
                  >
                    <span>Claim Your Prize</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
