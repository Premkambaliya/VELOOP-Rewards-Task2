import { useCallback, useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import GiveawayHero from '../../components/GiveawayHero/GiveawayHero';
import GiveawayStats from '../../components/GiveawayStats/GiveawayStats';
import HowToParticipate from '../../components/HowToParticipate/HowToParticipate';
import { fetchCurrentGiveaway, fetchMyGiveawayStatus } from '../../services/giveawayApi';
import { GIVEAWAY_STATUS } from '../../utils/prizeHelpers';
import styles from './GiveawayPage.module.css';

export default function GiveawayPage() {
  const [payload, setPayload] = useState(null);
  const [userStatus, setUserStatus] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchCurrentGiveaway(), fetchMyGiveawayStatus()]).then(
      ([giveawayRes, statusRes]) => {
        if (!active) return;
        setPayload(giveawayRes);
        setUserStatus(statusRes);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const handleCountdownExpire = useCallback(() => {
    setPayload((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        currentGiveaway: {
          ...prev.currentGiveaway,
          status: GIVEAWAY_STATUS.ENDED,
        },
      };
    });
  }, []);

  const handleHeroPrimaryAction = () => {
    const target = document.getElementById('how-to-participate');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    setNotice('Phase 2 will mount the interactive Prize Cards right below Stats.');
  };

  const handleEarnEntriesClick = () => {
    setNotice('Demo mode: eligible tasks & entry balance updates are connected in Phase 3 & Phase 6.');
  };

  if (!payload || !userStatus) {
    return null;
  }

  return (
    <div className={styles.pageShell}>
      <GiveawayHero
        giveaway={payload.currentGiveaway}
        userStatus={userStatus}
        onPrimaryAction={handleHeroPrimaryAction}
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

        <HowToParticipate
          steps={payload.howToParticipate}
          userStatus={userStatus}
          onActionClick={handleEarnEntriesClick}
        />
      </main>

      <footer className={styles.footer}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>VELOOP Rewards • Phase 1 Foundation (Demo Mock Data)</span>
          <span className={styles.footerMeta}>
            Giveaway ID: {payload.currentGiveaway.id} • {payload.currentGiveaway.prizes.length} Prize Tiers Configured
          </span>
        </div>
      </footer>
    </div>
  );
}
