import { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import PrizeCard from '../PrizeCard/PrizeCard';
import { GIVEAWAY_STATUS, USER_STATES } from '../../utils/prizeHelpers';
import styles from './FeaturedGiveaways.module.css';

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Rewards' },
  { key: 'tech', label: 'Tech Gadgets' },
  { key: 'voucher', label: 'Gift Vouchers' },
];

export default function FeaturedGiveaways({ giveaway, userStatus, userState }) {
  const [filter, setFilter] = useState('all');

  const filteredPrizes = useMemo(() => {
    const list = giveaway?.prizes || [];
    if (filter === 'all') return list;
    return list.filter((p) => p.category === filter);
  }, [giveaway, filter]);

  const status = giveaway?.status;

  return (
    <section
      id="featured-giveaways"
      className={styles.section}
      aria-labelledby="featured-giveaways-heading"
    >
      <div className="container">
        {/* Status Context Banner for Ended / Upcoming / Winner / Non-Winner */}
        {status === GIVEAWAY_STATUS.ENDED && (
          <div className={`${styles.statusBanner} ${styles.bannerEnded}`} role="status">
            <div className={styles.bannerTextWrap}>
              <Trophy size={18} aria-hidden="true" />
              <div>
                <strong>
                  {userState === USER_STATES.WINNER
                    ? `Congratulations! You won ${userStatus?.matchedWinner?.prizeName || 'a Giveaway Prize'}!`
                    : 'Giveaway Ended — Winner announcement is now available.'}
                </strong>
                <span>
                  {userState === USER_STATES.WINNER
                    ? 'Submit your delivery details in the Winner Claim section above.'
                    : "Didn't win this time? Keep participating for the next giveaway."}
                </span>
              </div>
            </div>
          </div>
        )}

        {status === GIVEAWAY_STATUS.UPCOMING && (
          <div className={`${styles.statusBanner} ${styles.bannerUpcoming}`} role="status">
            <div className={styles.bannerTextWrap}>
              <CalendarClock size={18} aria-hidden="true" />
              <div>
                <strong>Next Giveaway Starts In 3 Days</strong>
                <span>Get ready for the next reward. Review prizes and prepare your balance now.</span>
              </div>
            </div>
          </div>
        )}

        {status === GIVEAWAY_STATUS.ACTIVE && userState === USER_STATES.PARTICIPANT && (
          <div className={`${styles.statusBanner} ${styles.bannerJoined}`} role="status">
            <div className={styles.bannerTextWrap}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <div>
                <strong>You&apos;re Participating ✓ ({userStatus.entriesCount} Entries)</strong>
                <span>Explore additional prize pools below or review your active entries.</span>
              </div>
            </div>
          </div>
        )}

        {/* Section Header + Category Filters */}
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className={styles.kicker}>
              <Sparkles size={13} aria-hidden="true" />
              Featured Reward Pool
            </span>
            <h2 id="featured-giveaways-heading" className={styles.heading}>
              Featured Giveaways
            </h2>
            <p className={styles.lead}>
              Click <strong>Join Now</strong> on any reward to review full rules, entry cost, and
              eligibility on its dedicated giveaway page.
            </p>
          </div>

          <div className={styles.filterGroup} role="tablist" aria-label="Filter prizes by category">
            {FILTER_OPTIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={filter === item.key}
                className={`${styles.filterBtn} ${filter === item.key ? styles.filterActive : ''}`}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Swipe Hint */}
        <p className={styles.mobileSwipeHint} aria-hidden="true">
          Swipe cards horizontally to explore rewards →
        </p>

        {/* Responsive Grid (Desktop 3-col, Tablet 2-col, Mobile horizontal snap carousel) */}
        <div className={styles.prizeTrack}>
          {filteredPrizes.map((prize) => (
            <div key={prize.id} className={styles.prizeItem}>
              <PrizeCard
                prize={prize}
                giveawayId={giveaway.id}
                giveawayStatus={giveaway.status}
                endDate={giveaway.endDate}
                userStatus={userStatus}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
