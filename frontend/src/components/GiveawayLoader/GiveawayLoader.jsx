import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import styles from './GiveawayLoader.module.css';

const LOADER_MESSAGES = [
  "Preparing today's rewards...",
  'Checking active giveaways...',
  'Loading available prizes...',
  'Bringing your rewards closer...',
];

export default function GiveawayLoader({ fullScreen = true }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADER_MESSAGES.length);
    }, 1700);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={`${styles.loaderWrap} ${fullScreen ? styles.fullScreen : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading VELOOP Rewards Giveaway"
    >
      <div className={styles.stage}>
        <motion.div
          className={styles.orbitRing}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />

        <motion.div
          className={styles.giftBadge}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Gift size={32} strokeWidth={1.8} aria-hidden="true" />
        </motion.div>
      </div>

      <div className={styles.brandRow}>
        <Sparkles size={14} aria-hidden="true" />
        <span>VELOOP REWARDS</span>
      </div>

      <p className={styles.message}>{LOADER_MESSAGES[msgIndex]}</p>

      <div className={styles.dots} aria-hidden="true">
        {[0, 1, 2, 3].map((dot) => (
          <motion.span
            key={dot}
            className={styles.dot}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: dot * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
}
