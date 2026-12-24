import type { LeaderboardTab, ViewName } from '../data/caseData';

export type AgeBand = '18+' | '17-guardian';

export interface EmailValidationResult {
  valid: boolean;
  normalizedEmail: string;
  error?: string;
}

export interface DpdpValidationResult {
  valid: boolean;
  error?: string;
}

export interface ParsedRoute {
  view: ViewName;
  dashboardTab: 'today' | 'tracks';
  leaderboardTab: LeaderboardTab;
  caseId: string;
  stageIndex: number;
  trackId: string;
}

const BASIC_EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

/**
 * Enforces strict `.ac.in` or `.edu` institutional email suffix validation.
 */
export function validateCampusEmail(rawEmail: string): EmailValidationResult {
  const normalized = rawEmail.trim().toLowerCase();
  if (!normalized || !BASIC_EMAIL_RE.test(normalized)) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error:
        'Please enter a valid institutional email ending in .ac.in or .edu (for example, you@iimidr.ac.in).',
    };
  }

  const parts = normalized.split('@');
  const domain = parts[1] ?? '';

  const isAcIn = domain.endsWith('.ac.in') && domain.length > '.ac.in'.length;
  const isEdu = domain.endsWith('.edu') && domain.length > '.edu'.length;

  if (!isAcIn && !isEdu) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: `Only verified .ac.in or .edu campus emails can enter the arena. "${domain}" is not an eligible institutional domain.`,
    };
  }

  // Reject malformed leading/consecutive dots in the institution subdomain
  const prefix = isAcIn
    ? domain.slice(0, -'.ac.in'.length)
    : domain.slice(0, -'.edu'.length);

  if (!prefix || prefix.startsWith('.') || prefix.endsWith('.') || prefix.includes('..')) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error:
        'Please enter a valid institutional email ending in .ac.in or .edu (for example, you@iimidr.ac.in).',
    };
  }

  return {
    valid: true,
    normalizedEmail: normalized,
  };
}

/**
 * Validates the interactive DPDP Act 2023 age-assurance confirmation step.
 */
export function validateDpdpSubmission(params: {
  studentEmail: string;
  ageBand: AgeBand | null;
  guardianEmail: string;
  guardianConsented: boolean;
}): DpdpValidationResult {
  if (!params.ageBand) {
    return {
      valid: false,
      error: 'Select your age confirmation option before entering the arena.',
    };
  }

  if (params.ageBand === '18+') {
    return { valid: true };
  }

  const normalizedGuardian = params.guardianEmail.trim().toLowerCase();
  const normalizedStudent = params.studentEmail.trim().toLowerCase();

  if (!normalizedGuardian || !BASIC_EMAIL_RE.test(normalizedGuardian)) {
    return {
      valid: false,
      error: 'Enter a valid parent or legal guardian email address to record consent.',
    };
  }

  if (normalizedGuardian === normalizedStudent) {
    return {
      valid: false,
      error: 'Parent or guardian email must be different from your student campus email.',
    };
  }

  if (!params.guardianConsented) {
    return {
      valid: false,
      error:
        'Confirm parent/guardian consent under the DPDP Act before activating campus leaderboard access.',
    };
  }

  return { valid: true };
}

/**
 * Parses a browser pathname into an application view and route parameters.
 * Default `/` ALWAYS resolves to the Landing page.
 */
export function parseRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '/landing') {
    return {
      view: 'landing',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean === '/today') {
    return {
      view: 'dashboard',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean === '/tracks') {
    return {
      view: 'dashboard',
      dashboardTab: 'tracks',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean.startsWith('/tracks/')) {
    const slug = clean.slice('/tracks/'.length) || 'track-01';
    return {
      view: 'track',
      dashboardTab: 'tracks',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: slug,
    };
  }

  if (clean === '/profile') {
    return {
      view: 'profile',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean === '/case' || clean.startsWith('/case/')) {
    const slug = clean.startsWith('/case/') ? clean.slice('/case/'.length) : 'drop-14';
    const caseId = slug || 'drop-14';
    return {
      view: 'player',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId,
      stageIndex: caseId === 'drop-14' ? 1 : 0,
      trackId: 'track-01',
    };
  }

  if (clean === '/campus') {
    return {
      view: 'campus',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean === '/ranks') {
    return {
      view: 'campus',
      dashboardTab: 'today',
      leaderboardTab: 'individual',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  if (clean === '/share') {
    return {
      view: 'share',
      dashboardTab: 'today',
      leaderboardTab: 'campus',
      caseId: 'drop-14',
      stageIndex: 1,
      trackId: 'track-01',
    };
  }

  return {
    view: 'landing',
    dashboardTab: 'today',
    leaderboardTab: 'campus',
    caseId: 'drop-14',
    stageIndex: 1,
    trackId: 'track-01',
  };
}

/**
 * Maps an internal view transition to a clean browser URL path.
 */
export function routeToPath(view: ViewName, target?: string): string {
  switch (view) {
    case 'landing':
      return '/';
    case 'dashboard':
      return target === 'foundation-tracks' ? '/tracks' : '/today';
    case 'track':
      return `/tracks/${target || 'track-01'}`;
    case 'profile':
      return '/profile';
    case 'player':
      return `/case/${target || 'drop-14'}`;
    case 'campus':
      return target === 'individual' ? '/ranks' : '/campus';
    case 'share':
      return '/share';
    default:
      return '/';
  }
}
