import React, { useRef, useState } from 'react';
import {
  LANDING_MICRO_CASE,
  RANK_LADDER,
  getPercentileForElo,
  getTierForElo,
  mapEmailToCampus,
  type UserState,
  type ViewName,
} from '../data/caseData';
import {
  validateCampusEmail,
  validateDpdpSubmission,
  type AgeBand,
} from '../utils/validation';
import { PercentileRing, RollText } from './Primitives';

interface LandingViewProps {
  user: UserState;
  onNavigate: (view: ViewName, target?: string) => void;
  onCompleteGate: (params: {
    email: string;
    ageBand: AgeBand;
    guardianEmail?: string;
  }) => void;
}

const CAMPUSES_MARQUEE =
  "IIM INDORE IPM · IIT DELHI · SRCC · IIM AHMEDABAD · ST. STEPHEN'S · IIT BOMBAY · BITS PILANI ·";
const TRACKS_MARQUEE =
  'PROFITABILITY · MARKET ENTRY · PRICING · UNIT ECONOMICS · GUESSTIMATES ·';

export function LandingView({ user, onNavigate, onCompleteGate }: LandingViewProps) {
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | 'C' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emailInput, setEmailInput] = useState(user.email);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [ageBand, setAgeBand] = useState<AgeBand | null>(null);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianConsented, setGuardianConsented] = useState(false);
  const [dpdpError, setDpdpError] = useState<string | null>(null);
  const [dpdpOpen, setDpdpOpen] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  const tierInfo = getTierForElo(user.elo);
  const percentileTop = getPercentileForElo(user.elo);
  const debrief = selectedChoice ? LANDING_MICRO_CASE.feedback[selectedChoice] : null;

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    if (id === 'arena-entry') {
      window.setTimeout(() => emailRef.current?.focus(), 250);
    }
  }

  function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateCampusEmail(emailInput);
    if (!result.valid) {
      setEmailError(result.error ?? 'Enter a valid .ac.in or .edu email address.');
      return;
    }
    setEmailError(null);
    setVerifiedEmail(result.normalizedEmail);
    setDpdpError(null);
  }

  function handleDpdpConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!verifiedEmail) return;
    const result = validateDpdpSubmission({
      studentEmail: verifiedEmail,
      ageBand,
      guardianEmail,
      guardianConsented,
    });
    if (!result.valid) {
      setDpdpError(result.error ?? 'Please complete the DPDP age-assurance confirmation.');
      return;
    }
    setDpdpError(null);
    onCompleteGate({
      email: verifiedEmail,
      ageBand: ageBand as AgeBand,
      guardianEmail: ageBand === '17-guardian' ? guardianEmail.trim().toLowerCase() : undefined,
    });
  }

  return (
    <div id="top" className="min-h-screen w-full flex flex-col bg-obsidian text-chalk">
      {/* 1. MINIMAL TOP BAR */}
      <header className="w-full bg-obsidian border-b border-obsidian-rule sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] md:min-h-0 inline-flex items-center font-display text-base md:text-xl tracking-[-0.04em] text-chalk uppercase whitespace-nowrap shrink-0"
          >
            CASEQUEST
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-10">
            <button
              type="button"
              onClick={() => onNavigate('dashboard', 'today-drop')}
              className="roll-link font-mono text-xs tracking-[0.08em] text-obsidian-secondary hover:text-chalk uppercase whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RollText label="TODAY" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="roll-link font-mono text-xs tracking-[0.08em] text-obsidian-secondary hover:text-chalk uppercase whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RollText label="TRACKS" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="roll-link font-mono text-xs tracking-[0.08em] text-obsidian-secondary hover:text-chalk uppercase whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RollText label="CAMPUS" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rank-ladder')}
              className="roll-link font-mono text-xs tracking-[0.08em] text-obsidian-secondary hover:text-chalk uppercase whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RollText label="RANKS" />
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('arena-entry')}
              className="roll-link min-h-[44px] md:min-h-0 px-3 md:px-5 py-2 md:py-2.5 border border-chalk text-chalk hover:bg-chalk hover:text-obsidian font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] uppercase rounded-none transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden md:inline-flex items-center gap-2">
                <RollText label=".AC.IN LOGIN" arrow="→" />
              </span>
              <span className="md:hidden">.AC.IN →</span>
            </button>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden min-h-[44px] px-3 py-2 border border-obsidian-rule text-obsidian-secondary font-mono text-[11px] tracking-[0.06em] uppercase rounded-none cursor-pointer inline-flex items-center"
            >
              {mobileMenuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>

        {/* Minimal Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="md:hidden border-t border-obsidian-rule bg-obsidian divide-y divide-obsidian-rule"
          >
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('dashboard', 'today-drop');
              }}
              className="w-full min-h-[44px] text-left flex items-center px-4 py-3 font-mono text-xs tracking-[0.08em] text-chalk uppercase cursor-pointer"
            >
              TODAY →
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="w-full min-h-[44px] text-left flex items-center px-4 py-3 font-mono text-xs tracking-[0.08em] text-chalk uppercase cursor-pointer"
            >
              TRACKS →
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('campus');
              }}
              className="w-full min-h-[44px] text-left flex items-center px-4 py-3 font-mono text-xs tracking-[0.08em] text-chalk uppercase cursor-pointer"
            >
              CAMPUS →
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rank-ladder')}
              className="w-full min-h-[44px] text-left flex items-center px-4 py-3 font-mono text-xs tracking-[0.08em] text-chalk uppercase cursor-pointer"
            >
              RANKS →
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* MONUMENTAL HERO */}
        <section className="w-full bg-obsidian border-b border-obsidian-rule">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-10 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Monumental Headline & Single Primary Action (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between md:pt-2">
              <div className="flex flex-col gap-5 md:gap-8">
                <h1 className="font-display uppercase tracking-[-0.04em] leading-[0.88] text-[48px] sm:text-[68px] lg:text-[96px] text-chalk">
                  <span className="block text-obsidian-muted">THINK</span>
                  <span className="block text-obsidian-secondary">LIKE A</span>
                  <span className="block text-chalk">PARTNER.</span>
                </h1>

                <p className="font-body text-[15px] md:text-[17px] leading-[1.55] text-obsidian-secondary max-w-[54ch]">
                  Daily MBB case reps for Indian undergrads &amp; MBA aspirants. Built for
                  cold-call precision, Bayesian campus rankings, and zero-fluff diagnostic reps.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-6 pt-1 md:pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard', 'today-drop')}
                    className="roll-link w-full sm:w-auto bg-chalk text-obsidian px-5 md:px-7 py-4 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none border border-chalk hover:bg-obsidian hover:text-chalk transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <RollText label="SOLVE TODAY'S 2-MIN SHARPENER" arrow="→" />
                  </button>

                  <div className="flex items-center gap-2.5 font-mono text-[11px] md:text-xs tracking-[0.06em] text-obsidian-muted uppercase tabular-nums">
                    <span className="w-1.5 h-1.5 bg-vermilion inline-block" aria-hidden="true" />
                    <span>RESETS 00:00 IST</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Playable Micro-Case Preview Panel (5 cols) */}
            <aside id="hero-case" className="lg:col-span-5 border border-obsidian-rule bg-obsidian">
              <div className="px-4 md:px-5 py-3 md:py-3.5 border-b border-obsidian-rule flex items-center justify-between font-mono text-[11px] md:text-xs tracking-[0.06em] uppercase tabular-nums">
                <span className="text-chalk font-medium">{LANDING_MICRO_CASE.header}</span>
                <span className="text-obsidian-muted">{LANDING_MICRO_CASE.duration}</span>
              </div>

              {/* Compact 3x3 Margin Exhibit Table */}
              <div className="px-4 md:px-5 py-3.5 md:py-4 border-b border-obsidian-rule">
                <table className="w-full border-collapse font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-obsidian-rule text-obsidian-muted uppercase">
                      <th scope="col" className="text-left font-medium pb-2 md:pb-2.5">
                        {LANDING_MICRO_CASE.columns[0]}
                      </th>
                      <th scope="col" className="text-right font-medium pb-2 md:pb-2.5">
                        {LANDING_MICRO_CASE.columns[1]}
                      </th>
                      <th scope="col" className="text-right font-medium pb-2 md:pb-2.5">
                        {LANDING_MICRO_CASE.columns[2]}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-obsidian-rule text-chalk">
                    {LANDING_MICRO_CASE.rows.map((row) => (
                      <tr key={row.channel}>
                        <td className="py-2 md:py-2.5 text-left font-body text-[13px] text-obsidian-secondary">
                          {row.channel}
                        </td>
                        <td className="py-2 md:py-2.5 text-right">{row.fy24}</td>
                        <td className="py-2 md:py-2.5 text-right">{row.fy25}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2.5 md:mt-3 pt-2.5 border-t border-obsidian-rule font-mono text-[11px] text-obsidian-muted tabular-nums leading-[1.4]">
                  {LANDING_MICRO_CASE.footnote}
                </p>
              </div>

              {/* Curiosity Hook & Micro-Question */}
              <div className="px-4 md:px-5 py-3.5 md:py-4 border-b border-obsidian-rule">
                <div className="flex items-start md:items-center gap-2 mb-2">
                  <span
                    className="w-1.5 h-1.5 bg-vermilion inline-block shrink-0 mt-1 md:mt-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] tracking-[0.06em] uppercase text-vermilion font-medium tabular-nums leading-[1.35]">
                    {LANDING_MICRO_CASE.hook}
                  </span>
                </div>
                <p className="font-body text-[14px] md:text-[15px] font-bold text-chalk leading-[1.4]">
                  {LANDING_MICRO_CASE.question}
                </p>
              </div>

              {/* 3 Tactile Hairline-Separated Choice Rows */}
              <div
                className="divide-y divide-obsidian-rule"
                role="radiogroup"
                aria-label="Micro-case answer choices"
              >
                {LANDING_MICRO_CASE.choices.map((choice) => {
                  const isSelected = selectedChoice === choice.key;
                  return (
                    <button
                      key={choice.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedChoice(choice.key)}
                      className={`choice-row w-full min-h-[48px] px-4 md:px-5 py-3 md:py-3.5 flex items-center justify-between text-left cursor-pointer ${
                        isSelected ? 'is-selected' : ''
                      }`}
                    >
                      <span className="flex items-center gap-3 md:gap-3.5">
                        <span className="choice-key w-6 h-6 border border-obsidian-rule flex items-center justify-center font-mono text-xs text-obsidian-muted shrink-0">
                          {choice.key}
                        </span>
                        <span className="font-body text-[13px] md:text-[14px] font-medium">
                          {choice.label}
                        </span>
                      </span>
                      <span className="font-mono text-xs opacity-60 shrink-0">→</span>
                    </button>
                  );
                })}
              </div>

              {/* Trap Debrief (Revealed on Click, Zero Score-Shaming) */}
              {debrief && (
                <div className="px-4 md:px-5 py-3.5 border-t border-obsidian-rule bg-obsidian flex flex-col gap-3">
                  <div className="flex flex-col md:flex-row md:items-start gap-1.5 md:gap-2.5">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-[0.06em] shrink-0 md:mt-0.5 ${
                        debrief.correct ? 'text-emerald-obsidian' : 'text-obsidian-muted'
                      }`}
                    >
                      {debrief.tag}
                    </span>
                    <p className="font-body text-[13px] leading-[1.45] text-obsidian-secondary">
                      {debrief.copy}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-obsidian-rule">
                    <span className="font-mono text-[11px] text-obsidian-muted uppercase tracking-[0.04em]">
                      READY FOR DROP #14?
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('player', 'drop-14')}
                      className="min-h-[44px] inline-flex items-center font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-chalk hover:text-emerald-obsidian cursor-pointer"
                    >
                      OPEN FULL CASE →
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* 2. DUAL OPPOSING CAMPUS & TELEMETRY MARQUEE */}
        <section
          id="campus-arena"
          className="w-full bg-obsidian border-b border-obsidian-rule overflow-hidden"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-12 md:pt-16 pb-6 md:pb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.9] text-[32px] md:text-[64px] text-chalk">
              CAMPUS ARENA ©
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="roll-link min-h-[44px] self-start sm:self-auto font-mono text-xs font-semibold tracking-[0.06em] text-obsidian-secondary hover:text-chalk uppercase cursor-pointer"
            >
              <RollText label="VIEW STANDINGS" arrow="→" />
            </button>
          </div>

          <div className="marquee-wrap border-t border-obsidian-rule overflow-hidden py-3.5 md:py-4">
            <div className="marquee-track-left font-display uppercase tracking-[-0.02em] text-lg md:text-2xl text-chalk whitespace-nowrap">
              <span className="pr-8">{CAMPUSES_MARQUEE}</span>
              <span className="pr-8" aria-hidden="true">
                {CAMPUSES_MARQUEE}
              </span>
              <span className="pr-8" aria-hidden="true">
                {CAMPUSES_MARQUEE}
              </span>
              <span className="pr-8" aria-hidden="true">
                {CAMPUSES_MARQUEE}
              </span>
            </div>
          </div>

          <div className="marquee-wrap border-t border-obsidian-rule overflow-hidden py-3.5 md:py-4">
            <div className="marquee-track-right font-mono uppercase tracking-[0.06em] text-xs md:text-sm text-obsidian-muted whitespace-nowrap">
              <span className="pr-8">{TRACKS_MARQUEE}</span>
              <span className="pr-8" aria-hidden="true">
                {TRACKS_MARQUEE}
              </span>
              <span className="pr-8" aria-hidden="true">
                {TRACKS_MARQUEE}
              </span>
              <span className="pr-8" aria-hidden="true">
                {TRACKS_MARQUEE}
              </span>
            </div>
          </div>
        </section>

        {/* 3. ODOMETER ROLLING PROOF STRIP (Chalk #F4F3EF) */}
        <section className="w-full bg-chalk text-obsidian border-b border-chalk-rule">
          <div className="max-w-[1440px] mx-auto grid grid-cols-2 md:grid-cols-4 items-baseline">
            <div className="px-4 md:px-12 py-7 md:py-12 border-r border-b md:border-b-0 border-chalk-rule flex flex-col items-baseline gap-1.5 md:gap-2">
              <span className="font-mono text-[32px] md:text-[40px] font-semibold leading-none tracking-[-0.03em] text-obsidian tabular-nums whitespace-nowrap">
                3x
              </span>
              <span className="font-mono text-[11px] md:text-xs tracking-[0.06em] text-chalk-muted uppercase">
                WEEKLY FLAGSHIP DROPS
              </span>
            </div>
            <div className="px-4 md:px-12 py-7 md:py-12 border-b md:border-b-0 md:border-r border-chalk-rule flex flex-col items-baseline gap-1.5 md:gap-2">
              <span className="font-mono text-[32px] md:text-[40px] font-semibold leading-none tracking-[-0.03em] text-obsidian tabular-nums whitespace-nowrap">
                4x
              </span>
              <span className="font-mono text-[11px] md:text-xs tracking-[0.06em] text-chalk-muted uppercase">
                2-MIN SHARPENERS
              </span>
            </div>
            <div className="px-4 md:px-12 py-7 md:py-12 border-r border-chalk-rule flex flex-col items-baseline gap-1.5 md:gap-2">
              <span className="font-mono text-[32px] md:text-[40px] font-semibold leading-none tracking-[-0.03em] text-obsidian tabular-nums whitespace-nowrap">
                15+
              </span>
              <span className="font-mono text-[11px] md:text-xs tracking-[0.06em] text-chalk-muted uppercase">
                PLAYERS TO UNLOCK CAMPUS INDEX
              </span>
            </div>
            <div className="px-4 md:px-12 py-7 md:py-12 flex flex-col items-baseline gap-1.5 md:gap-2">
              <span className="font-mono text-[26px] md:text-[40px] font-semibold leading-none tracking-[-0.03em] text-obsidian tabular-nums whitespace-nowrap">
                00:00 IST
              </span>
              <span className="font-mono text-[11px] md:text-xs tracking-[0.06em] text-chalk-muted uppercase">
                MIDNIGHT RESET
              </span>
            </div>
          </div>
        </section>

        {/* 4. NUMBERED FULL-WIDTH EDITORIAL ROWS (Chalk #F4F3EF) */}
        <section
          id="how-it-works"
          className="w-full bg-chalk text-obsidian border-b border-chalk-rule"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-14 md:pt-24 pb-8 md:pb-12">
            <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-chalk-muted uppercase mb-3 md:mb-4">
              HOW IT WORKS / SYSTEM
            </p>
            <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.92] text-[34px] md:text-[56px] text-obsidian max-w-[18ch]">
              BUILT FOR COLD-CALL PRECISION.
            </h2>
          </div>

          <div className="max-w-[1440px] mx-auto border-t border-chalk-rule divide-y divide-chalk-rule">
            {[
              {
                num: '01',
                title: '3+4 WEEKLY CADENCE',
                desc: 'Mon/Wed/Fri Flagship Drops + Tue/Thu/Sat/Sun 2-Min Sharpeners',
                tag: 'MON–SUN',
                accent: false,
                action: () => onNavigate('dashboard', 'today-drop'),
              },
              {
                num: '02',
                title: 'GUIDED VS. PARTNER MODE',
                desc: 'Instant difficulty toggle from novice scaffolding to cold-call pressure',
                tag: 'CHALK / OBSIDIAN',
                accent: false,
                action: () => onNavigate('player', 'drop-14'),
              },
              {
                num: '03',
                title: 'BAYESIAN CAMPUS POWER INDEX',
                desc: 'Fair campus rankings where 450-student IPM competes evenly with 4,956-student IIT Delhi',
                tag: 'MIN. 15 ACTIVE',
                accent: true,
                action: () => onNavigate('campus'),
              },
              {
                num: '04',
                title: 'DIAGNOSTIC WHATSAPP SHARE CARDS',
                desc: 'Curiosity-driven trap cards with parameterized numeric twins that stop answer leaks',
                tag: 'ANTI-LEAK',
                accent: false,
                action: () => onNavigate('share'),
              },
            ].map((row) => (
              <button
                key={row.num}
                type="button"
                onClick={row.action}
                className="editorial-row w-full text-left px-4 md:px-12 py-6 md:py-9 flex flex-col md:grid md:grid-cols-12 md:items-center gap-3 md:gap-6 cursor-pointer"
              >
                <div className="flex items-center justify-between md:block md:col-span-2 font-mono text-xs md:text-sm font-medium text-chalk-muted tabular-nums">
                  <span>{row.num}</span>
                  <span
                    className={`md:hidden font-mono text-xs font-medium tracking-[0.06em] uppercase ${
                      row.accent ? 'text-emerald-chalk' : 'text-obsidian'
                    }`}
                  >
                    {row.tag} →
                  </span>
                </div>
                <div className="md:col-span-7 flex flex-col gap-1.5">
                  <h3 className="font-display uppercase tracking-[-0.03em] leading-[0.96] text-[22px] md:text-[28px] text-obsidian">
                    {row.title}
                  </h3>
                  <p className="font-body text-[14px] md:text-[15px] text-chalk-secondary leading-[1.55]">
                    {row.desc}
                  </p>
                </div>
                <div
                  className={`hidden md:flex md:col-span-3 items-center justify-end gap-2 font-mono text-xs font-medium tracking-[0.06em] uppercase tabular-nums ${
                    row.accent ? 'text-emerald-chalk' : 'text-obsidian'
                  }`}
                >
                  <span>{row.tag}</span>
                  <span className="row-arrow" aria-hidden="true">
                    →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 5. CONSULTING RANK LADDER & FRICTIONLESS ENTRY FOOTER (Obsidian) */}
        <section id="rank-ladder" className="w-full bg-obsidian text-chalk">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-14 md:pt-24 pb-12 md:pb-20 border-b border-obsidian-rule">
            <p className="font-mono text-[11px] md:text-xs tracking-[0.08em] text-obsidian-muted uppercase mb-6 md:mb-10">
              RANK LADDER / TELEMETRY
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Desktop Horizontal Progression Bar (9 cols) */}
              <div className="hidden md:block lg:col-span-9">
                <div className="grid grid-cols-6 border border-obsidian-rule divide-x divide-obsidian-rule">
                  {RANK_LADDER.map((tier) => {
                    const reached = user.elo >= tier.minElo;
                    const isNext = tierInfo.next?.name === tier.name;
                    const topText = isNext
                      ? `${tier.minElo} · NEXT`
                      : tier.isSeal
                        ? tier.labelRight
                        : `${tier.minElo}`;
                    return (
                      <div
                        key={tier.name}
                        className="p-4 flex flex-col justify-between min-h-[112px]"
                      >
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            tier.isSeal
                              ? 'text-brass-obsidian font-medium'
                              : isNext
                                ? 'text-emerald-obsidian font-medium'
                                : 'text-obsidian-muted'
                          }`}
                        >
                          {topText}
                        </span>
                        <div>
                          <div className="w-full h-0.5 bg-obsidian-rule mb-3 overflow-hidden">
                            <div
                              className={`h-full ${
                                tier.isSeal
                                  ? 'bg-brass-obsidian'
                                  : reached || isNext
                                    ? 'bg-emerald-obsidian'
                                    : 'bg-obsidian-rule'
                              }`}
                              style={{
                                width: tier.isSeal
                                  ? '100%'
                                  : reached
                                    ? '100%'
                                    : isNext
                                      ? `${tierInfo.progressPct}%`
                                      : '0%',
                              }}
                            />
                          </div>
                          <span
                            className={`font-display text-xs uppercase tracking-[-0.02em] block leading-tight ${
                              tier.isSeal
                                ? 'text-brass-obsidian'
                                : reached || isNext
                                  ? tier.name === 'ANALYST'
                                    ? 'text-obsidian-secondary'
                                    : 'text-chalk'
                                  : 'text-obsidian-muted'
                            }`}
                          >
                            {tier.name}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Minimal SVG Percentile Ring Preview (3 cols) */}
              <div className="lg:col-span-3 border border-obsidian-rule p-4 md:p-5 flex items-center gap-4 md:gap-5 order-first lg:order-last">
                <PercentileRing
                  percent={100 - percentileTop}
                  sizeClass="w-14 h-14 md:w-16 md:h-16"
                />
                <div className="flex flex-col gap-0.5 md:gap-1 font-mono tabular-nums">
                  <span className="text-[11px] md:text-xs font-semibold text-emerald-obsidian tracking-[0.06em]">
                    TOP {percentileTop}%
                  </span>
                  <span className="text-base md:text-lg font-semibold text-chalk leading-none">
                    {user.elo.toLocaleString()} ELO
                  </span>
                  <span className="text-[11px] text-obsidian-muted">
                    {tierInfo.next
                      ? `+${tierInfo.pointsToNext} TO ${tierInfo.next.name}`
                      : 'PARTNER SEAL ACTIVE'}
                  </span>
                </div>
              </div>

              {/* Mobile Vertical Stepped Progression */}
              <div className="md:hidden border border-obsidian-rule divide-y divide-obsidian-rule">
                {RANK_LADDER.map((tier) => {
                  const reached = user.elo >= tier.minElo;
                  const isNext = tierInfo.next?.name === tier.name;
                  return (
                    <div key={tier.name} className="px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2 h-2 inline-block ${
                            tier.isSeal
                              ? 'bg-brass-obsidian'
                              : reached
                                ? 'bg-emerald-obsidian'
                                : isNext
                                  ? 'border border-emerald-obsidian'
                                  : 'bg-obsidian-rule'
                          }`}
                        />
                        <span
                          className={`font-display text-xs uppercase ${
                            tier.isSeal
                              ? 'text-brass-obsidian'
                              : reached || isNext
                                ? tier.name === 'ANALYST'
                                  ? 'text-obsidian-secondary'
                                  : 'text-chalk'
                                : 'text-obsidian-muted'
                          }`}
                        >
                          {tier.name}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          tier.isSeal
                            ? 'text-brass-obsidian font-medium'
                            : isNext
                              ? 'text-emerald-obsidian font-medium'
                              : 'text-obsidian-muted'
                        }`}
                      >
                        {isNext
                          ? `${tier.minElo} · NEXT`
                          : tier.isSeal
                            ? tier.labelRight
                            : tier.minElo}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bold Full-Bleed Footer CTA + Strict .ac.in/.edu & DPDP Gate */}
          <footer id="arena-entry" className="w-full bg-obsidian">
            <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-12 md:pt-20 pb-12 md:pb-16">
              <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.9] text-[34px] md:text-[64px] text-chalk max-w-[20ch] mb-6 md:mb-10">
                READY FOR YOUR NEXT CASE? ENTER THE ARENA →
              </h2>

              {!verifiedEmail ? (
                <form
                  onSubmit={handleEmailSubmit}
                  className="flex flex-col sm:flex-row sm:items-stretch gap-3 sm:gap-0 max-w-[680px] mb-4"
                  noValidate
                >
                  <label htmlFor="campus-email" className="sr-only">
                    Institutional email address
                  </label>
                  <input
                    ref={emailRef}
                    id="campus-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="you@iimidr.ac.in or .edu"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'campus-email-error' : undefined}
                    className={`flex-1 min-h-[48px] bg-obsidian border text-chalk placeholder:text-obsidian-muted px-4 md:px-5 py-3.5 md:py-4 font-mono text-xs md:text-sm rounded-none focus:outline-none focus:border-chalk focus-visible:ring-2 focus-visible:ring-chalk ${
                      emailError ? 'border-vermilion' : 'border-obsidian-rule'
                    }`}
                  />
                  <button
                    type="submit"
                    className="roll-link w-full sm:w-auto min-h-[48px] bg-chalk text-obsidian px-4 md:px-7 py-3.5 md:py-4 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none border border-chalk hover:bg-obsidian hover:text-chalk transition-colors duration-150 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <RollText label="VERIFY & ENTER" arrow="→" />
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleDpdpConfirm}
                  data-testid="dpdp-gate-form"
                  className="max-w-[680px] border border-obsidian-rule bg-obsidian-surface mb-6"
                  noValidate
                >
                  <div className="px-4 md:px-5 py-3.5 border-b border-obsidian-rule flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] md:text-xs tabular-nums">
                      <span className="w-1.5 h-1.5 bg-emerald-obsidian inline-block shrink-0" aria-hidden="true" />
                      <span className="text-emerald-obsidian font-semibold uppercase tracking-[0.05em]">
                        STEP 2 / 2 · DPDP AGE-ASSURANCE
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifiedEmail(null);
                        setDpdpError(null);
                      }}
                      className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-[11px] text-obsidian-secondary hover:text-chalk uppercase tracking-[0.05em] underline underline-offset-4 cursor-pointer"
                    >
                      CHANGE EMAIL
                    </button>
                  </div>

                  <div className="px-4 md:px-5 py-3.5 border-b border-obsidian-rule font-mono text-[11px] md:text-xs text-obsidian-secondary tabular-nums">
                    <span className="text-chalk font-semibold">{verifiedEmail}</span>
                    {' · '}
                    <span>{mapEmailToCampus(verifiedEmail).toUpperCase()}</span>
                  </div>

                  <fieldset className="divide-y divide-obsidian-rule">
                    <legend className="sr-only">DPDP Act 2023 Age Confirmation</legend>
                    <label
                      className={`min-h-[56px] px-4 md:px-5 py-3.5 flex items-start gap-3.5 cursor-pointer transition-colors ${
                        ageBand === '18+' ? 'bg-obsidian text-chalk' : 'hover:bg-obsidian-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dpdp-age-band"
                        value="18+"
                        checked={ageBand === '18+'}
                        onChange={() => {
                          setAgeBand('18+');
                          setDpdpError(null);
                        }}
                        className="mt-1 h-4 w-4 accent-chalk shrink-0"
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.05em] text-chalk">
                          I AM 18+ YEARS OLD
                        </span>
                        <span className="font-body text-xs text-obsidian-secondary leading-[1.45]">
                          Verify directly via institutional email and enter the Daily Quest Dashboard.
                        </span>
                      </span>
                    </label>

                    <label
                      className={`min-h-[56px] px-4 md:px-5 py-3.5 flex items-start gap-3.5 cursor-pointer transition-colors ${
                        ageBand === '17-guardian'
                          ? 'bg-obsidian text-chalk'
                          : 'hover:bg-obsidian-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dpdp-age-band"
                        value="17-guardian"
                        checked={ageBand === '17-guardian'}
                        onChange={() => {
                          setAgeBand('17-guardian');
                          setDpdpError(null);
                        }}
                        className="mt-1 h-4 w-4 accent-chalk shrink-0"
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.05em] text-chalk">
                          I AM 17 (YEAR-1 UNDERGRADUATE)
                        </span>
                        <span className="font-body text-xs text-obsidian-secondary leading-[1.45]">
                          Requires transparent parent/guardian consent confirmation before leaderboard activation.
                        </span>
                      </span>
                    </label>
                  </fieldset>

                  {ageBand === '17-guardian' && (
                    <div className="px-4 md:px-5 py-4 border-t border-obsidian-rule bg-obsidian flex flex-col gap-3.5">
                      <div>
                        <label
                          htmlFor="guardian-email"
                          className="block font-mono text-[11px] uppercase tracking-[0.05em] text-obsidian-secondary mb-2"
                        >
                          PARENT / LEGAL GUARDIAN EMAIL
                        </label>
                        <input
                          id="guardian-email"
                          type="email"
                          required
                          value={guardianEmail}
                          onChange={(e) => {
                            setGuardianEmail(e.target.value);
                            if (dpdpError) setDpdpError(null);
                          }}
                          placeholder="parent.guardian@domain.com"
                          className="w-full min-h-[44px] bg-obsidian border border-obsidian-rule text-chalk placeholder:text-obsidian-muted px-3.5 py-2.5 font-mono text-xs rounded-none focus:outline-none focus:border-chalk"
                        />
                      </div>

                      <label className="min-h-[44px] flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={guardianConsented}
                          onChange={(e) => {
                            setGuardianConsented(e.target.checked);
                            if (dpdpError) setDpdpError(null);
                          }}
                          className="mt-0.5 h-4 w-4 accent-chalk shrink-0"
                        />
                        <span className="font-body text-xs text-obsidian-secondary leading-[1.5]">
                          I confirm my parent or legal guardian has reviewed the DPDP Privacy Note
                          and consented to my campus leaderboard participation.
                        </span>
                      </label>
                    </div>
                  )}

                  {dpdpError && (
                    <div
                      role="alert"
                      className="px-4 md:px-5 py-3 border-t border-obsidian-rule bg-obsidian font-body text-xs text-vermilion leading-[1.5]"
                    >
                      {dpdpError}
                    </div>
                  )}

                  <div className="px-4 md:px-5 py-4 border-t border-obsidian-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-obsidian-muted uppercase tracking-[0.04em]">
                      DPDP ACT 2023 · ZERO DARK PATTERNS
                    </span>
                    <button
                      type="submit"
                      className="roll-link w-full sm:w-auto min-h-[48px] bg-chalk text-obsidian px-6 py-3 font-mono text-xs font-semibold tracking-[0.06em] uppercase rounded-none border border-chalk hover:bg-obsidian hover:text-chalk transition-colors duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <RollText label="CONFIRM & ENTER /TODAY" arrow="→" />
                    </button>
                  </div>
                </form>
              )}

              {emailError && (
                <p
                  id="campus-email-error"
                  role="alert"
                  className="mb-5 md:mb-6 font-body text-xs md:text-sm text-vermilion leading-[1.5] max-w-[680px]"
                >
                  {emailError}
                </p>
              )}

              <p className="font-body text-xs leading-[1.6] text-obsidian-muted max-w-[72ch]">
                DPDP Act Age-Assurance: Players aged 18+ verify directly via institutional{' '}
                <span className="font-mono">.ac.in</span> / <span className="font-mono">.edu</span>{' '}
                email. Year-1 undergraduates aged 17 complete a transparent parent/guardian consent
                confirmation before leaderboard activation—zero dark patterns, zero hidden tracking.{' '}
                <button
                  type="button"
                  onClick={() => setDpdpOpen((prev) => !prev)}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center font-mono text-obsidian-secondary hover:text-chalk underline underline-offset-4 ml-0 md:ml-2 cursor-pointer"
                >
                  DPDP &amp; Privacy Note ↗
                </button>
              </p>

              {dpdpOpen && (
                <div className="mt-4 max-w-[72ch] border border-obsidian-rule bg-obsidian-surface p-4 font-body text-xs text-obsidian-secondary leading-[1.6]">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-chalk mb-1.5">
                    DPDP ACT 2023 · LOCAL-FIRST PILOT
                  </p>
                  <p>
                    CaseQuest stores your practice ELO, streak state, and scratchpad notes locally
                    in your browser during the Jan Pilot. No third-party ad pixels or behavioral
                    brokers are loaded. Institutional emails are used strictly to map campus cohort
                    rankings.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Colophon Hairline Bar */}
            <div className="border-t border-obsidian-rule">
              <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-4 md:py-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] md:text-xs tracking-[0.06em] text-obsidian-muted uppercase tabular-nums">
                <span>© CASEQUEST</span>
                <span>PILOT — JAN COHORT</span>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center text-obsidian-secondary hover:text-chalk transition-colors duration-150 cursor-pointer"
                >
                  BACK TO TOP ↑
                </button>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
