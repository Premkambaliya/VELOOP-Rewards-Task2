import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, History, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import WinnerCard from './WinnerCard';
import PreviousWinnerCard from './PreviousWinnerCard';
import { GIVEAWAY_STATUS, PRIZE_TYPES, USER_STATES } from '../../utils/prizeHelpers';
import styles from './WinnersTabs.module.css';

export default function WinnersTabs({
  giveaway,
  endedWinners = [],
  previousWinners = [],
  emptyPreviousWinners = false,
  activeTab = 'winners',
  onTabChange,
  userState,
  winnerPrizeMode,
  currentUserId,
  matchedWinnerId = null,
}) {
  const isEnded = giveaway?.status === GIVEAWAY_STATUS.ENDED;
  const [revealStage, setRevealStage] = useState(isEnded ? 'revealed' : 'waiting');

  // Controlled, non-gambling winner reveal transition when giveaway transitions to ENDED
  useEffect(() => {
    if (!isEnded) {
      setRevealStage('waiting');
      return undefined;
    }

    setRevealStage('selecting');
    const t = setTimeout(() => {
      setRevealStage('revealed');
    }, 950);

    return () => clearTimeout(t);
  }, [isEnded, giveaway?.id]);

  // Group ended winners by prize tier to showcase 1 iPhone winner + multiple other winners clearly
  const groupedEndedWinners = useMemo(() => {
    const groups = new Map();
    for (const w of endedWinners) {
      if (!groups.has(w.prizeId)) {
        groups.set(w.prizeId, {
          prizeId: w.prizeId,
          prizeName: w.prizeName,
          prizeCategory: w.prizeCategory,
          items: [],
        });
      }
      groups.get(w.prizeId).items.push(w);
    }
    return [...groups.values()];
  }, [endedWinners]);

  const activeMatchId =
    userState === USER_STATES.WINNER
      ? winnerPrizeMode === PRIZE_TYPES.GIFT_CARD
        ? 'VE10025_GC'
        : currentUserId
      : null;

  const visiblePreviousWinners = emptyPreviousWinners ? [] : previousWinners;

  return (
    <section id="winners-section" className={styles.section} aria-labelledby="winners-section-heading">
      <div className="container">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className={styles.kicker}>
              <Trophy size={13} aria-hidden="true" />
              Verified Social Proof
            </span>
            <h2 id="winners-section-heading" className={styles.heading}>
              Giveaway Winners &amp; History
            </h2>
            <p className={styles.lead}>
              All winner IDs are masked to protect privacy. Active giveaways never display premature
              winners.
            </p>
          </div>

          <div className={styles.tabList} role="tablist" aria-label="Winners and Previous Winners">
            <button
              type="button"
              role="tab"
              id="tab-winners"
              aria-selected={activeTab === 'winners'}
              aria-controls="panel-winners"
              className={`${styles.tabBtn} ${activeTab === 'winners' ? styles.tabActive : ''}`}
              onClick={() => onTabChange('winners')}
            >
              <Trophy size={15} aria-hidden="true" />
              <span>Winners</span>
            </button>
            <button
              type="button"
              role="tab"
              id="tab-previous"
              aria-selected={activeTab === 'previous'}
              aria-controls="panel-previous"
              className={`${styles.tabBtn} ${activeTab === 'previous' ? styles.tabActive : ''}`}
              onClick={() => onTabChange('previous')}
            >
              <History size={15} aria-hidden="true" />
              <span>Previous Winners</span>
            </button>
          </div>
        </div>

        {/* Tab Panel 1: Current Winners */}
        {activeTab === 'winners' && (
          <div id="panel-winners" role="tabpanel" aria-labelledby="tab-winners">
            {!isEnded ? (
              <div className={styles.liveNoticeCard} role="status">
                <div className={styles.liveNoticeIcon}>
                  <Clock size={24} aria-hidden="true" />
                </div>
                <div>
                  <div className={styles.liveStatusPill}>
                    <span className={styles.liveDot} aria-hidden="true" />
                    Current Giveaway • Status: {giveaway?.status}
                  </div>
                  <h3 className={styles.liveTitle}>Giveaway is still live</h3>
                  <p className={styles.liveText}>
                    Winners have not yet been finalized. Winner announcement is coming after the
                    giveaway ends.
                  </p>
                </div>
              </div>
            ) : revealStage === 'selecting' ? (
              <motion.div
                className={styles.revealStageCard}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
              >
                <div className={styles.revealStep}>
                  <Sparkles size={20} className={styles.revealPulseIcon} aria-hidden="true" />
                  <div>
                    <strong>Giveaway Ended • Selecting Winners...</strong>
                    <span>Verifying eligible entries and finalizing configured winner limits.</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className={styles.tierStack}
              >
                <div className={styles.revealSummaryBar}>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>
                    Winner Announcement Finalized ({giveaway?.title}) • Privacy-protected masked IDs
                  </span>
                </div>

                {groupedEndedWinners.map((group) => (
                  <div key={group.prizeId} className={styles.tierBlock}>
                    <div className={styles.tierHeader}>
                      <div>
                        <span className={styles.tierBadge}>{group.prizeCategory}</span>
                        <h3 className={styles.tierTitle}>{group.prizeName}</h3>
                      </div>
                      <span className={styles.tierCount}>
                        {group.items.length} {group.items.length === 1 ? 'Winner' : 'Winners'}
                      </span>
                    </div>

                    <div className="row g-3">
                      {group.items.map((winner) => (
                        <div key={winner.id} className="col-12 col-sm-6 col-lg-4">
                          <WinnerCard
                            winner={winner}
                            isCurrentUser={Boolean(
                              (matchedWinnerId && winner.id === matchedWinnerId) ||
                                (activeMatchId && winner.userId === activeMatchId)
                            )}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Tab Panel 2: Previous Winners */}
        {activeTab === 'previous' && (
          <div id="panel-previous" role="tabpanel" aria-labelledby="tab-previous">
            {visiblePreviousWinners.length === 0 ? (
              <div className={styles.emptyHistoryCard} role="status">
                <History size={26} aria-hidden="true" />
                <h3>No Previous Winners</h3>
                <p>Previous winners will appear here after a giveaway is completed.</p>
              </div>
            ) : (
              <div className="row g-3">
                {visiblePreviousWinners.map((winner) => (
                  <div key={winner.id} className="col-12 col-sm-6 col-lg-3">
                    <PreviousWinnerCard winner={winner} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
