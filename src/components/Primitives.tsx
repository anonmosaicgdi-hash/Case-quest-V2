import React from 'react';
import type { ViewName } from '../data/caseData';

interface RollTextProps {
  label: string;
  arrow?: string;
}

export function RollText({ label, arrow }: RollTextProps) {
  return (
    <>
      <span className="roll-mask">
        <span className="roll-track">
          <span>{label}</span>
          <span aria-hidden="true">{label}</span>
        </span>
      </span>
      {arrow ? (
        <span className="roll-arrow" aria-hidden="true">
          {arrow}
        </span>
      ) : null}
    </>
  );
}

interface PercentileRingProps {
  percent: number; // e.g., 86 means top 14% filled
  strokeColor?: string;
  trackColor?: string;
  sizeClass?: string;
  radius?: number;
  viewBox?: number;
}

export function PercentileRing({
  percent,
  strokeColor = '#23A88C',
  trackColor = '#242830',
  sizeClass = 'w-14 h-14',
  radius = 28,
  viewBox = 64,
}: PercentileRingProps) {
  const center = viewBox / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <svg
      className={`${sizeClass} shrink-0 -rotate-90`}
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      aria-hidden="true"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth="2.5"
      />
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeDasharray={circumference.toFixed(2)}
        strokeDashoffset={dashOffset.toFixed(2)}
        style={{ transition: 'stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </svg>
  );
}

export function CaseQuestQrCode({ size = 44 }: { size?: number }) {
  return (
    <div className="bg-chalk p-1.5 shrink-0" aria-label="QR code to CaseQuest Drop 14">
      <svg width={size} height={size} viewBox="0 0 11 11" shapeRendering="crispEdges">
        <rect width="11" height="11" fill="#F4F3EF" />
        <path
          fill="#0B0D10"
          d="M0 0h3v3H0zM1 1h1v1H1zM8 0h3v3H8zM9 1h1v1H9zM0 8h3v3H0zM1 9h1v1H1zM4 0h1v1H4zM6 0h1v2H6zM4 2h2v1H4zM0 4h2v1H0zM3 4h2v2H3zM6 4h1v1H6zM8 4h3v1H8zM1 6h1v1H1zM5 6h2v2H5zM8 6h1v2H8zM10 6h1v1h-1zM4 9h2v2H4zM7 9h1v1H7zM9 9h2v2H9z"
        />
      </svg>
    </div>
  );
}

interface WorkspaceHeaderProps {
  activeTab: 'today' | 'tracks' | 'campus' | 'ranks' | 'profile';
  elo: number;
  tierName: string;
  onNavigate: (view: ViewName, target?: string) => void;
}

export function WorkspaceHeader({
  activeTab,
  elo,
  tierName,
  onNavigate,
}: WorkspaceHeaderProps) {
  const navItems: { key: 'today' | 'tracks' | 'campus' | 'ranks'; label: string; view: ViewName; target?: string }[] = [
    { key: 'today', label: 'TODAY', view: 'dashboard', target: 'today-drop' },
    { key: 'tracks', label: 'TRACKS', view: 'dashboard', target: 'foundation-tracks' },
    { key: 'campus', label: 'CAMPUS', view: 'campus' },
    { key: 'ranks', label: 'RANKS', view: 'campus', target: 'individual' },
  ];

  const isProfileActive = activeTab === 'profile';

  return (
    <header className="w-full bg-obsidian border-b border-obsidian-rule sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="min-h-[44px] md:min-h-0 inline-flex items-center font-display text-base md:text-xl tracking-[-0.04em] text-chalk uppercase whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
        >
          CASEQUEST
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-10 h-full">
          {navItems.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.view, item.target)}
                className={`roll-link h-full border-t-2 font-mono text-xs tracking-[0.08em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
                  isActive
                    ? 'border-chalk text-chalk font-semibold'
                    : 'border-transparent text-obsidian-secondary hover:text-chalk font-medium'
                }`}
              >
                <RollText label={item.label} />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          data-testid="header-profile-btn"
          aria-current={isProfileActive ? 'page' : undefined}
          onClick={() => onNavigate('profile')}
          className={`min-h-[44px] md:min-h-0 inline-flex items-center px-3 md:px-4 py-1.5 md:py-2 border font-mono text-[11px] md:text-xs font-medium tracking-[0.06em] uppercase tabular-nums rounded-none whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chalk ${
            isProfileActive
              ? 'border-chalk bg-chalk text-obsidian font-semibold'
              : 'border-obsidian-rule hover:border-chalk bg-obsidian text-chalk'
          }`}
        >
          <span>
            <span className="hidden sm:inline">{tierName} · </span>
            <span className="sm:hidden">PROFILE · </span>
            {elo.toLocaleString()}
          </span>
        </button>
      </div>
    </header>
  );
}

interface MobileBottomNavProps {
  activeTab: 'today' | 'tracks' | 'campus' | 'ranks';
  onNavigate: (view: ViewName, target?: string) => void;
}

export function MobileBottomNav({ activeTab, onNavigate }: MobileBottomNavProps) {
  const items: { key: 'today' | 'tracks' | 'campus' | 'ranks'; label: string; view: ViewName; target?: string }[] = [
    { key: 'today', label: 'TODAY', view: 'dashboard', target: 'today-drop' },
    { key: 'tracks', label: 'TRACKS', view: 'dashboard', target: 'foundation-tracks' },
    { key: 'campus', label: 'CAMPUS', view: 'campus' },
    { key: 'ranks', label: 'RANKS', view: 'campus', target: 'individual' },
  ];

  return (
    <nav
      aria-label="Bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-obsidian border-t border-obsidian-rule z-40 grid grid-cols-4 divide-x divide-obsidian-rule"
    >
      {items.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <button
            key={item.key}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(item.view, item.target)}
            className={`min-h-[52px] flex items-center justify-center border-t-2 font-mono text-[11px] tracking-[0.05em] uppercase cursor-pointer ${
              isActive
                ? 'border-chalk text-chalk font-semibold'
                : 'border-transparent text-obsidian-secondary font-medium'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
