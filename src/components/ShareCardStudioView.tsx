import React, { useState } from 'react';
import {
  CAMPUS_STANDINGS,
  PLAYABLE_CASES,
  getTierForElo,
  type ShareOutcome,
  type UserState,
} from '../data/caseData';
import {
  assignTwinId,
  getEffectiveTwinSeed,
  resolveStageForTwin,
  type TwinId,
} from '../utils/numericTwin';
import { CaseQuestQrCode, PercentileRing } from './Primitives';

interface ShareCardStudioViewProps {
  user: UserState;
  caseId: string;
  stageIndex: number;
  initialOutcome: ShareOutcome;
  onBack: () => void;
}

function drawCardToCanvas(params: {
  width: number;
  height: number;
  outcome: ShareOutcome;
  caseId: string;
  caseCode: string;
  twinId: TwinId;
  category: string;
  title: string;
  subtitle: string;
  harderThanPct: number;
  survivedPct: number;
  stageNumber: number;
  tierName: string;
  elo: number;
  campus: string;
  campusRank: string;
  isStory: boolean;
}) {
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = params.width * scale;
  canvas.height = params.height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  const isCaught = params.outcome === 'caught';
  const accent = isCaught ? '#E63B2E' : '#23A88C';
  const pad = 24;

  // Obsidian background
  ctx.fillStyle = '#0B0D10';
  ctx.fillRect(0, 0, params.width, params.height);

  // Outer hairline frame
  ctx.strokeStyle = '#242830';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, params.width - 1, params.height - 1);

  // Top semantic accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, params.width, 4);

  // Top metadata
  ctx.fillStyle = '#8A8F99';
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillText(`CASEQUEST · ${params.caseCode}`, pad, 38);
  ctx.fillStyle = '#F4F3EF';
  ctx.textAlign = 'right';
  ctx.fillText(params.twinId, params.width - pad, 38);
  ctx.textAlign = 'left';

  // Headline (wrapped)
  ctx.fillStyle = '#F4F3EF';
  const fontSize = params.isStory ? 30 : 28;
  ctx.font = `900 ${fontSize}px "Archivo Black", sans-serif`;
  const words = params.title.split(' ');
  let line = '';
  let y = 76;
  const maxW = params.width - pad * 2;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, pad, y);
      line = w;
      y += fontSize * 0.96;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, pad, y);

  // Subtitle
  ctx.fillStyle = '#B4B7BE';
  ctx.font = '400 12px "DM Sans", sans-serif';
  let subY = y + 26;
  const subWords = params.subtitle.split(' ');
  line = '';
  for (const w of subWords) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, pad, subY);
      line = w;
      subY += 18;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, pad, subY);

  // Percentile Ring Box
  const ringBoxY = params.isStory ? params.height - 235 : params.height - 196;
  ctx.strokeStyle = '#242830';
  ctx.strokeRect(pad + 0.5, ringBoxY + 0.5, params.width - pad * 2 - 1, 76);

  const cx = pad + 38;
  const cy = ringBoxY + 38;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.strokeStyle = '#242830';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const fillFrac = isCaught ? params.harderThanPct / 100 : 1 - 0.11;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fillFrac);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillText(`HARDER THAN ${params.harderThanPct}%`, cx + 34, cy - 4);
  ctx.fillStyle = '#B4B7BE';
  ctx.font = '400 11px "IBM Plex Mono", monospace';
  ctx.fillText("OF TODAY'S COHORT", cx + 34, cy + 14);

  // Telemetry line
  if (params.isStory) {
    const tBoxY = params.height - 144;
    ctx.strokeStyle = '#242830';
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 0.5, tBoxY + 0.5, params.width - pad * 2 - 1, 52);
    ctx.fillStyle = '#F4F3EF';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(`${params.tierName} · ${params.elo.toLocaleString()} ELO`, pad + 14, tBoxY + 22);
    ctx.fillStyle = '#B4B7BE';
    ctx.font = '400 11px "IBM Plex Mono", monospace';
    ctx.fillText(`${params.campus.toUpperCase()} · RANK #${params.campusRank}`, pad + 14, tBoxY + 39);
  } else {
    ctx.fillStyle = '#F4F3EF';
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${params.tierName} · ${params.elo.toLocaleString()} ELO · ${params.campus.toUpperCase()}`,
      pad,
      params.height - 92
    );
  }

  // Footer divider
  const footY = params.height - 76;
  ctx.beginPath();
  ctx.moveTo(pad, footY);
  ctx.lineTo(params.width - pad, footY);
  ctx.strokeStyle = '#242830';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Footer CTA
  ctx.fillStyle = '#F4F3EF';
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.fillText(
    `ONLY ${params.survivedPct}% SURVIVED STAGE ${params.stageNumber}.`,
    pad,
    footY + 24
  );
  ctx.fillText('TRY YOUR NUMERIC TWIN →', pad, footY + 38);
  ctx.fillStyle = '#8A8F99';
  ctx.font = '400 10px "IBM Plex Mono", monospace';
  ctx.fillText(`CASEQUEST.IN/${params.caseId.toUpperCase()}`, pad, footY + 54);

  // QR mini placeholder on canvas
  const qrSize = 44;
  const qrX = params.width - pad - qrSize - 8;
  const qrY = footY + 14;
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(qrX, qrY, qrSize + 8, qrSize + 8);
  ctx.fillStyle = '#0B0D10';
  const cell = qrSize / 11;
  const blocks = [
    [0, 0, 3, 3], [8, 0, 3, 3], [0, 8, 3, 3],
    [4, 0, 1, 1], [6, 0, 1, 2], [4, 2, 2, 1],
    [0, 4, 2, 1], [3, 4, 2, 2], [6, 4, 1, 1],
    [8, 4, 3, 1], [1, 6, 1, 1], [5, 6, 2, 2],
    [8, 6, 1, 2], [10, 6, 1, 1], [4, 9, 2, 2],
    [7, 9, 1, 1], [9, 9, 2, 2],
  ];
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillRect(qrX + 4 + bx * cell, qrY + 4 + by * cell, bw * cell, bh * cell);
  }
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(qrX + 4 + 1 * cell, qrY + 4 + 1 * cell, cell, cell);
  ctx.fillRect(qrX + 4 + 9 * cell, qrY + 4 + 1 * cell, cell, cell);
  ctx.fillRect(qrX + 4 + 1 * cell, qrY + 4 + 9 * cell, cell, cell);

  const link = document.createElement('a');
  link.download = `casequest-${params.caseCode.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${params.isStory ? '9x16' : '4x5'}-${params.outcome}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function ShareCardStudioView({
  user,
  caseId,
  stageIndex,
  initialOutcome,
  onBack,
}: ShareCardStudioViewProps) {
  const [outcome, setOutcome] = useState<ShareOutcome>(initialOutcome);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const activeCase = PLAYABLE_CASES[caseId] ?? PLAYABLE_CASES['drop-14'];
  const twinId = assignTwinId(getEffectiveTwinSeed(user), activeCase.id);
  const rawStage = activeCase.stages[stageIndex] ?? activeCase.stages[1] ?? activeCase.stages[0];
  const stage = resolveStageForTwin(rawStage, twinId);
  const tierInfo = getTierForElo(user.elo);
  const campusRow = CAMPUS_STANDINGS.find((c) => c.name === user.campus) ?? CAMPUS_STANDINGS[1];

  const isCaught = outcome === 'caught';
  const accentColor = isCaught ? '#E63B2E' : '#23A88C';
  const headline = isCaught
    ? `CAUGHT BY THE ${stage.trapPct}% TRAP.`
    : `CRACKED THE ${stage.survivedPct}% TRAP.`;
  const ringPercent = isCaught ? stage.harderThanPct : 89;
  const shareSlug = activeCase.id.toUpperCase();

  function handleCopyCaption() {
    const text = `${headline} (${activeCase.code} · ${twinId} · ${activeCase.category})\nOnly ${stage.survivedPct}% survived Stage ${stage.stageNumber}. My standing: ${tierInfo.current.name} · ${user.elo.toLocaleString()} ELO (${user.campus}).\nTry your numeric twin → https://casequest.in/${activeCase.id}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedCaption(true);
    window.setTimeout(() => setCopiedCaption(false), 2400);
  }

  function handleDownload(isStory: boolean) {
    drawCardToCanvas({
      width: isStory ? 315 : 360,
      height: isStory ? 560 : 450,
      outcome,
      caseId: activeCase.id,
      caseCode: activeCase.code,
      twinId,
      category: activeCase.category,
      title: headline,
      subtitle: isStory ? stage.shareSub916 : stage.shareSub45,
      harderThanPct: stage.harderThanPct,
      survivedPct: stage.survivedPct,
      stageNumber: stage.stageNumber,
      tierName: tierInfo.current.name,
      elo: user.elo,
      campus: user.campus,
      campusRank: campusRow.rank,
      isStory,
    });
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      {/* STUDIO CONTROL BAR (#0B0D10) */}
      <header className="w-full border-b border-obsidian-rule bg-obsidian sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-3 md:py-0 md:h-[72px] flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">
          <div className="flex items-center justify-between md:justify-start gap-4">
            <div className="flex items-center gap-3 md:gap-4">
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-xs font-medium tracking-[0.06em] text-obsidian-secondary hover:text-chalk uppercase cursor-pointer whitespace-nowrap"
              >
                ← BACK
              </button>
              <span className="text-obsidian-rule font-mono">/</span>
              <span className="font-display text-base md:text-lg tracking-[-0.04em] uppercase text-chalk whitespace-nowrap">
                CASEQUEST
              </span>
              <span className="hidden sm:inline text-obsidian-rule font-mono">/</span>
              <span className="hidden sm:inline font-mono text-xs font-medium tracking-[0.06em] uppercase text-obsidian-secondary whitespace-nowrap">
                SHARE CARD STUDIO
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyCaption}
              className="md:hidden min-h-[44px] inline-flex items-center px-3 py-1.5 border border-obsidian-rule font-mono text-[11px] text-chalk uppercase whitespace-nowrap cursor-pointer"
            >
              {copiedCaption ? 'COPIED ✓' : 'COPY TEXT'}
            </button>
          </div>

          <div
            className="grid grid-cols-2 md:inline-flex"
            role="group"
            aria-label="Share card outcome state"
          >
            <button
              type="button"
              aria-pressed={isCaught}
              onClick={() => setOutcome('caught')}
              className={`min-h-[44px] px-3 md:px-4 py-2 font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                isCaught
                  ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                  : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
              }`}
            >
              <span className="hidden sm:inline">CAUGHT BY THE {stage.trapPct}% TRAP</span>
              <span className="sm:hidden">CAUGHT ({stage.trapPct}%)</span>
            </button>
            <button
              type="button"
              aria-pressed={!isCaught}
              onClick={() => setOutcome('cracked')}
              className={`min-h-[44px] px-3 md:px-4 py-2 font-mono text-[11px] md:text-xs tracking-[0.05em] md:tracking-[0.06em] uppercase rounded-none cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                !isCaught
                  ? 'font-semibold bg-chalk text-obsidian border border-chalk'
                  : 'font-medium bg-obsidian text-obsidian-secondary border border-obsidian-rule hover:text-chalk'
              }`}
            >
              <span className="hidden sm:inline">CRACKED THE {stage.survivedPct}% TRAP</span>
              <span className="sm:hidden">CRACKED ({stage.survivedPct}%)</span>
            </button>
          </div>
        </div>
      </header>

      {/* SIDE-BY-SIDE 4:5 & 9:16 SHARE ARTBOARDS */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-12 py-8 md:py-12 flex flex-col items-center justify-center gap-10">
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-10 lg:gap-16 w-full">
          {/* 4:5 ARTBOARD (360x450) */}
          <section aria-label="4:5 WhatsApp feed share card" className="w-full max-w-[358px] sm:w-[360px] flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-xs text-obsidian-muted uppercase tabular-nums">
              <span>4:5 · WHATSAPP / FEED</span>
              <span>360 × 450 PX</span>
            </div>

            <article className="w-full max-w-[358px] sm:w-[360px] h-[450px] bg-obsidian border border-obsidian-rule flex flex-col justify-between relative">
              <div
                className={`w-full h-1 shrink-0 transition-colors duration-200 ${
                  isCaught ? 'bg-vermilion' : 'bg-emerald-obsidian'
                }`}
              />

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-obsidian-muted uppercase tabular-nums mb-3">
                    <span className="truncate">
                      CASEQUEST · {activeCase.code}
                    </span>
                    <span
                      data-testid="share-45-twin"
                      className="px-1.5 py-0.5 border border-obsidian-rule text-chalk font-semibold whitespace-nowrap shrink-0"
                    >
                      {twinId}
                    </span>
                  </div>
                  <h1 className="font-display text-[28px] sm:text-[30px] leading-[0.92] tracking-[-0.04em] uppercase text-chalk">
                    {headline}
                  </h1>
                  <p className="mt-3 font-body text-xs text-obsidian-secondary leading-[1.5]">
                    {stage.shareSub45}
                  </p>
                </div>

                {/* SVG PERCENTILE RING */}
                <div className="border border-obsidian-rule p-3.5 flex items-center gap-3.5">
                  <PercentileRing
                    percent={ringPercent}
                    strokeColor={accentColor}
                    sizeClass="w-12 h-12"
                  />
                  <div className="font-mono tabular-nums">
                    <div
                      className={`text-xs font-semibold uppercase tracking-[0.05em] ${
                        isCaught ? 'text-vermilion' : 'text-emerald-obsidian'
                      }`}
                    >
                      HARDER THAN {stage.harderThanPct}%
                    </div>
                    <div className="text-xs text-obsidian-secondary mt-0.5">
                      OF TODAY&apos;S COHORT
                    </div>
                  </div>
                </div>

                {/* TELEMETRY + ANTI-LEAK QR FOOTER */}
                <div className="flex flex-col gap-3">
                  <div className="font-mono text-[11px] text-obsidian-secondary tabular-nums">
                    <span className="text-chalk font-semibold">
                      {tierInfo.current.name} · {user.elo.toLocaleString()} ELO
                    </span>{' '}
                    · {user.campus.toUpperCase()}
                  </div>
                  <div className="pt-3 border-t border-obsidian-rule flex items-center justify-between gap-3">
                    <div className="font-mono tabular-nums">
                      <div className="text-[11px] text-chalk font-semibold leading-[1.35]">
                        ONLY {stage.survivedPct}% SURVIVED STAGE {stage.stageNumber}. TRY YOUR NUMERIC TWIN →
                      </div>
                      <div className="text-[11px] text-obsidian-muted mt-1">
                        CASEQUEST.IN/{shareSlug}
                      </div>
                    </div>
                    <CaseQuestQrCode size={44} />
                  </div>
                </div>
              </div>
            </article>

            <button
              type="button"
              onClick={() => handleDownload(false)}
              className="w-full min-h-[44px] py-3 border border-obsidian-rule hover:border-chalk font-mono text-xs font-medium tracking-[0.06em] uppercase text-chalk cursor-pointer transition-colors"
            >
              DOWNLOAD 4:5 PNG ↓
            </button>
          </section>

          {/* 9:16 ARTBOARD (315x560) */}
          <section aria-label="9:16 Stories share card" className="flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-xs text-obsidian-muted uppercase tabular-nums">
              <span>9:16 · STORIES / STATUS</span>
              <span>315 × 560 PX</span>
            </div>

            <article className="w-[315px] h-[560px] bg-obsidian border border-obsidian-rule flex flex-col justify-between relative">
              <div
                className={`w-full h-1 shrink-0 transition-colors duration-200 ${
                  isCaught ? 'bg-vermilion' : 'bg-emerald-obsidian'
                }`}
              />

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-obsidian-muted uppercase tabular-nums mb-1.5">
                    <span className="truncate">
                      CASEQUEST · {activeCase.code}
                    </span>
                    <span
                      data-testid="share-916-twin"
                      className="px-1.5 py-0.5 border border-obsidian-rule text-chalk font-semibold whitespace-nowrap shrink-0"
                    >
                      {twinId}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-obsidian-muted uppercase tracking-[0.06em] mb-3">
                    {activeCase.category}
                  </div>
                  <h2 className="font-display text-[32px] leading-[0.9] tracking-[-0.04em] uppercase text-chalk">
                    {headline}
                  </h2>
                  <p className="mt-4 font-body text-xs text-obsidian-secondary leading-[1.55]">
                    {stage.shareSub916}
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="border border-obsidian-rule p-4 flex items-center gap-3.5">
                    <PercentileRing
                      percent={ringPercent}
                      strokeColor={accentColor}
                      sizeClass="w-12 h-12"
                    />
                    <div className="font-mono tabular-nums">
                      <div
                        className={`text-xs font-semibold uppercase tracking-[0.05em] ${
                          isCaught ? 'text-vermilion' : 'text-emerald-obsidian'
                        }`}
                      >
                        HARDER THAN {stage.harderThanPct}%
                      </div>
                      <div className="text-xs text-obsidian-secondary mt-0.5">
                        OF TODAY&apos;S COHORT
                      </div>
                    </div>
                  </div>

                  <div className="border border-obsidian-rule p-3.5 font-mono text-xs tabular-nums">
                    <div className="text-chalk font-semibold">
                      {tierInfo.current.name} · {user.elo.toLocaleString()} ELO
                    </div>
                    <div className="text-obsidian-secondary mt-0.5">
                      {user.campus.toUpperCase()} · RANK #{campusRow.rank}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-obsidian-rule flex items-center justify-between gap-3">
                  <div className="font-mono tabular-nums">
                    <div className="text-[11px] text-chalk font-semibold leading-[1.35]">
                      ONLY {stage.survivedPct}% SURVIVED STAGE {stage.stageNumber}. TRY YOUR NUMERIC TWIN →
                    </div>
                    <div className="text-[11px] text-obsidian-muted mt-1">
                      CASEQUEST.IN/{shareSlug}
                    </div>
                  </div>
                  <CaseQuestQrCode size={44} />
                </div>
              </div>
            </article>

            <button
              type="button"
              onClick={() => handleDownload(true)}
              className="w-full min-h-[44px] py-3 border border-obsidian-rule hover:border-chalk font-mono text-xs font-medium tracking-[0.06em] uppercase text-chalk cursor-pointer transition-colors"
            >
              DOWNLOAD 9:16 PNG ↓
            </button>
          </section>
        </div>

        {/* Copy WhatsApp Caption Control */}
        <div className="hidden md:flex items-center gap-4 pt-2 border-t border-obsidian-rule w-full max-w-[740px] justify-between">
          <span className="font-mono text-xs text-obsidian-muted uppercase tracking-[0.05em]">
            ANTI-LEAK NUMERIC TWIN ENABLED · ZERO ANSWER SPOILERS
          </span>
          <button
            type="button"
            onClick={handleCopyCaption}
            className="px-5 py-2.5 bg-chalk text-obsidian font-mono text-xs font-semibold tracking-[0.06em] uppercase hover:bg-obsidian-secondary cursor-pointer whitespace-nowrap transition-colors"
          >
            {copiedCaption ? 'CAPTION COPIED ✓' : 'COPY WHATSAPP CAPTION →'}
          </button>
        </div>
      </main>
    </div>
  );
}
