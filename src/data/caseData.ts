import type { StageTwinOverride, TwinId } from '../utils/numericTwin';

export type ViewName =
  | 'landing'
  | 'dashboard'
  | 'player'
  | 'campus'
  | 'share'
  | 'track'
  | 'profile';
export type DifficultyMode = 'guided' | 'partner';
export type LeaderboardTab = 'campus' | 'individual';
export type ShareOutcome = 'caught' | 'cracked';
export type CaseKind = 'flagship' | 'sharpener' | 'track';

export interface ExhibitRow {
  label: string;
  col2: string;
  col3: string;
  highlight?: boolean;
}

export interface CaseOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface CaseStage {
  stageNumber: number;
  totalStages: number;
  stageTag: string;
  exhibitTitle: string;
  columns: [string, string, string];
  rows: ExhibitRow[];
  footnote: string;
  prompt: string;
  hint: string;
  options: CaseOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  takeaway: string;
  cohortTrapStat: string;
  trapPct: number;
  survivedPct: number;
  harderThanPct: number;
  shareSub45: string;
  shareSub916: string;
  calcPlaceholder: string;
  marginExample: {
    preview: string;
    result: string;
    defaultRate: number;
    defaultFixedCost: number;
  };
  eloGainGuided: number;
  eloGainPartner: number;
  eloMissGuided: number;
  eloMissPartner: number;
  twinVariants?: Partial<Record<'TWIN-B' | 'TWIN-C', StageTwinOverride>>;
}

export interface PlayableCase {
  id: string;
  code: string;
  kind: CaseKind;
  durationSeconds: number;
  title: string;
  subtitle: string;
  category: string;
  stages: CaseStage[];
}

export type DrillStatus = 'COMPLETED' | 'PLAYABLE' | 'LOCKED';
export type ResourceType = 'GUIDE' | 'VIDEO' | 'FRAMEWORK';

export interface TrackDrillItem {
  index: string;
  title: string;
  format: 'FLAGSHIP' | '2-MIN' | 'DRILL';
  duration: string;
  status: DrillStatus;
  caseId?: string;
  stageIndex?: number;
  stageToken?: string;
  releaseNote?: string;
}

export interface TrackResource {
  id: string;
  type: ResourceType;
  title: string;
  source: string;
  duration: string;
  url: string;
}

export interface FoundationTrack {
  id: string;
  index: string;
  title: string;
  brief: string;
  completedDrills: number;
  totalDrills: number;
  caseId: string;
  drills: TrackDrillItem[];
  resources: TrackResource[];
}

export interface AttemptRecord {
  id: string;
  caseId: string;
  caseCode: string;
  caseTitle: string;
  stageIndex: number;
  stageTag: string;
  kind: 'FLAGSHIP' | '2-MIN';
  mode: DifficultyMode;
  twinId: TwinId;
  outcome: ShareOutcome;
  eloDelta: number;
  timestamp: string;
}

export interface CampusStanding {
  rank: string;
  name: string;
  active: number;
  ugTotal?: number;
  accuracy: number | null;
  powerIndex: number | null;
  delta7d: number | null;
  status: 'QUALIFIED' | 'LOCKED';
  quorumTarget?: number;
}

export interface IndividualStanding {
  rank: string;
  name: string;
  campus: string;
  tier: string;
  streakDays: number;
  elo: number;
  isUser?: boolean;
}

export interface RankTier {
  name: string;
  minElo: number;
  labelRight?: string;
  isSeal?: boolean;
}

export interface UserState {
  email: string;
  sessionSeed: string;
  campus: string;
  dpdpVerified: boolean;
  ageBand?: '18+' | '17-guardian';
  guardianEmail?: string;
  defaultMode: DifficultyMode;
  elo: number;
  streakDays: number;
  cohortRank: number;
  percentileTop: number;
  completedDropToday: boolean;
  completedStages: string[];
  attemptHistory: AttemptRecord[];
  lastOutcome: ShareOutcome;
  lastCaseId: string;
  lastStageIndex: number;
  trackProgress: Record<string, number>;
  scratchNotes: Record<string, string>;
}

export const INITIAL_ATTEMPT_HISTORY: AttemptRecord[] = [
  {
    id: 'att-seed-01',
    caseId: 'sharpener-sat',
    caseCode: 'SHARPENER #19',
    caseTitle: 'Low-Cost Airline Ancillary Yield Leak',
    stageIndex: 0,
    stageTag: 'YIELD VS CASK',
    kind: '2-MIN',
    mode: 'partner',
    twinId: 'TWIN-B',
    outcome: 'cracked',
    eloDelta: 30,
    timestamp: '2026-12-23T15:40:00.000Z',
  },
  {
    id: 'att-seed-02',
    caseId: 'drop-14',
    caseCode: 'DROP #14',
    caseTitle: 'Quick-Commerce Dark Store Margin Collapse',
    stageIndex: 0,
    stageTag: 'THROUGHPUT CHECK',
    kind: 'FLAGSHIP',
    mode: 'guided',
    twinId: 'TWIN-A',
    outcome: 'cracked',
    eloDelta: 26,
    timestamp: '2026-12-22T14:15:00.000Z',
  },
];

export const INITIAL_USER_STATE: UserState = {
  email: '',
  sessionSeed: 'cq-session-s04a1',
  campus: 'IIM Indore IPM',
  dpdpVerified: false,
  defaultMode: 'guided',
  elo: 1362,
  streakDays: 9,
  cohortRank: 418,
  percentileTop: 14,
  completedDropToday: false,
  completedStages: ['drop-14-s1', 'sharpener-sat-s1'],
  attemptHistory: INITIAL_ATTEMPT_HISTORY,
  lastOutcome: 'caught',
  lastCaseId: 'drop-14',
  lastStageIndex: 1,
  trackProgress: {
    'track-01': 3,
    'track-02': 2,
    'track-03': 4,
    'track-04': 1,
  },
  scratchNotes: {},
};

export function appendAttemptRecord(
  history: AttemptRecord[],
  record: AttemptRecord,
  maxItems = 25
): AttemptRecord[] {
  const deduped = history.filter((item) => item.id !== record.id);
  return [record, ...deduped].slice(0, maxItems);
}

export const RANK_LADDER: RankTier[] = [
  { name: 'ANALYST', minElo: 1000 },
  { name: 'ASSOCIATE', minElo: 1200 },
  { name: 'CONSULTANT', minElo: 1400, labelRight: '1400 · NEXT' },
  { name: 'ENGAGEMENT MANAGER', minElo: 1600 },
  { name: 'PRINCIPAL', minElo: 1800 },
  { name: 'PARTNER', minElo: 2000, labelRight: '2000+ · SEAL', isSeal: true },
];

export function getTierForElo(elo: number): {
  current: RankTier;
  next: RankTier | null;
  pointsInTier: number;
  tierSpan: number;
  pointsToNext: number;
  progressPct: number;
} {
  let idx = 0;
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (elo >= RANK_LADDER[i].minElo) idx = i;
  }
  const current = RANK_LADDER[idx];
  const next = idx < RANK_LADDER.length - 1 ? RANK_LADDER[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      pointsInTier: 200,
      tierSpan: 200,
      pointsToNext: 0,
      progressPct: 100,
    };
  }
  const tierSpan = next.minElo - current.minElo;
  const pointsInTier = Math.max(0, Math.min(tierSpan, elo - current.minElo));
  const pointsToNext = Math.max(0, next.minElo - elo);
  const progressPct = Math.round((pointsInTier / tierSpan) * 100);
  return { current, next, pointsInTier, tierSpan, pointsToNext, progressPct };
}

export function getPercentileForElo(elo: number): number {
  if (elo >= 2000) return 2;
  if (elo >= 1800) return 4;
  if (elo >= 1600) return 7;
  if (elo >= 1404) return 9;
  if (elo >= 1396) return 11;
  if (elo >= 1362) return 14;
  if (elo >= 1350) return 17;
  return 22;
}

export function mapEmailToCampus(email: string): string {
  const lower = email.toLowerCase();
  if (lower.includes('iitd')) return 'IIT Delhi';
  if (lower.includes('iimidr') || lower.includes('iimindore')) return 'IIM Indore IPM';
  if (lower.includes('srcc')) return 'SRCC';
  if (lower.includes('iima')) return 'IIM Ahmedabad';
  if (lower.includes('ststephens') || lower.includes('stephens')) return "St. Stephen's";
  if (lower.includes('iitb')) return 'IIT Bombay';
  if (lower.includes('iimranchi')) return 'IIM Ranchi';
  if (lower.includes('iimb')) return 'IIM Bangalore';
  return 'IIM Indore IPM';
}

export const LANDING_MICRO_CASE = {
  header: 'LIVE MICRO-CASE · EX-01',
  duration: '2 MIN',
  columns: ['CHANNEL', 'FY24', 'FY25'] as const,
  rows: [
    { channel: 'Direct Web', fy24: '42.0%', fy25: '39.2%' },
    { channel: 'Marketplace', fy24: '31.5%', fy25: '24.8%' },
    { channel: 'Offline GT', fy24: '28.0%', fy25: '27.6%' },
  ],
  footnote: 'Note: Marketplace rev. mix shifted 30% → 52% YoY.',
  hook: '71% OF IIM INDORE PLAYERS MISSED THIS TRAP',
  question: 'What drove over half of the blended margin drop?',
  choices: [
    { key: 'A' as const, label: 'Direct Web discounting erosion' },
    { key: 'B' as const, label: 'Channel mix shift into Marketplace' },
    { key: 'C' as const, label: 'Offline GT raw-material inflation' },
  ],
  feedback: {
    A: {
      tag: 'TRAP · NOT A',
      correct: false,
      copy: 'Direct Web dipped 2.8 pts, but its revenue share shrank. Check the footnote: Marketplace share jumped 30% → 52%, pulling the blended average down.',
    },
    B: {
      tag: 'DIAGNOSTIC · MIX SHIFT',
      correct: true,
      copy: 'Exact read. Marketplace share surged 30% → 52% while its margin fell 6.7 pts — channel mix shift alone drove over half of the blended drop.',
    },
    C: {
      tag: 'TRAP · NOT C',
      correct: false,
      copy: 'Offline GT held nearly flat (−0.4 pts). Re-read the footnote: Marketplace revenue mix jumped from 30% to 52% YoY.',
    },
  },
};

export interface WeeklyRhythmItem {
  day: string;
  kindDesktop: 'FLAGSHIP' | '2-MIN';
  kindMobile: 'FLG' | '2M';
  status: 'TODAY' | 'PLAYABLE' | 'LOCKED' | 'COMPLETED';
  caseId?: string;
  stageIndex?: number;
}

export const WEEKLY_RHYTHM: WeeklyRhythmItem[] = [
  {
    day: 'MON',
    kindDesktop: 'FLAGSHIP',
    kindMobile: 'FLG',
    status: 'TODAY',
    caseId: 'drop-14',
    stageIndex: 1,
  },
  {
    day: 'TUE',
    kindDesktop: '2-MIN',
    kindMobile: '2M',
    status: 'PLAYABLE',
    caseId: 'sharpener-tue',
    stageIndex: 0,
  },
  { day: 'WED', kindDesktop: 'FLAGSHIP', kindMobile: 'FLG', status: 'LOCKED' },
  {
    day: 'THU',
    kindDesktop: '2-MIN',
    kindMobile: '2M',
    status: 'PLAYABLE',
    caseId: 'sharpener-thu',
    stageIndex: 0,
  },
  { day: 'FRI', kindDesktop: 'FLAGSHIP', kindMobile: 'FLG', status: 'LOCKED' },
  {
    day: 'SAT',
    kindDesktop: '2-MIN',
    kindMobile: '2M',
    status: 'COMPLETED',
    caseId: 'sharpener-sat',
    stageIndex: 0,
  },
  { day: 'SUN', kindDesktop: '2-MIN', kindMobile: '2M', status: 'LOCKED' },
];

export const FOUNDATION_TRACKS: FoundationTrack[] = [
  {
    id: 'track-01',
    index: '01',
    title: 'PROFITABILITY & UNIT ECONOMICS',
    brief:
      'Isolate fixed-cost dilution, channel mix shifts, and negative-contribution order growth before touching top-line volume. Built around Indian quick-commerce, D2C, and aviation P&Ls.',
    completedDrills: 3,
    totalDrills: 6,
    caseId: 'drop-14',
    drills: [
      {
        index: '01',
        title: 'Dark Store Throughput & Shift Utilisation',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'COMPLETED',
        caseId: 'drop-14',
        stageIndex: 0,
        stageToken: 'drop-14-s1',
      },
      {
        index: '02',
        title: 'Low-Cost Airline Ancillary Yield Leak',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-sat',
        stageIndex: 0,
        stageToken: 'sharpener-sat-s1',
      },
      {
        index: '03',
        title: 'D2C Skincare Repeat-Order Illusion',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-tue',
        stageIndex: 0,
        stageToken: 'sharpener-tue-s1',
      },
      {
        index: '04',
        title: 'Sub-₹199 Basket Fixed-Cost Dilution',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'PLAYABLE',
        caseId: 'drop-14',
        stageIndex: 1,
        stageToken: 'drop-14-s2',
      },
      {
        index: '05',
        title: 'Contribution Turnaround & SLA Floor',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'PLAYABLE',
        caseId: 'drop-14',
        stageIndex: 2,
        stageToken: 'drop-14-s3',
      },
      {
        index: '06',
        title: 'Cloud Kitchen Multi-Brand Cannibalisation',
        format: 'FLAGSHIP',
        duration: '10 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
    ],
    resources: [
      {
        id: 'res-01-a',
        type: 'FRAMEWORK',
        title: 'MECE Profit Tree: Price × Volume vs Fixed/Variable Cost Split',
        source: 'CASEQUEST FIELD MANUAL',
        duration: '6 MIN READ',
        url: 'https://www.mckinsey.com/careers/interviewing',
      },
      {
        id: 'res-01-b',
        type: 'GUIDE',
        title: 'Reading Contribution Margin & Mix-Shift Footnotes in 90 Seconds',
        source: 'UNIT ECONOMICS PRIMER',
        duration: '8 MIN READ',
        url: 'https://hbr.org/topic/subject/finance-and-accounting',
      },
      {
        id: 'res-01-c',
        type: 'VIDEO',
        title: 'Quick-Commerce Dark Store P&L Walkthrough (Bengaluru Pod Benchmark)',
        source: 'PARTNER BRIEFING',
        duration: '11 MIN WATCH',
        url: 'https://www.bain.com/insights/',
      },
      {
        id: 'res-01-d',
        type: 'FRAMEWORK',
        title: 'Break-Even Utilisation Thresholds for Asset-Light Fleets',
        source: 'OPERATIONS DESK',
        duration: '5 MIN READ',
        url: 'https://www.bcg.com/capabilities/operations/overview',
      },
    ],
  },
  {
    id: 'track-02',
    index: '02',
    title: 'MARKET ENTRY STRATEGY',
    brief:
      'Sequence city launches under tight CapEx envelopes by weighing infrastructure gaps, payback velocity, and unit-level credit risk over raw population totals.',
    completedDrills: 2,
    totalDrills: 6,
    caseId: 'track-market-entry',
    drills: [
      {
        index: '01',
        title: 'Bengaluru Core Pod Density Check',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'COMPLETED',
        caseId: 'drop-14',
        stageIndex: 0,
        stageToken: 'drop-14-s1',
      },
      {
        index: '02',
        title: 'Domestic Route Capacity Allocation Audit',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-sat',
        stageIndex: 0,
        stageToken: 'sharpener-sat-s1',
      },
      {
        index: '03',
        title: 'EV Two-Wheeler Fleet Entry in Tier-2 Cities',
        format: 'DRILL',
        duration: '5 MIN',
        status: 'PLAYABLE',
        caseId: 'track-market-entry',
        stageIndex: 0,
        stageToken: 'track-market-entry-s1',
      },
      {
        index: '04',
        title: 'UPI Merchant Lending Take-Rate Trap',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'PLAYABLE',
        caseId: 'sharpener-thu',
        stageIndex: 0,
        stageToken: 'sharpener-thu-s1',
      },
      {
        index: '05',
        title: 'Specialty Coffee Franchise vs COCO Expansion',
        format: 'FLAGSHIP',
        duration: '10 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
      {
        index: '06',
        title: 'Omnichannel Jewellery Tier-2 Flagship Rollout',
        format: 'FLAGSHIP',
        duration: '10 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
    ],
    resources: [
      {
        id: 'res-02-a',
        type: 'FRAMEWORK',
        title: '3C + CapEx Payback Matrix for Tier-2 India Launches',
        source: 'CASEQUEST FIELD MANUAL',
        duration: '7 MIN READ',
        url: 'https://www.mckinsey.com/featured-insights/india',
      },
      {
        id: 'res-02-b',
        type: 'GUIDE',
        title: 'Build vs Partner vs Acquire: Capital Envelope Sanity Checks',
        source: 'STRATEGY PLAYBOOK',
        duration: '6 MIN READ',
        url: 'https://www.bain.com/careers/interview-prep/',
      },
      {
        id: 'res-02-c',
        type: 'VIDEO',
        title: 'EV Battery-Swap Infrastructure Economics in Non-Metro Clusters',
        source: 'MOBILITY BRIEFING',
        duration: '9 MIN WATCH',
        url: 'https://www.bcg.com/industries/automotive/electric-vehicles',
      },
    ],
  },
  {
    id: 'track-03',
    index: '03',
    title: 'GUESSTIMATES & MARKET SIZING',
    brief:
      'Separate installed base from annual replacement pools and sanity-check top-down funnels against bottom-up capacity constraints under interview time pressure.',
    completedDrills: 4,
    totalDrills: 6,
    caseId: 'track-guesstimates',
    drills: [
      {
        index: '01',
        title: 'Bengaluru Dark Store Daily Order Capacity',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'COMPLETED',
        caseId: 'drop-14',
        stageIndex: 0,
        stageToken: 'drop-14-s1',
      },
      {
        index: '02',
        title: 'D2C Repeat-Buyer Cohort Funnel',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-tue',
        stageIndex: 0,
        stageToken: 'sharpener-tue-s1',
      },
      {
        index: '03',
        title: 'Airline Seat-Kilometre Yield Benchmark',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-sat',
        stageIndex: 0,
        stageToken: 'sharpener-sat-s1',
      },
      {
        index: '04',
        title: 'Small-Merchant Credit Disbursal Sizing',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-thu',
        stageIndex: 0,
        stageToken: 'sharpener-thu-s1',
      },
      {
        index: '05',
        title: 'UPI Soundbox Replacement Market Sizing',
        format: 'DRILL',
        duration: '5 MIN',
        status: 'PLAYABLE',
        caseId: 'track-guesstimates',
        stageIndex: 0,
        stageToken: 'track-guesstimates-s1',
      },
      {
        index: '06',
        title: 'Public EV Fast-Charger Demand in 2027',
        format: 'FLAGSHIP',
        duration: '8 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
    ],
    resources: [
      {
        id: 'res-03-a',
        type: 'FRAMEWORK',
        title: 'India Demographic Reference Sheet (Urban/Rural, Income Deciles, UPI Base)',
        source: 'CASEQUEST CHEATSHEET',
        duration: '5 MIN READ',
        url: 'https://www.rbi.org.in/',
      },
      {
        id: 'res-03-b',
        type: 'GUIDE',
        title: 'Replacement Demand vs Installed Base: Avoiding the 10× Error',
        source: 'QUANT LAB',
        duration: '6 MIN READ',
        url: 'https://www.bcg.com/careers/interview-prep',
      },
      {
        id: 'res-03-c',
        type: 'VIDEO',
        title: 'Mental Math Shortcuts for Millions, Crores, and Basis Points',
        source: 'CASE DRILL CLINIC',
        duration: '8 MIN WATCH',
        url: 'https://www.mckinsey.com/careers/interviewing',
      },
    ],
  },
  {
    id: 'track-04',
    index: '04',
    title: 'PRICING & GROWTH LEVERS',
    brief:
      'Capture willingness-to-pay through clean tier segmentation, free-delivery thresholds, and LTV/CAC guardrails without triggering volume collapse or churn spikes.',
    completedDrills: 1,
    totalDrills: 6,
    caseId: 'track-pricing',
    drills: [
      {
        index: '01',
        title: 'Below-CASK Discounting in Red-Eye Flights',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'COMPLETED',
        caseId: 'sharpener-sat',
        stageIndex: 0,
        stageToken: 'sharpener-sat-s1',
      },
      {
        index: '02',
        title: 'EdTech Live Cohort Bundling & Price Floor',
        format: 'DRILL',
        duration: '5 MIN',
        status: 'PLAYABLE',
        caseId: 'track-pricing',
        stageIndex: 0,
        stageToken: 'track-pricing-s1',
      },
      {
        index: '03',
        title: 'Free-Delivery Threshold & Cart Bundling',
        format: 'FLAGSHIP',
        duration: '4 MIN',
        status: 'PLAYABLE',
        caseId: 'drop-14',
        stageIndex: 2,
        stageToken: 'drop-14-s3',
      },
      {
        index: '04',
        title: 'Flash-Sale Discounting vs M6 Retention',
        format: '2-MIN',
        duration: '2 MIN',
        status: 'PLAYABLE',
        caseId: 'sharpener-tue',
        stageIndex: 0,
        stageToken: 'sharpener-tue-s1',
      },
      {
        index: '05',
        title: 'B2B SaaS Seat vs Usage Tier Migration',
        format: 'FLAGSHIP',
        duration: '10 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
      {
        index: '06',
        title: 'OTT Annual Plan Churn vs ARPU Tradeoff',
        format: 'FLAGSHIP',
        duration: '10 MIN',
        status: 'LOCKED',
        releaseNote: 'RELEASES FEB',
      },
    ],
    resources: [
      {
        id: 'res-04-a',
        type: 'FRAMEWORK',
        title: 'Value-Based Tiering vs Flat Bundling: Exact WTP Profit Math',
        source: 'PRICING DESK',
        duration: '7 MIN READ',
        url: 'https://hbr.org/topic/subject/pricing',
      },
      {
        id: 'res-04-b',
        type: 'GUIDE',
        title: 'Price Elasticity & Minimum Order Value (MOV) Experiments in Consumer Tech',
        source: 'GROWTH PLAYBOOK',
        duration: '6 MIN READ',
        url: 'https://www.bain.com/consulting-services/customer-strategy-and-marketing/pricing/',
      },
      {
        id: 'res-04-c',
        type: 'VIDEO',
        title: 'Why Discount-Acquired Cohorts Destroy Payback Periods',
        source: 'RETENTION CLINIC',
        duration: '10 MIN WATCH',
        url: 'https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights',
      },
    ],
  },
];

export const PLAYABLE_CASES: Record<string, PlayableCase> = {
  'drop-14': {
    id: 'drop-14',
    code: 'DROP #14',
    kind: 'flagship',
    durationSeconds: 222,
    title: 'Quick-Commerce Dark Store Margin Collapse',
    subtitle: 'Unit economics audit across 18 Bengaluru dark stores after rider payout inflation.',
    category: 'Q-COMMERCE',
    stages: [
      {
        stageNumber: 1,
        totalStages: 3,
        stageTag: 'THROUGHPUT CHECK',
        exhibitTitle: 'EXHIBIT 01 · BENGALURU DARK STORE CAPACITY (Q3)',
        columns: ['CLUSTER', 'ORDERS / DAY', 'PICKER COST / ORDER'],
        rows: [
          { label: 'Indiranagar', col2: '2,420', col3: '₹14.2' },
          { label: 'HSR Layout', col2: '2,180', col3: '₹15.0' },
          { label: 'Koramangala', col2: '2,310', col3: '₹14.6' },
          { label: 'Outer Ring (New)', col2: '790', col3: '₹26.8', highlight: true },
        ],
        footnote: 'Fixed dark-store lease is ₹3.2L/month across every cluster. Target break-even is 1,500 orders/day.',
        prompt: 'Before auditing basket mix, why is the Outer Ring cluster burning 1.8× more picker cost per order than core pods?',
        hint: 'Check fixed picker shift scheduling vs daily order density on a 790-order store.',
        options: [
          { key: 'A', text: 'Rider surge incentives spiked during evening rainstorms' },
          { key: 'B', text: 'Sub-scale utilisation spreads minimum shift payroll over 790 orders' },
          { key: 'C', text: 'Cold-chain spoilage doubled in high-value BPC aisles' },
          { key: 'D', text: 'Lease renegotiations added ₹12 per order in core stores' },
        ],
        correctKey: 'B',
        takeaway: 'Every pod requires a baseline picker crew for 10-minute SLAs. At 790 orders/day—barely half the 1,500 threshold—minimum shift payroll drives unit labour cost up to ₹26.8/order.',
        cohortTrapStat: '54% OF COHORT BLAMED RIDER SURGES INSTEAD OF SHIFT UTILISATION',
        trapPct: 54,
        survivedPct: 46,
        harderThanPct: 72,
        shareSub45: 'Outer Ring ran at 53% break-even density, inflating picker cost to ₹26.8/order.',
        shareSub916: 'Minimum SLA shift payroll spread over just 790 orders/day drove a 1.89× labour cost spike vs core pods.',
        calcPlaceholder: 'Note: ₹3.2L / 30 days = ₹10.7k lease/day',
        marginExample: {
          preview: '790 vs 2,420 ORDERS · COST RATIO',
          result: '1.89×',
          defaultRate: 0.145,
          defaultFixedCost: 41,
        },
        eloGainGuided: 26,
        eloGainPartner: 32,
        eloMissGuided: 4,
        eloMissPartner: -10,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Indiranagar', col2: '2,640', col3: '₹13.4' },
              { label: 'HSR Layout', col2: '2,350', col3: '₹14.1' },
              { label: 'Koramangala', col2: '2,490', col3: '₹13.8' },
              { label: 'Outer Ring (New)', col2: '840', col3: '₹25.6', highlight: true },
            ],
            footnote: 'Fixed dark-store lease is ₹3.4L/month across every cluster. Target break-even is 1,600 orders/day.',
            prompt: 'Before auditing basket mix, why is the Outer Ring cluster burning 1.9× more picker cost per order than core pods?',
            hint: 'Check fixed picker shift scheduling vs daily order density on an 840-order store.',
            options: [
              { key: 'A', text: 'Rider surge incentives spiked during evening rainstorms' },
              { key: 'B', text: 'Sub-scale utilisation spreads minimum shift payroll over 840 orders' },
              { key: 'C', text: 'Cold-chain spoilage doubled in high-value BPC aisles' },
              { key: 'D', text: 'Lease renegotiations added ₹14 per order in core stores' },
            ],
            takeaway: 'Every pod requires a baseline picker crew for 10-minute SLAs. At 840 orders/day—just 52.5% of the 1,600 threshold—minimum shift payroll drives unit labour cost up to ₹25.6/order.',
            shareSub45: 'Outer Ring ran at 52.5% break-even density, inflating picker cost to ₹25.6/order.',
            shareSub916: 'Minimum SLA shift payroll spread over just 840 orders/day drove a 1.91× labour cost spike vs core pods.',
            calcPlaceholder: 'Note: ₹3.4L / 30 days = ₹11.3k lease/day',
            marginExample: {
              preview: '840 vs 2,640 ORDERS · COST RATIO',
              result: '1.91×',
              defaultRate: 0.15,
              defaultFixedCost: 46,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Indiranagar', col2: '2,280', col3: '₹15.0' },
              { label: 'HSR Layout', col2: '2,050', col3: '₹15.8' },
              { label: 'Koramangala', col2: '2,190', col3: '₹15.4' },
              { label: 'Outer Ring (New)', col2: '720', col3: '₹28.5', highlight: true },
            ],
            footnote: 'Fixed dark-store lease is ₹3.0L/month across every cluster. Target break-even is 1,400 orders/day.',
            prompt: 'Before auditing basket mix, why is the Outer Ring cluster burning 1.9× more picker cost per order than core pods?',
            hint: 'Check fixed picker shift scheduling vs daily order density on a 720-order store.',
            options: [
              { key: 'A', text: 'Rider surge incentives spiked during evening rainstorms' },
              { key: 'B', text: 'Sub-scale utilisation spreads minimum shift payroll over 720 orders' },
              { key: 'C', text: 'Cold-chain spoilage doubled in high-value BPC aisles' },
              { key: 'D', text: 'Lease renegotiations added ₹11 per order in core stores' },
            ],
            takeaway: 'Every pod requires a baseline picker crew for 10-minute SLAs. At 720 orders/day—barely half the 1,400 threshold—minimum shift payroll drives unit labour cost up to ₹28.5/order.',
            shareSub45: 'Outer Ring ran at 51% break-even density, inflating picker cost to ₹28.5/order.',
            shareSub916: 'Minimum SLA shift payroll spread over just 720 orders/day drove a 1.90× labour cost spike vs core pods.',
            calcPlaceholder: 'Note: ₹3.0L / 30 days = ₹10.0k lease/day',
            marginExample: {
              preview: '720 vs 2,280 ORDERS · COST RATIO',
              result: '1.90×',
              defaultRate: 0.14,
              defaultFixedCost: 38,
            },
          },
        },
      },
      {
        stageNumber: 2,
        totalStages: 3,
        stageTag: 'MARGIN DIAGNOSIS',
        exhibitTitle: 'EXHIBIT 02 · DARK STORE UNIT ECONOMICS (Q3)',
        columns: ['CHANNEL', 'YOY ORDERS', 'GROSS MARGIN %'],
        rows: [
          { label: 'Core Grocery', col2: '+12%', col3: '21.4%' },
          { label: 'High-Margin BPC', col2: '+18%', col3: '38.2%' },
          { label: 'Late-Night Impulse', col2: '+9%', col3: '31.0%' },
          { label: 'Sub-₹199 Basket', col2: '+64%', col3: '14.5%', highlight: true },
        ],
        footnote: 'Fixed fulfilment + rider payout: ₹41 / order. Sub-₹199 share rose to 48% of volume.',
        prompt: 'Blended EBITDA per order dropped ₹14 in Q3 despite double-digit growth across every category. Which driver explains the collapse?',
        hint: 'Compare gross rupees per order on a ₹199 basket against the ₹41 fixed fulfilment + rider payout.',
        options: [
          { key: 'A', text: 'High-Margin BPC growth stalled store turnover' },
          { key: 'B', text: 'Sub-₹199 basket surge diluted ₹41 fixed cost per order' },
          { key: 'C', text: 'Core Grocery lost gross margin share to competitors' },
          { key: 'D', text: 'Late-Night Impulse created unpredictable picker overtime' },
        ],
        correctKey: 'B',
        takeaway: 'At a 14.5% gross margin, a ₹199 basket generates only ₹28.86 in contribution—₹12.14 short of the ₹41 fixed fulfilment + rider cost. Volume growth shifted into structurally negative orders rather than fixing unit economics.',
        cohortTrapStat: "68% OF TODAY'S COHORT MISSED FIXED-COST DILUTION IN ROW 4",
        trapPct: 68,
        survivedPct: 32,
        harderThanPct: 84,
        shareSub45: 'Sub-₹199 baskets yielded ₹28.86 contribution vs ₹41 fixed fulfilment cost.',
        shareSub916: 'Sub-₹199 baskets grew +64% YoY, but 14.5% gross margin leaves −₹12.14 contribution gap per order against ₹41 fixed fulfilment.',
        calcPlaceholder: 'Note: ₹199 × 14.5% = ₹28.86 vs ₹41',
        marginExample: {
          preview: '199 × 14.5% = ₹28.86 vs ₹41 · GAP/ORDER',
          result: '−₹12.14',
          defaultRate: 0.145,
          defaultFixedCost: 41,
        },
        eloGainGuided: 34,
        eloGainPartner: 42,
        eloMissGuided: 6,
        eloMissPartner: -12,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Core Grocery', col2: '+14%', col3: '22.0%' },
              { label: 'High-Margin BPC', col2: '+21%', col3: '39.4%' },
              { label: 'Late-Night Impulse', col2: '+11%', col3: '32.5%' },
              { label: 'Sub-₹219 Basket', col2: '+68%', col3: '15.0%', highlight: true },
            ],
            footnote: 'Fixed fulfilment + rider payout: ₹46 / order. Sub-₹219 share rose to 51% of volume.',
            prompt: 'Blended EBITDA per order dropped ₹16 in Q3 despite double-digit growth across every category. Which driver explains the collapse?',
            hint: 'Compare gross rupees per order on a ₹219 basket against the ₹46 fixed fulfilment + rider payout.',
            options: [
              { key: 'A', text: 'High-Margin BPC growth stalled store turnover' },
              { key: 'B', text: 'Sub-₹219 basket surge diluted ₹46 fixed cost per order' },
              { key: 'C', text: 'Core Grocery lost gross margin share to competitors' },
              { key: 'D', text: 'Late-Night Impulse created unpredictable picker overtime' },
            ],
            takeaway: 'At a 15.0% gross margin, a ₹219 basket generates only ₹32.85 in contribution—₹13.15 short of the ₹46 fixed fulfilment + rider cost. Volume growth shifted into structurally negative orders rather than fixing unit economics.',
            shareSub45: 'Sub-₹219 baskets yielded ₹32.85 contribution vs ₹46 fixed fulfilment cost.',
            shareSub916: 'Sub-₹219 baskets grew +68% YoY, but 15.0% gross margin leaves −₹13.15 contribution gap per order against ₹46 fixed fulfilment.',
            calcPlaceholder: 'Note: ₹219 × 15.0% = ₹32.85 vs ₹46',
            marginExample: {
              preview: '219 × 15.0% = ₹32.85 vs ₹46 · GAP/ORDER',
              result: '−₹13.15',
              defaultRate: 0.15,
              defaultFixedCost: 46,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Core Grocery', col2: '+10%', col3: '20.8%' },
              { label: 'High-Margin BPC', col2: '+16%', col3: '37.0%' },
              { label: 'Late-Night Impulse', col2: '+8%', col3: '30.2%' },
              { label: 'Sub-₹179 Basket', col2: '+59%', col3: '14.0%', highlight: true },
            ],
            footnote: 'Fixed fulfilment + rider payout: ₹38 / order. Sub-₹179 share rose to 46% of volume.',
            prompt: 'Blended EBITDA per order dropped ₹13 in Q3 despite double-digit growth across every category. Which driver explains the collapse?',
            hint: 'Compare gross rupees per order on a ₹179 basket against the ₹38 fixed fulfilment + rider payout.',
            options: [
              { key: 'A', text: 'High-Margin BPC growth stalled store turnover' },
              { key: 'B', text: 'Sub-₹179 basket surge diluted ₹38 fixed cost per order' },
              { key: 'C', text: 'Core Grocery lost gross margin share to competitors' },
              { key: 'D', text: 'Late-Night Impulse created unpredictable picker overtime' },
            ],
            takeaway: 'At a 14.0% gross margin, a ₹179 basket generates only ₹25.06 in contribution—₹12.94 short of the ₹38 fixed fulfilment + rider cost. Volume growth shifted into structurally negative orders rather than fixing unit economics.',
            shareSub45: 'Sub-₹179 baskets yielded ₹25.06 contribution vs ₹38 fixed fulfilment cost.',
            shareSub916: 'Sub-₹179 baskets grew +59% YoY, but 14.0% gross margin leaves −₹12.94 contribution gap per order against ₹38 fixed fulfilment.',
            calcPlaceholder: 'Note: ₹179 × 14.0% = ₹25.06 vs ₹38',
            marginExample: {
              preview: '179 × 14.0% = ₹25.06 vs ₹38 · GAP/ORDER',
              result: '−₹12.94',
              defaultRate: 0.14,
              defaultFixedCost: 38,
            },
          },
        },
      },
      {
        stageNumber: 3,
        totalStages: 3,
        stageTag: 'TURNAROUND LEVER',
        exhibitTitle: 'EXHIBIT 03 · INTERVENTION OPTIONS (PILOT SIM)',
        columns: ['INTERVENTION', 'VOLUME Δ', 'EBITDA / ORDER Δ'],
        rows: [
          { label: 'Flat ₹25 Delivery Fee', col2: '−28%', col3: '+₹9.0' },
          { label: '₹249 Free-Delivery + Bundle', col2: '−6%', col3: '+₹18.5', highlight: true },
          { label: 'Cut Rider Payout by 12%', col2: '−19%', col3: '+₹4.2' },
          { label: 'Close Late-Night Hours', col2: '−11%', col3: '−₹2.1' },
        ],
        footnote: 'Pilot run over 4 weeks across 4 Bengaluru pods. Rider churn spikes >35% if payout falls below ₹31/order.',
        prompt: 'Which action restores contribution margin fastest without breaking the 10-minute delivery SLA?',
        hint: 'Multiply surviving order volume by EBITDA delta—do not sacrifice rider supply during peak hours.',
        options: [
          { key: 'A', text: 'Impose a flat ₹25 delivery fee on every order' },
          { key: 'B', text: 'Introduce ₹249 free-delivery floor with smart cart bundles' },
          { key: 'C', text: 'Cut rider payouts by 12% across non-peak slots' },
          { key: 'D', text: 'Shut dark stores after 11 PM to trim overtime' },
        ],
        correctKey: 'B',
        takeaway: 'Raising the free-delivery floor to ₹249 with impulse bundles lifts gross contribution per order by ₹18.5 while retaining 94% of order volume and keeping rider SLAs intact.',
        cohortTrapStat: '49% OF COHORT CUT RIDER PAYOUTS AND TRIGGERED SLA COLLAPSE',
        trapPct: 49,
        survivedPct: 51,
        harderThanPct: 68,
        shareSub45: '₹249 bundling recovered +₹18.5/order with only −6% volume attrition.',
        shareSub916: 'Cutting rider pay triggers 35%+ churn; ₹249 free-delivery threshold restores unit economics without breaking 10-min SLA.',
        calcPlaceholder: 'Note: 0.94 × ₹18.5 = ₹17.39 net lift',
        marginExample: {
          preview: '249 × 14.5% = ₹36.11 vs ₹41 · GAP/ORDER',
          result: '−₹4.89',
          defaultRate: 0.145,
          defaultFixedCost: 41,
        },
        eloGainGuided: 40,
        eloGainPartner: 50,
        eloMissGuided: 6,
        eloMissPartner: -14,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Flat ₹30 Delivery Fee', col2: '−31%', col3: '+₹10.5' },
              { label: '₹279 Free-Delivery + Bundle', col2: '−5%', col3: '+₹21.0', highlight: true },
              { label: 'Cut Rider Payout by 14%', col2: '−22%', col3: '+₹4.8' },
              { label: 'Close Late-Night Hours', col2: '−10%', col3: '−₹2.4' },
            ],
            footnote: 'Pilot run over 4 weeks across 4 Bengaluru pods. Rider churn spikes >35% if payout falls below ₹34/order.',
            prompt: 'Which action restores contribution margin fastest without breaking the 10-minute delivery SLA?',
            hint: 'Multiply surviving order volume by EBITDA delta—do not sacrifice rider supply during peak hours.',
            options: [
              { key: 'A', text: 'Impose a flat ₹30 delivery fee on every order' },
              { key: 'B', text: 'Introduce ₹279 free-delivery floor with smart cart bundles' },
              { key: 'C', text: 'Cut rider payouts by 14% across non-peak slots' },
              { key: 'D', text: 'Shut dark stores after 11 PM to trim overtime' },
            ],
            takeaway: 'Raising the free-delivery floor to ₹279 with impulse bundles lifts gross contribution per order by ₹21.0 while retaining 95% of order volume and keeping rider SLAs intact.',
            shareSub45: '₹279 bundling recovered +₹21.0/order with only −5% volume attrition.',
            shareSub916: 'Cutting rider pay triggers 35%+ churn; ₹279 free-delivery threshold restores unit economics without breaking 10-min SLA.',
            calcPlaceholder: 'Note: 0.95 × ₹21.0 = ₹19.95 net lift',
            marginExample: {
              preview: '279 × 15.0% = ₹41.85 vs ₹46 · GAP/ORDER',
              result: '−₹4.15',
              defaultRate: 0.15,
              defaultFixedCost: 46,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Flat ₹20 Delivery Fee', col2: '−25%', col3: '+₹7.8' },
              { label: '₹229 Free-Delivery + Bundle', col2: '−7%', col3: '+₹16.5', highlight: true },
              { label: 'Cut Rider Payout by 10%', col2: '−17%', col3: '+₹3.6' },
              { label: 'Close Late-Night Hours', col2: '−12%', col3: '−₹1.9' },
            ],
            footnote: 'Pilot run over 4 weeks across 4 Bengaluru pods. Rider churn spikes >35% if payout falls below ₹29/order.',
            prompt: 'Which action restores contribution margin fastest without breaking the 10-minute delivery SLA?',
            hint: 'Multiply surviving order volume by EBITDA delta—do not sacrifice rider supply during peak hours.',
            options: [
              { key: 'A', text: 'Impose a flat ₹20 delivery fee on every order' },
              { key: 'B', text: 'Introduce ₹229 free-delivery floor with smart cart bundles' },
              { key: 'C', text: 'Cut rider payouts by 10% across non-peak slots' },
              { key: 'D', text: 'Shut dark stores after 11 PM to trim overtime' },
            ],
            takeaway: 'Raising the free-delivery floor to ₹229 with impulse bundles lifts gross contribution per order by ₹16.5 while retaining 93% of order volume and keeping rider SLAs intact.',
            shareSub45: '₹229 bundling recovered +₹16.5/order with only −7% volume attrition.',
            shareSub916: 'Cutting rider pay triggers 35%+ churn; ₹229 free-delivery threshold restores unit economics without breaking 10-min SLA.',
            calcPlaceholder: 'Note: 0.93 × ₹16.5 = ₹15.35 net lift',
            marginExample: {
              preview: '229 × 14.0% = ₹32.06 vs ₹38 · GAP/ORDER',
              result: '−₹5.94',
              defaultRate: 0.14,
              defaultFixedCost: 38,
            },
          },
        },
      },
    ],
  },
  'sharpener-tue': {
    id: 'sharpener-tue',
    code: 'SHARPENER #15',
    kind: 'sharpener',
    durationSeconds: 120,
    title: 'D2C Skincare Repeat-Order Illusion',
    subtitle: '2-minute CAC payback diagnostic across four Bengaluru D2C acquisition channels.',
    category: 'D2C RETENTION',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'LTV / CAC CHECK',
        exhibitTitle: 'EXHIBIT 01 · ACQUISITION COHORT QUALITY (Q3)',
        columns: ['CHANNEL', 'CAC / USER', 'M6 REPEAT %'],
        rows: [
          { label: 'Organic Search', col2: '₹280', col3: '46%' },
          { label: 'Creator Reels', col2: '₹420', col3: '38%' },
          { label: 'Performance Meta', col2: '₹610', col3: '29%' },
          { label: 'Flash-Sale Deal', col2: '₹240', col3: '11%', highlight: true },
        ],
        footnote: 'Contribution per order is ₹300. Blended M6 repeat dropped 8 pts as Flash-Sale grew to 44% of new buyers.',
        prompt: 'Flash-Sale campaigns carry the lowest CAC (₹240), yet Q3 payback worsened by 4 months. Which unit-economics leak explains it?',
        hint: 'Multiply ₹300 contribution by (1 + M6 repeat rate) for Flash-Sale buyers and compare against ₹240 CAC.',
        options: [
          { key: 'A', text: 'Organic Search CAC rose above ₹280 after SEO updates' },
          { key: 'B', text: 'Flash-Sale buyers yield 11% M6 repeat, capping LTV/CAC at 1.39×' },
          { key: 'C', text: 'Creator Reels audience saturated metro pincodes' },
          { key: 'D', text: 'Performance Meta CPMs doubled ahead of festive sales' },
        ],
        correctKey: 'B',
        takeaway: 'Low CAC masks retention collapse. With only 11% M6 repeat (1.11 orders), Flash-Sale buyers generate ₹333 in 6-month contribution against ₹240 CAC—barely 1.39× LTV/CAC while dragging blended payback down.',
        cohortTrapStat: '62% OF COHORT CHASED LOWEST CAC WITHOUT CHECKING M6 REPEAT',
        trapPct: 62,
        survivedPct: 38,
        harderThanPct: 78,
        shareSub45: 'Flash-Sale CAC looked cheap at ₹240, but 11% M6 repeat capped LTV at ₹333.',
        shareSub916: 'Flash-Sale grew to 44% of new buyers at ₹240 CAC, yet 11% M6 repeat yielded just 1.39× LTV/CAC vs 3.0× target.',
        calcPlaceholder: 'Note: ₹300 × 1.11 = ₹333 vs ₹240 CAC',
        marginExample: {
          preview: '₹300 × 1.11 ORDERS vs ₹240 CAC · NET',
          result: '+₹93 (1.39×)',
          defaultRate: 1.11,
          defaultFixedCost: 240,
        },
        eloGainGuided: 24,
        eloGainPartner: 30,
        eloMissGuided: 4,
        eloMissPartner: -9,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Organic Search', col2: '₹310', col3: '48%' },
              { label: 'Creator Reels', col2: '₹460', col3: '40%' },
              { label: 'Performance Meta', col2: '₹650', col3: '31%' },
              { label: 'Flash-Sale Deal', col2: '₹260', col3: '12%', highlight: true },
            ],
            footnote: 'Contribution per order is ₹320. Blended M6 repeat dropped 9 pts as Flash-Sale grew to 47% of new buyers.',
            prompt: 'Flash-Sale campaigns carry the lowest CAC (₹260), yet Q3 payback worsened by 4 months. Which unit-economics leak explains it?',
            hint: 'Multiply ₹320 contribution by (1 + M6 repeat rate) for Flash-Sale buyers and compare against ₹260 CAC.',
            options: [
              { key: 'A', text: 'Organic Search CAC rose above ₹310 after SEO updates' },
              { key: 'B', text: 'Flash-Sale buyers yield 12% M6 repeat, capping LTV/CAC at 1.38×' },
              { key: 'C', text: 'Creator Reels audience saturated metro pincodes' },
              { key: 'D', text: 'Performance Meta CPMs doubled ahead of festive sales' },
            ],
            takeaway: 'Low CAC masks retention collapse. With only 12% M6 repeat (1.12 orders), Flash-Sale buyers generate ₹358.40 in 6-month contribution against ₹260 CAC—barely 1.38× LTV/CAC while dragging blended payback down.',
            shareSub45: 'Flash-Sale CAC looked cheap at ₹260, but 12% M6 repeat capped LTV at ₹358.40.',
            shareSub916: 'Flash-Sale grew to 47% of new buyers at ₹260 CAC, yet 12% M6 repeat yielded just 1.38× LTV/CAC vs 3.0× target.',
            calcPlaceholder: 'Note: ₹320 × 1.12 = ₹358.4 vs ₹260 CAC',
            marginExample: {
              preview: '₹320 × 1.12 ORDERS vs ₹260 CAC · NET',
              result: '+₹98.4 (1.38×)',
              defaultRate: 1.12,
              defaultFixedCost: 260,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Organic Search', col2: '₹250', col3: '44%' },
              { label: 'Creator Reels', col2: '₹390', col3: '36%' },
              { label: 'Performance Meta', col2: '₹580', col3: '28%' },
              { label: 'Flash-Sale Deal', col2: '₹220', col3: '10%', highlight: true },
            ],
            footnote: 'Contribution per order is ₹280. Blended M6 repeat dropped 7 pts as Flash-Sale grew to 42% of new buyers.',
            prompt: 'Flash-Sale campaigns carry the lowest CAC (₹220), yet Q3 payback worsened by 4 months. Which unit-economics leak explains it?',
            hint: 'Multiply ₹280 contribution by (1 + M6 repeat rate) for Flash-Sale buyers and compare against ₹220 CAC.',
            options: [
              { key: 'A', text: 'Organic Search CAC rose above ₹250 after SEO updates' },
              { key: 'B', text: 'Flash-Sale buyers yield 10% M6 repeat, capping LTV/CAC at 1.40×' },
              { key: 'C', text: 'Creator Reels audience saturated metro pincodes' },
              { key: 'D', text: 'Performance Meta CPMs doubled ahead of festive sales' },
            ],
            takeaway: 'Low CAC masks retention collapse. With only 10% M6 repeat (1.10 orders), Flash-Sale buyers generate ₹308 in 6-month contribution against ₹220 CAC—barely 1.40× LTV/CAC while dragging blended payback down.',
            shareSub45: 'Flash-Sale CAC looked cheap at ₹220, but 10% M6 repeat capped LTV at ₹308.',
            shareSub916: 'Flash-Sale grew to 42% of new buyers at ₹220 CAC, yet 10% M6 repeat yielded just 1.40× LTV/CAC vs 3.0× target.',
            calcPlaceholder: 'Note: ₹280 × 1.10 = ₹308 vs ₹220 CAC',
            marginExample: {
              preview: '₹280 × 1.10 ORDERS vs ₹220 CAC · NET',
              result: '+₹88 (1.40×)',
              defaultRate: 1.1,
              defaultFixedCost: 220,
            },
          },
        },
      },
    ],
  },
  'sharpener-thu': {
    id: 'sharpener-thu',
    code: 'SHARPENER #17',
    kind: 'sharpener',
    durationSeconds: 120,
    title: 'UPI Merchant Lending Take-Rate Trap',
    subtitle: '2-minute credit-spread diagnostic across four small-merchant loan tiers.',
    category: 'FINTECH SAAS',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'CREDIT SPREAD',
        exhibitTitle: 'EXHIBIT 01 · MERCHANT LOAN COHORT (Q3)',
        columns: ['MERCHANT TIER', 'AVG LOAN', '90D DEFAULT'],
        rows: [
          { label: 'Pharmacies', col2: '₹1.8L', col3: '1.4%' },
          { label: 'Kirana Anchors', col2: '₹1.2L', col3: '2.1%' },
          { label: 'F&B Outlets', col2: '₹2.4L', col3: '3.2%' },
          { label: 'Micro-Kiosks', col2: '₹0.5L', col3: '6.8%', highlight: true },
        ],
        footnote: 'Net interest spread is 5.5% before credit loss across all tiers. Micro-Kiosks grew to 40% of new disbursals.',
        prompt: 'Gross loan disbursals jumped 42% QoQ, yet portfolio net yield turned negative on new cohorts. What broke the book?',
        hint: 'Subtract 90-day default % from the 5.5% interest spread in each tier.',
        options: [
          { key: 'A', text: 'F&B Outlets demand slowed below ₹2.4L ticket size' },
          { key: 'B', text: 'Kirana Anchors shifted back to local chit funds' },
          { key: 'C', text: 'Micro-Kiosk 6.8% default exceeds the 5.5% interest spread' },
          { key: 'D', text: 'Pharmacies prepaid loans early, cutting interest income' },
        ],
        correctKey: 'C',
        takeaway: 'Disbursal growth masked underwriting decay. At 6.8% default against a 5.5% spread, every ₹50,000 Micro-Kiosk loan loses −1.3% (−₹650) in net credit yield before collections overhead.',
        cohortTrapStat: '59% OF COHORT MISSED THAT 6.8% DEFAULT EXCEEDS THE 5.5% SPREAD',
        trapPct: 59,
        survivedPct: 41,
        harderThanPct: 75,
        shareSub45: 'Micro-Kiosk 6.8% default wiped out the 5.5% spread (−₹650 per ₹50k loan).',
        shareSub916: '40% of new disbursals went to Micro-Kiosks where 6.8% 90-day default turned the 5.5% spread into −1.3% net yield.',
        calcPlaceholder: 'Note: 5.5% − 6.8% = −1.3% (−₹650 / loan)',
        marginExample: {
          preview: '₹50,000 × (5.5% − 6.8%) · NET YIELD',
          result: '−₹650 (−1.3%)',
          defaultRate: 0.055,
          defaultFixedCost: 3400,
        },
        eloGainGuided: 24,
        eloGainPartner: 30,
        eloMissGuided: 4,
        eloMissPartner: -9,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Pharmacies', col2: '₹2.0L', col3: '1.3%' },
              { label: 'Kirana Anchors', col2: '₹1.4L', col3: '2.0%' },
              { label: 'F&B Outlets', col2: '₹2.6L', col3: '3.0%' },
              { label: 'Micro-Kiosks', col2: '₹0.6L', col3: '7.4%', highlight: true },
            ],
            footnote: 'Net interest spread is 5.8% before credit loss across all tiers. Micro-Kiosks grew to 43% of new disbursals.',
            prompt: 'Gross loan disbursals jumped 46% QoQ, yet portfolio net yield turned negative on new cohorts. What broke the book?',
            hint: 'Subtract 90-day default % from the 5.8% interest spread in each tier.',
            options: [
              { key: 'A', text: 'F&B Outlets demand slowed below ₹2.6L ticket size' },
              { key: 'B', text: 'Kirana Anchors shifted back to local chit funds' },
              { key: 'C', text: 'Micro-Kiosk 7.4% default exceeds the 5.8% interest spread' },
              { key: 'D', text: 'Pharmacies prepaid loans early, cutting interest income' },
            ],
            takeaway: 'Disbursal growth masked underwriting decay. At 7.4% default against a 5.8% spread, every ₹60,000 Micro-Kiosk loan loses −1.6% (−₹960) in net credit yield before collections overhead.',
            shareSub45: 'Micro-Kiosk 7.4% default wiped out the 5.8% spread (−₹960 per ₹60k loan).',
            shareSub916: '43% of new disbursals went to Micro-Kiosks where 7.4% 90-day default turned the 5.8% spread into −1.6% net yield.',
            calcPlaceholder: 'Note: 5.8% − 7.4% = −1.6% (−₹960 / loan)',
            marginExample: {
              preview: '₹60,000 × (5.8% − 7.4%) · NET YIELD',
              result: '−₹960 (−1.6%)',
              defaultRate: 0.058,
              defaultFixedCost: 4440,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Pharmacies', col2: '₹1.6L', col3: '1.5%' },
              { label: 'Kirana Anchors', col2: '₹1.0L', col3: '2.2%' },
              { label: 'F&B Outlets', col2: '₹2.2L', col3: '3.4%' },
              { label: 'Micro-Kiosks', col2: '₹0.4L', col3: '6.4%', highlight: true },
            ],
            footnote: 'Net interest spread is 5.2% before credit loss across all tiers. Micro-Kiosks grew to 38% of new disbursals.',
            prompt: 'Gross loan disbursals jumped 39% QoQ, yet portfolio net yield turned negative on new cohorts. What broke the book?',
            hint: 'Subtract 90-day default % from the 5.2% interest spread in each tier.',
            options: [
              { key: 'A', text: 'F&B Outlets demand slowed below ₹2.2L ticket size' },
              { key: 'B', text: 'Kirana Anchors shifted back to local chit funds' },
              { key: 'C', text: 'Micro-Kiosk 6.4% default exceeds the 5.2% interest spread' },
              { key: 'D', text: 'Pharmacies prepaid loans early, cutting interest income' },
            ],
            takeaway: 'Disbursal growth masked underwriting decay. At 6.4% default against a 5.2% spread, every ₹40,000 Micro-Kiosk loan loses −1.2% (−₹480) in net credit yield before collections overhead.',
            shareSub45: 'Micro-Kiosk 6.4% default wiped out the 5.2% spread (−₹480 per ₹40k loan).',
            shareSub916: '38% of new disbursals went to Micro-Kiosks where 6.4% 90-day default turned the 5.2% spread into −1.2% net yield.',
            calcPlaceholder: 'Note: 5.2% − 6.4% = −1.2% (−₹480 / loan)',
            marginExample: {
              preview: '₹40,000 × (5.2% − 6.4%) · NET YIELD',
              result: '−₹480 (−1.2%)',
              defaultRate: 0.052,
              defaultFixedCost: 2560,
            },
          },
        },
      },
    ],
  },
  'sharpener-sat': {
    id: 'sharpener-sat',
    code: 'SHARPENER #19',
    kind: 'sharpener',
    durationSeconds: 120,
    title: 'Low-Cost Airline Ancillary Yield Leak',
    subtitle: '2-minute RASK vs CASK route profitability audit across domestic narrow-body bands.',
    category: 'AVIATION OPS',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'YIELD VS CASK',
        exhibitTitle: 'EXHIBIT 01 · ROUTE BAND ECONOMICS (Q2)',
        columns: ['ROUTE BAND', 'LOAD FACTOR', 'YIELD / ASK'],
        rows: [
          { label: 'Metro Trunk', col2: '88%', col3: '₹4.80' },
          { label: 'Tier-2 Business', col2: '82%', col3: '₹5.10' },
          { label: 'Weekend Leisure', col2: '91%', col3: '₹4.65' },
          { label: 'Red-Eye Regional', col2: '94%', col3: '₹3.55', highlight: true },
        ],
        footnote: 'Cost per ASK (CASK) is ₹4.10 fleet-wide. Airline shifted 30% of new narrow-body capacity into Red-Eye Regional.',
        prompt: 'Network load factor hit a record 89% in Q2, yet operating margin compressed by 210 bps. Where is the cash leak?',
        hint: 'Compare Yield / ASK against the ₹4.10 CASK floor—full cabins can still burn cash.',
        options: [
          { key: 'A', text: 'Red-Eye Regional flies 94% full below ₹4.10 CASK (₹3.55 yield)' },
          { key: 'B', text: 'Tier-2 Business load factor lagged at 82%' },
          { key: 'C', text: 'Metro Trunk slots raised airport parking charges' },
          { key: 'D', text: 'Weekend Leisure flyers skipped paid baggage add-ons' },
        ],
        correctKey: 'A',
        takeaway: 'Load factor is a vanity metric when fares sit below CASK. Red-Eye Regional ran 94% full but yielded ₹3.55/ASK against ₹4.10 CASK—losing −₹0.55 on every seat-kilometre flown.',
        cohortTrapStat: '65% OF COHORT FLAGGED 82% LOAD FACTOR OVER BELOW-CASK YIELD',
        trapPct: 65,
        survivedPct: 35,
        harderThanPct: 82,
        shareSub45: 'Red-Eye Regional flew 94% full at ₹3.55/ASK vs ₹4.10 CASK (−₹0.55 loss).',
        shareSub916: 'Shifting 30% capacity into Red-Eye Regional boosted load factor to 94% while burning −₹0.55/ASK below fleet CASK.',
        calcPlaceholder: 'Note: ₹3.55 − ₹4.10 = −₹0.55 / ASK',
        marginExample: {
          preview: '₹3.55 YIELD vs ₹4.10 CASK · SPREAD',
          result: '−₹0.55 / ASK',
          defaultRate: 1,
          defaultFixedCost: 4.1,
        },
        eloGainGuided: 24,
        eloGainPartner: 30,
        eloMissGuided: 4,
        eloMissPartner: -9,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Metro Trunk', col2: '89%', col3: '₹4.95' },
              { label: 'Tier-2 Business', col2: '83%', col3: '₹5.25' },
              { label: 'Weekend Leisure', col2: '92%', col3: '₹4.80' },
              { label: 'Red-Eye Regional', col2: '95%', col3: '₹3.70', highlight: true },
            ],
            footnote: 'Cost per ASK (CASK) is ₹4.30 fleet-wide. Airline shifted 33% of new narrow-body capacity into Red-Eye Regional.',
            prompt: 'Network load factor hit a record 90% in Q2, yet operating margin compressed by 240 bps. Where is the cash leak?',
            hint: 'Compare Yield / ASK against the ₹4.30 CASK floor—full cabins can still burn cash.',
            options: [
              { key: 'A', text: 'Red-Eye Regional flies 95% full below ₹4.30 CASK (₹3.70 yield)' },
              { key: 'B', text: 'Tier-2 Business load factor lagged at 83%' },
              { key: 'C', text: 'Metro Trunk slots raised airport parking charges' },
              { key: 'D', text: 'Weekend Leisure flyers skipped paid baggage add-ons' },
            ],
            takeaway: 'Load factor is a vanity metric when fares sit below CASK. Red-Eye Regional ran 95% full but yielded ₹3.70/ASK against ₹4.30 CASK—losing −₹0.60 on every seat-kilometre flown.',
            shareSub45: 'Red-Eye Regional flew 95% full at ₹3.70/ASK vs ₹4.30 CASK (−₹0.60 loss).',
            shareSub916: 'Shifting 33% capacity into Red-Eye Regional boosted load factor to 95% while burning −₹0.60/ASK below fleet CASK.',
            calcPlaceholder: 'Note: ₹3.70 − ₹4.30 = −₹0.60 / ASK',
            marginExample: {
              preview: '₹3.70 YIELD vs ₹4.30 CASK · SPREAD',
              result: '−₹0.60 / ASK',
              defaultRate: 1,
              defaultFixedCost: 4.3,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Metro Trunk', col2: '86%', col3: '₹4.60' },
              { label: 'Tier-2 Business', col2: '80%', col3: '₹4.90' },
              { label: 'Weekend Leisure', col2: '90%', col3: '₹4.50' },
              { label: 'Red-Eye Regional', col2: '93%', col3: '₹3.40', highlight: true },
            ],
            footnote: 'Cost per ASK (CASK) is ₹3.95 fleet-wide. Airline shifted 28% of new narrow-body capacity into Red-Eye Regional.',
            prompt: 'Network load factor hit a record 88% in Q2, yet operating margin compressed by 190 bps. Where is the cash leak?',
            hint: 'Compare Yield / ASK against the ₹3.95 CASK floor—full cabins can still burn cash.',
            options: [
              { key: 'A', text: 'Red-Eye Regional flies 93% full below ₹3.95 CASK (₹3.40 yield)' },
              { key: 'B', text: 'Tier-2 Business load factor lagged at 80%' },
              { key: 'C', text: 'Metro Trunk slots raised airport parking charges' },
              { key: 'D', text: 'Weekend Leisure flyers skipped paid baggage add-ons' },
            ],
            takeaway: 'Load factor is a vanity metric when fares sit below CASK. Red-Eye Regional ran 93% full but yielded ₹3.40/ASK against ₹3.95 CASK—losing −₹0.55 on every seat-kilometre flown.',
            shareSub45: 'Red-Eye Regional flew 93% full at ₹3.40/ASK vs ₹3.95 CASK (−₹0.55 loss).',
            shareSub916: 'Shifting 28% capacity into Red-Eye Regional boosted load factor to 93% while burning −₹0.55/ASK below fleet CASK.',
            calcPlaceholder: 'Note: ₹3.40 − ₹3.95 = −₹0.55 / ASK',
            marginExample: {
              preview: '₹3.40 YIELD vs ₹3.95 CASK · SPREAD',
              result: '−₹0.55 / ASK',
              defaultRate: 1,
              defaultFixedCost: 3.95,
            },
          },
        },
      },
    ],
  },
  'track-market-entry': {
    id: 'track-market-entry',
    code: 'TRACK 02',
    kind: 'track',
    durationSeconds: 222,
    title: 'EV Two-Wheeler Fleet Entry in Tier-2 Cities',
    subtitle: 'Evaluating payback period across Jaipur, Indore, and Surat delivery fleets.',
    category: 'MARKET ENTRY',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'CAPEX PAYBACK',
        exhibitTitle: 'EXHIBIT 01 · CITY ECONOMICS SNAPSHOT',
        columns: ['CITY', 'UTILISATION', 'SWAP INFRA GAP'],
        rows: [
          { label: 'Jaipur', col2: '78%', col3: '14 stations' },
          { label: 'Indore', col2: '84%', col3: '4 stations', highlight: true },
          { label: 'Surat', col2: '71%', col3: '19 stations' },
          { label: 'Nagpur', col2: '66%', col3: '22 stations' },
        ],
        footnote: 'Each swap station requires ₹18L CapEx. Break-even fleet size per city is 240 active scooters.',
        prompt: 'With ₹1.5 Cr initial infrastructure budget, which city minimizes time to EBITDA break-even?',
        hint: 'Multiply swap infra gap by ₹18L and check against your ₹1.5 Cr budget.',
        options: [
          { key: 'A', text: 'Jaipur — largest addressable tourist demand' },
          { key: 'B', text: 'Indore — only ₹72L CapEx gap and highest utilisation' },
          { key: 'C', text: 'Surat — fastest industrial textile freight' },
          { key: 'D', text: 'Split ₹1.5 Cr evenly across all four cities' },
        ],
        correctKey: 'B',
        takeaway: 'Indore requires only 4 × ₹18L = ₹72L to close its swap gap, keeping ₹78L in reserve for fleet density while entering at 84% utilisation.',
        cohortTrapStat: '61% OF COHORT CHASED CITY POPULATION OVER CAPEX EFFICIENCY',
        trapPct: 61,
        survivedPct: 39,
        harderThanPct: 76,
        shareSub45: 'Indore clears swap infra gap at ₹72L vs Jaipur ₹2.52 Cr.',
        shareSub916: 'Capital-constrained market entry rewards closing density gaps first; Indore fits inside the ₹1.5 Cr CapEx envelope with 84% utilisation.',
        calcPlaceholder: 'Note: 4 × ₹18L = ₹72L vs ₹150L budget',
        marginExample: {
          preview: '4 × ₹18L CAPEX vs ₹150L BUDGET',
          result: '+₹78L LEFT',
          defaultRate: 18,
          defaultFixedCost: 150,
        },
        eloGainGuided: 28,
        eloGainPartner: 35,
        eloMissGuided: 4,
        eloMissPartner: -10,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Jaipur', col2: '79%', col3: '15 stations' },
              { label: 'Indore', col2: '86%', col3: '5 stations', highlight: true },
              { label: 'Surat', col2: '72%', col3: '20 stations' },
              { label: 'Nagpur', col2: '68%', col3: '23 stations' },
            ],
            footnote: 'Each swap station requires ₹20L CapEx. Break-even fleet size per city is 260 active scooters.',
            prompt: 'With ₹1.8 Cr initial infrastructure budget, which city minimizes time to EBITDA break-even?',
            hint: 'Multiply swap infra gap by ₹20L and check against your ₹1.8 Cr budget.',
            options: [
              { key: 'A', text: 'Jaipur — largest addressable tourist demand' },
              { key: 'B', text: 'Indore — only ₹1.0 Cr CapEx gap and highest utilisation' },
              { key: 'C', text: 'Surat — fastest industrial textile freight' },
              { key: 'D', text: 'Split ₹1.8 Cr evenly across all four cities' },
            ],
            takeaway: 'Indore requires only 5 × ₹20L = ₹100L (₹1.0 Cr) to close its swap gap, keeping ₹80L in reserve for fleet density while entering at 86% utilisation.',
            shareSub45: 'Indore clears swap infra gap at ₹1.0 Cr vs Jaipur ₹3.0 Cr.',
            shareSub916: 'Capital-constrained market entry rewards closing density gaps first; Indore fits inside the ₹1.8 Cr CapEx envelope with 86% utilisation.',
            calcPlaceholder: 'Note: 5 × ₹20L = ₹100L vs ₹180L budget',
            marginExample: {
              preview: '5 × ₹20L CAPEX vs ₹180L BUDGET',
              result: '+₹80L LEFT',
              defaultRate: 20,
              defaultFixedCost: 180,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Jaipur', col2: '76%', col3: '13 stations' },
              { label: 'Indore', col2: '83%', col3: '3 stations', highlight: true },
              { label: 'Surat', col2: '70%', col3: '17 stations' },
              { label: 'Nagpur', col2: '64%', col3: '21 stations' },
            ],
            footnote: 'Each swap station requires ₹22L CapEx. Break-even fleet size per city is 220 active scooters.',
            prompt: 'With ₹1.4 Cr initial infrastructure budget, which city minimizes time to EBITDA break-even?',
            hint: 'Multiply swap infra gap by ₹22L and check against your ₹1.4 Cr budget.',
            options: [
              { key: 'A', text: 'Jaipur — largest addressable tourist demand' },
              { key: 'B', text: 'Indore — only ₹66L CapEx gap and highest utilisation' },
              { key: 'C', text: 'Surat — fastest industrial textile freight' },
              { key: 'D', text: 'Split ₹1.4 Cr evenly across all four cities' },
            ],
            takeaway: 'Indore requires only 3 × ₹22L = ₹66L to close its swap gap, keeping ₹74L in reserve for fleet density while entering at 83% utilisation.',
            shareSub45: 'Indore clears swap infra gap at ₹66L vs Jaipur ₹2.86 Cr.',
            shareSub916: 'Capital-constrained market entry rewards closing density gaps first; Indore fits inside the ₹1.4 Cr CapEx envelope with 83% utilisation.',
            calcPlaceholder: 'Note: 3 × ₹22L = ₹66L vs ₹140L budget',
            marginExample: {
              preview: '3 × ₹22L CAPEX vs ₹140L BUDGET',
              result: '+₹74L LEFT',
              defaultRate: 22,
              defaultFixedCost: 140,
            },
          },
        },
      },
    ],
  },
  'track-guesstimates': {
    id: 'track-guesstimates',
    code: 'TRACK 03',
    kind: 'track',
    durationSeconds: 222,
    title: 'UPI Soundbox Replacement Market Sizing',
    subtitle: 'Top-down vs bottom-up annual recurring revenue estimate for India Tier-1.',
    category: 'GUESSTIMATE',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'SANITY CHECK',
        exhibitTitle: 'EXHIBIT 01 · MERCHANT FUNNEL ASSUMPTIONS',
        columns: ['SEGMENT', 'SHARE', 'CHURN / YR'],
        rows: [
          { label: 'Tier-1 Active Merchants', col2: '12M', col3: '—' },
          { label: 'Audio-Device Eligible', col2: '45%', col3: '—' },
          { label: 'Active Subscription', col2: '60%', col3: '25%', highlight: true },
          { label: 'ARPU / Month', col2: '₹100', col3: '₹1,200/yr' },
        ],
        footnote: 'Replacement demand counts ONLY annual churned devices requiring hardware swaps or re-activation.',
        prompt: 'What is the annual hardware replacement revenue pool (at ₹600 unit cost) for Tier-1 merchants?',
        hint: '12M × 45% × 60% = active installed base. Then apply 25% churn and ₹600 unit value.',
        options: [
          { key: 'A', text: '₹184 Cr — using 12M total merchant base' },
          { key: 'B', text: '₹48.6 Cr — 810K churned units × ₹600' },
          { key: 'C', text: '₹388.8 Cr — full annual subscription ARR' },
          { key: 'D', text: '₹194.4 Cr — total installed base × ₹600' },
        ],
        correctKey: 'B',
        takeaway: 'Installed base is 12M × 0.45 × 0.60 = 3.24M devices. At 25% annual churn, 810K devices need replacement × ₹600 = ₹48.6 Cr.',
        cohortTrapStat: '57% OF COHORT MIXED SUBSCRIPTION ARR WITH REPLACEMENT POOL',
        trapPct: 57,
        survivedPct: 43,
        harderThanPct: 79,
        shareSub45: '810K churned devices × ₹600 = ₹48.6 Cr replacement pool.',
        shareSub916: 'Always separate total ARR (₹388.8 Cr) from annual churn replacement hardware (₹48.6 Cr).',
        calcPlaceholder: 'Note: 12M × 0.45 × 0.60 × 0.25 = 0.81M',
        marginExample: {
          preview: '3.24M × 25% × ₹600',
          result: '₹48.6 Cr',
          defaultRate: 0.25,
          defaultFixedCost: 600,
        },
        eloGainGuided: 26,
        eloGainPartner: 33,
        eloMissGuided: 4,
        eloMissPartner: -10,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Tier-1 Active Merchants', col2: '14M', col3: '—' },
              { label: 'Audio-Device Eligible', col2: '50%', col3: '—' },
              { label: 'Active Subscription', col2: '60%', col3: '20%', highlight: true },
              { label: 'ARPU / Month', col2: '₹110', col3: '₹1,320/yr' },
            ],
            footnote: 'Replacement demand counts ONLY annual churned devices requiring hardware swaps or re-activation.',
            prompt: 'What is the annual hardware replacement revenue pool (at ₹650 unit cost) for Tier-1 merchants?',
            hint: '14M × 50% × 60% = active installed base. Then apply 20% churn and ₹650 unit value.',
            options: [
              { key: 'A', text: '₹182 Cr — using 14M total merchant base' },
              { key: 'B', text: '₹54.6 Cr — 840K churned units × ₹650' },
              { key: 'C', text: '₹554.4 Cr — full annual subscription ARR' },
              { key: 'D', text: '₹273.0 Cr — total installed base × ₹650' },
            ],
            takeaway: 'Installed base is 14M × 0.50 × 0.60 = 4.20M devices. At 20% annual churn, 840K devices need replacement × ₹650 = ₹54.6 Cr.',
            shareSub45: '840K churned devices × ₹650 = ₹54.6 Cr replacement pool.',
            shareSub916: 'Always separate total ARR (₹554.4 Cr) from annual churn replacement hardware (₹54.6 Cr).',
            calcPlaceholder: 'Note: 14M × 0.50 × 0.60 × 0.20 = 0.84M',
            marginExample: {
              preview: '4.20M × 20% × ₹650',
              result: '₹54.6 Cr',
              defaultRate: 0.2,
              defaultFixedCost: 650,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Tier-1 Active Merchants', col2: '10M', col3: '—' },
              { label: 'Audio-Device Eligible', col2: '40%', col3: '—' },
              { label: 'Active Subscription', col2: '60%', col3: '30%', highlight: true },
              { label: 'ARPU / Month', col2: '₹95', col3: '₹1,140/yr' },
            ],
            footnote: 'Replacement demand counts ONLY annual churned devices requiring hardware swaps or re-activation.',
            prompt: 'What is the annual hardware replacement revenue pool (at ₹550 unit cost) for Tier-1 merchants?',
            hint: '10M × 40% × 60% = active installed base. Then apply 30% churn and ₹550 unit value.',
            options: [
              { key: 'A', text: '₹165 Cr — using 10M total merchant base' },
              { key: 'B', text: '₹39.6 Cr — 720K churned units × ₹550' },
              { key: 'C', text: '₹273.6 Cr — full annual subscription ARR' },
              { key: 'D', text: '₹132.0 Cr — total installed base × ₹550' },
            ],
            takeaway: 'Installed base is 10M × 0.40 × 0.60 = 2.40M devices. At 30% annual churn, 720K devices need replacement × ₹550 = ₹39.6 Cr.',
            shareSub45: '720K churned devices × ₹550 = ₹39.6 Cr replacement pool.',
            shareSub916: 'Always separate total ARR (₹273.6 Cr) from annual churn replacement hardware (₹39.6 Cr).',
            calcPlaceholder: 'Note: 10M × 0.40 × 0.60 × 0.30 = 0.72M',
            marginExample: {
              preview: '2.40M × 30% × ₹550',
              result: '₹39.6 Cr',
              defaultRate: 0.3,
              defaultFixedCost: 550,
            },
          },
        },
      },
    ],
  },
  'track-pricing': {
    id: 'track-pricing',
    code: 'TRACK 04',
    kind: 'track',
    durationSeconds: 222,
    title: 'EdTech Live Cohort Bundling & Price Floor',
    subtitle: 'Separating willingness-to-pay across CAT aspirants vs final-year undergrads.',
    category: 'PRICING',
    stages: [
      {
        stageNumber: 1,
        totalStages: 1,
        stageTag: 'PRICE ELASTICITY',
        exhibitTitle: 'EXHIBIT 01 · WILLINGNESS TO PAY MATRIX',
        columns: ['SEGMENT', 'LIVE + MOCKS', 'MOCKS ONLY'],
        rows: [
          { label: 'Working Pros (40%)', col2: '₹18,000', col3: '₹4,500' },
          { label: 'Final-Yr UG (60%)', col2: '₹9,500', col3: '₹6,000', highlight: true },
          { label: 'Marginal Cost / User', col2: '₹1,200', col3: '₹200' },
          { label: 'Current Flat Bundle', col2: '₹14,000', col3: '—' },
        ],
        footnote: 'Per 100 prospects, current flat ₹14,000 bundle converts ONLY Working Pros (40 sales).',
        prompt: 'What tier structure maximizes gross profit per 100 prospects?',
        hint: 'Calculate profit for unbundling vs keeping a single ₹14,000 price.',
        options: [
          { key: 'A', text: 'Keep flat ₹14,000 bundle (₹5.12L profit)' },
          { key: 'B', text: 'Drop flat bundle to ₹9,500 for 100% conversion (₹8.30L)' },
          { key: 'C', text: 'Tier: ₹18,000 Live+Mocks & ₹6,000 Mocks Only (₹10.20L)' },
          { key: 'D', text: 'Offer only Mocks at ₹4,500 to maximize volume' },
        ],
        correctKey: 'C',
        takeaway: 'Price discrimination beats flat pricing: 40 × (₹18k − ₹1.2k) = ₹6.72L plus 60 × (₹6k − ₹0.2k) = ₹3.48L → ₹10.20L gross profit per 100 leads.',
        cohortTrapStat: '64% OF COHORT DROPPED PRICE INSTEAD OF SEGMENTING TIERS',
        trapPct: 64,
        survivedPct: 36,
        harderThanPct: 81,
        shareSub45: 'Two-tier pricing delivered ₹10.20L profit vs ₹5.12L flat bundle.',
        shareSub916: 'Single flat pricing leaves 60% of high-intent UG leads behind. Tiering captures both segments near exact WTP.',
        calcPlaceholder: 'Note: 40×16.8k + 60×5.8k = ₹10.20L',
        marginExample: {
          preview: '40×16,800 + 60×5,800 PROFIT',
          result: '₹10.20L',
          defaultRate: 0.4,
          defaultFixedCost: 1200,
        },
        eloGainGuided: 32,
        eloGainPartner: 40,
        eloMissGuided: 5,
        eloMissPartner: -11,
        twinVariants: {
          'TWIN-B': {
            rows: [
              { label: 'Working Pros (40%)', col2: '₹20,000', col3: '₹5,000' },
              { label: 'Final-Yr UG (60%)', col2: '₹10,000', col3: '₹6,500', highlight: true },
              { label: 'Marginal Cost / User', col2: '₹1,500', col3: '₹300' },
              { label: 'Current Flat Bundle', col2: '₹15,000', col3: '—' },
            ],
            footnote: 'Per 100 prospects, current flat ₹15,000 bundle converts ONLY Working Pros (40 sales).',
            prompt: 'What tier structure maximizes gross profit per 100 prospects?',
            hint: 'Calculate profit for unbundling vs keeping a single ₹15,000 price.',
            options: [
              { key: 'A', text: 'Keep flat ₹15,000 bundle (₹5.40L profit)' },
              { key: 'B', text: 'Drop flat bundle to ₹10,000 for 100% conversion (₹8.50L)' },
              { key: 'C', text: 'Tier: ₹20,000 Live+Mocks & ₹6,500 Mocks Only (₹11.12L)' },
              { key: 'D', text: 'Offer only Mocks at ₹5,000 to maximize volume' },
            ],
            takeaway: 'Price discrimination beats flat pricing: 40 × (₹20k − ₹1.5k) = ₹7.40L plus 60 × (₹6.5k − ₹0.3k) = ₹3.72L → ₹11.12L gross profit per 100 leads.',
            shareSub45: 'Two-tier pricing delivered ₹11.12L profit vs ₹5.40L flat bundle.',
            shareSub916: 'Single flat pricing leaves 60% of high-intent UG leads behind. Tiering captures both segments near exact WTP.',
            calcPlaceholder: 'Note: 40×18.5k + 60×6.2k = ₹11.12L',
            marginExample: {
              preview: '40×18,500 + 60×6,200 PROFIT',
              result: '₹11.12L',
              defaultRate: 0.4,
              defaultFixedCost: 1500,
            },
          },
          'TWIN-C': {
            rows: [
              { label: 'Working Pros (40%)', col2: '₹16,000', col3: '₹4,000' },
              { label: 'Final-Yr UG (60%)', col2: '₹8,500', col3: '₹5,500', highlight: true },
              { label: 'Marginal Cost / User', col2: '₹1,000', col3: '₹200' },
              { label: 'Current Flat Bundle', col2: '₹12,500', col3: '—' },
            ],
            footnote: 'Per 100 prospects, current flat ₹12,500 bundle converts ONLY Working Pros (40 sales).',
            prompt: 'What tier structure maximizes gross profit per 100 prospects?',
            hint: 'Calculate profit for unbundling vs keeping a single ₹12,500 price.',
            options: [
              { key: 'A', text: 'Keep flat ₹12,500 bundle (₹4.60L profit)' },
              { key: 'B', text: 'Drop flat bundle to ₹8,500 for 100% conversion (₹7.50L)' },
              { key: 'C', text: 'Tier: ₹16,000 Live+Mocks & ₹5,500 Mocks Only (₹9.18L)' },
              { key: 'D', text: 'Offer only Mocks at ₹4,000 to maximize volume' },
            ],
            takeaway: 'Price discrimination beats flat pricing: 40 × (₹16k − ₹1.0k) = ₹6.00L plus 60 × (₹5.5k − ₹0.2k) = ₹3.18L → ₹9.18L gross profit per 100 leads.',
            shareSub45: 'Two-tier pricing delivered ₹9.18L profit vs ₹4.60L flat bundle.',
            shareSub916: 'Single flat pricing leaves 60% of high-intent UG leads behind. Tiering captures both segments near exact WTP.',
            calcPlaceholder: 'Note: 40×15.0k + 60×5.3k = ₹9.18L',
            marginExample: {
              preview: '40×15,000 + 60×5,300 PROFIT',
              result: '₹9.18L',
              defaultRate: 0.4,
              defaultFixedCost: 1000,
            },
          },
        },
      },
    ],
  },
};

export const CAMPUS_STANDINGS: CampusStanding[] = [
  { rank: '01', name: 'IIT Delhi', active: 182, ugTotal: 4956, accuracy: 84.2, powerIndex: 1530, delta7d: 18, status: 'QUALIFIED' },
  { rank: '02', name: 'IIM Indore IPM', active: 42, ugTotal: 450, accuracy: 81.6, powerIndex: 1512, delta7d: 24, status: 'QUALIFIED' },
  { rank: '03', name: 'SRCC', active: 51, ugTotal: 2500, accuracy: 79.8, powerIndex: 1488, delta7d: 11, status: 'QUALIFIED' },
  { rank: '04', name: 'IIM Ahmedabad', active: 68, accuracy: 78.9, powerIndex: 1479, delta7d: -6, status: 'QUALIFIED' },
  { rank: '05', name: "St. Stephen's", active: 29, accuracy: 76.1, powerIndex: 1441, delta7d: 14, status: 'QUALIFIED' },
  { rank: '06', name: 'IIT Bombay', active: 144, accuracy: 77.4, powerIndex: 1439, delta7d: 9, status: 'QUALIFIED' },
  { rank: '07', name: 'IIM Ranchi', active: 11, accuracy: null, powerIndex: null, delta7d: null, status: 'LOCKED', quorumTarget: 15 },
];

export const INDIVIDUAL_STANDINGS_BASE: IndividualStanding[] = [
  { rank: '#001', name: 'Aarav Mehta', campus: 'IIT Delhi', tier: 'PARTNER', streakDays: 41, elo: 2184 },
  { rank: '#002', name: 'Ananya Iyer', campus: 'IIM Bangalore', tier: 'PARTNER', streakDays: 29, elo: 2142 },
  { rank: '#003', name: 'Rohan Kulkarni', campus: 'SRCC', tier: 'PARTNER', streakDays: 24, elo: 2088 },
];

/**
 * Safe recursive-descent arithmetic evaluator for the scratchpad calculator.
 * Supports +, -, *, /, parentheses, and decimal numbers without eval/Function.
 */
export function evaluateArithmetic(input: string): number | null {
  const sanitized = input.replace(/\s+/g, '');
  if (!sanitized || !/^[0-9+\-*/().]+$/.test(sanitized)) return null;

  let pos = 0;

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < sanitized.length && (sanitized[pos] === '+' || sanitized[pos] === '-')) {
      const op = sanitized[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseFactor();
    while (pos < sanitized.length && (sanitized[pos] === '*' || sanitized[pos] === '/')) {
      const op = sanitized[pos++];
      const right = parseFactor();
      if (op === '/') {
        if (right === 0) throw new Error('DIV0');
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  }

  function parseFactor(): number {
    if (sanitized[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (sanitized[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (sanitized[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (sanitized[pos] !== ')') throw new Error('PAREN');
      pos++;
      return val;
    }
    const start = pos;
    let dotSeen = false;
    while (
      pos < sanitized.length &&
      ((sanitized[pos] >= '0' && sanitized[pos] <= '9') || (sanitized[pos] === '.' && !dotSeen))
    ) {
      if (sanitized[pos] === '.') dotSeen = true;
      pos++;
    }
    if (start === pos) throw new Error('NUM');
    return parseFloat(sanitized.slice(start, pos));
  }

  try {
    const result = parseExpression();
    if (pos !== sanitized.length || !Number.isFinite(result)) return null;
    return Number(result.toFixed(4));
  } catch {
    return null;
  }
}
