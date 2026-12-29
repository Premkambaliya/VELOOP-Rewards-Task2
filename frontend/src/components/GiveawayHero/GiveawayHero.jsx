import { ArrowRight, ShieldCheck, Sparkles, Ticket, Wallet, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import Countdown from '../Countdown/Countdown';
import HeroIllustration from './HeroIllustration';
import { GIVEAWAY_STATUS } from '../../utils/prizeHelpers';
import styles from './GiveawayHero.module.css';

export default function GiveawayHero({
  giveaway,
  userStatus,
  onPrimaryAction,
  onCountdownExpire,
}) {
  const isEnded = giveaway?.status === GIVEAWAY_STATUS.ENDED;
  const isUpcoming = giveaway?.status === GIVEAWAY_STATUS.UPCOMING;

  const ctaLabel = isEnded
    ? 'View Winners'
    : isUpcoming
      ? 'Notify Me'
      : 'Enter Giveaway';

  return (
    <header className={styles.heroSection}>
      {/* Compact Brand & Wallet Header */}
      <nav className={styles.topNav} aria-label="VELOOP Rewards Navigation">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className={styles.brandLockup}>
            <span className={styles.brandMark} aria-hidden="true">
              VR
            </span>
            <div>
              <span className={styles.brandName}>VELOOP Rewards</span>
              <span className={styles.brandSub}>Verified Giveaways</span>
            </div>
          </div>

          <div className={styles.walletStrip} aria-label="Demo Wallet Balances">
            <span className={styles.walletLabel}>
              <Wallet size={14} aria-hidden="true" />
              Balances:
            </span>
            <span className={`${styles.balanceBadge} tabular-nums`}>
              <strong>{userStatus.balances.VEs.toLocaleString('en-IN')}</strong> VEs
            </span>
            <span className={`${styles.balanceBadge} tabular-nums`}>
              <strong>{userStatus.balances.SVEs.toLocaleString('en-IN')}</strong> SVEs
            </span>
            <span className={`${styles.balanceBadge} tabular-nums`}>
              <strong>{userStatus.balances.Tokens.toLocaleString('en-IN')}</strong> Tokens
            </span>
          </div>
        </div>
      </nav>

      {/* Main Hero Banner Card */}
      <div className="container pb-4 pb-lg-5">
        <motion.div
          className={styles.heroCard}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <div className={styles.badgeRow}>
                <span className={styles.exclusiveBadge}>
                  <span className={styles.liveDot} aria-hidden="true" />
                  <Sparkles size={13} aria-hidden="true" />
                  {giveaway.badge}
                </span>
                <span className={styles.trustPill}>
                  <ShieldCheck size={14} aria-hidden="true" />
                  Transparent Rules
                </span>
              </div>

              <h1 className={styles.heading}>
                Giveaway <span className={styles.headingAccent}>Rewards</span>
              </h1>
              <p className={styles.subtitle}>{giveaway.description}</p>

              {/* Micro-Highlights Inspired by Reference Composition */}
              <div className={styles.featurePills}>
                <div className={styles.featurePill}>
                  <ShieldCheck size={15} className={styles.featureIconEmerald} aria-hidden="true" />
                  <div>
                    <strong>Transparent Draw</strong>
                    <span>Verified Rules</span>
                  </div>
                </div>
                <div className={styles.featurePill}>
                  <Zap size={15} className={styles.featureIconAmber} aria-hidden="true" />
                  <div>
                    <strong>Clear Entry Cost</strong>
                    <span>No Hidden Fees</span>
                  </div>
                </div>
                <div className={styles.featurePill}>
                  <Ticket size={15} className={styles.featureIconViolet} aria-hidden="true" />
                  <div>
                    <strong>Multi-Currency</strong>
                    <span>VEs • SVEs • Tokens</span>
                  </div>
                </div>
              </div>

              <div className={styles.countdownWrap}>
                <Countdown
                  endDate={giveaway.endDate}
                  status={giveaway.status}
                  label={isUpcoming ? 'Starts In' : 'Current Giveaway Ends In'}
                  onExpire={onCountdownExpire}
                />
              </div>

              <div className={styles.ctaRow}>
                <button
                  type="button"
                  className={styles.primaryCta}
                  onClick={onPrimaryAction}
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight size={18} className={styles.ctaArrow} aria-hidden="true" />
                </button>
                <a href="#how-to-participate" className={styles.secondaryLink}>
                  How It Works
                </a>
              </div>
            </div>

            <div className="col-lg-6">
              <HeroIllustration />
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
