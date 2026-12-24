import React, { useState } from 'react';
import {
  getPercentileForElo,
  getTierForElo,
  type DifficultyMode,
  type ShareOutcome,
  type UserState,
  type ViewName,
} from '../data/caseData';
import { MobileBottomNav, PercentileRing, WorkspaceHeader } from './Primitives';

interface ProfileViewProps {
  user: UserState;
  mode: DifficultyMode;
  onUpdateDefaultMode: (mode: DifficultyMode) => void;
  onResetDemoProgress: () => void;
  onSignOut: () => void;
  onNavigate: (view: ViewName, target?: string) => void;
  onOpenShare: (caseId: string, stageIndex: number, outcome: ShareOutcome) => void;
}

function formatAttemptTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'RECENT';
  try {
    return (
      new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      })
        .format(date)
        .toUpperCase() + ' IST'
    );
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }
}

export function ProfileView({
  user,
  mode,
  onUpdateDefaultMode,
  onResetDemoProgress,
  onSignOut,
  onNavigate,
  onOpenShare,
}: ProfileViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDoneNotice, setResetDoneNotice] = useState(false);

  const tierInfo = getTierForElo(user.elo);
  const percentileTop = getPercentileForElo(user.elo);
  const isGuardianConsent = user.ageBand === '17-guardian';
  const dpdpBadgeText = isGuardianConsent
    ? '17 · GUARDIAN CONSENT RECORDED'
    : 'VERIFIED 18+';
  const displayHandle = user.email
    ? user.email.split('@')[0].toUpperCase()
    : 'PILOT SOLVER';

  return (
    <div id="top" className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      <WorkspaceHeader
        activeTab="profile"
        elo={user.elo}
        tierName={tierInfo.current.name}
        onNavigate={onNavigate}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {/* 1. IDENTITY & RANK TELEMETRY (#0B0D10 OBSIDIAN) */}
        <section
          aria-labelledby="profile-heading"
          className="w-full bg-obsidian border-b border-obsidian-rule"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-6 md:pt-12 pb-8 md:pb-12">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-8">
              <button
                type="button"
                onClick={() => onNavigate('dashboard', 'today-drop')}
                className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] text-obsidian-secondary hover:text-chalk uppercase cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
              >
                ← BACK TO TODAY
              </button>
              <span className="font-mono text-[11px] md:text-xs text-obsidian-muted uppercase tracking-[0.06em] tabular-nums">
                PLAYER PROFILE · SEASON 04
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 md:pb-8 border-b border-obsidian-rule">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span
                    data-testid="profile-campus-badge"
                    className="px-2 py-0.5 bg-chalk text-obsidian font-mono text-[11px] font-semibold tracking-[0.05em] uppercase whitespace-nowrap"
                  >
                    {user.campus.toUpperCase()}
                  </span>
                  <span
                    data-testid="profile-dpdp-badge"
                    className="px-2 py-0.5 border border-emerald-obsidian text-emerald-obsidian font-mono text-[11px] font-semibold tracking-[0.05em] uppercase whitespace-nowrap"
                  >
                    DPDP: {dpdpBadgeText}
                  </span>
                </div>
                <h1
                  id="profile-heading"
                  className="font-display text-[32px] md:text-[52px] leading-[0.92] tracking-[-0.04em] uppercase text-chalk break-words"
                >
                  {displayHandle}
                </h1>
                <p
                  data-testid="profile-email"
                  className="mt-2 font-mono text-xs md:text-sm text-obsidian-secondary break-all"
                >
                  {user.email || 'DEMO SESSION (UNVERIFIED · SIGN IN WITH .AC.IN / .EDU)'}
                </p>
                {isGuardianConsent && user.guardianEmail && (
                  <p className="mt-1 font-mono text-[11px] text-obsidian-muted">
                    GUARDIAN RECORD: {user.guardianEmail}
                  </p>
                )}
              </div>

              <div className="font-mono text-[11px] md:text-xs text-obsidian-muted uppercase tabular-nums shrink-0">
                <div>ACTIVE STREAK: {String(user.streakDays).padStart(2, '0')} DAYS</div>
                <div className="mt-1">
                  ATTEMPTS LOGGED: {String(user.attemptHistory.length).padStart(2, '0')}
                </div>
              </div>
            </div>

            {/* Rank Telemetry Strip */}
            <div className="grid grid-cols-1 md:grid-cols-12 md:divide-x divide-y md:divide-y-0 divide-obsidian-rule border-x border-b border-obsidian-rule">
              <div className="md:col-span-6 p-4 md:p-6 flex flex-col justify-center gap-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] md:text-xs tabular-nums">
                  <span className="text-chalk font-semibold tracking-[0.06em] whitespace-nowrap">
                    {tierInfo.current.name} · {user.elo.toLocaleString()} ELO
                  </span>
                  <span className="text-emerald-obsidian font-medium tracking-[0.04em] whitespace-nowrap">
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

              <div className="md:col-span-3 p-4 md:p-6 flex items-center gap-3.5">
                <PercentileRing
                  percent={100 - percentileTop}
                  sizeClass="w-11 h-11 md:w-12 md:h-12"
                  radius={20}
                  viewBox={48}
                />
                <div className="flex flex-col gap-0.5 font-mono tabular-nums">
                  <span className="text-xs font-semibold text-emerald-obsidian tracking-[0.05em] whitespace-nowrap">
                    TOP {percentileTop}% · INDIA
                  </span>
                  <span className="text-[11px] text-obsidian-muted whitespace-nowrap">
                    COHORT RANK #{user.cohortRank}
                  </span>
                </div>
              </div>

              <div className="md:col-span-3 p-4 md:p-6 flex items-center gap-2.5 font-mono tabular-nums">
                <span
                  className="w-2 h-2 bg-vermilion inline-block shrink-0"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-chalk tracking-[0.05em] whitespace-nowrap">
                    {String(user.streakDays).padStart(2, '0')} DAY STREAK
                  </span>
                  <span className="text-[11px] text-obsidian-muted whitespace-nowrap">
                    {user.completedDropToday ? 'TODAY SECURED' : 'DROP #14 OPEN'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ATTEMPT HISTORY LOG (#F4F3EF CHALK) */}
        <section
          aria-labelledby="attempt-history-heading"
          className="w-full bg-chalk text-obsidian border-b border-chalk-rule"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-8 md:pt-14 pb-5 md:pb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-chalk-muted uppercase mb-1.5">
                SUBMITTED STAGES & 2-MIN SHARPENERS
              </p>
              <h2
                id="attempt-history-heading"
                className="font-display text-[26px] md:text-[38px] leading-[0.94] tracking-[-0.04em] uppercase text-obsidian"
              >
                ATTEMPT HISTORY LOG.
              </h2>
            </div>
            <span
              data-testid="attempt-count"
              className="font-mono text-[11px] md:text-xs text-chalk-muted uppercase tabular-nums"
            >
              {user.attemptHistory.length} RECORDED
            </span>
          </div>

          {user.attemptHistory.length === 0 ? (
            <div className="max-w-[1440px] mx-auto px-4 md:px-12 pb-10">
              <div className="border border-chalk-rule p-5 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="font-mono text-xs text-chalk-secondary uppercase tracking-[0.04em]">
                  NO ATTEMPTS LOGGED YET. COMPLETE A STAGE OR 2-MIN SHARPENER TO RECORD TELEMETRY.
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard', 'today-drop')}
                  className="min-h-[44px] px-5 py-2.5 bg-obsidian text-chalk font-mono text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
                >
                  GO TO TODAY&apos;S DROP →
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-[1440px] mx-auto border-t border-chalk-rule divide-y divide-chalk-rule">
              {user.attemptHistory.map((attempt) => {
                const isCracked = attempt.outcome === 'cracked';
                return (
                  <div
                    key={attempt.id}
                    data-testid="attempt-row"
                    className="px-4 md:px-12 py-4 md:py-5 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3 lg:gap-5"
                  >
                    <div className="lg:col-span-5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5 font-mono text-[11px] uppercase tabular-nums">
                        <span className="px-1.5 py-0.5 bg-obsidian text-chalk font-semibold">
                          {attempt.kind}
                        </span>
                        <span className="px-1.5 py-0.5 border border-chalk-rule text-chalk-secondary font-medium">
                          {attempt.mode.toUpperCase()}
                        </span>
                        <span className="px-1.5 py-0.5 border border-chalk-rule text-obsidian font-semibold">
                          {attempt.twinId}
                        </span>
                      </div>
                      <div className="font-body text-[15px] font-bold text-obsidian leading-[1.35]">
                        {attempt.caseTitle}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-chalk-muted uppercase tabular-nums">
                        {attempt.caseCode} · {attempt.stageTag}
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-start gap-3 font-mono text-[11px] md:text-xs tabular-nums uppercase">
                      <span
                        className={`px-2 py-0.5 border font-semibold ${
                          isCracked
                            ? 'border-emerald-chalk text-emerald-chalk'
                            : 'border-vermilion-chalk text-vermilion-chalk'
                        }`}
                      >
                        {isCracked ? 'CRACKED' : 'CAUGHT'}
                      </span>
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          attempt.eloDelta >= 0 ? 'text-emerald-chalk' : 'text-vermilion-chalk'
                        }`}
                      >
                        {attempt.eloDelta >= 0
                          ? `+${attempt.eloDelta}`
                          : `−${Math.abs(attempt.eloDelta)}`}{' '}
                        ELO
                      </span>
                      <span className="text-chalk-muted whitespace-nowrap">
                        {formatAttemptTimestamp(attempt.timestamp)}
                      </span>
                    </div>

                    <div className="lg:col-span-3 flex lg:justify-end border-t border-chalk-rule lg:border-t-0 pt-2.5 lg:pt-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenShare(attempt.caseId, attempt.stageIndex, attempt.outcome)
                        }
                        className="w-full lg:w-auto min-h-[44px] px-4 py-2 border border-obsidian text-obsidian hover:bg-obsidian hover:text-chalk font-mono text-[11px] md:text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors whitespace-nowrap"
                      >
                        OPEN SHARE CARD →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. PREFERENCE & SESSION CONTROLS (#F4F3EF CHALK) */}
        <section
          aria-labelledby="controls-heading"
          className="w-full bg-chalk text-obsidian"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-8 md:py-14">
            <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-chalk-muted uppercase mb-1.5">
              ARENA PREFERENCES & SESSION
            </p>
            <h2
              id="controls-heading"
              className="font-display text-[24px] md:text-[34px] leading-[0.94] tracking-[-0.04em] uppercase text-obsidian mb-6"
            >
              CONTROLS.
            </h2>

            <div className="border-t border-b border-chalk-rule divide-y divide-chalk-rule">
              {/* Default Mode Toggle */}
              <div className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-semibold text-obsidian uppercase tracking-[0.05em]">
                    DEFAULT CASE MODE
                  </div>
                  <p className="mt-1 font-body text-[13px] text-chalk-secondary">
                    Choose whether Flagships and 2-Min Sharpeners launch in Guided hints or Partner 1.25× cold-call mode.
                  </p>
                </div>
                <div
                  className="grid grid-cols-2 md:inline-flex shrink-0"
                  role="group"
                  aria-label="Default difficulty mode"
                >
                  <button
                    type="button"
                    aria-pressed={mode === 'guided'}
                    onClick={() => onUpdateDefaultMode('guided')}
                    className={`min-h-[44px] px-4 py-2 font-mono text-[11px] md:text-xs tracking-[0.05em] uppercase rounded-none cursor-pointer whitespace-nowrap ${
                      mode === 'guided'
                        ? 'bg-obsidian text-chalk border border-obsidian font-semibold'
                        : 'bg-chalk text-chalk-secondary border border-chalk-rule hover:text-obsidian font-medium'
                    }`}
                  >
                    GUIDED
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'partner'}
                    onClick={() => onUpdateDefaultMode('partner')}
                    className={`min-h-[44px] px-4 py-2 font-mono text-[11px] md:text-xs tracking-[0.05em] uppercase rounded-none cursor-pointer whitespace-nowrap ${
                      mode === 'partner'
                        ? 'bg-obsidian text-chalk border border-vermilion-chalk font-semibold'
                        : 'bg-chalk text-chalk-secondary border border-chalk-rule hover:text-obsidian font-medium'
                    }`}
                  >
                    PARTNER (1.25×)
                  </button>
                </div>
              </div>

              {/* Reset Demo Progress (1-click inline confirmation) */}
              <div className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-semibold text-obsidian uppercase tracking-[0.05em]">
                    RESET DEMO PROGRESS
                  </div>
                  <p className="mt-1 font-body text-[13px] text-chalk-secondary">
                    Clears local attempt history, completed drills, scratchpad notes, and resets ELO to 1,362.
                  </p>
                  {resetDoneNotice && (
                    <p
                      role="status"
                      className="mt-1.5 font-mono text-[11px] font-semibold text-emerald-chalk uppercase"
                    >
                      DEMO PROGRESS RESET ✓
                    </p>
                  )}
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    data-testid="reset-demo-btn"
                    onClick={() => {
                      setResetDoneNotice(false);
                      setConfirmReset(true);
                    }}
                    className="min-h-[44px] px-5 py-2.5 border border-vermilion-chalk text-vermilion-chalk hover:bg-vermilion-chalk hover:text-chalk font-mono text-[11px] md:text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    RESET DEMO PROGRESS
                  </button>
                ) : (
                  <div className="grid grid-cols-2 sm:inline-flex gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="confirm-reset-btn"
                      onClick={() => {
                        onResetDemoProgress();
                        setConfirmReset(false);
                        setResetDoneNotice(true);
                      }}
                      className="min-h-[44px] px-4 py-2.5 bg-vermilion-chalk text-chalk border border-vermilion-chalk font-mono text-[11px] md:text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
                    >
                      CONFIRM RESET
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] px-4 py-2.5 border border-chalk-rule text-obsidian hover:border-obsidian font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
                    >
                      CANCEL
                    </button>
                  </div>
                )}
              </div>

              {/* Sign Out */}
              <div className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-semibold text-obsidian uppercase tracking-[0.05em]">
                    CAMPUS SESSION
                  </div>
                  <p className="mt-1 font-body text-[13px] text-chalk-secondary">
                    Sign out of your verified institutional session and return to the campus entry gate.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="sign-out-btn"
                  onClick={onSignOut}
                  className="min-h-[44px] px-6 py-2.5 bg-obsidian text-chalk border border-obsidian hover:bg-chalk hover:text-obsidian font-mono text-[11px] md:text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  SIGN OUT →
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MobileBottomNav activeTab="today" onNavigate={onNavigate} />
    </div>
  );
}
