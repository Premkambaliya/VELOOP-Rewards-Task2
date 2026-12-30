import { AlertTriangle, Gift, RefreshCw } from 'lucide-react';
import GiveawayLoader from '../GiveawayLoader/GiveawayLoader';
import styles from './GiveawayStates.module.css';

export function GiveawaySkeleton() {
  return (
    <div className={styles.skeletonPage} aria-busy="true" aria-label="Loading giveaway content">
      <GiveawayLoader fullScreen={false} />
      <div className="container pb-5">
        <div className="row g-3 mb-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="col-6 col-lg-3">
              <div className={`${styles.shimmer} ${styles.statSkeleton}`} />
            </div>
          ))}
        </div>
        <div className="row g-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="col-12 col-md-6 col-lg-4">
              <div className={`${styles.shimmer} ${styles.cardSkeleton}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyGiveawayState({ onResetDemo }) {
  return (
    <section className={styles.stateWrapper} aria-label="No active giveaway">
      <div className="container">
        <div className={styles.stateCard}>
          <div className={styles.iconCircle}>
            <Gift size={28} aria-hidden="true" />
          </div>
          <h2 className={styles.stateTitle}>No Current Giveaway</h2>
          <p className={styles.stateText}>
            The next giveaway is being prepared. Check back soon or review previous winners once
            available.
          </p>
          {onResetDemo && (
            <button type="button" className={styles.actionBtn} onClick={onResetDemo}>
              Return to Active Demo
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function ErrorGiveawayState({ onRetry }) {
  return (
    <section className={styles.stateWrapper} role="alert">
      <div className="container">
        <div className={styles.stateCard}>
          <div className={`${styles.iconCircle} ${styles.iconError}`}>
            <AlertTriangle size={28} aria-hidden="true" />
          </div>
          <h2 className={styles.stateTitle}>Unable to load giveaway</h2>
          <p className={styles.stateText}>
            We couldn&apos;t load the giveaway information right now. Please try again.
          </p>
          <button type="button" className={styles.actionBtn} onClick={onRetry}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </section>
  );
}
