import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentGiveaway, fetchMyGiveawayStatus } from '../services/giveawayApi';
import { GIVEAWAY_STATUS, USER_STATES, VIEW_STATES } from '../utils/prizeHelpers';

const GiveawayContext = createContext(null);

export function GiveawayProvider({ children }) {
  const [payload, setPayload] = useState(null);
  const [userStatus, setUserStatus] = useState(null);
  const [viewState, setViewState] = useState(VIEW_STATES.LOADING);
  const [userState, setUserState] = useState(USER_STATES.LOGGED_IN_NOT_JOINED);
  const [notifySubscribed, setNotifySubscribed] = useState(false);

  const loadData = useCallback(async () => {
    setViewState(VIEW_STATES.LOADING);
    try {
      const [giveawayRes, statusRes] = await Promise.all([
        fetchCurrentGiveaway(),
        fetchMyGiveawayStatus(),
      ]);
      setPayload(giveawayRes);
      setUserStatus(statusRes);
      setViewState(VIEW_STATES.READY);
    } catch {
      setViewState(VIEW_STATES.ERROR);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setGiveawayStatus = useCallback((nextStatus) => {
    setPayload((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        currentGiveaway: {
          ...prev.currentGiveaway,
          status: nextStatus,
        },
      };
    });

    if (nextStatus === GIVEAWAY_STATUS.ENDED) {
      setUserState((prev) =>
        prev === USER_STATES.WINNER || prev === USER_STATES.NON_WINNER
          ? prev
          : USER_STATES.NON_WINNER
      );
    } else if (nextStatus === GIVEAWAY_STATUS.ACTIVE) {
      setUserState((prev) =>
        prev === USER_STATES.WINNER || prev === USER_STATES.NON_WINNER
          ? USER_STATES.LOGGED_IN_NOT_JOINED
          : prev
      );
    }
  }, []);

  const handleCountdownExpire = useCallback(() => {
    setGiveawayStatus(GIVEAWAY_STATUS.ENDED);
  }, [setGiveawayStatus]);

  const applyDemoUserState = useCallback((nextUserState) => {
    setUserState(nextUserState);
    setUserStatus((prev) => {
      if (!prev) return prev;
      const isVisitor = nextUserState === USER_STATES.VISITOR;
      const isParticipant =
        nextUserState === USER_STATES.PARTICIPANT ||
        nextUserState === USER_STATES.WINNER ||
        nextUserState === USER_STATES.NON_WINNER;

      return {
        ...prev,
        isLoggedIn: !isVisitor,
        entriesCount: isVisitor ? 0 : isParticipant ? 24 : 8,
      };
    });

    if (nextUserState === USER_STATES.WINNER || nextUserState === USER_STATES.NON_WINNER) {
      setPayload((prev) =>
        prev
          ? {
              ...prev,
              currentGiveaway: {
                ...prev.currentGiveaway,
                status: GIVEAWAY_STATUS.ENDED,
              },
            }
          : prev
      );
    }
  }, []);

  const setBalancePreset = useCallback((preset) => {
    setUserStatus((prev) => {
      if (!prev) return prev;
      if (preset === 'low') {
        return {
          ...prev,
          balances: { VEs: 120, SVEs: 250, Tokens: 900 },
        };
      }
      return {
        ...prev,
        balances: { VEs: 850, SVEs: 1200, Tokens: 3500 },
      };
    });
  }, []);

  const toggleNotifyMe = useCallback(() => {
    setNotifySubscribed((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      payload,
      userStatus,
      viewState,
      userState,
      notifySubscribed,
      setViewState,
      setGiveawayStatus,
      applyDemoUserState,
      setBalancePreset,
      handleCountdownExpire,
      toggleNotifyMe,
      retryLoad: loadData,
    }),
    [
      payload,
      userStatus,
      viewState,
      userState,
      notifySubscribed,
      setGiveawayStatus,
      applyDemoUserState,
      setBalancePreset,
      handleCountdownExpire,
      toggleNotifyMe,
      loadData,
    ]
  );

  return <GiveawayContext.Provider value={value}>{children}</GiveawayContext.Provider>;
}

export function useGiveaway() {
  const ctx = useContext(GiveawayContext);
  if (!ctx) {
    throw new Error('useGiveaway must be used inside GiveawayProvider');
  }
  return ctx;
}
