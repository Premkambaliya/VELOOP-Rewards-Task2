import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useGiveaway } from '../../context/GiveawayContext';
import { GIVEAWAY_STATUS, USER_STATES, VIEW_STATES } from '../../utils/prizeHelpers';
import styles from './DemoStateSwitcher.module.css';

export default function DemoStateSwitcher() {
  const [open, setOpen] = useState(false);
  const {
    payload,
    userStatus,
    viewState,
    userState,
    setViewState,
    setGiveawayStatus,
    applyDemoUserState,
    setBalancePreset,
  } = useGiveaway();

  const currentStatus = payload?.currentGiveaway?.status || GIVEAWAY_STATUS.ACTIVE;
  const isLowBalance = (userStatus?.balances?.VEs || 0) < 250;

  return (
    <aside className={styles.dock} aria-label="Demo State Switcher">
      {!open ? (
        <button
          type="button"
          className={styles.triggerBtn}
          onClick={() => setOpen(true)}
          aria-expanded="false"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span>Demo States</span>
        </button>
      ) : (
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <strong>Demo State Switcher</strong>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="Close demo state switcher"
            >
              <X size={16} />
            </button>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>Giveaway Status</span>
            <div className={styles.btnGrid}>
              {[GIVEAWAY_STATUS.ACTIVE, GIVEAWAY_STATUS.ENDED, GIVEAWAY_STATUS.UPCOMING].map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    className={`${styles.chipBtn} ${
                      currentStatus === status && viewState === VIEW_STATES.READY
                        ? styles.chipActive
                        : ''
                    }`}
                    onClick={() => {
                      setViewState(VIEW_STATES.READY);
                      setGiveawayStatus(status);
                    }}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>User State (7 States)</span>
            <div className={styles.btnGrid}>
              {[
                { key: USER_STATES.VISITOR, label: 'Visitor' },
                { key: USER_STATES.LOGGED_IN_NOT_JOINED, label: 'Not Joined' },
                { key: USER_STATES.PARTICIPANT, label: 'Participant' },
                { key: USER_STATES.WINNER, label: 'Winner' },
                { key: USER_STATES.NON_WINNER, label: 'Non-Winner' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`${styles.chipBtn} ${
                    userState === item.key ? styles.chipActive : ''
                  }`}
                  onClick={() => {
                    setViewState(VIEW_STATES.READY);
                    applyDemoUserState(item.key);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>Wallet Balance Preset</span>
            <div className={styles.btnGrid}>
              <button
                type="button"
                className={`${styles.chipBtn} ${!isLowBalance ? styles.chipActive : ''}`}
                onClick={() => setBalancePreset('sufficient')}
              >
                Sufficient (850 VEs)
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${isLowBalance ? styles.chipActive : ''}`}
                onClick={() => setBalancePreset('low')}
              >
                Low (120 VEs)
              </button>
            </div>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>UI Fetch State</span>
            <div className={styles.btnGrid}>
              {[
                { key: VIEW_STATES.READY, label: 'Ready' },
                { key: VIEW_STATES.LOADING, label: 'Loading' },
                { key: VIEW_STATES.EMPTY, label: 'Empty' },
                { key: VIEW_STATES.ERROR, label: 'Error' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`${styles.chipBtn} ${
                    viewState === item.key ? styles.chipActive : ''
                  }`}
                  onClick={() => setViewState(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
