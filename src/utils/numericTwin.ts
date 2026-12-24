import type { CaseOption, CaseStage, ExhibitRow, UserState } from '../data/caseData';

export type TwinId = 'TWIN-A' | 'TWIN-B' | 'TWIN-C';

export const TWIN_IDS: readonly TwinId[] = ['TWIN-A', 'TWIN-B', 'TWIN-C'] as const;

export interface StageTwinOverride {
  rows: ExhibitRow[];
  footnote: string;
  prompt: string;
  hint: string;
  options: CaseOption[];
  takeaway: string;
  shareSub45: string;
  shareSub916: string;
  calcPlaceholder: string;
  marginExample: CaseStage['marginExample'];
}

/**
 * Lightweight 32-bit FNV-1a deterministic hash for client-side numeric-twin assignment.
 */
export function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Generates a persisted session seed for unsigned visitors so their numeric twin
 * remains stable across page reloads until they verify a campus email.
 */
export function generateSessionSeed(): string {
  const randomPart = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `cq-session-${randomPart}`;
}

/**
 * Returns the active seed string: verified campus email takes priority over session seed.
 */
export function getEffectiveTwinSeed(
  user: Pick<UserState, 'email' | 'sessionSeed'>
): string {
  const normalizedEmail = user.email.trim().toLowerCase();
  if (normalizedEmail) return normalizedEmail;
  const session = (user.sessionSeed ?? '').trim().toLowerCase();
  return session || 'cq-session-default';
}

/**
 * Deterministically assigns TWIN-A, TWIN-B, or TWIN-C for a given (seed, caseId) pair.
 */
export function assignTwinId(seed: string, caseId: string): TwinId {
  const key = `${seed.trim().toLowerCase()}::${caseId.trim().toLowerCase()}`;
  const index = fnv1aHash(key) % TWIN_IDS.length;
  return TWIN_IDS[index];
}

/**
 * Resolves a CaseStage with its parameterized numeric-twin values for the assigned TwinId.
 * TWIN-A uses the base stage figures; TWIN-B and TWIN-C apply their exact preset overrides.
 */
export function resolveStageForTwin(stage: CaseStage, twinId: TwinId): CaseStage {
  if (twinId === 'TWIN-A' || !stage.twinVariants) {
    return stage;
  }
  const override = stage.twinVariants[twinId];
  if (!override) {
    return stage;
  }
  return {
    ...stage,
    rows: override.rows,
    footnote: override.footnote,
    prompt: override.prompt,
    hint: override.hint,
    options: override.options,
    takeaway: override.takeaway,
    shareSub45: override.shareSub45,
    shareSub916: override.shareSub916,
    calcPlaceholder: override.calcPlaceholder,
    marginExample: override.marginExample,
  };
}
