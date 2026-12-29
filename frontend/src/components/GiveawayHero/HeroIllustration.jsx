import { motion } from 'framer-motion';
import { Trophy, Coins } from 'lucide-react';
import { GIVEAWAY_ASSETS } from '../../assets';
import styles from './GiveawayHero.module.css';

/**
 * Hero visual composition combining the official VELOOP giveaway artwork
 * (pedestal gift box + golden reward ticket) with subtle, restrained motion.
 */
export default function HeroIllustration() {
  return (
    <div className={styles.illustrationStage}>
      <div className={styles.ambientGlow} aria-hidden="true" />

      {/* Primary Centerpiece: Official Pedestal Gift Box */}
      <motion.div
        className={styles.pedestalWrap}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        whileHover={{ y: -4 }}
      >
        <motion.img
          src={GIVEAWAY_ASSETS.giftBoxPedestalImg}
          alt="VELOOP Rewards exclusive giveaway gift box"
          className={styles.pedestalImage}
          loading="eager"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Secondary Foreground Visual: Official Hand + Giveaway Ticket */}
      <motion.div
        className={styles.ticketShowcase}
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, delay: 0.1 }}
      >
        <img
          src={GIVEAWAY_ASSETS.heroTicketImg}
          alt="Official VELOOP giveaway entry ticket"
          className={styles.ticketImage}
          loading="eager"
        />
      </motion.div>

      {/* Subtle Informational Pills */}
      <motion.div
        className={`${styles.floatingTag} ${styles.tagTopLeft}`}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <Trophy size={16} className={styles.tagIconGold} />
        <div>
          <span className={styles.tagTitle}>1st Prize</span>
          <span className={styles.tagMeta}>iPhone 15 Pro • 1 Winner</span>
        </div>
      </motion.div>

      <motion.div
        className={`${styles.floatingTag} ${styles.tagBottomLeft}`}
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        aria-hidden="true"
      >
        <Coins size={16} className={styles.tagIconEmerald} />
        <div>
          <span className={styles.tagTitle}>VEs • SVEs • Tokens</span>
          <span className={styles.tagMeta}>Upfront Entry Cost</span>
        </div>
      </motion.div>
    </div>
  );
}
