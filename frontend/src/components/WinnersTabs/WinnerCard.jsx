import { CheckCircle2, Trophy } from 'lucide-react';
import styles from './WinnersTabs.module.css';

export default function WinnerCard({ winner, isCurrentUser }) {
  return (
    <article className={`${styles.winnerCard} ${isCurrentUser ? styles.winnerCardMine : ''}`}>
      <div className={styles.winnerCardTop}>
        <span className={styles.maskedUser}>{winner.maskedUserId}</span>
        {isCurrentUser ? (
          <span className={styles.youBadge}>
            <CheckCircle2 size={12} aria-hidden="true" />
            Your Win
          </span>
        ) : (
          <span className={styles.verifiedTag}>{winner.status}</span>
        )}
      </div>

      <div className={styles.winnerPrizeRow}>
        <Trophy size={15} className={styles.trophyIcon} aria-hidden="true" />
        <strong className={styles.winnerPrize}>{winner.prizeName}</strong>
      </div>

      <div className={styles.winnerMeta}>
        <span>{winner.prizeCategory}</span>
        <span>{winner.date}</span>
      </div>
    </article>
  );
}
