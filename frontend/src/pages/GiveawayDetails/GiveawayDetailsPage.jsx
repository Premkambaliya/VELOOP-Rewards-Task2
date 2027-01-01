import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coins,
  FileText,
  Info,
  Lock,
  LogOut,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import Countdown from '../../components/Countdown/Countdown';
import EntryConfirmModal from '../../components/EntryConfirmModal/EntryConfirmModal';
import {
  EmptyGiveawayState,
  ErrorGiveawayState,
  GiveawaySkeleton,
} from '../../components/GiveawayStates/GiveawayStates';
import { useGiveaway } from '../../context/GiveawayContext';
import {
  GIVEAWAY_STATUS,
  PRIZE_TYPE_CONFIG,
  USER_STATES,
  VIEW_STATES,
  checkBalanceEligibility,
  formatCompactMetric,
  formatEntryCost,
  formatShortRemaining,
} from '../../utils/prizeHelpers';
import styles from './GiveawayDetailsPage.module.css';

export default function GiveawayDetailsPage() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    dataSourceMode,
    payload,
    userStatus,
    viewState,
    userState,
    notifySubscribed,
    handleCountdownExpire,
    toggleNotifyMe,
    logoutUser,
    joinPrizeGiveaway,
    retryLoad,
  } = useGiveaway();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoExpanded, setInfoExpanded] = useState(false);
  const [earnHint, setEarnHint] = useState('');

  if (viewState === VIEW_STATES.LOADING) {
    return <GiveawaySkeleton />;
  }

  if (viewState === VIEW_STATES.ERROR) {
    return <ErrorGiveawayState onRetry={retryLoad} />;
  }

  if (viewState === VIEW_STATES.EMPTY || !payload?.currentGiveaway) {
    return <EmptyGiveawayState />;
  }

  const giveaway = payload.currentGiveaway;
  const prize = giveaway.prizes.find((p) => p.slug === slug);

  if (!prize) {
    return (
      <div className={styles.page}>
        <nav className={styles.navBar} aria-label="Giveaway Details Navigation">
          <div className="container d-flex align-items-center justify-content-between">
            <Link to="/" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span className="d-none d-sm-inline">Giveaway Home</span>
              <span className="d-inline d-sm-none">Giveaway</span>
            </Link>
            <span className={styles.brandTag}>VELOOP Rewards</span>
          </div>
        </nav>
        <main className="container py-5">
          <div className={styles.notFoundCard}>
            <h1 className={styles.notFoundTitle}>Giveaway Not Found</h1>
            <p className={styles.notFoundText}>
              We couldn&apos;t find a giveaway matching <code>{slug}</code>.
            </p>
            <Link to="/" className={styles.primaryBtn}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Return to Giveaway Home</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isVisitor = userState === USER_STATES.VISITOR || !userStatus?.isLoggedIn;
  const isActive = giveaway.status === GIVEAWAY_STATUS.ACTIVE;
  const isEnded = giveaway.status === GIVEAWAY_STATUS.ENDED;
  const isUpcoming = giveaway.status === GIVEAWAY_STATUS.UPCOMING;
  const hasJoined = Boolean(userStatus?.participatingPrizeIds?.includes(prize.id));
  const hasJoinedOtherInEvent = Boolean(
    !hasJoined && userStatus?.participatingGiveawayIds?.includes(giveaway.id)
  );
  const balanceInfo = checkBalanceEligibility(userStatus?.balances, prize);
  const prizeTypeMeta = PRIZE_TYPE_CONFIG[prize.type] || PRIZE_TYPE_CONFIG.PHYSICAL;
  const remainingShort = formatShortRemaining(giveaway.endDate, giveaway.status);

  const handleLoginRedirect = () => {
    navigate('/login', { state: { from: location.pathname } });
  };

  return (
    <div className={styles.page}>
      {/* Section 82: Individual Page Navigation */}
      <nav className={styles.navBar} aria-label="Individual Giveaway Navigation">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="d-none d-sm-inline">Giveaway Home</span>
            <span className="d-inline d-sm-none">Giveaway</span>
          </Link>

          <div className={styles.navRight}>
            <span className={styles.brandLockup}>
              <span className={styles.brandMark} aria-hidden="true">
                VR
              </span>
              <span className="d-none d-md-inline">VELOOP Rewards</span>
            </span>

            {!isVisitor ? (
              <>
                <span className={`${styles.navBalancePill} tabular-nums`}>
                  <Wallet size={14} aria-hidden="true" />
                  <span>
                    Your {prize.currency}:{' '}
                    <strong>{balanceInfo.available.toLocaleString('en-IN')}</strong>
                  </span>
                </span>
                <button type="button" className={styles.navLoginBtn} onClick={logoutUser}>
                  <LogOut size={13} className="me-1" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <button type="button" className={styles.navLoginBtn} onClick={handleLoginRedirect}>
                Login
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="container py-4 py-lg-5">
        {/* Sections 81, 83, 84, 100: Responsive Hero + Prize Visual + Entry Verification Card */}
        <section className={styles.heroCard} aria-labelledby="individual-prize-title">
          <div className="row align-items-center g-4 g-lg-5">
            {/* Desktop Left / Mobile Top: Prize Visual */}
            <div className="col-lg-5">
              <div className={styles.visualStage}>
                <div className={styles.visualGlow} aria-hidden="true" />
                <span className={styles.positionTag}>{prize.position}</span>
                <motion.img
                  src={prize.image}
                  alt={prize.name}
                  className={styles.heroPrizeImg}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>

            {/* Desktop Right: Giveaway Info + Entry Cost + Balance Check + CTA */}
            <div className="col-lg-7">
              <div className={styles.badgeRow}>
                <span className={styles.exclusiveBadge}>
                  <Sparkles size={13} aria-hidden="true" />
                  {giveaway.badge}
                </span>
                <span
                  className={`${styles.statusPill} ${
                    isActive
                      ? styles.statusLive
                      : isUpcoming
                        ? styles.statusUpcoming
                        : styles.statusEnded
                  }`}
                >
                  <span className={styles.statusDot} aria-hidden="true" />
                  {isActive ? 'GIVEAWAY LIVE' : isUpcoming ? 'UPCOMING' : 'GIVEAWAY ENDED'}
                </span>
              </div>

              <h1 id="individual-prize-title" className={styles.heroTitle}>
                Win {prize.name}
              </h1>
              <p className={styles.heroDesc}>{prize.shortDescription}</p>

              {/* Live Countdown */}
              <div className={styles.countdownRow}>
                <Countdown
                  endDate={giveaway.endDate}
                  status={giveaway.status}
                  label={isUpcoming ? 'Schedule' : 'Ends In'}
                  onExpire={handleCountdownExpire}
                />
              </div>

              {/* Section 84: Dedicated Prize Information Card */}
              <div className={styles.infoPanel}>
                <div className={styles.statsRow}>
                  <div className={styles.statChip}>
                    <Trophy size={15} aria-hidden="true" />
                    <span>
                      Winners: <strong>{prize.winnerCount}</strong>
                    </span>
                  </div>
                  <div className={styles.statChip}>
                    <Users size={15} aria-hidden="true" />
                    <span className="tabular-nums">
                      Participants: <strong>{formatCompactMetric(prize.participants)}</strong>
                    </span>
                  </div>
                  <div className={styles.statChip}>
                    <Clock size={15} aria-hidden="true" />
                    <span>
                      Time: <strong>{remainingShort}</strong>
                    </span>
                  </div>
                </div>

                {/* Section 86: Unmistakable Entry Cost */}
                <div className={styles.feeRow}>
                  <div>
                    <span className={styles.feeLabel}>Entry Fee Required</span>
                    <div className={`${styles.feeValue} tabular-nums`}>
                      <Coins size={18} aria-hidden="true" />
                      <span>{formatEntryCost(prize.entryFee, prize.currency)}</span>
                    </div>
                  </div>
                  <span className={styles.requiredNote}>
                    Required balance: {formatEntryCost(prize.entryFee, prize.currency)}
                  </span>
                </div>

                {/* Section 87–89, 97–98: State-Driven Verification & CTA */}
                {isVisitor ? (
                  <div className={styles.loginPromptBox}>
                    <div className={styles.promptCopy}>
                      <Lock size={17} aria-hidden="true" />
                      <div>
                        <strong>Login Required</strong>
                        <span>
                          Please login to your VELOOP Rewards account before participating in this
                          giveaway.
                        </span>
                      </div>
                    </div>
                    <div className={styles.loginActions}>
                      <button type="button" className={styles.primaryBtn} onClick={handleLoginRedirect}>
                        Login
                      </button>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={handleLoginRedirect}
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                ) : isEnded ? (
                  <div className={styles.statusActionBox}>
                    <p className={styles.statusActionText}>
                      This giveaway has ended. View the finalized winners back on the main page.
                    </p>
                    <Link to="/" className={styles.primaryBtn}>
                      <span>View Winners</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                ) : isUpcoming ? (
                  <div className={styles.statusActionBox}>
                    <p className={styles.statusActionText}>
                      This giveaway starts in 3 days. Get notified as soon as entries open.
                    </p>
                    <button type="button" className={styles.primaryBtn} onClick={toggleNotifyMe}>
                      <CalendarClock size={16} aria-hidden="true" />
                      <span>{notifySubscribed ? 'Reminder Set ✓' : 'Notify Me'}</span>
                    </button>
                  </div>
                ) : hasJoined ? (
                  /* Section 97: Already Joined State */
                  <div id="joined-status-box" className={styles.alreadyJoinedBox} role="status">
                    <div className={styles.joinedHeader}>
                      <CheckCircle2 size={20} aria-hidden="true" />
                      <div>
                        <strong>✓ You&apos;re Already Participating</strong>
                        <span>Your entry has already been recorded for {prize.name}.</span>
                      </div>
                    </div>
                    <Link to="/" className={styles.secondaryBtn}>
                      View Giveaway Status
                    </Link>
                  </div>
                ) : hasJoinedOtherInEvent ? (
                  /* Single participation per giveaway event guard (Phase 5/6 DB constraint) */
                  <div id="joined-status-box" className={styles.alreadyJoinedBox} role="status">
                    <div className={styles.joinedHeader}>
                      <CheckCircle2 size={20} aria-hidden="true" />
                      <div>
                        <strong>✓ Event Entry Already Used</strong>
                        <span>
                          One participation per user is allowed per giveaway event ({giveaway.title}).
                        </span>
                      </div>
                    </div>
                    <Link to="/" className={styles.secondaryBtn}>
                      View Active Entry on Home
                    </Link>
                  </div>
                ) : (
                  /* Sections 87–89: Currency-Specific Balance Verification */
                  <div className={styles.balanceCheckBox}>
                    <div className={styles.balanceMeta}>
                      <div>
                        <span className={styles.balanceSubLabel}>Your Balance</span>
                        <strong className="tabular-nums">
                          {formatEntryCost(balanceInfo.available, balanceInfo.currency)}
                        </strong>
                      </div>
                      <span
                        className={`${styles.eligibilityPill} ${
                          balanceInfo.isSufficient ? styles.eligibleOk : styles.eligibleLow
                        }`}
                      >
                        {balanceInfo.isSufficient ? (
                          <>
                            <CheckCircle2 size={14} aria-hidden="true" />
                            You have enough {balanceInfo.currency}
                          </>
                        ) : (
                          <>
                            <AlertCircle size={14} aria-hidden="true" />
                            Insufficient {balanceInfo.currency}
                          </>
                        )}
                      </span>
                    </div>

                    {!balanceInfo.isSufficient && (
                      <p className={styles.deficitText}>
                        You need{' '}
                        <strong>
                          {balanceInfo.deficit.toLocaleString('en-IN')} more {balanceInfo.currency}
                        </strong>{' '}
                        to participate.
                      </p>
                    )}

                    {balanceInfo.isSufficient ? (
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => setConfirmOpen(true)}
                      >
                        <span>
                          Join Giveaway – {formatEntryCost(prize.entryFee, prize.currency)}
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.earnBtn}
                          onClick={() =>
                            setEarnHint(
                              dataSourceMode === 'backend'
                                ? `Complete eligible VELOOP platform activities to earn ${balanceInfo.deficit.toLocaleString('en-IN')} more ${balanceInfo.currency}.`
                                : `Complete eligible VELOOP tasks or switch to Sufficient Balance in Demo States to test joining with ${balanceInfo.currency}.`
                            )
                          }
                        >
                          <span>Earn More {balanceInfo.currency}</span>
                          <ArrowRight size={17} aria-hidden="true" />
                        </button>
                        {earnHint && <p className={styles.earnHint}>{earnHint}</p>}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 90: How This Giveaway Works (7-Step Timeline) */}
        <section className={styles.detailSection} aria-labelledby="how-works-heading">
          <div className="mb-4">
            <span className={styles.kicker}>Step-by-Step Transparency</span>
            <h2 id="how-works-heading" className={styles.sectionHeading}>
              How This Giveaway Works
            </h2>
          </div>

          <div className={styles.timelineGrid}>
            {payload.individualHowItWorks.map((item) => (
              <div key={item.step} className={styles.timelineStep}>
                <span className={styles.timelineNum}>{item.step}</span>
                <h3 className={styles.timelineTitle}>{item.title}</h3>
                <p className={styles.timelineText}>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 93: About the Prize + Section 99: Participation Rules */}
        <section className={styles.detailSection}>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className={styles.surfaceCard}>
                <div className={styles.cardHeaderRow}>
                  <PackageCheck size={18} className={styles.cardHeaderIcon} aria-hidden="true" />
                  <h2 className={styles.cardTitle}>About the Prize</h2>
                </div>

                <div className={styles.aboutPrizeTop}>
                  <img src={prize.image} alt={prize.name} className={styles.aboutImg} loading="lazy" />
                  <div>
                    <h3 className={styles.aboutName}>{prize.name}</h3>
                    <p className={styles.aboutDesc}>{prize.shortDescription}</p>
                  </div>
                </div>

                <dl className={styles.specList}>
                  <div className={styles.specItem}>
                    <dt>Defined Value</dt>
                    <dd>{prize.estimatedValue}</dd>
                  </div>
                  <div className={styles.specItem}>
                    <dt>Number of Winners</dt>
                    <dd>
                      {prize.winnerCount} {prize.winnerCount === 1 ? 'Winner' : 'Winners'}
                    </dd>
                  </div>
                  <div className={styles.specItem}>
                    <dt>Reward Category</dt>
                    <dd>{prizeTypeMeta.label}</dd>
                  </div>
                  <div className={styles.specItem}>
                    <dt>Delivery / Claim Info</dt>
                    <dd>{prizeTypeMeta.claimMethod}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="col-lg-6">
              <div className={styles.surfaceCard}>
                <div className={styles.cardHeaderRow}>
                  <ShieldCheck size={18} className={styles.cardHeaderIcon} aria-hidden="true" />
                  <h2 className={styles.cardTitle}>Giveaway Participation Rules</h2>
                </div>
                <p className={styles.rulesNote}>
                  Current rules reflect demo/structured configuration and will enforce backend
                  policies automatically.
                </p>

                <ul className={styles.rulesList}>
                  {payload.participationRulesSummary.map((rule) => (
                    <li key={rule.label} className={styles.ruleListItem}>
                      <strong>{rule.label}</strong>
                      <span>{rule.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 91: Important Terms & Conditions */}
        <section id="terms-conditions" className={styles.detailSection} aria-labelledby="terms-heading">
          <div className={styles.surfaceCard}>
            <div className={styles.cardHeaderRow}>
              <FileText size={18} className={styles.cardHeaderIcon} aria-hidden="true" />
              <h2 id="terms-heading" className={styles.cardTitle}>
                Important Terms &amp; Conditions
              </h2>
            </div>

            <div className="row g-3 mt-1">
              {payload.individualTerms.map((term) => (
                <div key={term.id} className="col-12 col-md-6">
                  <div
                    className={`${styles.termBox} ${term.isPlaceholder ? styles.termPlaceholder : ''}`}
                  >
                    <h3 className={styles.termTitle}>{term.title}</h3>
                    <p className={styles.termText}>{term.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 92: Expandable Important Information */}
        <section className={styles.detailSection} aria-labelledby="important-info-heading">
          <div className={styles.surfaceCard}>
            <button
              type="button"
              className={styles.expandBtn}
              aria-expanded={infoExpanded}
              aria-controls="important-info-panel"
              onClick={() => setInfoExpanded((prev) => !prev)}
            >
              <span className={styles.expandTitleWrap}>
                <Info size={18} className={styles.cardHeaderIcon} aria-hidden="true" />
                <span id="important-info-heading" className={styles.cardTitle}>
                  Important Information
                </span>
              </span>
              <ChevronDown
                size={18}
                className={`${styles.chevron} ${infoExpanded ? styles.chevronOpen : ''}`}
                aria-hidden="true"
              />
            </button>
            <p className={styles.expandSub}>
              Please review the giveaway rules and participation requirements carefully before joining.
            </p>

            <AnimatePresence initial={false}>
              {infoExpanded && (
                <motion.div
                  id="important-info-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  style={{ overflow: 'hidden' }}
                >
                  <ul className={styles.infoChecklist}>
                    {payload.importantInfo.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Section 101: Individual Page Compact Footer */}
      <footer className={styles.footer}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <strong className={styles.footerBrand}>VELOOP Rewards</strong>
            <span className={styles.footerSep}>•</span>
            <span>Have questions? Contact VELOOP Rewards support.</span>
          </div>
          <div className={styles.footerLinks}>
            <Link to="/">Giveaway Home</Link>
            <a href="#terms-conditions">Rules &amp; Terms</a>
            <a href="#important-info-heading">Privacy</a>
            <Link to="/">Support</Link>
          </div>
        </div>
      </footer>

      {/* Sections 94–96: Entry Fee Confirmation Modal */}
      <EntryConfirmModal
        isOpen={confirmOpen}
        prize={prize}
        userBalance={balanceInfo.available}
        onConfirm={joinPrizeGiveaway}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
