import React from 'react';
import {
  FOUNDATION_TRACKS,
  getTierForElo,
  type TrackDrillItem,
  type UserState,
  type ViewName,
} from '../data/caseData';
import { MobileBottomNav, RollText, WorkspaceHeader } from './Primitives';

interface TrackDetailViewProps {
  trackId: string;
  user: UserState;
  onNavigate: (view: ViewName, target?: string) => void;
  onOpenCase: (caseId: string, stageIndex?: number) => void;
}

export function TrackDetailView({
  trackId,
  user,
  onNavigate,
  onOpenCase,
}: TrackDetailViewProps) {

  const track =
    FOUNDATION_TRACKS.find((t) => t.id === trackId) ?? FOUNDATION_TRACKS[0];
  const tierInfo = getTierForElo(user.elo);

  const resolvedDrills = track.drills.map((drill) => {
    const completedLive =
      drill.status === 'COMPLETED' ||
      Boolean(drill.stageToken && user.completedStages.includes(drill.stageToken));
    return {
      ...drill,
      effectiveStatus: completedLive ? ('COMPLETED' as const) : drill.status,
    };
  });

  const completedCount = resolvedDrills.filter(
    (d) => d.effectiveStatus === 'COMPLETED'
  ).length;
  const masteryPct = Math.round((completedCount / track.totalDrills) * 100);

  const nextPlayableDrill: TrackDrillItem | undefined =
    resolvedDrills.find((d) => d.effectiveStatus === 'PLAYABLE') ??
    resolvedDrills.find((d) => Boolean(d.caseId));

  return (
    <div id="top" className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      <WorkspaceHeader
        activeTab="tracks"
        elo={user.elo}
        tierName={tierInfo.current.name}
        onNavigate={onNavigate}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {/* 1. EDITORIAL TRACK SYLLABUS HERO (#0B0D10) */}
        <section className="w-full bg-obsidian border-b border-obsidian-rule">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-6 md:pt-12 pb-8 md:pb-14">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-10">
              <button
                type="button"
                onClick={() => onNavigate('dashboard', 'today-drop')}
                className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] text-obsidian-secondary hover:text-chalk uppercase cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
              >
                ← BACK TO TODAY
              </button>

              <div
                className="inline-flex border border-obsidian-rule divide-x divide-obsidian-rule"
                role="navigation"
                aria-label="Switch foundation track"
              >
                {FOUNDATION_TRACKS.map((item) => {
                  const isActive = item.id === track.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onNavigate('track', item.id);
                      }}
                      className={`min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 px-3 py-1.5 font-mono text-[11px] md:text-xs tabular-nums uppercase cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-chalk text-obsidian font-semibold'
                          : 'bg-obsidian text-obsidian-muted hover:text-chalk'
                      }`}
                    >
                      {item.index}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
              <div className="lg:col-span-8">
                <p className="font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] text-obsidian-muted uppercase mb-2.5 md:mb-3 tabular-nums">
                  FOUNDATION TRACK {track.index} / 04 · JAN PILOT SYLLABUS
                </p>
                <h1 className="font-display text-[32px] sm:text-[48px] lg:text-[64px] leading-[0.9] tracking-[-0.04em] uppercase text-chalk mb-4 md:mb-5">
                  {track.title}
                </h1>
                <p className="font-body text-[14px] md:text-[16px] leading-[1.55] text-obsidian-secondary max-w-[66ch]">
                  {track.brief}
                </p>
              </div>

              <div className="lg:col-span-4 border border-obsidian-rule p-4 md:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] md:text-xs tabular-nums uppercase">
                  <span className="text-obsidian-muted tracking-[0.05em]">MASTERY RATIO</span>
                  <span
                    data-testid="track-mastery-ratio"
                    className="text-emerald-obsidian font-semibold tracking-[0.05em] whitespace-nowrap"
                  >
                    {completedCount} / {track.totalDrills} DRILLS · {masteryPct}%
                  </span>
                </div>
                <div className="w-full h-[3px] bg-obsidian-rule overflow-hidden">
                  <div
                    className="h-full bg-emerald-obsidian transition-all duration-300"
                    style={{ width: `${masteryPct}%` }}
                  />
                </div>
                {nextPlayableDrill?.caseId && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCase(nextPlayableDrill.caseId!, nextPlayableDrill.stageIndex ?? 0)
                    }
                    className="roll-link w-full min-h-[48px] bg-chalk text-obsidian px-4 py-3 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none border border-chalk hover:bg-obsidian hover:text-chalk transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <RollText
                      label={`PLAY DRILL ${nextPlayableDrill.index}`}
                      arrow="→"
                    />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. NUMBERED DRILL SEQUENCE (01–06) (#F4F3EF CHALK) */}
        <section
          aria-labelledby="drill-sequence-heading"
          className="w-full bg-chalk text-obsidian border-b border-chalk-rule"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-8 md:pt-14 pb-4 md:pb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-chalk-muted uppercase mb-1.5">
                SYLLABUS SEQUENCE · 01–06
              </p>
              <h2
                id="drill-sequence-heading"
                className="font-display text-[26px] md:text-[38px] leading-[0.94] tracking-[-0.04em] uppercase text-obsidian"
              >
                DRILL LADDER.
              </h2>
            </div>
            <span className="font-mono text-[11px] md:text-xs text-chalk-muted uppercase tabular-nums">
              {completedCount} COMPLETED · {resolvedDrills.filter((d) => d.effectiveStatus === 'PLAYABLE').length} PLAYABLE NOW
            </span>
          </div>

          <div className="max-w-[1440px] mx-auto border-t border-chalk-rule divide-y divide-chalk-rule">
            {resolvedDrills.map((drill) => {
              const isCompleted = drill.effectiveStatus === 'COMPLETED';
              const isPlayable = drill.effectiveStatus === 'PLAYABLE';
              const isLocked = drill.effectiveStatus === 'LOCKED';

              const rowContent = (
                <>
                  <div className="flex items-center justify-between md:col-span-1 font-mono text-xs md:text-sm tabular-nums">
                    <span className={isLocked ? 'text-chalk-muted' : 'text-obsidian font-semibold'}>
                      {drill.index}
                    </span>
                    <span
                      className={`md:hidden font-mono text-[11px] font-semibold uppercase tracking-[0.05em] ${
                        isCompleted
                          ? 'text-emerald-chalk'
                          : isPlayable
                            ? 'text-obsidian'
                            : 'text-chalk-muted'
                      }`}
                    >
                      {isCompleted
                        ? 'COMPLETED'
                        : isPlayable
                          ? 'PLAYABLE NOW'
                          : drill.releaseNote ?? 'RELEASES FEB'}
                    </span>
                  </div>

                  <div className="md:col-span-6">
                    <div
                      className={`font-body text-[15px] md:text-[17px] font-bold leading-[1.35] ${
                        isLocked ? 'text-chalk-muted' : 'text-obsidian'
                      }`}
                    >
                      {drill.title}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-chalk-muted uppercase tracking-[0.05em] tabular-nums">
                      {drill.format} · {drill.duration}
                    </div>
                  </div>

                  <div className="hidden md:flex md:col-span-3 items-center font-mono text-xs uppercase tracking-[0.05em] tabular-nums">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-chalk font-semibold">
                        <span className="w-1.5 h-1.5 bg-emerald-chalk inline-block" aria-hidden="true" />
                        <span>COMPLETED</span>
                      </span>
                    ) : isPlayable ? (
                      <span className="px-2 py-0.5 bg-obsidian text-chalk text-[11px] font-semibold">
                        PLAYABLE NOW
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 border border-chalk-rule text-chalk-muted text-[11px] font-medium">
                        {drill.releaseNote ?? 'RELEASES FEB'}
                      </span>
                    )}
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-end border-t border-chalk-rule md:border-t-0 pt-2 md:pt-0 font-mono text-[11px] md:text-xs font-semibold uppercase tracking-[0.06em]">
                    {isLocked ? (
                      <span className="text-chalk-muted">LOCKED</span>
                    ) : isCompleted ? (
                      <>
                        <span className="text-emerald-chalk">REPLAY</span>
                        <span className="text-emerald-chalk md:ml-1.5" aria-hidden="true">
                          →
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-obsidian">OPEN CASE</span>
                        <span className="text-obsidian md:ml-1.5" aria-hidden="true">
                          →
                        </span>
                      </>
                    )}
                  </div>
                </>
              );

              if (isLocked) {
                return (
                  <div
                    key={drill.index}
                    data-testid={`track-drill-${drill.index}`}
                    className="w-full min-h-[64px] text-left px-4 md:px-12 py-4 md:py-6 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2.5 md:gap-6 bg-chalk select-none"
                  >
                    {rowContent}
                  </div>
                );
              }

              return (
                <button
                  key={drill.index}
                  type="button"
                  data-testid={`track-drill-${drill.index}`}
                  onClick={() => {
                    if (drill.caseId) {
                      onOpenCase(drill.caseId, drill.stageIndex ?? 0);
                    }
                  }}
                  className="editorial-row w-full min-h-[64px] text-left px-4 md:px-12 py-4 md:py-6 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2.5 md:gap-6 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-obsidian"
                >
                  {rowContent}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. CURATED BEGINNER RESOURCES (#0B0D10 OBSIDIAN) */}
        <section aria-labelledby="resources-heading" className="w-full bg-obsidian text-chalk">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-8 md:pt-14 pb-10 md:pb-16">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5 md:mb-8">
              <div>
                <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-obsidian-muted uppercase mb-1.5">
                  PRE-CASE READING & DRILL PREP
                </p>
                <h2
                  id="resources-heading"
                  className="font-display text-[24px] md:text-[36px] leading-[0.94] tracking-[-0.04em] uppercase text-chalk"
                >
                  CURATED BEGINNER RESOURCES.
                </h2>
              </div>
              <span className="font-mono text-[11px] md:text-xs text-obsidian-muted uppercase tabular-nums">
                {track.resources.length} CURATED BRIEFINGS
              </span>
            </div>

            <div className="border-t border-b border-obsidian-rule divide-y divide-obsidian-rule">
              {track.resources.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[60px] py-4 md:py-5 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2.5 md:gap-6 hover:bg-obsidian-surface transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
                >
                  <div className="flex items-center justify-between md:col-span-2">
                    <span
                      className={`inline-block px-2 py-0.5 border font-mono text-[11px] font-semibold tracking-[0.06em] uppercase ${
                        res.type === 'FRAMEWORK'
                          ? 'border-emerald-obsidian text-emerald-obsidian'
                          : res.type === 'VIDEO'
                            ? 'border-brass-obsidian text-brass-obsidian'
                            : 'border-obsidian-rule text-chalk'
                      }`}
                    >
                      {res.type}
                    </span>
                    <span className="md:hidden font-mono text-[11px] text-obsidian-muted uppercase tabular-nums">
                      {res.duration}
                    </span>
                  </div>

                  <div className="md:col-span-6">
                    <div className="font-body text-[14px] md:text-[15px] font-medium text-chalk leading-[1.4]">
                      {res.title}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-obsidian-muted uppercase tracking-[0.05em]">
                      {res.source}
                    </div>
                  </div>

                  <div className="hidden md:block md:col-span-2 font-mono text-xs text-obsidian-secondary uppercase tabular-nums text-right">
                    {res.duration}
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-end font-mono text-[11px] md:text-xs font-semibold text-chalk uppercase tracking-[0.06em]">
                    <span className="md:hidden text-obsidian-secondary">OPEN RESOURCE</span>
                    <span>OPEN ↗</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MobileBottomNav activeTab="tracks" onNavigate={onNavigate} />
    </div>
  );
}
