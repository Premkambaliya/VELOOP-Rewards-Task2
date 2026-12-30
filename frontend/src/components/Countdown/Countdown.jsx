import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { getRemainingTimeParts } from '../../utils/prizeHelpers';
import styles from './Countdown.module.css';

/**
 * Live auto-updating countdown timer.
 * Automatically notifies parent / switches to ended display when reaching zero.
 */
export default function Countdown({
  endDate,
  status = 'ACTIVE',
  variant = 'hero',
  label = 'Ends In',
  onExpire,
}) {
  const [timeLeft, setTimeLeft] = useState(() => getRemainingTimeParts(endDate));

  useEffect(() => {
    setTimeLeft(getRemainingTimeParts(endDate));

    if (status !== 'ACTIVE') return undefined;

    const timerId = setInterval(() => {
      const next = getRemainingTimeParts(endDate);
      setTimeLeft(next);

      if (next.isExpired) {
        clearInterval(timerId);
        if (typeof onExpire === 'function') {
          onExpire();
        }
      }
    }, 1000);

    return () => clearInterval(timerId);
  }, [endDate, status, onExpire]);

  const isEnded = status === 'ENDED' || (status === 'ACTIVE' && timeLeft.isExpired);
  const isUpcoming = status === 'UPCOMING';

  if (isUpcoming) {
    return (
      <div className={`${styles.endedBadge} ${styles[variant] || ''}`} role="status">
        <Clock size={16} aria-hidden="true" />
        <span>Next Giveaway Starts In 3 Days</span>
      </div>
    );
  }

  if (isEnded) {
    return (
      <div className={`${styles.endedBadge} ${styles[variant] || ''}`} role="status">
        <Clock size={16} aria-hidden="true" />
        <span>Giveaway Ended</span>
      </div>
    );
  }

  const units = [
    { key: 'd', value: timeLeft.days, unit: 'Days' },
    { key: 'h', value: timeLeft.hours, unit: 'Hrs' },
    { key: 'm', value: timeLeft.minutes, unit: 'Min' },
    { key: 's', value: timeLeft.seconds, unit: 'Sec' },
  ];

  return (
    <div
      className={`${styles.wrapper} ${styles[variant] || ''}`}
      aria-label={`${label} ${timeLeft.days} days ${timeLeft.hours} hours ${timeLeft.minutes} minutes ${timeLeft.seconds} seconds`}
    >
      {label && (
        <span className={styles.label}>
          <Clock size={14} aria-hidden="true" />
          {label}
        </span>
      )}
      <div className={`${styles.grid} tabular-nums`}>
        {units.map((item, idx) => (
          <div key={item.key} className={styles.unitGroup}>
            <div className={styles.box}>
              <span className={styles.value}>{item.value}</span>
              <span className={styles.unit}>{item.unit}</span>
            </div>
            {idx < units.length - 1 && (
              <span className={styles.separator} aria-hidden="true">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
