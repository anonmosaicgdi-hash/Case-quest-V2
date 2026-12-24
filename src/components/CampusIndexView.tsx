import React, { useState } from 'react';
import {
  CAMPUS_STANDINGS,
  INDIVIDUAL_STANDINGS_BASE,
  getTierForElo,
  type LeaderboardTab,
  type UserState,
  type ViewName,
} from '../data/caseData';
import { MobileBottomNav, WorkspaceHeader } from './Primitives';

interface CampusIndexViewProps {
  user: UserState;
  activeTab: LeaderboardTab;
  onTabChange: (tab: LeaderboardTab) => void;
  onNavigate: (view: ViewName, target?: string) => void;
}

export function CampusIndexView({
  user,
  activeTab,
  onTabChange,
  onNavigate,
}: CampusIndexViewProps) {
  const [bayesianOpen, setBayesianOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const tierInfo = getTierForElo(user.elo);
  const isCampusTab = activeTab === 'campus';

  const individualRows = [
    ...INDIVIDUAL_STANDINGS_BASE,
    {
      rank: `#${user.cohortRank}`,
      name: 'YOU',
      campus: user.campus,
      tier: tierInfo.current.name,
      streakDays: user.streakDays,
      elo: user.elo,
      isUser: true,
    },
  ];

  function handleCopyInvite() {
    const inviteUrl = `${window.location.origin}/?campus=iim-ranchi&ref=cq-s04`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 2500);
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      <WorkspaceHeader
        activeTab={isCampusTab ? 'campus' : 'ranks'}
        elo={user.elo}
        tierName={tierInfo.current.name}
        onNavigate={onNavigate}
      />

      {/* Editorial Header & Matched-Border Segmented Toggle */}
      <section className="w-full bg-obsidian border-b border-obsidian-rule">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-6 md:pt-12 pb-6 md:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8">
            <div>
              <p className="font-mono text-[11px] md:text-xs font-medium tracking-[0.05em] md:tracking-[0.06em] uppercase text-obsidian-muted mb-2 md:mb-3 tabular-nums">
                SEASON 04 · BAYESIAN CAMPUS INDEX · UPDATED 00:00 IST
              </p>
              <h1 className="font-display text-[32px] md:text-[56px] leading-[0.92] md:leading-[0.9] tracking-[-0.04em] uppercase text-chalk">
                CAMPUS POWER INDEX
              </h1>
              <p className="hidden md:block mt-4 font-body text-base text-obsidian-secondary max-w-[62ch]">
                Weighted by Bayesian cohort accuracy and active streak density across 42 Indian
                campuses.
              </p>
            </div>

            <div
              className="grid grid-cols-2 lg:inline-flex shrink-0"
              role="tablist"
              aria-label="Leaderboard view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isCampusTab}
                onClick={() => onTabChange('campus')}
                className={`min-h-[44px] px-3 md:px-5 py-2 md:py-3 font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                  isCampusTab
                    ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                    : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                }`}
              >
                <span className="hidden sm:inline">CAMPUS POWER INDEX</span>
                <span className="sm:hidden">CAMPUS INDEX</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isCampusTab}
                onClick={() => onTabChange('individual')}
                className={`min-h-[44px] px-3 md:px-5 py-2 md:py-3 font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                  !isCampusTab
                    ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                    : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                }`}
              >
                INDIVIDUAL ELO
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PANEL 1: CAMPUS POWER INDEX */}
      {isCampusTab ? (
        <main className="flex-1 w-full pb-20 md:pb-0">
          {/* TOP-3 TYPOGRAPHIC PODIUM (#0B0D10) */}
          <section
            aria-label="Top 3 campuses"
            className="w-full bg-obsidian border-b border-obsidian-rule"
          >
            <div className="max-w-[1440px] mx-auto px-0 md:px-12 py-0 md:py-10">
              {/* Desktop 3-col Grid */}
              <div className="hidden md:grid grid-cols-3 border border-obsidian-rule divide-x divide-obsidian-rule">
                {CAMPUS_STANDINGS.slice(0, 3).map((campus) => {
                  const isUserCampus = campus.name === user.campus;
                  return (
                    <div
                      key={campus.rank}
                      className={`p-7 flex flex-col justify-between gap-6 ${
                        isUserCampus ? 'bg-obsidian-surface' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                        {isUserCampus ? (
                          <span className="px-2 py-0.5 bg-chalk text-obsidian font-semibold tracking-[0.05em] uppercase">
                            YOUR CAMPUS · {campus.rank}
                          </span>
                        ) : (
                          <span className="text-obsidian-muted tracking-[0.06em]">
                            RANK {campus.rank}
                          </span>
                        )}
                        <span className="text-emerald-obsidian font-semibold">
                          +{campus.delta7d} 7D Δ
                        </span>
                      </div>
                      <div>
                        <h2 className="font-display text-3xl leading-[0.94] tracking-[-0.04em] uppercase text-chalk">
                          {campus.name}
                        </h2>
                        <p className="mt-2 font-mono text-xs text-obsidian-secondary tabular-nums">
                          {campus.accuracy}% ACCURACY · {campus.active} ACTIVE
                          {campus.ugTotal ? ` (${campus.ugTotal.toLocaleString()} UG)` : ''}
                        </p>
                      </div>
                      <div className="pt-4 border-t border-obsidian-rule flex items-baseline justify-between font-mono tabular-nums">
                        <span className="text-xs text-obsidian-muted uppercase">POWER INDEX</span>
                        <span className="text-3xl font-semibold text-chalk">
                          {campus.powerIndex?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Podium Stack */}
              <div className="md:hidden divide-y divide-obsidian-rule border-b border-obsidian-rule">
                {CAMPUS_STANDINGS.slice(0, 3).map((campus) => {
                  const isUserCampus = campus.name === user.campus;
                  return (
                    <div
                      key={campus.rank}
                      className={`px-4 py-4 flex items-center justify-between ${
                        isUserCampus ? 'bg-obsidian-surface border-l-2 border-chalk' : ''
                      }`}
                    >
                      <div>
                        {isUserCampus ? (
                          <span className="px-1.5 py-0.5 bg-chalk text-obsidian font-mono text-[11px] font-semibold uppercase inline-block mb-1">
                            YOUR CAMPUS · {campus.rank}
                          </span>
                        ) : (
                          <div className="font-mono text-[11px] text-obsidian-muted tabular-nums">
                            RANK {campus.rank} · {campus.accuracy}% ACC · {campus.active} ACTIVE
                          </div>
                        )}
                        <div className="font-display text-xl uppercase text-chalk mt-0.5">
                          {campus.name}
                        </div>
                        {isUserCampus && (
                          <div className="font-mono text-[11px] text-obsidian-secondary tabular-nums">
                            {campus.accuracy}% ACC · {campus.active} ACTIVE
                            {campus.ugTotal ? ` (${campus.ugTotal.toLocaleString()} UG)` : ''}
                          </div>
                        )}
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xl font-semibold text-chalk">
                          {campus.powerIndex?.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-emerald-obsidian">+{campus.delta7d} 7D Δ</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* EXPANDABLE BAYESIAN FAIRNESS ACCORDION */}
              <div className="md:mt-6 md:border border-obsidian-rule">
                <button
                  type="button"
                  aria-expanded={bayesianOpen}
                  aria-controls="bayesian-body"
                  onClick={() => setBayesianOpen((prev) => !prev)}
                  className="w-full min-h-[44px] px-4 md:px-6 py-3 md:py-4 flex items-center justify-between font-mono text-[11px] md:text-xs font-medium tracking-[0.05em] md:tracking-[0.06em] uppercase text-chalk hover:bg-obsidian-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
                >
                  <span>HOW BAYESIAN FAIRNESS WORKS →</span>
                  <span className="text-obsidian-muted">
                    {bayesianOpen ? '− COLLAPSE' : '+ EXPAND'}
                  </span>
                </button>
                {bayesianOpen && (
                  <div
                    id="bayesian-body"
                    className="px-4 md:px-6 py-4 md:py-5 border-t border-obsidian-rule grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center"
                  >
                    <p className="md:col-span-8 font-body text-[13px] md:text-sm text-obsidian-secondary leading-[1.55] md:leading-[1.6] max-w-[66ch]">
                      Raw accuracy punishes smaller cohorts and rewards noisy streaks. CaseQuest
                      applies an empirical Bayes prior (<span className="font-mono text-chalk">m = 15</span>{' '}
                      active solvers/week) so boutique batches like IIM Indore IPM or IIM Ranchi
                      compete fairly against 300+ solver campuses.
                    </p>
                    <div className="md:col-span-4 md:border-l border-obsidian-rule md:pl-6 font-mono text-xs text-obsidian-muted tabular-nums">
                      <div className="text-chalk font-semibold mb-1">INDEX FORMULA</div>
                      <div>(n · acc + 15 · μ₀) / (n + 15) × 25</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 7-ROW CAMPUS STANDINGS TABLE (#F4F3EF CHALK) */}
          <section aria-label="Full campus standings" className="w-full bg-chalk text-obsidian">
            <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-6 md:py-12">
              <div className="flex items-center justify-between mb-3 md:mb-6 font-mono text-[11px] md:text-xs text-chalk-muted uppercase tabular-nums">
                <h2 className="font-semibold tracking-[0.06em]">
                  <span className="hidden md:inline">
                    SEASON 04 STANDINGS · TOP 07 QUALIFYING CAMPUSES
                  </span>
                  <span className="md:hidden">FULL STANDINGS (TOP 07)</span>
                </h2>
                <span>
                  <span className="hidden md:inline">QUORUM THRESHOLD: 15 ACTIVE SOLVERS / WK</span>
                  <span className="md:hidden">QUORUM: 15/WK</span>
                </span>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block border-t border-b border-chalk-rule">
                <table className="w-full border-collapse font-mono text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-chalk-rule text-xs text-chalk-muted uppercase">
                      <th scope="col" className="py-3.5 pr-4 text-left font-medium w-20">
                        RANK
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-left font-medium">
                        CAMPUS
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right font-medium">
                        ACTIVE
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right font-medium">
                        COHORT ACC
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right font-medium">
                        POWER INDEX
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right font-medium">
                        7D Δ
                      </th>
                      <th scope="col" className="py-3.5 pl-4 text-right font-medium w-64">
                        QUORUM
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-chalk-rule">
                    {CAMPUS_STANDINGS.map((campus) => {
                      const isUserCampus = campus.name === user.campus;
                      const isLocked = campus.status === 'LOCKED';
                      const pct = campus.quorumTarget
                        ? Math.round((campus.active / campus.quorumTarget) * 100)
                        : 100;
                      return (
                        <tr
                          key={campus.rank}
                          className={
                            isUserCampus ? 'bg-chalk-hover border-l-2 border-obsidian' : ''
                          }
                        >
                          <td
                            className={`py-4 pr-4 font-semibold ${
                              isUserCampus ? 'pl-3' : ''
                            } ${isLocked ? 'align-top' : ''}`}
                          >
                            {campus.rank}
                          </td>
                          <td
                            className={`py-4 px-4 font-body font-bold text-base ${
                              isLocked ? 'align-top' : ''
                            }`}
                          >
                            <span>{campus.name}</span>
                            {isUserCampus && (
                              <span className="ml-2.5 px-2 py-0.5 bg-obsidian text-chalk font-mono text-xs font-medium uppercase tracking-[0.05em]">
                                YOUR CAMPUS
                              </span>
                            )}
                          </td>
                          <td
                            className={`py-4 px-4 text-right ${
                              isUserCampus ? 'font-semibold' : ''
                            } ${isLocked ? 'align-top' : ''}`}
                          >
                            {campus.active}
                            {campus.ugTotal ? (
                              <span
                                className={`text-xs font-normal ml-1 ${
                                  isUserCampus ? 'text-chalk-secondary' : 'text-chalk-muted'
                                }`}
                              >
                                ({campus.ugTotal.toLocaleString()} UG)
                              </span>
                            ) : isLocked && campus.quorumTarget ? (
                              <span className="text-xs text-chalk-muted ml-1">
                                / {campus.quorumTarget}
                              </span>
                            ) : null}
                          </td>
                          <td
                            className={`py-4 px-4 text-right ${
                              isUserCampus ? 'font-semibold' : ''
                            } ${isLocked ? 'align-top text-chalk-muted' : ''}`}
                          >
                            {campus.accuracy !== null ? `${campus.accuracy}%` : '—'}
                          </td>
                          <td
                            className={`py-4 px-4 text-right ${
                              isUserCampus ? 'font-bold' : 'font-semibold'
                            } ${isLocked ? 'align-top' : ''}`}
                          >
                            {campus.powerIndex !== null ? (
                              campus.powerIndex.toLocaleString()
                            ) : (
                              <span className="inline-block px-2 py-0.5 border border-chalk-rule font-mono text-xs font-medium text-chalk-muted uppercase tabular-nums">
                                LOCKED
                              </span>
                            )}
                          </td>
                          <td
                            className={`py-4 px-4 text-right font-semibold ${
                              isLocked
                                ? 'align-top text-chalk-muted'
                                : campus.delta7d !== null && campus.delta7d < 0
                                  ? 'text-vermilion-chalk'
                                  : isUserCampus
                                    ? 'text-emerald-deep'
                                    : 'text-emerald-chalk'
                            }`}
                          >
                            {campus.delta7d === null
                              ? '—'
                              : campus.delta7d < 0
                                ? `−${String(Math.abs(campus.delta7d)).padStart(2, '0')}`
                                : `+${campus.delta7d}`}
                          </td>
                          <td
                            className={`py-4 pl-4 text-right ${
                              isLocked ? 'align-top' : 'text-xs'
                            } ${
                              isUserCampus
                                ? 'font-semibold text-obsidian'
                                : 'text-chalk-muted'
                            }`}
                          >
                            {isLocked ? (
                              <div className="inline-flex flex-col items-end gap-1.5 w-full">
                                <button
                                  type="button"
                                  onClick={handleCopyInvite}
                                  className="text-xs text-emerald-chalk font-semibold hover:underline cursor-pointer text-right"
                                >
                                  {copiedInvite
                                    ? 'INVITE LINK COPIED ✓'
                                    : 'INVITE 4 CLASSMATES TO UNLOCK →'}
                                </button>
                                <div className="flex items-center gap-2 w-full">
                                  <div className="flex-1 h-1 bg-chalk-rule">
                                    <div
                                      className="h-full bg-emerald-chalk"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-chalk-muted tabular-nums">
                                    {campus.active}/{campus.quorumTarget} · {pct}%
                                  </span>
                                </div>
                              </div>
                            ) : (
                              'QUALIFIED'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Table */}
              <div className="md:hidden border-t border-b border-chalk-rule">
                <table className="w-full table-fixed border-collapse font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-chalk-rule text-[11px] text-chalk-muted uppercase">
                      <th scope="col" className="py-2.5 pr-1 text-left font-medium w-8">
                        RK
                      </th>
                      <th scope="col" className="py-2.5 px-1.5 text-left font-medium">
                        CAMPUS
                      </th>
                      <th scope="col" className="py-2.5 px-1 text-right font-medium w-[76px]">
                        INDEX
                      </th>
                      <th scope="col" className="py-2.5 pl-1 pr-2 text-right font-medium w-12">
                        7D Δ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-chalk-rule">
                    {CAMPUS_STANDINGS.map((campus) => {
                      const isUserCampus = campus.name === user.campus;
                      const isLocked = campus.status === 'LOCKED';
                      const pct = campus.quorumTarget
                        ? Math.round((campus.active / campus.quorumTarget) * 100)
                        : 100;
                      return (
                        <tr
                          key={campus.rank}
                          className={
                            isUserCampus ? 'bg-chalk-hover border-l-2 border-obsidian' : ''
                          }
                        >
                          <td
                            className={`py-3 pr-1 font-semibold ${isUserCampus ? 'pl-2' : ''} ${
                              isLocked ? 'align-top' : ''
                            }`}
                          >
                            {campus.rank}
                          </td>
                          <td className="py-3 px-1.5">
                            <div
                              className={`font-body text-[13px] font-bold ${
                                isLocked ? '' : 'truncate'
                              }`}
                            >
                              {campus.name}
                            </div>
                            {isLocked && (
                              <>
                                <div className="mt-1.5 flex items-center gap-2">
                                  <div className="w-16 h-1 bg-chalk-rule shrink-0">
                                    <div
                                      className="h-full bg-emerald-chalk"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="text-[11px] text-chalk-muted whitespace-nowrap">
                                    {campus.active}/{campus.quorumTarget}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={handleCopyInvite}
                                  className="mt-1 min-h-[44px] inline-flex items-center py-1 font-mono text-[11px] font-semibold text-emerald-chalk leading-snug text-left cursor-pointer"
                                >
                                  {copiedInvite
                                    ? 'INVITE COPIED ✓'
                                    : 'INVITE 4 CLASSMATES TO UNLOCK →'}
                                </button>
                              </>
                            )}
                          </td>
                          <td
                            className={`py-3 px-1 text-right font-semibold ${
                              isLocked ? 'align-top' : ''
                            }`}
                          >
                            {campus.powerIndex !== null ? (
                              campus.powerIndex.toLocaleString()
                            ) : (
                              <span className="inline-block px-1.5 py-0.5 border border-chalk-rule font-mono text-[11px] font-medium text-chalk-muted uppercase whitespace-nowrap">
                                LOCKED
                              </span>
                            )}
                          </td>
                          <td
                            className={`py-3 pl-1 pr-2 text-right font-semibold ${
                              isLocked
                                ? 'align-top text-chalk-muted'
                                : campus.delta7d !== null && campus.delta7d < 0
                                  ? 'text-vermilion-chalk'
                                  : isUserCampus
                                    ? 'text-emerald-deep'
                                    : 'text-emerald-chalk'
                            }`}
                          >
                            {campus.delta7d === null
                              ? '—'
                              : campus.delta7d < 0
                                ? `−${String(Math.abs(campus.delta7d)).padStart(2, '0')}`
                                : `+${campus.delta7d}`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* PANEL 2: INDIVIDUAL ELO LADDER */
        <section className="flex-1 w-full pb-20 md:pb-0">
          <div className="w-full bg-obsidian border-b border-obsidian-rule">
            <div className="hidden md:grid max-w-[1440px] mx-auto px-12 py-10 grid-cols-3 border-x border-obsidian-rule divide-x divide-obsidian-rule">
              <div className="px-6 py-4">
                <div className="flex items-center justify-between font-mono text-xs mb-2">
                  <span className="text-obsidian-muted">#01 OVERALL</span>
                  <span className="px-2 py-0.5 border border-brass-obsidian text-brass-obsidian font-semibold">
                    PARTNER
                  </span>
                </div>
                <div className="font-display text-2xl uppercase text-chalk">AARAV MEHTA</div>
                <div className="mt-1 font-mono text-xs text-obsidian-secondary tabular-nums">
                  IIT DELHI · 2,184 ELO
                </div>
              </div>
              <div className="px-6 py-4 bg-obsidian-surface">
                <div className="flex items-center justify-between font-mono text-xs mb-2">
                  <span className="text-obsidian-muted">#{user.cohortRank} · YOUR STANDING</span>
                  <span className="px-2 py-0.5 border border-chalk text-chalk font-semibold">
                    {tierInfo.current.name}
                  </span>
                </div>
                <div className="font-display text-2xl uppercase text-chalk">
                  YOU · {user.elo.toLocaleString()} ELO
                </div>
                <div className="mt-1 font-mono text-xs text-emerald-obsidian tabular-nums">
                  {user.campus.toUpperCase()} ·{' '}
                  {tierInfo.next
                    ? `+${tierInfo.pointsToNext} ELO TO ${tierInfo.next.name}`
                    : 'PARTNER SEAL'}
                </div>
              </div>
              <div className="px-6 py-4">
                <div className="flex items-center justify-between font-mono text-xs mb-2">
                  <span className="text-obsidian-muted">PARTNER THRESHOLD</span>
                  <span className="px-2 py-0.5 border border-brass-obsidian text-brass-obsidian font-semibold">
                    2,000+ ELO
                  </span>
                </div>
                <div className="font-display text-2xl uppercase text-chalk">TOP 2.4%</div>
                <div className="mt-1 font-mono text-xs text-obsidian-secondary tabular-nums">
                  148 ACTIVE PARTNERS NATIONWIDE
                </div>
              </div>
            </div>

            {/* Mobile User Standing Summary */}
            <div className="md:hidden px-4 py-5">
              <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
                <span className="text-obsidian-muted">#{user.cohortRank} · YOUR STANDING</span>
                <span className="px-2 py-0.5 border border-chalk text-chalk font-semibold">
                  {tierInfo.current.name}
                </span>
              </div>
              <div className="font-display text-2xl uppercase text-chalk">
                {user.elo.toLocaleString()} ELO
              </div>
              <div className="mt-1 font-mono text-[11px] text-emerald-obsidian tabular-nums">
                {tierInfo.next
                  ? `+${tierInfo.pointsToNext} ELO TO ${tierInfo.next.name}`
                  : 'PARTNER SEAL'}{' '}
                · {user.streakDays}D STREAK
              </div>
            </div>
          </div>

          <div className="w-full bg-chalk text-obsidian">
            <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-6 md:py-12">
              {/* Desktop Individual Table */}
              <div className="hidden md:block border-t border-b border-chalk-rule">
                <table className="w-full border-collapse font-mono text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-chalk-rule text-xs text-chalk-muted uppercase">
                      <th scope="col" className="py-3.5 pr-4 text-left font-medium w-24">
                        RANK
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-left font-medium">
                        SOLVER
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-left font-medium">
                        CAMPUS
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-left font-medium">
                        TIER
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right font-medium">
                        STREAK
                      </th>
                      <th scope="col" className="py-3.5 pl-4 text-right font-medium">
                        ELO
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-chalk-rule">
                    {individualRows.map((row) => (
                      <tr
                        key={row.rank}
                        className={row.isUser ? 'bg-chalk-hover border-l-2 border-obsidian' : ''}
                      >
                        <td className={`py-4 pr-4 ${row.isUser ? 'pl-3 font-bold' : 'font-semibold'}`}>
                          {row.rank}
                        </td>
                        <td className="py-4 px-4 font-body font-bold">{row.name}</td>
                        <td className="py-4 px-4">{row.campus}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 bg-obsidian text-xs font-semibold ${
                              row.tier === 'PARTNER' ? 'text-brass-obsidian' : 'text-chalk'
                            }`}
                          >
                            {row.tier}
                          </span>
                        </td>
                        <td className={`py-4 px-4 text-right ${row.isUser ? 'font-semibold' : ''}`}>
                          {row.streakDays}D
                        </td>
                        <td className={`py-4 pl-4 text-right ${row.isUser ? 'font-bold' : 'font-semibold'}`}>
                          {row.elo.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Individual List */}
              <div className="md:hidden border-t border-b border-chalk-rule divide-y divide-chalk-rule font-mono text-xs tabular-nums">
                {individualRows.map((row) => (
                  <div
                    key={row.rank}
                    className={`py-3 flex items-center justify-between ${
                      row.isUser ? 'px-2.5 bg-chalk-hover border-l-2 border-obsidian' : ''
                    }`}
                  >
                    <div>
                      <div className="font-body text-[13px] font-bold">
                        {row.rank} · {row.name}
                      </div>
                      <div className="text-[11px] text-chalk-muted mt-0.5">
                        {row.campus} · {row.streakDays}D
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={row.isUser ? 'font-bold' : 'font-semibold'}>
                        {row.elo.toLocaleString()}
                      </div>
                      <span
                        className={`inline-block mt-0.5 px-1.5 py-0.5 bg-obsidian text-[11px] font-semibold ${
                          row.tier === 'PARTNER' ? 'text-brass-obsidian' : 'text-chalk'
                        }`}
                      >
                        {row.tier}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <MobileBottomNav activeTab={isCampusTab ? 'campus' : 'ranks'} onNavigate={onNavigate} />
    </div>
  );
}
