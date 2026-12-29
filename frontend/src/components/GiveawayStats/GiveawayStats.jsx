import { Award, Gift, Users, Clock } from 'lucide-react';
import { formatCompactMetric } from '../../utils/prizeHelpers';
import Countdown from '../Countdown/Countdown';
import styles from './GiveawayStats.module.css';

export default function GiveawayStats({ stats, giveaway, onCountdownExpire }) {
  const metricCards = [
    {
      id: 'total-giveaways',
      label: 'Total Giveaways',
      value: `${stats.totalGiveaways} Active`,
      sublabel: 'Verified active & scheduled pools',
      icon: Gift,
      tone: 'blue',
    },
    {
      id: 'total-participants',
      label: 'Total Participants',
      value: `${formatCompactMetric(stats.totalParticipants)} Users`,
      sublabel: 'Community entries across pools',
      icon: Users,
      tone: 'emerald',
    },
    {
      id: 'prizes-won',
      label: 'Prizes Won',
      value: `${formatCompactMetric(stats.prizesWon)} Rewards`,
      sublabel: 'Fulfilled to verified winners',
      icon: Award,
      tone: 'amber',
    },
  ];

  return (
    <section className={styles.statsSection} aria-label="Giveaway Statistics">
      <div className="container">
        <div className="row g-3">
          {metricCards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="col-6 col-lg-3">
                <div className={styles.statCard}>
                  <div className={`${styles.iconBox} ${styles[item.tone]}`} aria-hidden="true">
                    <Icon size={18} />
                  </div>
                  <span className={styles.statLabel}>{item.label}</span>
                  <strong className={`${styles.statValue} tabular-nums`}>{item.value}</strong>
                  <span className={styles.statSub}>{item.sublabel}</span>
                </div>
              </div>
            );
          })}

          <div className="col-6 col-lg-3">
            <div className={styles.statCard}>
              <div className={`${styles.iconBox} ${styles.slate}`} aria-hidden="true">
                <Clock size={18} />
              </div>
              <span className={styles.statLabel}>Giveaway Ends In</span>
              <div className={styles.countdownMount}>
                <Countdown
                  endDate={giveaway.endDate}
                  status={giveaway.status}
                  variant="light"
                  label=""
                  onExpire={onCountdownExpire}
                />
              </div>
              <span className={styles.statSub}>Auto-locks when timer hits zero</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
