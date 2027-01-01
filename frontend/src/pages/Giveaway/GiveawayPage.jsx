import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import GiveawayHero from '../../components/GiveawayHero/GiveawayHero';
import GiveawayStats from '../../components/GiveawayStats/GiveawayStats';
import WinnerSlider from '../../components/WinnerSlider/WinnerSlider';
import WinnerClaimArea from '../../components/WinnerClaimArea/WinnerClaimArea';
import FeaturedGiveaways from '../../components/FeaturedGiveaways/FeaturedGiveaways';
import HowToParticipate from '../../components/HowToParticipate/HowToParticipate';
import WinnersTabs from '../../components/WinnersTabs/WinnersTabs';
import TrustSection from '../../components/TrustSection/TrustSection';
import GiveawayRules from '../../components/GiveawayRules/GiveawayRules';
import FAQ from '../../components/FAQ/FAQ';
import PrizeClaimModal from '../../components/PrizeClaimModal/PrizeClaimModal';
import {
  EmptyGiveawayState,
  ErrorGiveawayState,
  GiveawaySkeleton,
} from '../../components/GiveawayStates/GiveawayStates';
import { useGiveaway } from '../../context/GiveawayContext';
import { GIVEAWAY_STATUS, USER_STATES, VIEW_STATES } from '../../utils/prizeHelpers';
import styles from './GiveawayPage.module.css';

export default function GiveawayPage() {
  const {
    dataSourceMode,
    payload,
    userStatus,
    viewState,
    userState,
    notifySubscribed,
    claimStatus,
    winnerPrizeMode,
    emptyPreviousWinners,
    activeWinnersTab,
    matchedWinner,
    setViewState,
    setGiveawayStatus,
    handleCountdownExpire,
    toggleNotifyMe,
    logoutUser,
    setActiveWinnersTab,
    submitWinnerClaim,
    retryLoad,
  } = useGiveaway();
  const navigate = useNavigate();
  const [notice, setNotice] = useState('');
  const [claimModalOpen, setClaimModalOpen] = useState(false);

  if (viewState === VIEW_STATES.LOADING) {
    return <GiveawaySkeleton />;
  }

  if (viewState === VIEW_STATES.ERROR) {
    return <ErrorGiveawayState onRetry={retryLoad} />;
  }

  if (viewState === VIEW_STATES.EMPTY || !payload?.currentGiveaway) {
    return <EmptyGiveawayState onResetDemo={() => setViewState(VIEW_STATES.READY)} />;
  }

  const handleHeroPrimaryAction = (actionType) => {
    if (actionType === 'notify') {
      toggleNotifyMe();
      setNotice(
        notifySubscribed
          ? 'Upcoming giveaway reminder removed.'
          : 'You will be notified when the next giveaway goes live!'
      );
      return;
    }

    if (actionType === 'scroll-winners') {
      setActiveWinnersTab('winners');
      const el = document.getElementById('winners-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (actionType === 'scroll-status') {
      const el = document.getElementById('winner-claim-area');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (userState === USER_STATES.VISITOR) {
      navigate('/login', { state: { from: '/' } });
      return;
    }

    const featured = document.getElementById('featured-giveaways');
    if (featured) {
      featured.scrollIntoView({ behavior: 'smooth' });
    }
    setNotice('');
  };

  const handleLoginPrompt = () => {
    navigate('/login', { state: { from: '/' } });
  };

  const handleEarnEntriesClick = () => {
    if (userState === USER_STATES.VISITOR) {
      handleLoginPrompt();
      return;
    }
    const featured = document.getElementById('featured-giveaways');
    if (featured) featured.scrollIntoView({ behavior: 'smooth' });
    setNotice('Select any reward card below to review entry requirements on its details page.');
  };

  const handleExploreNextGiveaway = () => {
    if (dataSourceMode === 'backend') {
      retryLoad();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setGiveawayStatus(GIVEAWAY_STATUS.UPCOMING);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.pageShell}>
      <GiveawayHero
        giveaway={payload.currentGiveaway}
        userStatus={userStatus}
        userState={userState}
        notifySubscribed={notifySubscribed}
        onPrimaryAction={handleHeroPrimaryAction}
        onLoginPrompt={handleLoginPrompt}
        onLogout={logoutUser}
        onCountdownExpire={handleCountdownExpire}
      />

      <main>
        <GiveawayStats
          stats={payload.stats}
          giveaway={payload.currentGiveaway}
          onCountdownExpire={handleCountdownExpire}
        />

        <WinnerSlider
          messages={payload.winnerSliderMessages}
          isLiveBackend={dataSourceMode === 'backend'}
        />

        {notice && (
          <div className="container mb-3">
            <div className={styles.noticeBanner} role="status">
              <Info size={16} aria-hidden="true" />
              <span>{notice}</span>
            </div>
          </div>
        )}

        <WinnerClaimArea
          giveaway={payload.currentGiveaway}
          matchedWinner={matchedWinner}
          claimStatus={claimStatus}
          onOpenClaimModal={() => setClaimModalOpen(true)}
          onExploreNext={handleExploreNextGiveaway}
        />

        <FeaturedGiveaways
          giveaway={payload.currentGiveaway}
          userStatus={userStatus}
          userState={userState}
        />

        <HowToParticipate
          steps={payload.howToParticipate}
          userStatus={userStatus}
          userState={userState}
          onActionClick={handleEarnEntriesClick}
        />

        <WinnersTabs
          giveaway={payload.currentGiveaway}
          endedWinners={payload.endedWinners}
          previousWinners={payload.previousWinners}
          emptyPreviousWinners={emptyPreviousWinners}
          activeTab={activeWinnersTab}
          onTabChange={setActiveWinnersTab}
          userState={userState}
          winnerPrizeMode={winnerPrizeMode}
          currentUserId={userStatus.currentUserId}
          matchedWinnerId={matchedWinner?.id || null}
        />

        <TrustSection pillars={payload.trustPillars} />

        <GiveawayRules rules={payload.rules} />

        <FAQ items={payload.faq} />
      </main>

      <footer className={styles.footer}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <strong className={styles.footerBrand}>VELOOP Rewards</strong>
            <span className={styles.footerDot}>•</span>
            <span>Transparent Community Giveaways</span>
          </div>
          <div className={styles.footerLinks}>
            <a href="#featured-giveaways">Rewards</a>
            <a href="#how-to-participate">How It Works</a>
            <a href="#winners-section">Winners</a>
            <a href="#giveaway-rules">Rules</a>
            <a href="#giveaway-faq">FAQ</a>
          </div>
        </div>
      </footer>

      <PrizeClaimModal
        isOpen={claimModalOpen}
        winner={matchedWinner}
        onSubmitClaim={submitWinnerClaim}
        onClose={() => setClaimModalOpen(false)}
      />
    </div>
  );
}
