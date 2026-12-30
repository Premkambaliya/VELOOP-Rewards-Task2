import { Calendar, CheckCircle2, Gift } from 'lucide-react';
import styles from './WinnersTabs.module.css';

export default function PreviousWinnerCard({ winner }) {
  return (
    <article className={styles.winnerCard}>
      <div className={styles.winnerCardTop}>
        <span className={styles.maskedUser}>{winner.maskedUserId}</span>
        <span className={styles.deliveredBadge}>
          <CheckCircle2 size={12} aria-hidden="true" />
          {winner.status}
        </span>
      </div>

      <div className={styles.winnerPrizeRow}>
        <Gift size={15} className={styles.giftIcon} aria-hidden="true" />
        <strong className={styles.winnerPrize}>{winner.prizeName}</strong>
      </div>

      <div className={styles.prevEventName}>{winner.giveawayName}</div>

      <div className={styles.winnerMeta}>
        <span>{winner.prizeCategory}</span>
        <span className={styles.dateItem}>
          <Calendar size={12} aria-hidden="true" />
          {winner.date}
        </span>
      </div>
    </article>
  );
}
