import { useState } from 'react';
import { RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useGiveaway } from '../../context/GiveawayContext';
import {
  CLAIM_STATUS,
  GIVEAWAY_STATUS,
  PRIZE_TYPES,
  USER_STATES,
  VIEW_STATES,
} from '../../utils/prizeHelpers';
import styles from './DemoStateSwitcher.module.css';

export default function DemoStateSwitcher() {
  const [open, setOpen] = useState(false);
  const {
    dataSourceMode,
    payload,
    userStatus,
    viewState,
    userState,
    claimStatus,
    winnerPrizeMode,
    emptyPreviousWinners,
    setDataSourceMode,
    setViewState,
    setGiveawayStatus,
    applyDemoUserState,
    setBalancePreset,
    setClaimStatus,
    setWinnerPrizeMode,
    setEmptyPreviousWinners,
    simulateNewGiveawayCycle,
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
            <strong>State &amp; Mode Switcher</strong>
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
            <span className={styles.groupLabel}>Data Source (Live vs Mock)</span>
            <div className={styles.btnGrid}>
              <button
                type="button"
                className={`${styles.chipBtn} ${dataSourceMode === 'demo' ? styles.chipActive : ''}`}
                onClick={() => setDataSourceMode('demo')}
              >
                Demo Mock
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${dataSourceMode === 'backend' ? styles.chipActive : ''}`}
                onClick={() => setDataSourceMode('backend')}
              >
                Live Backend API
              </button>
            </div>
          </div>

          {dataSourceMode === 'backend' ? (
            <div className={styles.group}>
              <span className={styles.groupLabel}>Live Backend Active</span>
              <p className="mb-0" style={{ fontSize: '0.76rem', color: '#cbd5e1', lineHeight: 1.45 }}>
                Mock state overrides are disabled while Live Backend API is active. Use Login, Join,
                and Admin endpoints directly, or switch to Demo Mock above to preview offline presets.
              </p>
            </div>
          ) : (
            <>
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

          {userState === USER_STATES.WINNER && (
            <>
              <div className={styles.group}>
                <span className={styles.groupLabel}>Winner Modal Type</span>
                <div className={styles.btnGrid}>
                  <button
                    type="button"
                    className={`${styles.chipBtn} ${
                      winnerPrizeMode === PRIZE_TYPES.PHYSICAL ? styles.chipActive : ''
                    }`}
                    onClick={() => setWinnerPrizeMode(PRIZE_TYPES.PHYSICAL)}
                  >
                    Physical (Watch)
                  </button>
                  <button
                    type="button"
                    className={`${styles.chipBtn} ${
                      winnerPrizeMode === PRIZE_TYPES.GIFT_CARD ? styles.chipActive : ''
                    }`}
                    onClick={() => setWinnerPrizeMode(PRIZE_TYPES.GIFT_CARD)}
                  >
                    Gift Card (Amazon)
                  </button>
                </div>
              </div>

              <div className={styles.group}>
                <span className={styles.groupLabel}>Claim Status</span>
                <div className={styles.btnGrid}>
                  {[
                    { key: CLAIM_STATUS.NOT_SUBMITTED, label: 'Not Submitted' },
                    { key: CLAIM_STATUS.SUBMITTED, label: 'Submitted' },
                    { key: CLAIM_STATUS.PROCESSING, label: 'Processing' },
                    { key: CLAIM_STATUS.COMPLETED, label: 'Completed' },
                    { key: CLAIM_STATUS.EXPIRED, label: 'Expired' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`${styles.chipBtn} ${
                        claimStatus === item.key ? styles.chipActive : ''
                      }`}
                      onClick={() => setClaimStatus(item.key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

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
            <span className={styles.groupLabel}>UI Fetch &amp; History States</span>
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
              <button
                type="button"
                className={`${styles.chipBtn} ${emptyPreviousWinners ? styles.chipActive : ''}`}
                onClick={() => setEmptyPreviousWinners((p) => !p)}
              >
                {emptyPreviousWinners ? 'Empty Prev ✓' : 'Empty Prev'}
              </button>
            </div>
          </div>

          <div className={styles.group}>
            <button
              type="button"
              className={`${styles.chipBtn} w-100 d-inline-flex align-items-center justify-content-center gap-1`}
              onClick={simulateNewGiveawayCycle}
            >
              <RefreshCw size={12} aria-hidden="true" />
              <span>Simulate New Giveaway Cycle</span>
            </button>
          </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
