import React, { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_ATTEMPT_HISTORY,
  INITIAL_USER_STATE,
  PLAYABLE_CASES,
  appendAttemptRecord,
  getPercentileForElo,
  mapEmailToCampus,
  type AttemptRecord,
  type DifficultyMode,
  type LeaderboardTab,
  type ShareOutcome,
  type UserState,
  type ViewName,
} from './data/caseData';
import {
  assignTwinId,
  generateSessionSeed,
  getEffectiveTwinSeed,
} from './utils/numericTwin';
import { parseRoute, routeToPath, type AgeBand } from './utils/validation';
import { CampusIndexView } from './components/CampusIndexView';
import { CasePlayerView } from './components/CasePlayerView';
import { DashboardView } from './components/DashboardView';
import { LandingView } from './components/LandingView';
import { ProfileView } from './components/ProfileView';
import { ShareCardStudioView } from './components/ShareCardStudioView';
import { TrackDetailView } from './components/TrackDetailView';

const STORAGE_KEY = 'casequest_v2_state';

function loadUserState(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...INITIAL_USER_STATE,
        sessionSeed: generateSessionSeed(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      ...INITIAL_USER_STATE,
      ...parsed,
      sessionSeed:
        typeof parsed.sessionSeed === 'string' && parsed.sessionSeed.trim()
          ? parsed.sessionSeed
          : generateSessionSeed(),
      defaultMode:
        parsed.defaultMode === 'partner' || parsed.defaultMode === 'guided'
          ? parsed.defaultMode
          : INITIAL_USER_STATE.defaultMode,
      trackProgress: {
        ...INITIAL_USER_STATE.trackProgress,
        ...(parsed.trackProgress ?? {}),
      },
      scratchNotes: parsed.scratchNotes ?? {},
      completedStages: Array.isArray(parsed.completedStages)
        ? parsed.completedStages
        : INITIAL_USER_STATE.completedStages,
      attemptHistory: Array.isArray(parsed.attemptHistory)
        ? parsed.attemptHistory
        : INITIAL_ATTEMPT_HISTORY,
    };
  } catch {
    return {
      ...INITIAL_USER_STATE,
      sessionSeed: generateSessionSeed(),
    };
  }
}

function getInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' && window.location.pathname === '/') {
    return parseRoute('/today');
  }
  return parseRoute(window.location.pathname);
}

export default function App() {
  const initialRoute = getInitialRoute();

  const [user, setUser] = useState<UserState>(() => loadUserState());
  const [view, setView] = useState<ViewName>(initialRoute.view);
  const [dashboardTab, setDashboardTab] = useState<'today' | 'tracks'>(initialRoute.dashboardTab);
  const [leaderboardTab, setLeaderboardTab] = useState<LeaderboardTab>(initialRoute.leaderboardTab);
  const [mode, setMode] = useState<DifficultyMode>(() => user.defaultMode);
  const [activeCaseId, setActiveCaseId] = useState<string>(initialRoute.caseId);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(initialRoute.stageIndex);
  const [activeTrackId, setActiveTrackId] = useState<string>(initialRoute.trackId);
  const [shareOutcome, setShareOutcome] = useState<ShareOutcome>('caught');
  const [previousView, setPreviousView] = useState<ViewName>('dashboard');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }, [user]);

  // Sync browser back/forward button transitions cleanly
  useEffect(() => {
    function handlePopState() {
      const parsed = parseRoute(window.location.pathname);
      setView(parsed.view);
      setDashboardTab(parsed.dashboardTab);
      setLeaderboardTab(parsed.leaderboardTab);
      setActiveCaseId(parsed.caseId);
      setActiveStageIndex(parsed.stageIndex);
      setActiveTrackId(parsed.trackId);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncUrl = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  }, []);

  const handleNavigate = useCallback(
    (nextView: ViewName, target?: string) => {
      syncUrl(routeToPath(nextView, target));

      if (nextView === 'dashboard') {
        setDashboardTab(target === 'foundation-tracks' ? 'tracks' : 'today');
        setView('dashboard');
        window.setTimeout(() => {
          if (target === 'foundation-tracks') {
            document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0 });
          }
        }, 60);
        return;
      }

      if (nextView === 'track') {
        setActiveTrackId(target ?? 'track-01');
        setDashboardTab('tracks');
        setView('track');
        window.scrollTo({ top: 0 });
        return;
      }

      if (nextView === 'profile') {
        setView('profile');
        window.scrollTo({ top: 0 });
        return;
      }

      if (nextView === 'campus') {
        setLeaderboardTab(target === 'individual' ? 'individual' : 'campus');
        setView('campus');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (nextView === 'player') {
        setActiveCaseId(target ?? 'drop-14');
        setActiveStageIndex(target === 'drop-14' || !target ? 1 : 0);
        setView('player');
        window.scrollTo({ top: 0 });
        return;
      }

      if (nextView === 'share') {
        setPreviousView(view === 'share' ? 'dashboard' : view);
        setView('share');
        window.scrollTo({ top: 0 });
        return;
      }

      setView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [view, syncUrl]
  );

  const handleCompleteGate = useCallback(
    ({
      email,
      ageBand,
      guardianEmail,
    }: {
      email: string;
      ageBand: AgeBand;
      guardianEmail?: string;
    }) => {
      const campus = mapEmailToCampus(email);
      setUser((prev) => ({
        ...prev,
        email,
        campus,
        dpdpVerified: true,
        ageBand,
        guardianEmail,
      }));
      handleNavigate('dashboard', 'today-drop');
    },
    [handleNavigate]
  );

  const handleOpenCase = useCallback(
    (caseId: string, stageIndex = 0) => {
      setActiveCaseId(caseId);
      setActiveStageIndex(stageIndex);
      syncUrl(routeToPath('player', caseId));
      setView('player');
      window.scrollTo({ top: 0 });
    },
    [syncUrl]
  );

  const handleRecordAnswer = useCallback(
    ({
      caseId,
      stageIndex,
      eloDelta,
      outcome,
      isFinalStage,
    }: {
      caseId: string;
      stageIndex: number;
      eloDelta: number;
      outcome: ShareOutcome;
      isFinalStage: boolean;
    }) => {
      const stageToken = `${caseId}-s${stageIndex + 1}`;
      setShareOutcome(outcome);
      setUser((prev) => {
        const nextElo = Math.max(1000, prev.elo + eloDelta);
        const alreadyDone = prev.completedStages.includes(stageToken);
        const nextStages = alreadyDone
          ? prev.completedStages
          : [...prev.completedStages, stageToken];

        const nextTrackProgress = { ...prev.trackProgress };
        if (!alreadyDone) {
          if (caseId === 'drop-14' && isFinalStage) {
            nextTrackProgress['track-01'] = Math.min(6, (nextTrackProgress['track-01'] ?? 3) + 1);
          } else if (caseId === 'track-market-entry') {
            nextTrackProgress['track-02'] = Math.min(6, (nextTrackProgress['track-02'] ?? 2) + 1);
          } else if (caseId === 'track-guesstimates') {
            nextTrackProgress['track-03'] = Math.min(6, (nextTrackProgress['track-03'] ?? 4) + 1);
          } else if (caseId === 'track-pricing') {
            nextTrackProgress['track-04'] = Math.min(6, (nextTrackProgress['track-04'] ?? 1) + 1);
          }
        }

        const completedDropToday =
          prev.completedDropToday || (caseId === 'drop-14' && isFinalStage);
        const nextStreak =
          !prev.completedDropToday && completedDropToday
            ? prev.streakDays + 1
            : prev.streakDays;

        const nextRank = Math.max(
          1,
          Math.min(1200, prev.cohortRank - Math.round(eloDelta * 1.4))
        );

        const caseItem = PLAYABLE_CASES[caseId] ?? PLAYABLE_CASES['drop-14'];
        const stageItem = caseItem.stages[stageIndex] ?? caseItem.stages[0];
        const twinId = assignTwinId(getEffectiveTwinSeed(prev), caseItem.id);
        const attemptRecord: AttemptRecord = {
          id: `att-${Date.now()}-${caseItem.id}-s${stageIndex + 1}`,
          caseId: caseItem.id,
          caseCode: caseItem.code,
          caseTitle: caseItem.title,
          stageIndex,
          stageTag: stageItem.stageTag,
          kind: caseItem.kind === 'sharpener' ? '2-MIN' : 'FLAGSHIP',
          mode,
          twinId,
          outcome,
          eloDelta,
          timestamp: new Date().toISOString(),
        };

        return {
          ...prev,
          elo: nextElo,
          percentileTop: getPercentileForElo(nextElo),
          cohortRank: nextRank,
          completedDropToday,
          streakDays: nextStreak,
          completedStages: nextStages,
          attemptHistory: appendAttemptRecord(prev.attemptHistory, attemptRecord),
          lastOutcome: outcome,
          lastCaseId: caseId,
          lastStageIndex: stageIndex,
          trackProgress: nextTrackProgress,
        };
      });
    },
    [mode]
  );

  const handleOpenShare = useCallback(
    (caseId: string, stageIndex: number, outcome: ShareOutcome) => {
      setActiveCaseId(caseId);
      setActiveStageIndex(stageIndex);
      setShareOutcome(outcome);
      setPreviousView(view === 'share' ? 'dashboard' : view);
      syncUrl(routeToPath('share'));
      setView('share');
      window.scrollTo({ top: 0 });
    },
    [view, syncUrl]
  );

  const handleSaveNote = useCallback((noteKey: string, note: string) => {
    setUser((prev) => ({
      ...prev,
      scratchNotes: {
        ...prev.scratchNotes,
        [noteKey]: note,
      },
    }));
  }, []);

  const handleUpdateDefaultMode = useCallback((nextMode: DifficultyMode) => {
    setMode(nextMode);
    setUser((prev) => ({
      ...prev,
      defaultMode: nextMode,
    }));
  }, []);

  const handleResetDemoProgress = useCallback(() => {
    setUser((prev) => ({
      ...prev,
      elo: INITIAL_USER_STATE.elo,
      streakDays: INITIAL_USER_STATE.streakDays,
      cohortRank: INITIAL_USER_STATE.cohortRank,
      percentileTop: INITIAL_USER_STATE.percentileTop,
      completedDropToday: false,
      completedStages: [],
      attemptHistory: [],
      lastOutcome: INITIAL_USER_STATE.lastOutcome,
      lastCaseId: INITIAL_USER_STATE.lastCaseId,
      lastStageIndex: INITIAL_USER_STATE.lastStageIndex,
      trackProgress: { ...INITIAL_USER_STATE.trackProgress },
      scratchNotes: {},
    }));
  }, []);

  const handleSignOut = useCallback(() => {
    setUser((prev) => ({
      ...prev,
      email: '',
      dpdpVerified: false,
      ageBand: undefined,
      guardianEmail: undefined,
    }));
    handleNavigate('landing');
  }, [handleNavigate]);

  if (view === 'landing') {
    return (
      <LandingView
        user={user}
        onNavigate={handleNavigate}
        onCompleteGate={handleCompleteGate}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <DashboardView
        user={user}
        mode={mode}
        activeNavTab={dashboardTab}
        onModeChange={setMode}
        onNavigate={handleNavigate}
        onOpenCase={handleOpenCase}
      />
    );
  }

  if (view === 'track') {
    return (
      <TrackDetailView
        trackId={activeTrackId}
        user={user}
        onNavigate={handleNavigate}
        onOpenCase={handleOpenCase}
      />
    );
  }

  if (view === 'profile') {
    return (
      <ProfileView
        user={user}
        mode={mode}
        onUpdateDefaultMode={handleUpdateDefaultMode}
        onResetDemoProgress={handleResetDemoProgress}
        onSignOut={handleSignOut}
        onNavigate={handleNavigate}
        onOpenShare={handleOpenShare}
      />
    );
  }

  if (view === 'player') {
    return (
      <CasePlayerView
        caseId={activeCaseId}
        initialStageIndex={activeStageIndex}
        mode={mode}
        user={user}
        onModeChange={setMode}
        onExit={() => handleNavigate('dashboard', 'today-drop')}
        onRecordAnswer={handleRecordAnswer}
        onOpenShare={handleOpenShare}
        onSaveNote={handleSaveNote}
      />
    );
  }

  if (view === 'campus') {
    return (
      <CampusIndexView
        user={user}
        activeTab={leaderboardTab}
        onTabChange={(tab) => {
          setLeaderboardTab(tab);
          syncUrl(routeToPath('campus', tab === 'individual' ? 'individual' : undefined));
        }}
        onNavigate={handleNavigate}
      />
    );
  }

  return (
    <ShareCardStudioView
      user={user}
      caseId={activeCaseId}
      stageIndex={activeStageIndex}
      initialOutcome={shareOutcome}
      onBack={() => {
        const dest = previousView === 'share' ? 'dashboard' : previousView;
        if (dest === 'dashboard') {
          handleNavigate('dashboard', 'today-drop');
        } else if (dest === 'track') {
          handleNavigate('track', activeTrackId);
        } else if (dest === 'player') {
          handleOpenCase(activeCaseId, activeStageIndex);
        } else {
          handleNavigate(dest);
        }
      }}
    />
  );
}
