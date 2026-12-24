export type ViewName = 'landing' | 'dashboard' | 'player' | 'campus' | 'share';
export type DifficultyMode = 'guided' | 'partner';
export type LeaderboardTab = 'campus' | 'individual';
export type ShareOutcome = 'caught' | 'cracked';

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
}

export interface PlayableCase {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: string;
  stages: CaseStage[];
}

export interface FoundationTrack {
  id: string;
  index: string;
  title: string;
  completedDrills: number;
  totalDrills: number;
  caseId: string;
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
  campus: string;
  elo: number;
  streakDays: number;
  cohortRank: number;
  percentileTop: number;
  completedDropToday: boolean;
  completedStages: string[];
  lastOutcome: ShareOutcome;
  lastCaseId: string;
  lastStageIndex: number;
  trackProgress: Record<string, number>;
  scratchNotes: Record<string, string>;
}

export const INITIAL_USER_STATE: UserState = {
  email: '',
  campus: 'IIM Indore IPM',
  elo: 1362,
  streakDays: 9,
  cohortRank: 418,
  percentileTop: 14,
  completedDropToday: false,
  completedStages: [],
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

export const WEEKLY_RHYTHM = [
  { day: 'MON', kindDesktop: 'FLAGSHIP', kindMobile: 'FLG', status: 'TODAY' as const },
  { day: 'TUE', kindDesktop: '2-MIN', kindMobile: '2M', status: 'LOCKED' as const },
  { day: 'WED', kindDesktop: 'FLAGSHIP', kindMobile: 'FLG', status: 'LOCKED' as const },
  { day: 'THU', kindDesktop: '2-MIN', kindMobile: '2M', status: 'LOCKED' as const },
  { day: 'FRI', kindDesktop: 'FLAGSHIP', kindMobile: 'FLG', status: 'LOCKED' as const },
  { day: 'SAT', kindDesktop: '2-MIN', kindMobile: '2M', status: 'COMPLETED' as const },
  { day: 'SUN', kindDesktop: '2-MIN', kindMobile: '2M', status: 'COMPLETED' as const },
];

export const FOUNDATION_TRACKS: FoundationTrack[] = [
  {
    id: 'track-01',
    index: '01',
    title: 'PROFITABILITY & UNIT ECONOMICS',
    completedDrills: 3,
    totalDrills: 6,
    caseId: 'drop-14',
  },
  {
    id: 'track-02',
    index: '02',
    title: 'MARKET ENTRY STRATEGY',
    completedDrills: 2,
    totalDrills: 6,
    caseId: 'track-market-entry',
  },
  {
    id: 'track-03',
    index: '03',
    title: 'GUESSTIMATES & MARKET SIZING',
    completedDrills: 4,
    totalDrills: 6,
    caseId: 'track-guesstimates',
  },
  {
    id: 'track-04',
    index: '04',
    title: 'PRICING & GROWTH LEVERS',
    completedDrills: 1,
    totalDrills: 6,
    caseId: 'track-pricing',
  },
];

export const PLAYABLE_CASES: Record<string, PlayableCase> = {
  'drop-14': {
    id: 'drop-14',
    code: 'DROP #14',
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
        shareSub45: 'Outer Ring ran at 52% break-even density, inflating picker cost to ₹26.8/order.',
        shareSub916: 'Minimum SLA shift payroll spread over just 790 orders/day drove a 1.8× labour cost spike vs core pods.',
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
        takeaway: 'At a 14.5% gross margin, a ₹199 basket generates only ₹28.90 in contribution—₹12.10 short of the ₹41 fixed fulfilment + rider cost. Volume growth shifted into structurally negative orders rather than fixing unit economics.',
        cohortTrapStat: "68% OF TODAY'S COHORT MISSED FIXED-COST DILUTION IN ROW 4",
        trapPct: 68,
        survivedPct: 32,
        harderThanPct: 84,
        shareSub45: 'Sub-₹199 baskets yielded ₹28.86 contribution vs ₹41 fixed fulfilment cost.',
        shareSub916: 'Sub-₹199 baskets grew +64% YoY, but 14.5% gross margin leaves −₹12.14 contribution gap per order against ₹41 fixed fulfilment.',
        calcPlaceholder: 'Note: ₹199 × 14.5% = ₹28.9 vs ₹41',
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
        calcPlaceholder: 'Note: 0.94 × ₹18.5 = ₹17.4 net lift',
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
      },
    ],
  },
  'track-market-entry': {
    id: 'track-market-entry',
    code: 'TRACK 02',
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
          defaultRate: 0.145,
          defaultFixedCost: 41,
        },
        eloGainGuided: 28,
        eloGainPartner: 35,
        eloMissGuided: 4,
        eloMissPartner: -10,
      },
    ],
  },
  'track-guesstimates': {
    id: 'track-guesstimates',
    code: 'TRACK 03',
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
      },
    ],
  },
  'track-pricing': {
    id: 'track-pricing',
    code: 'TRACK 04',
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
        calcPlaceholder: 'Note: 40×16.8k + 60×5.8k = ₹10.2L',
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
