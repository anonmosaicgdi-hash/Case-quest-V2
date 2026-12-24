import React, { useCallback, useEffect, useState } from 'react';
import {
  PLAYABLE_CASES,
  evaluateArithmetic,
  getPercentileForElo,
  getTierForElo,
  type DifficultyMode,
  type ShareOutcome,
  type UserState,
} from '../data/caseData';
import {
  assignTwinId,
  getEffectiveTwinSeed,
  resolveStageForTwin,
} from '../utils/numericTwin';
import { PercentileRing } from './Primitives';

interface CasePlayerViewProps {
  caseId: string;
  initialStageIndex: number;
  mode: DifficultyMode;
  user: UserState;
  onModeChange: (mode: DifficultyMode) => void;
  onExit: () => void;
  onRecordAnswer: (params: {
    caseId: string;
    stageIndex: number;
    eloDelta: number;
    outcome: ShareOutcome;
    isFinalStage: boolean;
  }) => void;
  onOpenShare: (caseId: string, stageIndex: number, outcome: ShareOutcome) => void;
  onSaveNote: (noteKey: string, note: string) => void;
}

function formatTimer(seconds: number): string {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function CasePlayerView({
  caseId,
  initialStageIndex,
  mode,
  user,
  onModeChange,
  onExit,
  onRecordAnswer,
  onOpenShare,
  onSaveNote,
}: CasePlayerViewProps) {
  const activeCase = PLAYABLE_CASES[caseId] ?? PLAYABLE_CASES['drop-14'];
  const safeInitialIdx = Math.min(Math.max(0, initialStageIndex), activeCase.stages.length - 1);

  const [stageIndex, setStageIndex] = useState(safeInitialIdx);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [lockedResult, setLockedResult] = useState<{
    isCorrect: boolean;
    eloDelta: number;
    newElo: number;
    newPercentile: number;
    outcome: ShareOutcome;
  } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(activeCase.durationSeconds);

  // Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState('');
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPreview, setCalcPreview] = useState('');

  const twinId = assignTwinId(getEffectiveTwinSeed(user), activeCase.id);
  const rawStage = activeCase.stages[stageIndex] ?? activeCase.stages[0];
  const stage = resolveStageForTwin(rawStage, twinId);
  const isPartner = mode === 'partner';
  const isSharpener = activeCase.kind === 'sharpener';
  const noteKey = `${activeCase.id}-${stage.stageNumber}`;
  const noteValue = user.scratchNotes[noteKey] ?? '';

  const tierInfoBefore = getTierForElo(user.elo);
  const previewEloGain = isPartner ? stage.eloGainPartner : stage.eloGainGuided;

  // Reset stage selection state and timer when switching stages or cases
  useEffect(() => {
    setStageIndex(Math.min(Math.max(0, initialStageIndex), activeCase.stages.length - 1));
    setSelectedOption(null);
    setHintOpen(false);
    setRevealOpen(false);
    setLockedResult(null);
    setSecondsLeft(activeCase.durationSeconds);
    setCalcExpr('');
    setCalcDisplay('0');
    setCalcPreview('');
  }, [caseId, initialStageIndex, activeCase.stages.length, activeCase.durationSeconds]);

  // Countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleLockAnswer = useCallback(() => {
    if (!selectedOption) return;
    if (lockedResult) {
      setRevealOpen(true);
      return;
    }
    const isCorrect = selectedOption === stage.correctKey;
    const eloDelta = isCorrect
      ? isPartner
        ? stage.eloGainPartner
        : stage.eloGainGuided
      : isPartner
        ? stage.eloMissPartner
        : stage.eloMissGuided;
    const newElo = Math.max(1000, user.elo + eloDelta);
    const newPercentile = getPercentileForElo(newElo);
    const outcome: ShareOutcome = isCorrect ? 'cracked' : 'caught';

    setLockedResult({ isCorrect, eloDelta, newElo, newPercentile, outcome });
    setRevealOpen(true);
    onRecordAnswer({
      caseId: activeCase.id,
      stageIndex,
      eloDelta,
      outcome,
      isFinalStage: stageIndex >= activeCase.stages.length - 1,
    });
  }, [
    selectedOption,
    lockedResult,
    stage,
    isPartner,
    user.elo,
    onRecordAnswer,
    activeCase.id,
    stageIndex,
  ]);

  // Keyboard shortcuts: A-D select, Enter lock, Escape close drawers
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') setCalcOpen(false);
        return;
      }
      const upper = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(upper) && !revealOpen) {
        setSelectedOption(upper as 'A' | 'B' | 'C' | 'D');
      } else if (e.key === 'Enter' && selectedOption && !revealOpen) {
        handleLockAnswer();
      } else if (e.key === 'Escape') {
        if (calcOpen) setCalcOpen(false);
        else if (revealOpen) setRevealOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOption, revealOpen, calcOpen, handleLockAnswer]);

  function handleNextStage() {
    if (stageIndex < activeCase.stages.length - 1) {
      setStageIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHintOpen(false);
      setRevealOpen(false);
      setLockedResult(null);
      setSecondsLeft(activeCase.durationSeconds);
    } else {
      onExit();
    }
  }

  function handleCalcKey(key: string) {
    if (key === 'C') {
      setCalcExpr('');
      setCalcPreview('');
      setCalcDisplay('0');
    } else if (key === 'BACK') {
      const next = calcExpr.slice(0, -1);
      setCalcExpr(next);
      setCalcDisplay(next || '0');
    } else if (key === '=') {
      const evaluated = evaluateArithmetic(calcExpr);
      if (evaluated === null) {
        setCalcDisplay('ERR');
        setCalcExpr('');
      } else {
        setCalcPreview(`${calcExpr} =`);
        const str = String(evaluated);
        setCalcExpr(str);
        setCalcDisplay(str);
      }
    } else {
      const next = calcExpr + key;
      setCalcExpr(next);
      setCalcDisplay(next);
    }
  }

  function handleCalcAction(action: 'percent' | 'margin') {
    if (action === 'percent') {
      const val = parseFloat(calcDisplay) || 0;
      const result = String(Number((val / 100).toFixed(4)));
      setCalcPreview(`${val}% =`);
      setCalcExpr(result);
      setCalcDisplay(result);
    } else {
      const rawVal = parseFloat(calcExpr);
      if (!calcExpr || Number.isNaN(rawVal) || rawVal <= 0) {
        setCalcPreview(stage.marginExample.preview);
        setCalcExpr('');
        setCalcDisplay(stage.marginExample.result);
      } else {
        const contrib = rawVal * stage.marginExample.defaultRate;
        const gap = contrib - stage.marginExample.defaultFixedCost;
        setCalcPreview(
          `${rawVal} × ${(stage.marginExample.defaultRate * 100).toFixed(1)}% = ₹${contrib.toFixed(2)} vs ₹${stage.marginExample.defaultFixedCost}`
        );
        setCalcExpr('');
        setCalcDisplay(`${gap < 0 ? '−₹' : '+₹'}${Math.abs(gap).toFixed(2)}`);
      }
    }
  }

  const tierAfter = lockedResult ? getTierForElo(lockedResult.newElo) : tierInfoBefore;

  return (
    <div
      className={`min-h-screen w-full flex flex-col transition-colors duration-200 ${
        isPartner ? 'bg-obsidian text-chalk' : 'bg-chalk text-obsidian'
      }`}
    >
      {/* 1. DISTRACTION-FREE CASE ROOM HEADER (#0B0D10) */}
      <header className="w-full bg-obsidian text-chalk border-b border-obsidian-rule sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-2.5 md:py-0 md:h-16 flex items-center justify-between gap-2 md:gap-6">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] text-obsidian-secondary hover:text-chalk uppercase cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk px-1 py-1"
          >
            ← EXIT
          </button>

          <div className="flex items-center gap-2 md:gap-3 font-mono text-[11px] md:text-xs tracking-[0.04em] md:tracking-[0.06em] uppercase tabular-nums min-w-0">
            <span data-testid="player-stage-stamp" className="text-chalk font-medium truncate">
              {isSharpener ? (
                <>
                  <span className="hidden md:inline">
                    2-MIN SHARPENER · STAGE {String(stage.stageNumber).padStart(2, '0')} /{' '}
                    {String(stage.totalStages).padStart(2, '0')} · {stage.stageTag}
                  </span>
                  <span className="md:hidden">
                    2-MIN · {String(stage.stageNumber).padStart(2, '0')} /{' '}
                    {String(stage.totalStages).padStart(2, '0')}
                  </span>
                </>
              ) : (
                <>
                  <span className="hidden md:inline">{activeCase.code} · </span>
                  STAGE {String(stage.stageNumber).padStart(2, '0')} /{' '}
                  {String(stage.totalStages).padStart(2, '0')} · {stage.stageTag}
                </>
              )}
            </span>
            <span
              data-testid="player-twin-tag"
              className="px-1.5 md:px-2 py-0.5 border border-obsidian-rule text-obsidian-secondary text-[11px] font-medium tracking-[0.05em] whitespace-nowrap shrink-0"
            >
              {twinId}
            </span>
            {isPartner && (
              <span className="hidden lg:inline-flex px-2.5 py-1 border border-vermilion text-vermilion text-[11px] font-medium items-center gap-1.5 whitespace-nowrap shrink-0">
                <span className="w-1.5 h-1.5 bg-vermilion inline-block" aria-hidden="true" />
                <span>1.25× ELO ACTIVE</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 md:gap-5 shrink-0">
            <div className="flex items-center gap-1.5 md:gap-2 font-mono text-xs md:text-sm font-semibold tracking-[0.04em] text-chalk tabular-nums">
              <span
                className={`w-1.5 h-1.5 inline-block ${
                  isPartner ? 'bg-vermilion' : 'bg-emerald-obsidian'
                }`}
                aria-hidden="true"
              />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <div className="hidden md:inline-flex" role="group" aria-label="Case mode">
              <button
                type="button"
                aria-pressed={!isPartner}
                onClick={() => onModeChange('guided')}
                className={`px-3.5 py-2 font-mono text-xs tracking-[0.06em] uppercase rounded-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                  !isPartner
                    ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                    : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                }`}
              >
                GUIDED
              </button>
              <button
                type="button"
                aria-pressed={isPartner}
                onClick={() => onModeChange('partner')}
                className={`px-3.5 py-2 font-mono text-xs tracking-[0.06em] uppercase rounded-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                  isPartner
                    ? 'font-semibold bg-obsidian text-chalk border border-vermilion'
                    : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
                }`}
              >
                PARTNER (1.25×)
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Mode Switch Row */}
        <div className="md:hidden px-4 pb-2.5 flex items-center justify-between gap-2">
          <div className="grid grid-cols-2 w-full" role="group" aria-label="Case mode">
            <button
              type="button"
              aria-pressed={!isPartner}
              onClick={() => onModeChange('guided')}
              className={`min-h-[44px] px-2 py-2 font-mono text-[11px] tracking-[0.05em] uppercase rounded-none cursor-pointer ${
                !isPartner
                  ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                  : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule'
              }`}
            >
              GUIDED
            </button>
            <button
              type="button"
              aria-pressed={isPartner}
              onClick={() => onModeChange('partner')}
              className={`min-h-[44px] px-2 py-2 font-mono text-[11px] tracking-[0.05em] uppercase rounded-none cursor-pointer ${
                isPartner
                  ? 'font-semibold bg-obsidian text-chalk border border-vermilion'
                  : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule'
              }`}
            >
              PARTNER (1.25×)
            </button>
          </div>
        </div>

        {isPartner && (
          <div className="md:hidden px-4 pb-2.5 flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-vermilion uppercase">
            <span className="w-1.5 h-1.5 bg-vermilion inline-block" aria-hidden="true" />
            <span>1.25× ELO ACTIVE · COLD-CALL MODE</span>
          </div>
        )}
      </header>

      {/* MAIN WAR ROOM WORKSPACE */}
      <main
        className={`flex-1 w-full pb-28 md:pb-36 transition-colors duration-200 ${
          isPartner ? 'bg-obsidian text-chalk' : 'bg-chalk text-obsidian'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-6 md:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* 2. MOBILE-SAFE 3x5 DATA EXHIBIT (5 cols) */}
          <section aria-labelledby="exhibit-heading" className="lg:col-span-5">
            <p
              id="exhibit-heading"
              className={`font-mono text-[11px] md:text-xs font-medium tracking-[0.05em] md:tracking-[0.06em] uppercase mb-3 md:mb-4 tabular-nums ${
                isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'
              }`}
            >
              {stage.exhibitTitle}
            </p>

            <div
              className={`border-t border-b ${
                isPartner ? 'border-obsidian-rule' : 'border-chalk-rule'
              }`}
            >
              <table className="w-full border-collapse font-mono text-xs tabular-nums">
                <thead>
                  <tr
                    className={`border-b uppercase text-[11px] md:text-xs ${
                      isPartner
                        ? 'border-obsidian-rule text-obsidian-muted'
                        : 'border-chalk-rule text-chalk-muted'
                    }`}
                  >
                    <th scope="col" className="text-left font-medium leading-tight py-2.5 md:py-3 pr-2 md:pr-3">
                      {stage.columns[0]}
                    </th>
                    <th scope="col" className="text-right font-medium leading-tight py-2.5 md:py-3 px-2 md:px-3">
                      {stage.columns[1]}
                    </th>
                    <th scope="col" className="text-right font-medium leading-tight py-2.5 md:py-3 pl-2 md:pl-3">
                      {stage.columns[2]}
                    </th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    isPartner ? 'divide-obsidian-rule' : 'divide-chalk-rule'
                  }`}
                >
                  {stage.rows.map((row) => (
                    <tr
                      key={row.label}
                      className={
                        row.highlight
                          ? isPartner
                            ? 'bg-obsidian-hover border-l-2 border-vermilion'
                            : 'bg-chalk-hover border-l-2 border-obsidian'
                          : ''
                      }
                    >
                      <td
                        className={`py-3 md:py-3.5 pr-2 md:pr-3 text-left font-body text-[13px] md:text-sm ${
                          row.highlight ? 'pl-2.5 md:pl-3 font-bold' : 'font-medium'
                        }`}
                      >
                        {row.label}
                      </td>
                      <td
                        className={`py-3 md:py-3.5 px-2 md:px-3 text-right ${
                          row.highlight ? 'font-semibold' : ''
                        }`}
                      >
                        {row.col2}
                      </td>
                      <td
                        className={`py-3 md:py-3.5 pl-2 md:pl-3 text-right ${
                          row.highlight ? 'pr-2.5 md:pr-3 font-semibold' : ''
                        }`}
                      >
                        {row.col3}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p
              className={`mt-2.5 md:mt-3 font-mono text-[11px] md:text-xs leading-[1.45] md:leading-[1.5] tabular-nums ${
                isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'
              }`}
            >
              {stage.footnote}
            </p>

            {/* Stage Selector Strip for Multi-Stage Cases */}
            {activeCase.stages.length > 1 && (
              <div
                className={`mt-6 pt-4 border-t flex items-center gap-2 ${
                  isPartner ? 'border-obsidian-rule' : 'border-chalk-rule'
                }`}
              >
                <span
                  className={`font-mono text-[11px] uppercase tracking-[0.05em] mr-2 ${
                    isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'
                  }`}
                >
                  STAGES
                </span>
                {activeCase.stages.map((st, idx) => {
                  const isCurrent = idx === stageIndex;
                  const isDone = user.completedStages.includes(`${activeCase.id}-s${st.stageNumber}`);
                  return (
                    <button
                      key={st.stageNumber}
                      type="button"
                      onClick={() => {
                        setStageIndex(idx);
                        setSelectedOption(null);
                        setHintOpen(false);
                        setRevealOpen(false);
                        setLockedResult(null);
                      }}
                      className={`min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 inline-flex items-center justify-center px-2.5 py-1 font-mono text-[11px] tabular-nums border cursor-pointer transition-colors ${
                        isCurrent
                          ? isPartner
                            ? 'bg-chalk text-obsidian border-chalk font-semibold'
                            : 'bg-obsidian text-chalk border-obsidian font-semibold'
                          : isDone
                            ? 'border-emerald-obsidian text-emerald-obsidian'
                            : isPartner
                              ? 'border-obsidian-rule text-obsidian-muted hover:text-chalk'
                              : 'border-chalk-rule text-chalk-muted hover:text-obsidian'
                      }`}
                    >
                      0{st.stageNumber}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. SCENARIO PROMPT, COLLAPSIBLE HINT & 4 DECISION ROWS (7 cols) */}
          <section aria-label="Case decision" className="lg:col-span-7 flex flex-col gap-4 md:gap-6">
            <div className="flex items-center justify-between font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] uppercase tabular-nums">
              <span className={isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'}>
                {tierInfoBefore.current.name} · {user.elo.toLocaleString()} ELO
              </span>
              <span
                className={`font-medium ${
                  isPartner ? 'text-emerald-obsidian' : 'text-emerald-chalk'
                }`}
              >
                +{previewEloGain} ELO {isPartner ? 'POTENTIAL (1.25×)' : 'POTENTIAL'}
              </span>
            </div>

            <h1 className="font-body text-[18px] md:text-[24px] font-bold leading-[1.35] max-w-[66ch]">
              {stage.prompt}
            </h1>

            {/* Collapsible Partner Hint (Guided Mode Only) */}
            {!isPartner && (
              <div className="border border-chalk-rule">
                <button
                  type="button"
                  aria-expanded={hintOpen}
                  aria-controls="hint-body"
                  onClick={() => setHintOpen((prev) => !prev)}
                  className="w-full min-h-[44px] px-3.5 md:px-5 py-2.5 md:py-3.5 flex items-center justify-between font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] uppercase cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian"
                >
                  <span className="text-emerald-chalk">PARTNER HINT</span>
                  <span className="text-chalk-muted">{hintOpen ? '− COLLAPSE' : '+ EXPAND'}</span>
                </button>
                {hintOpen && (
                  <div
                    id="hint-body"
                    className="px-3.5 md:px-5 pb-3.5 md:pb-4 pt-2 md:pt-2 border-t border-chalk-rule font-body text-[13px] md:text-sm text-chalk-secondary leading-[1.55]"
                  >
                    {stage.hint}
                  </div>
                )}
              </div>
            )}

            {/* 4 Tactile Hairline Decision Rows */}
            <div
              className={`border-t border-b divide-y ${
                isPartner
                  ? 'border-obsidian-rule divide-obsidian-rule'
                  : 'border-chalk-rule divide-chalk-rule'
              }`}
              role="radiogroup"
              aria-label="Decision options"
            >
              {stage.options.map((option) => {
                const isSelected = selectedOption === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedOption(option.key)}
                    className={`${
                      isPartner ? 'decision-row-partner' : 'decision-row-guided'
                    } ${isSelected ? 'is-selected' : ''} w-full min-h-[54px] px-3.5 md:px-5 py-3 md:py-4 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                      isPartner ? 'focus-visible:ring-chalk' : 'focus-visible:ring-obsidian'
                    }`}
                  >
                    <span className="flex items-center gap-3 md:gap-4">
                      <span
                        className={`keycap w-6 h-6 md:w-7 md:h-7 border flex items-center justify-center font-mono text-xs font-semibold shrink-0 ${
                          isPartner ? 'border-obsidian-rule' : 'border-chalk-rule'
                        }`}
                      >
                        {option.key}
                      </span>
                      <span className="font-body text-[14px] md:text-[15px] font-medium leading-[1.35]">
                        {option.text}
                      </span>
                    </span>
                    <span className="font-mono text-xs opacity-60 shrink-0">→</span>
                  </button>
                );
              })}
            </div>

            <p
              className={`hidden md:block font-mono text-[11px] tracking-[0.05em] uppercase ${
                isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'
              }`}
            >
              KEYBOARD: PRESS A–D TO SELECT · ENTER TO LOCK
            </p>
          </section>
        </div>
      </main>

      {/* 4. FLOATING SCRATCHPAD + CALCULATOR TRIGGER (Desktop) */}
      <div className="hidden md:block fixed bottom-[84px] right-12 z-40">
        <button
          type="button"
          aria-expanded={calcOpen}
          aria-controls="calc-drawer"
          onClick={() => setCalcOpen((prev) => !prev)}
          className="px-4 py-2.5 bg-obsidian text-chalk border border-obsidian-rule hover:border-chalk font-mono text-xs font-medium tracking-[0.06em] uppercase rounded-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
        >
          SCRATCHPAD + CALC
        </button>
      </div>

      {/* SCRATCHPAD + CALCULATOR DRAWER */}
      {calcOpen && (
        <aside
          id="calc-drawer"
          aria-label="Scratchpad and calculator"
          className="fixed bottom-[76px] md:bottom-[132px] left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-12 w-[calc(100%-32px)] max-w-[358px] md:w-[340px] bg-obsidian text-chalk border border-obsidian-rule z-50"
        >
          <div className="px-3.5 md:px-4 py-2.5 md:py-3 border-b border-obsidian-rule flex items-center justify-between font-mono text-[11px] md:text-xs tracking-[0.06em] uppercase">
            <span>SCRATCHPAD + CALC</span>
            <button
              type="button"
              onClick={() => setCalcOpen(false)}
              className="min-h-[44px] md:min-h-0 inline-flex items-center text-obsidian-secondary hover:text-chalk cursor-pointer px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
            >
              CLOSE ×
            </button>
          </div>

          <div className="px-3.5 md:px-4 py-2.5 md:py-3 border-b border-obsidian-rule text-right font-mono tabular-nums">
            <div className="text-[11px] text-obsidian-muted min-h-[16px] truncate">
              {calcPreview}
            </div>
            <div className="text-xl md:text-2xl font-semibold text-chalk truncate">
              {calcDisplay}
            </div>
          </div>

          <div className="grid grid-cols-2 border-b border-obsidian-rule divide-x divide-obsidian-rule font-mono text-[11px]">
            <button
              type="button"
              onClick={() => handleCalcAction('percent')}
              className="min-h-[44px] md:py-2.5 hover:bg-chalk hover:text-obsidian uppercase tracking-[0.05em] cursor-pointer"
            >
              % OF VAL
            </button>
            <button
              type="button"
              onClick={() => handleCalcAction('margin')}
              className="min-h-[44px] md:py-2.5 hover:bg-chalk hover:text-obsidian uppercase tracking-[0.05em] cursor-pointer"
            >
              MARGIN (R−C)/R
            </button>
          </div>

          <div className="grid grid-cols-4 divide-x divide-y divide-obsidian-rule border-b border-obsidian-rule font-mono text-sm tabular-nums">
            <button
              type="button"
              onClick={() => handleCalcKey('C')}
              className="min-h-[44px] md:py-3 text-vermilion hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              C
            </button>
            <button
              type="button"
              onClick={() => handleCalcKey('BACK')}
              className="min-h-[44px] md:py-3 text-obsidian-secondary hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              ⌫
            </button>
            <button
              type="button"
              onClick={() => handleCalcKey('/')}
              className="min-h-[44px] md:py-3 text-obsidian-secondary hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              ÷
            </button>
            <button
              type="button"
              onClick={() => handleCalcKey('*')}
              className="min-h-[44px] md:py-3 text-obsidian-secondary hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              ×
            </button>

            {['7', '8', '9'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleCalcKey(k)}
                className="min-h-[44px] md:py-3 hover:bg-chalk hover:text-obsidian cursor-pointer"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleCalcKey('-')}
              className="min-h-[44px] md:py-3 text-obsidian-secondary hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              −
            </button>

            {['4', '5', '6'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleCalcKey(k)}
                className="min-h-[44px] md:py-3 hover:bg-chalk hover:text-obsidian cursor-pointer"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleCalcKey('+')}
              className="min-h-[44px] md:py-3 text-obsidian-secondary hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              +
            </button>

            {['1', '2', '3'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleCalcKey(k)}
                className="min-h-[44px] md:py-3 hover:bg-chalk hover:text-obsidian cursor-pointer"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleCalcKey('=')}
              className="row-span-2 py-3 bg-chalk text-obsidian font-semibold hover:bg-obsidian-secondary cursor-pointer"
            >
              =
            </button>

            <button
              type="button"
              onClick={() => handleCalcKey('0')}
              className="col-span-2 min-h-[44px] md:py-3 hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleCalcKey('.')}
              className="min-h-[44px] md:py-3 hover:bg-chalk hover:text-obsidian cursor-pointer"
            >
              .
            </button>
          </div>

          <div className="p-3">
            <label htmlFor="scratch-note" className="sr-only">
              Scratchpad note
            </label>
            <input
              id="scratch-note"
              type="text"
              value={noteValue}
              onChange={(e) => onSaveNote(noteKey, e.target.value)}
              placeholder={stage.calcPlaceholder}
              className="w-full bg-obsidian border border-obsidian-rule text-chalk placeholder:text-obsidian-muted px-3 py-2 font-mono text-[11px] md:text-xs rounded-none focus:outline-none focus:border-chalk focus-visible:ring-2 focus-visible:ring-chalk"
            />
          </div>
        </aside>
      )}

      {/* STICKY BOTTOM ACTION BAR */}
      <div
        className={`fixed bottom-0 left-0 right-0 border-t z-30 transition-colors duration-200 ${
          isPartner ? 'bg-obsidian border-obsidian-rule' : 'bg-chalk border-chalk-rule'
        }`}
      >
        {/* Desktop Bar */}
        <div className="hidden md:flex max-w-[1440px] mx-auto px-12 py-3 items-center justify-between gap-6">
          <span
            className={`font-mono text-xs tracking-[0.05em] uppercase tabular-nums ${
              isPartner ? 'text-obsidian-muted' : 'text-chalk-muted'
            }`}
          >
            {selectedOption
              ? lockedResult
                ? `OPTION ${selectedOption} LOCKED · REVIEW DEBRIEF`
                : `OPTION ${selectedOption} SELECTED · READY TO LOCK`
              : 'SELECT OPTION A–D TO LOCK ANSWER'}
          </span>
          <button
            type="button"
            disabled={!selectedOption}
            onClick={handleLockAnswer}
            className={`min-h-[52px] min-w-[260px] px-8 py-3.5 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none transition-opacity duration-150 ${
              isPartner ? 'bg-chalk text-obsidian' : 'bg-obsidian text-chalk'
            } ${!selectedOption ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:opacity-90'}`}
          >
            {lockedResult ? 'VIEW DEBRIEF →' : 'LOCK ANSWER →'}
          </button>
        </div>

        {/* Mobile Docked Split Bar */}
        <div className="md:hidden px-4 py-3">
          <div
            className={`grid grid-cols-[auto_1fr] border divide-x rounded-none ${
              isPartner
                ? 'border-obsidian-rule divide-obsidian-rule'
                : 'border-chalk-rule divide-chalk-rule'
            }`}
          >
            <button
              type="button"
              aria-expanded={calcOpen}
              aria-controls="calc-drawer"
              onClick={() => setCalcOpen((prev) => !prev)}
              className={`min-h-[48px] px-3.5 font-mono text-[11px] font-medium tracking-[0.06em] uppercase rounded-none cursor-pointer whitespace-nowrap ${
                isPartner ? 'bg-obsidian text-chalk' : 'bg-chalk text-obsidian'
              }`}
            >
              CALC + NOTE
            </button>
            <button
              type="button"
              disabled={!selectedOption}
              onClick={handleLockAnswer}
              className={`w-full min-h-[48px] px-4 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none transition-opacity duration-150 ${
                isPartner ? 'bg-chalk text-obsidian' : 'bg-obsidian text-chalk'
              } ${!selectedOption ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {lockedResult
                ? 'VIEW DEBRIEF →'
                : selectedOption
                  ? `LOCK OPTION ${selectedOption} →`
                  : 'LOCK ANSWER →'}
            </button>
          </div>
        </div>
      </div>

      {/* 5. POST-DECISION DIAGNOSTIC TRAP REVEAL (#0B0D10) */}
      {revealOpen && lockedResult && (
        <section
          aria-label="Diagnostic trap debrief"
          className="fixed inset-x-0 bottom-0 bg-obsidian text-chalk border-t border-obsidian-rule z-50"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-5 md:py-8">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 md:px-3 py-1 md:py-1.5 border font-mono text-[11px] md:text-xs font-semibold tracking-[0.05em] md:tracking-[0.06em] uppercase ${
                    lockedResult.isCorrect
                      ? 'border-emerald-obsidian text-emerald-obsidian'
                      : 'border-vermilion text-vermilion'
                  }`}
                >
                  {lockedResult.isCorrect
                    ? 'TRAP SPOTTED'
                    : `CAUGHT BY THE ${stage.trapPct}% TRAP`}
                </span>
                <span className="hidden md:inline font-mono text-xs text-obsidian-muted uppercase tracking-[0.05em]">
                  STAGE {String(stage.stageNumber).padStart(2, '0')} /{' '}
                  {String(stage.totalStages).padStart(2, '0')} DEBRIEF
                </span>
              </div>

              <button
                type="button"
                onClick={() => setRevealOpen(false)}
                className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-[11px] md:text-xs text-obsidian-secondary hover:text-chalk uppercase tracking-[0.05em] md:tracking-[0.06em] cursor-pointer px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
              >
                <span className="hidden md:inline">REVIEW EXHIBIT ×</span>
                <span className="md:hidden">CLOSE ×</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center">
              {/* Partner Takeaway (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-3 md:gap-4 order-2 lg:order-1">
                <p className="font-body text-[13px] md:text-[16px] leading-[1.5] md:leading-[1.55] text-chalk max-w-[66ch]">
                  {stage.takeaway}
                </p>
                <div className="flex items-start md:items-center gap-2 md:gap-2.5 font-mono text-[11px] md:text-xs tracking-[0.04em] md:tracking-[0.05em] uppercase text-vermilion tabular-nums">
                  <span
                    className="w-1.5 h-1.5 bg-vermilion inline-block shrink-0 mt-1 md:mt-0"
                    aria-hidden="true"
                  />
                  <span>{stage.cohortTrapStat}</span>
                </div>
              </div>

              {/* ELO Delta & Percentile Ring (5 cols) */}
              <div className="lg:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-obsidian-rule p-3.5 md:p-5 order-1 lg:order-2">
                <div className="flex items-center gap-3.5 md:gap-4">
                  <PercentileRing
                    percent={100 - lockedResult.newPercentile}
                    strokeColor={lockedResult.isCorrect ? '#23A88C' : '#E63B2E'}
                    sizeClass="w-12 h-12 md:w-14 md:h-14"
                  />
                  <div className="flex flex-col gap-0.5 font-mono tabular-nums">
                    <span
                      className={`text-[11px] md:text-xs font-semibold tracking-[0.06em] ${
                        lockedResult.isCorrect ? 'text-emerald-obsidian' : 'text-vermilion'
                      }`}
                    >
                      TOP {lockedResult.newPercentile}%
                    </span>
                    <span className="text-xs md:text-sm font-semibold text-chalk">
                      {lockedResult.eloDelta >= 0
                        ? `+${lockedResult.eloDelta}`
                        : `−${Math.abs(lockedResult.eloDelta)}`}{' '}
                      ELO → {lockedResult.newElo.toLocaleString()} ELO
                    </span>
                    <span
                      className={`text-[11px] md:text-xs ${
                        lockedResult.isCorrect
                          ? 'text-emerald-obsidian'
                          : isPartner
                            ? 'text-vermilion'
                            : 'text-obsidian-secondary'
                      }`}
                    >
                      {tierAfter.next
                        ? lockedResult.newElo >= tierInfoBefore.current.minElo + 200
                          ? `${tierAfter.current.name} UNLOCKED`
                          : `+${tierAfter.pointsToNext} ELO TO ${tierAfter.next.name}`
                        : 'PARTNER SEAL ACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="min-h-[48px] sm:min-h-0 px-3 sm:px-5 py-3 bg-chalk text-obsidian font-mono text-[11px] md:text-xs font-semibold tracking-[0.05em] md:tracking-[0.06em] uppercase text-center rounded-none hover:bg-obsidian-secondary cursor-pointer whitespace-nowrap"
                  >
                    {stageIndex < activeCase.stages.length - 1
                      ? 'NEXT STAGE →'
                      : 'BACK TO DASHBOARD →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenShare(activeCase.id, stageIndex, lockedResult.outcome)}
                    className="min-h-[48px] sm:min-h-0 px-3 sm:px-5 py-3 border border-chalk text-chalk font-mono text-[11px] md:text-xs font-medium tracking-[0.05em] md:tracking-[0.06em] uppercase text-center rounded-none hover:bg-chalk hover:text-obsidian cursor-pointer whitespace-nowrap"
                  >
                    <span className="hidden sm:inline">SHARE TRAP CARD →</span>
                    <span className="sm:hidden">SHARE TRAP →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
