import React, { useEffect, useState } from 'react';
import {
  CAMPUS_STANDINGS,
  FOUNDATION_TRACKS,
  WEEKLY_RHYTHM,
  getPercentileForElo,
  getTierForElo,
  type DifficultyMode,
  type UserState,
  type ViewName,
} from '../data/caseData';
import { MobileBottomNav, PercentileRing, RollText, WorkspaceHeader } from './Primitives';

interface DashboardViewProps {
  user: UserState;
  mode: DifficultyMode;
  activeNavTab: 'today' | 'tracks';
  onModeChange: (mode: DifficultyMode) => void;
  onNavigate: (view: ViewName, target?: string) => void;
  onOpenCase: (caseId: string, stageIndex?: number) => void;
}

function formatClock(totalSeconds: number): string {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function DashboardView({
  user,
  mode,
  activeNavTab,
  onModeChange,
  onNavigate,
  onOpenCase,
}: DashboardViewProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(4 * 3600 + 18 * 60 + 22);
  const [lockedDayNotice, setLockedDayNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const tierInfo = getTierForElo(user.elo);
  const percentileTop = getPercentileForElo(user.elo);
  const isPartner = mode === 'partner';

  const userCampusStanding =
    CAMPUS_STANDINGS.find((c) => c.name === user.campus) ?? CAMPUS_STANDINGS[1];

  return (
    <div id="top" className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      <WorkspaceHeader
        activeTab={activeNavTab}
        elo={user.elo}
        tierName={tierInfo.current.name}
        onNavigate={onNavigate}
      />

      {/* Full-Width Hairline-Divided Telemetry Command Strip */}
      <section id="telemetry-strip" className="w-full bg-obsidian border-b border-obsidian-rule">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12 md:divide-x divide-y md:divide-y-0 divide-obsidian-rule">
          {/* Slot 1: Rank & Goal-Gradient Bar (5 cols) */}
          <div
            data-testid="telemetry-left"
            className="md:col-span-5 px-4 md:px-8 xl:px-12 py-3.5 md:py-5 flex flex-col justify-center gap-2 md:gap-2.5 min-w-0"
          >
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-1 xl:gap-3 font-mono text-[11px] md:text-xs tabular-nums">
              <span
                data-testid="telemetry-elo"
                className="text-chalk font-medium tracking-[0.05em] md:tracking-[0.06em] whitespace-nowrap"
              >
                {tierInfo.current.name} · {user.elo.toLocaleString()} ELO
              </span>
              <span
                data-testid="telemetry-next-tier"
                className="text-emerald-obsidian font-medium tracking-[0.04em] whitespace-nowrap"
              >
                {tierInfo.next
                  ? `+${tierInfo.pointsToNext} ELO TO ${tierInfo.next.name}`
                  : 'PARTNER SEAL'}
              </span>
            </div>
            <div className="w-full h-[3px] bg-obsidian-rule overflow-hidden">
              <div
                className="h-full bg-emerald-obsidian transition-all duration-300"
                style={{ width: `${tierInfo.progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
              <span className="text-obsidian-muted whitespace-nowrap">
                {tierInfo.pointsInTier} / {tierInfo.tierSpan} TIER PTS
              </span>
              <span className="text-brass-obsidian tracking-[0.06em] whitespace-nowrap">
                PARTNER 2000+
              </span>
            </div>
          </div>

          {/* Slot 2 & 3: mobile 2-col row, desktop separate grid columns */}
          <div className="grid grid-cols-[1fr_auto] md:contents divide-x divide-obsidian-rule">
            {/* Slot 2: Loss-Aversion Streak & Live Reset Clock (4 cols) */}
            <div
              data-testid="telemetry-center"
              className="md:col-span-4 px-3 md:px-6 xl:px-10 py-3 md:py-5 flex items-center gap-2 md:gap-3 min-w-0"
            >
              <span
                className="w-1.5 h-1.5 md:w-2 md:h-2 bg-vermilion inline-block shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5 font-mono tabular-nums min-w-0">
                <span
                  data-testid="telemetry-streak"
                  className="text-[11px] md:text-xs font-medium text-chalk tracking-[0.04em] md:tracking-[0.06em] uppercase whitespace-nowrap"
                >
                  {String(user.streakDays).padStart(2, '0')} DAY STREAK
                </span>
                <span
                  data-testid="telemetry-reset-clock"
                  className="text-[11px] md:text-xs text-obsidian-secondary tracking-[0.03em] md:tracking-[0.04em] uppercase whitespace-nowrap"
                >
                  {formatClock(remainingSeconds)} TO 00:00 IST
                </span>
                <span className="hidden lg:inline text-[11px] text-obsidian-muted tracking-[0.04em] uppercase whitespace-nowrap">
                  {user.completedDropToday
                    ? "TODAY'S DROP SECURED · STREAK PROTECTED"
                    : "SOLVE TODAY'S DROP TO PROTECT STREAK"}
                </span>
              </div>
            </div>

            {/* Slot 3: Minimal Hairline SVG Percentile Ring (3 cols) */}
            <div
              data-testid="telemetry-right"
              className="md:col-span-3 px-3 md:px-6 xl:px-10 py-3 md:py-5 flex items-center justify-end gap-2 md:gap-4 shrink-0"
            >
              <PercentileRing
                percent={100 - percentileTop}
                sizeClass="w-8 h-8 md:w-12 md:h-12"
                radius={20}
                viewBox={48}
              />
              <div className="flex flex-col gap-0.5 font-mono tabular-nums text-right shrink-0">
                <span
                  data-testid="telemetry-percentile"
                  className="text-[11px] md:text-xs font-semibold text-emerald-obsidian tracking-[0.04em] md:tracking-[0.06em] leading-tight whitespace-nowrap"
                >
                  TOP {percentileTop}% · INDIA
                </span>
                <span
                  data-testid="telemetry-cohort-rank"
                  className="text-[11px] text-obsidian-muted leading-tight whitespace-nowrap"
                >
                  COHORT RANK #{user.cohortRank}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 pb-20 md:pb-0">
        {/* PRIMARY FOCAL DROP HERO (#0B0D10 — Von Restorff Effect) */}
        <section id="today-drop" className="w-full bg-obsidian border-b border-obsidian-rule">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-8 md:pt-20 pb-10 md:pb-20">
            {/* Editorial Stamp */}
            <div className="flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-1.5 md:gap-4 mb-5 md:mb-8">
              <div className="flex items-center gap-2 md:gap-2.5 font-mono text-[11px] md:text-xs tracking-[0.06em] uppercase tabular-nums">
                <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-vermilion inline-block" aria-hidden="true" />
                <span className="text-chalk font-medium">DROP #14 · MON FLAGSHIP CASE</span>
              </div>
              <span className="font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] text-obsidian-muted md:text-obsidian-secondary uppercase tabular-nums">
                {isPartner
                  ? '10–12 MIN · 3 STAGES · +150 ELO MAX'
                  : '10–12 MIN · 3 STAGES · +120 ELO MAX'}
              </span>
            </div>

            {/* Monumental Display Headline */}
            <h1 className="font-display uppercase tracking-[-0.04em] leading-[0.88] text-[40px] sm:text-[64px] lg:text-[92px] mb-4 md:mb-7">
              <span className="block text-obsidian-muted">QUICK-COMMERCE</span>
              <span className="block text-obsidian-secondary">DARK STORE</span>
              <span className="block text-chalk">MARGIN COLLAPSE.</span>
            </h1>

            <p className="font-body text-[15px] md:text-[17px] leading-[1.5] md:leading-[1.55] text-obsidian-secondary max-w-[60ch] mb-6 md:mb-10">
              Unit economics audit across 18 Bengaluru dark stores after rider payout inflation.
            </p>

            {/* Mode Segmented Toggle + Primary Focal CTA */}
            <div className="flex flex-col items-stretch md:items-start gap-3 md:gap-5">
              <div
                className="grid grid-cols-2 md:inline-flex"
                role="group"
                aria-label="Difficulty mode"
              >
                <button
                  type="button"
                  aria-pressed={!isPartner}
                  onClick={() => onModeChange('guided')}
                  className={`min-h-[44px] px-2 md:px-5 py-2.5 md:py-3 font-mono text-[11px] md:text-xs tracking-[0.04em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer transition-colors duration-150 whitespace-nowrap ${
                    !isPartner
                      ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                      : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                  }`}
                >
                  GUIDED MODE
                </button>
                <button
                  type="button"
                  aria-pressed={isPartner}
                  onClick={() => onModeChange('partner')}
                  className={`min-h-[44px] px-2 md:px-5 py-2.5 md:py-3 font-mono text-[11px] md:text-xs tracking-[0.04em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer transition-colors duration-150 flex items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap ${
                    isPartner
                      ? 'font-semibold bg-obsidian text-chalk border border-vermilion'
                      : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                  }`}
                >
                  {isPartner && (
                    <span className="w-1.5 h-1.5 bg-vermilion inline-block shrink-0" aria-hidden="true" />
                  )}
                  <span className="hidden md:inline">PARTNER MODE (1.25× ELO)</span>
                  <span className="md:hidden">PARTNER 1.25×</span>
                </button>
              </div>

              <p
                className={`md:hidden font-mono text-[11px] tracking-[0.04em] uppercase tabular-nums mb-1 ${
                  isPartner ? 'text-vermilion font-medium' : 'text-obsidian-secondary'
                }`}
              >
                {isPartner ? '+150 ELO MAX · COLD-CALL TIMER' : '+120 ELO MAX · SCAFFOLDED HINTS'}
              </p>

              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => onOpenCase('drop-14', 1)}
                  className="roll-link w-full md:w-auto min-h-[52px] bg-chalk text-obsidian px-4 md:px-8 py-3.5 md:py-4 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none border border-chalk hover:bg-obsidian hover:text-chalk transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <RollText
                    label={user.completedDropToday ? 'REPLAY CASE ROOM' : 'ENTER CASE ROOM'}
                    arrow="→"
                  />
                </button>

                <span
                  className={`hidden md:inline font-mono text-xs tracking-[0.05em] uppercase tabular-nums ${
                    isPartner ? 'text-vermilion font-medium' : 'text-obsidian-secondary'
                  }`}
                >
                  {isPartner ? '+150 ELO MAX · COLD-CALL TIMER' : '+120 ELO MAX · SCAFFOLDED HINTS'}
                </span>
              </div>
            </div>
          </div>

          {/* Full-Width 7-Column Weekly Rhythm Strip */}
          <div className="w-full border-t border-obsidian-rule">
            <div className="max-w-[1440px] mx-auto grid grid-cols-7 divide-x divide-obsidian-rule">
              {WEEKLY_RHYTHM.map((item) => {
                const isToday = item.status === 'TODAY';
                const isSharpenerCompleted =
                  Boolean(item.caseId) &&
                  user.completedStages.includes(`${item.caseId}-s1`);
                const isDone =
                  item.status === 'COMPLETED' ||
                  (isToday && user.completedDropToday) ||
                  isSharpenerCompleted;
                const isPlayable = Boolean(item.caseId);
                const isLocked = !isPlayable;

                return (
                  <button
                    key={item.day}
                    type="button"
                    data-testid={`rhythm-${item.day.toLowerCase()}`}
                    aria-disabled={isLocked ? 'true' : undefined}
                    onClick={() => {
                      if (item.caseId) {
                        setLockedDayNotice(null);
                        onOpenCase(item.caseId, item.stageIndex ?? 0);
                      } else {
                        setLockedDayNotice(
                          `${item.day} [${item.kindDesktop}] · UNLOCKS AT 00:00 IST`
                        );
                      }
                    }}
                    className={`min-h-[60px] py-3 px-0.5 md:px-5 md:py-4 flex flex-col md:flex-row items-center md:justify-between gap-1 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-chalk ${
                      isToday && !isDone
                        ? 'border-t-2 border-vermilion cursor-pointer hover:bg-obsidian-hover'
                        : isToday && isDone
                          ? 'border-t-2 border-emerald-obsidian cursor-pointer hover:bg-obsidian-hover'
                          : isPlayable
                            ? 'border-t-2 border-transparent hover:border-chalk cursor-pointer hover:bg-obsidian-hover'
                            : 'border-t-2 border-transparent cursor-pointer hover:bg-obsidian-surface'
                    }`}
                  >
                    <div className="flex flex-col items-center md:items-start gap-1 font-mono tabular-nums">
                      <span
                        className={`text-[11px] md:text-xs tracking-[0.04em] md:tracking-[0.06em] ${
                          isPlayable ? 'text-chalk font-semibold' : 'text-obsidian-muted'
                        }`}
                      >
                        {item.day}
                        <span className="hidden md:inline"> [{item.kindDesktop}]</span>
                      </span>
                      <span
                        className={`md:hidden text-[11px] ${
                          isDone
                            ? 'text-emerald-obsidian'
                            : isToday
                              ? 'text-vermilion'
                              : isPlayable
                                ? 'text-obsidian-secondary'
                                : 'text-obsidian-muted'
                        }`}
                      >
                        {item.kindMobile}
                      </span>
                      <span
                        className={`hidden md:inline text-[11px] tracking-[0.05em] uppercase ${
                          isDone
                            ? 'text-emerald-obsidian'
                            : isToday
                              ? 'text-vermilion'
                              : isPlayable
                                ? 'text-obsidian-secondary'
                                : 'text-obsidian-muted'
                        }`}
                      >
                        {isDone
                          ? 'COMPLETED'
                          : isToday
                            ? 'TODAY · LIVE'
                            : isPlayable
                              ? '2-MIN · OPEN'
                              : 'LOCKED'}
                      </span>
                    </div>

                    {isDone ? (
                      <svg
                        className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-obsidian shrink-0"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        aria-hidden="true"
                      >
                        <path d="M3 8.5L6.5 12L13 4.5" />
                      </svg>
                    ) : isToday ? (
                      <span
                        className="w-1.5 h-1.5 md:w-2 md:h-2 bg-vermilion inline-block shrink-0"
                        aria-hidden="true"
                      />
                    ) : isPlayable ? (
                      <span
                        className="font-mono text-[11px] md:text-xs text-chalk leading-none shrink-0"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] md:text-xs text-obsidian-muted leading-none">
                        —
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {lockedDayNotice && (
              <div
                role="status"
                aria-live="polite"
                data-testid="rhythm-locked-notice"
                className="border-t border-obsidian-rule bg-obsidian-surface"
              >
                <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-2.5 flex items-center justify-between gap-3 font-mono text-[11px] md:text-xs tracking-[0.05em] uppercase tabular-nums">
                  <span className="flex items-center gap-2 text-obsidian-secondary">
                    <span
                      className="w-1.5 h-1.5 bg-vermilion inline-block shrink-0"
                      aria-hidden="true"
                    />
                    <span>{lockedDayNotice}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setLockedDayNotice(null)}
                    className="min-h-[44px] md:min-h-0 px-2 py-1 text-obsidian-muted hover:text-chalk uppercase cursor-pointer whitespace-nowrap"
                  >
                    DISMISS ×
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* NUMBERED 4 CORE FOUNDATION TRACKS (#F4F3EF) */}
        <section
          id="foundation-tracks"
          className="w-full bg-chalk text-obsidian border-b border-chalk-rule"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-12 md:pt-20 pb-6 md:pb-10">
            <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-chalk-muted uppercase mb-2.5 md:mb-3">
              FOUNDATION TRACKS / JAN PILOT
            </p>
            <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.92] text-[32px] md:text-[52px] text-obsidian">
              CORE CURRICULUM.
            </h2>
          </div>

          <div className="max-w-[1440px] mx-auto border-t border-chalk-rule divide-y divide-chalk-rule">
            {FOUNDATION_TRACKS.map((track) => {
              const completed = track.drills.filter(
                (d) =>
                  d.status === 'COMPLETED' ||
                  Boolean(d.stageToken && user.completedStages.includes(d.stageToken))
              ).length;
              const pct = Math.round((completed / track.totalDrills) * 100);
              return (
                <button
                  key={track.id}
                  type="button"
                  data-testid={`dashboard-track-${track.id}`}
                  onClick={() => onNavigate('track', track.id)}
                  className="editorial-row w-full text-left px-4 md:px-12 py-5 md:py-8 flex flex-col md:grid md:grid-cols-12 md:items-center gap-3 md:gap-6 cursor-pointer"
                >
                  <div className="flex items-center justify-between md:block md:col-span-1 font-mono text-xs md:text-sm font-medium text-chalk-muted tabular-nums">
                    <span>{track.index}</span>
                    <span className="md:hidden text-chalk-secondary">
                      {completed}/{track.totalDrills} DRILLS · {pct}%
                    </span>
                  </div>
                  <div className="md:col-span-5">
                    <h3 className="font-display uppercase tracking-[-0.03em] leading-[0.96] text-[20px] md:text-[24px] text-obsidian">
                      {track.title}
                    </h3>
                  </div>
                  <div className="md:col-span-4 flex flex-col gap-2">
                    <span className="hidden md:inline font-mono text-xs text-chalk-secondary tracking-[0.05em] tabular-nums">
                      {completed}/{track.totalDrills} DRILLS · {pct}%
                    </span>
                    <div className="w-full h-[2px] bg-chalk-rule">
                      <div
                        className="h-full bg-emerald-chalk transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 flex items-center justify-between md:justify-end border-t border-chalk-rule md:border-t-0 pt-2.5 md:pt-0 mt-1 md:mt-0">
                    <span className="md:hidden font-mono text-xs font-semibold tracking-[0.06em] text-obsidian uppercase">
                      CONTINUE
                    </span>
                    <span className="md:hidden font-mono text-xs text-obsidian" aria-hidden="true">
                      →
                    </span>
                    <span className="hidden md:inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.06em] text-obsidian uppercase">
                      <RollText label="CONTINUE" />
                      <span className="row-arrow" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* LIVE CAMPUS POWER INDEX STRIP (#0B0D10) */}
        <section id="campus-index" className="w-full bg-obsidian text-chalk">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-12 md:py-20 border-b border-obsidian-rule">
            <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-obsidian-muted uppercase mb-5 md:mb-6">
              CAMPUS POWER INDEX / BAYESIAN RANKING
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 md:items-center gap-5 md:gap-8">
              <div className="md:col-span-8 flex flex-col gap-3 md:gap-4">
                <div className="flex items-baseline gap-4 md:gap-6">
                  <span className="font-mono text-[44px] md:text-[64px] font-semibold leading-none tracking-[-0.04em] text-chalk tabular-nums">
                    #{userCampusStanding.rank}
                  </span>
                  <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.92] text-[28px] md:text-[48px] text-chalk">
                    {userCampusStanding.name}
                  </h2>
                </div>
                <p className="font-mono text-xs md:text-sm text-obsidian-secondary tracking-[0.04em] leading-[1.5] tabular-nums">
                  {userCampusStanding.powerIndex?.toLocaleString() ?? 'LOCKED'} POWER INDEX ·{' '}
                  {userCampusStanding.active} ACTIVE PLAYERS ·{' '}
                  {userCampusStanding.rank === '01'
                    ? 'LEADING NATIONWIDE'
                    : `${1530 - (userCampusStanding.powerIndex ?? 1512)} PTS BEHIND #01`}
                </p>
              </div>

              <div className="md:col-span-4 flex flex-col md:items-end gap-4 md:gap-5">
                <div>
                  <span className="inline-block px-3 md:px-3.5 py-1.5 md:py-2 border border-emerald-obsidian font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] text-emerald-obsidian uppercase rounded-none tabular-nums">
                    15+ THRESHOLD ACTIVE
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('campus')}
                  className="roll-link min-h-[48px] md:min-h-0 flex items-center justify-between md:justify-end border-t border-obsidian-rule md:border-t-0 pt-4 md:pt-0 font-mono text-xs font-semibold tracking-[0.06em] text-chalk uppercase cursor-pointer"
                >
                  <RollText label="VIEW CAMPUS ARENA" arrow="→" />
                </button>
              </div>
            </div>
          </div>

          {/* Minimal Bottom Colophon Bar */}
          <footer className="hidden md:flex max-w-[1440px] mx-auto px-12 py-6 items-center justify-between font-mono text-xs tracking-[0.06em] text-obsidian-muted uppercase tabular-nums">
            <span>© CASEQUEST</span>
            <span>PILOT — JAN COHORT</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-obsidian-secondary hover:text-chalk transition-colors duration-150 cursor-pointer"
            >
              BACK TO TOP ↑
            </button>
          </footer>
        </section>
      </main>

      <MobileBottomNav activeTab={activeNavTab} onNavigate={onNavigate} />
    </div>
  );
}
