import { useState } from 'react';
import { Info } from 'lucide-react';
import GiveawayHero from '../../components/GiveawayHero/GiveawayHero';
import GiveawayStats from '../../components/GiveawayStats/GiveawayStats';
import FeaturedGiveaways from '../../components/FeaturedGiveaways/FeaturedGiveaways';
import HowToParticipate from '../../components/HowToParticipate/HowToParticipate';
import TrustSection from '../../components/TrustSection/TrustSection';
import GiveawayRules from '../../components/GiveawayRules/GiveawayRules';
import FAQ from '../../components/FAQ/FAQ';
import {
  EmptyGiveawayState,
  ErrorGiveawayState,
  GiveawaySkeleton,
} from '../../components/GiveawayStates/GiveawayStates';
import { useGiveaway } from '../../context/GiveawayContext';
import { USER_STATES, VIEW_STATES } from '../../utils/prizeHelpers';
import styles from './GiveawayPage.module.css';

export default function GiveawayPage() {
  const {
    payload,
    userStatus,
    viewState,
    userState,
    notifySubscribed,
    setViewState,
    applyDemoUserState,
    handleCountdownExpire,
    toggleNotifyMe,
    retryLoad,
  } = useGiveaway();
  const [notice, setNotice] = useState('');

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

    const featured = document.getElementById('featured-giveaways');
    if (featured) {
      featured.scrollIntoView({ behavior: 'smooth' });
    }
    if (userState === USER_STATES.VISITOR) {
      setNotice('Please login or create an account to participate, or select any prize card below to preview.');
    } else {
      setNotice('');
    }
  };

  const handleLoginPrompt = () => {
    applyDemoUserState(USER_STATES.LOGGED_IN_NOT_JOINED);
    setNotice('Switched demo state to Logged-in User (VE****25).');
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

  return (
    <div className={styles.pageShell}>
      <GiveawayHero
        giveaway={payload.currentGiveaway}
        userStatus={userStatus}
        userState={userState}
        notifySubscribed={notifySubscribed}
        onPrimaryAction={handleHeroPrimaryAction}
        onLoginPrompt={handleLoginPrompt}
        onCountdownExpire={handleCountdownExpire}
      />

      <main>
        <GiveawayStats
          stats={payload.stats}
          giveaway={payload.currentGiveaway}
          onCountdownExpire={handleCountdownExpire}
        />

        {notice && (
          <div className="container mb-3">
            <div className={styles.noticeBanner} role="status">
              <Info size={16} aria-hidden="true" />
              <span>{notice}</span>
            </div>
          </div>
        )}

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
            <a href="#giveaway-rules">Rules</a>
            <a href="#giveaway-faq">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
