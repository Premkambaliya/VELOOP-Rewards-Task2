import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentGiveaway,
  fetchMyGiveawayStatus,
  joinGiveawayBackend,
  loginBackendUser,
  logoutBackendUser,
  registerBackendUser,
  submitPrizeClaimBackend,
} from '../services/giveawayApi';
import {
  CLAIM_STATUS,
  GIVEAWAY_STATUS,
  PRIZE_TYPES,
  USER_STATES,
  VIEW_STATES,
  checkBalanceEligibility,
} from '../utils/prizeHelpers';

const GiveawayContext = createContext(null);
const INITIAL_DATA_SOURCE = import.meta.env.VITE_USE_BACKEND === 'true' ? 'backend' : 'demo';

export function GiveawayProvider({ children }) {
  const [dataSourceMode, setDataSourceMode] = useState(INITIAL_DATA_SOURCE);
  const [payload, setPayload] = useState(null);
  const [userStatus, setUserStatus] = useState(null);
  const [viewState, setViewState] = useState(VIEW_STATES.LOADING);
  const [userState, setUserState] = useState(USER_STATES.LOGGED_IN_NOT_JOINED);
  const [notifySubscribed, setNotifySubscribed] = useState(false);

  // Phase 4 & 7: Winner, Claim & Lifecycle States
  const [claimStatus, setClaimStatus] = useState(CLAIM_STATUS.NOT_SUBMITTED);
  const [winnerPrizeMode, setWinnerPrizeMode] = useState(PRIZE_TYPES.PHYSICAL);
  const [emptyPreviousWinners, setEmptyPreviousWinners] = useState(false);
  const [activeWinnersTab, setActiveWinnersTab] = useState('winners');

  const loadData = useCallback(
    async (mode = dataSourceMode) => {
      setViewState(VIEW_STATES.LOADING);
      try {
        const giveawayRes = await fetchCurrentGiveaway(mode);
        const giveawayId = giveawayRes?.currentGiveaway?.id || 'GW-2026-08';
        const statusRes = await fetchMyGiveawayStatus(giveawayId, mode);

        setPayload(giveawayRes);
        setUserStatus(statusRes);
        if (mode === 'backend') {
          if (!statusRes.isLoggedIn) {
            setUserState(USER_STATES.VISITOR);
          } else if (statusRes.isWinner) {
            setUserState(USER_STATES.WINNER);
            setClaimStatus(statusRes.claimStatus || CLAIM_STATUS.NOT_SUBMITTED);
          } else if (statusRes.participatingGiveawayIds?.length > 0) {
            setUserState(USER_STATES.PARTICIPANT);
          } else {
            setUserState(USER_STATES.LOGGED_IN_NOT_JOINED);
          }
        }
        setViewState(giveawayRes?.currentGiveaway ? VIEW_STATES.READY : VIEW_STATES.EMPTY);
      } catch {
        // Strict Section 60 rule: never silently fall back to fake stats on backend API error
        setPayload(null);
        setViewState(VIEW_STATES.ERROR);
      }
    },
    [dataSourceMode]
  );

  useEffect(() => {
    loadData(dataSourceMode);
  }, [dataSourceMode, loadData]);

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
      setActiveWinnersTab('winners');
    } else if (nextStatus === GIVEAWAY_STATUS.ACTIVE) {
      setUserState((prev) =>
        prev === USER_STATES.WINNER || prev === USER_STATES.NON_WINNER
          ? USER_STATES.LOGGED_IN_NOT_JOINED
          : prev
      );
    }
  }, []);

  const handleCountdownExpire = useCallback(() => {
    if (dataSourceMode === 'backend') {
      loadData('backend');
      return;
    }
    setGiveawayStatus(GIVEAWAY_STATUS.ENDED);
  }, [dataSourceMode, loadData, setGiveawayStatus]);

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
        entriesCount: isVisitor ? 0 : isParticipant ? Math.max(prev.entriesCount, 24) : 8,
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
      setActiveWinnersTab('winners');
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

  const loginDemoUser = useCallback(
    async (customName, credentials) => {
      if (dataSourceMode === 'backend' && credentials?.email && credentials?.password) {
        const user = await loginBackendUser(credentials.email, credentials.password);
        await loadData('backend');
        return user;
      }

      setUserState(USER_STATES.LOGGED_IN_NOT_JOINED);
      setUserStatus((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          isLoggedIn: true,
          displayName: customName?.trim() || prev.displayName,
          entriesCount: prev.entriesCount > 0 ? prev.entriesCount : 8,
        };
      });
      return null;
    },
    [dataSourceMode, loadData]
  );

  const registerUser = useCallback(
    async ({ displayName, email, password }) => {
      if (dataSourceMode === 'backend') {
        const user = await registerBackendUser(displayName, email, password);
        await loadData('backend');
        return user;
      }
      return loginDemoUser(displayName);
    },
    [dataSourceMode, loadData, loginDemoUser]
  );

  const logoutUser = useCallback(() => {
    if (dataSourceMode === 'backend') {
      logoutBackendUser();
      loadData('backend');
      return;
    }
    applyDemoUserState(USER_STATES.VISITOR);
  }, [dataSourceMode, loadData, applyDemoUserState]);

  const joinPrizeGiveaway = useCallback(
    async (prize) => {
      if (!prize || !payload?.currentGiveaway || !userStatus) {
        return { ok: false, code: 'GIVEAWAY_NOT_FOUND', message: 'Giveaway data unavailable.' };
      }

      if (!userStatus.isLoggedIn || userState === USER_STATES.VISITOR) {
        return { ok: false, code: 'LOGIN_REQUIRED', message: 'Please login to participate.' };
      }

      if (dataSourceMode === 'backend') {
        try {
          const res = await joinGiveawayBackend({
            giveawayId: payload.currentGiveaway.id,
            prizeId: prize.id,
            prizeSlug: prize.slug,
          });
          await loadData('backend');
          return {
            ok: true,
            deductedAmount: res.entryAmount,
            currency: res.entryCurrency,
            balanceAfter: res.balanceAfter,
            transactionId: res.transactionId,
          };
        } catch (err) {
          return {
            ok: false,
            code: err?.code || 'API_ERROR',
            message: err?.message || 'Unable to complete participation.',
          };
        }
      }

      if (payload.currentGiveaway.status !== GIVEAWAY_STATUS.ACTIVE) {
        return { ok: false, code: 'GIVEAWAY_ENDED', message: 'This giveaway is not currently active.' };
      }

      if (userStatus.participatingPrizeIds?.includes(prize.id)) {
        return {
          ok: false,
          code: 'ALREADY_PARTICIPATING',
          message: "You're already participating in this giveaway.",
        };
      }

      const balanceCheck = checkBalanceEligibility(userStatus.balances, prize);
      if (!balanceCheck.isSufficient) {
        return {
          ok: false,
          code: 'INSUFFICIENT_BALANCE',
          message: `You need ${balanceCheck.deficit} more ${balanceCheck.currency} to participate.`,
        };
      }

      await new Promise((resolve) => setTimeout(resolve, 650));

      const nextBalance = balanceCheck.available - balanceCheck.required;

      setUserStatus((prev) => ({
        ...prev,
        balances: {
          ...prev.balances,
          [balanceCheck.currency]: nextBalance,
        },
        entriesCount: (prev.entriesCount || 0) + 1,
        participatingGiveawayIds: prev.participatingGiveawayIds.includes(payload.currentGiveaway.id)
          ? prev.participatingGiveawayIds
          : [...prev.participatingGiveawayIds, payload.currentGiveaway.id],
        participatingPrizeIds: [...(prev.participatingPrizeIds || []), prize.id],
      }));

      setUserState(USER_STATES.PARTICIPANT);

      setPayload((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          stats: {
            ...prev.stats,
            totalParticipants: prev.stats.totalParticipants + 1,
          },
          currentGiveaway: {
            ...prev.currentGiveaway,
            participants: prev.currentGiveaway.participants + 1,
            prizes: prev.currentGiveaway.prizes.map((p) =>
              p.id === prize.id ? { ...p, participants: p.participants + 1 } : p
            ),
          },
        };
      });

      return {
        ok: true,
        deductedAmount: balanceCheck.required,
        currency: balanceCheck.currency,
        balanceAfter: nextBalance,
      };
    },
    [dataSourceMode, payload, userStatus, userState, loadData]
  );

  /**
   * Winner Claim Submission (live backend POST /claim when backend mode is active)
   */
  const submitWinnerClaim = useCallback(
    async (winnerRecord, formValues) => {
      if (userState !== USER_STATES.WINNER || !winnerRecord) {
        return { ok: false, message: 'Only verified winners can submit a prize claim.' };
      }
      if (claimStatus === CLAIM_STATUS.EXPIRED) {
        return { ok: false, message: 'Claim window has expired.' };
      }

      if (dataSourceMode === 'backend') {
        try {
          const res = await submitPrizeClaimBackend({
            giveawayId: winnerRecord.giveawayId || payload?.currentGiveaway?.id,
            formValues,
          });
          setClaimStatus(res.status || CLAIM_STATUS.SUBMITTED);
          return {
            ok: true,
            submittedAt: res.submittedAt,
            prizeName: res.prizeName,
            claimId: res.claimId,
          };
        } catch (err) {
          return {
            ok: false,
            message: err?.message || 'Unable to submit prize claim.',
          };
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 700));
      setClaimStatus(CLAIM_STATUS.SUBMITTED);

      return {
        ok: true,
        submittedAt: new Date().toISOString(),
        prizeName: winnerRecord.prizeName,
        deliveryTarget:
          winnerRecord.prizeType === PRIZE_TYPES.PHYSICAL
            ? `${formValues.city}, ${formValues.state}`
            : formValues.email,
      };
    },
    [dataSourceMode, payload, userState, claimStatus]
  );

  const simulateNewGiveawayCycle = useCallback(() => {
    const newEnd = new Date(
      Date.now() + ((14 * 24 + 6) * 60 + 30) * 60 * 1000
    ).toISOString();

    setPayload((prev) => {
      if (!prev) return prev;
      const archivedEntries = (prev.endedWinners || []).slice(0, 4).map((w, idx) => ({
        id: `ARCH-${Date.now()}-${idx}`,
        giveawayId: prev.currentGiveaway.id,
        giveawayName: prev.currentGiveaway.title,
        maskedUserId: w.maskedUserId,
        prizeName: w.prizeName,
        prizeCategory: w.prizeCategory,
        date: w.date,
        status: 'Winner Finalized',
      }));

      return {
        ...prev,
        currentGiveaway: {
          ...prev.currentGiveaway,
          id: 'GW-2026-09',
          title: 'Autumn Rewards Giveaway',
          status: GIVEAWAY_STATUS.ACTIVE,
          startDate: new Date().toISOString(),
          endDate: newEnd,
        },
        previousWinners: [...archivedEntries, ...(prev.previousWinners || [])],
      };
    });

    setEmptyPreviousWinners(false);
    setClaimStatus(CLAIM_STATUS.NOT_SUBMITTED);
    setUserState(USER_STATES.LOGGED_IN_NOT_JOINED);
    setUserStatus((prev) =>
      prev ? { ...prev, participatingPrizeIds: [], participatingGiveawayIds: [] } : prev
    );
    setActiveWinnersTab('previous');
  }, []);

  const matchedWinner = useMemo(() => {
    if (dataSourceMode === 'backend') {
      return userStatus?.isWinner ? userStatus.matchedWinner : null;
    }

    if (
      userState !== USER_STATES.WINNER ||
      payload?.currentGiveaway?.status !== GIVEAWAY_STATUS.ENDED
    ) {
      return null;
    }

    const activeMatchId =
      winnerPrizeMode === PRIZE_TYPES.GIFT_CARD
        ? 'VE10025_GC'
        : userStatus?.currentUserId || 'VE10025';

    return (payload?.endedWinners || []).find((w) => w.userId === activeMatchId) || null;
  }, [dataSourceMode, userState, payload, winnerPrizeMode, userStatus]);

  const value = useMemo(
    () => ({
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
      setDataSourceMode,
      setViewState,
      setGiveawayStatus,
      applyDemoUserState,
      setBalancePreset,
      handleCountdownExpire,
      toggleNotifyMe,
      loginDemoUser,
      registerUser,
      logoutUser,
      joinPrizeGiveaway,
      setClaimStatus,
      setWinnerPrizeMode,
      setEmptyPreviousWinners,
      setActiveWinnersTab,
      submitWinnerClaim,
      simulateNewGiveawayCycle,
      retryLoad: () => loadData(dataSourceMode),
    }),
    [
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
      setGiveawayStatus,
      applyDemoUserState,
      setBalancePreset,
      handleCountdownExpire,
      toggleNotifyMe,
      loginDemoUser,
      registerUser,
      logoutUser,
      joinPrizeGiveaway,
      submitWinnerClaim,
      simulateNewGiveawayCycle,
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
