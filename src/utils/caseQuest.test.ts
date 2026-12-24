import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOUNDATION_TRACKS,
  INITIAL_ATTEMPT_HISTORY,
  PLAYABLE_CASES,
  WEEKLY_RHYTHM,
  appendAttemptRecord,
  evaluateArithmetic,
  getTierForElo,
  mapEmailToCampus,
  type AttemptRecord,
} from '../data/caseData';
import {
  TWIN_IDS,
  assignTwinId,
  getEffectiveTwinSeed,
  resolveStageForTwin,
} from './numericTwin';
import {
  parseRoute,
  routeToPath,
  validateCampusEmail,
  validateDpdpSubmission,
} from './validation';

test('validateCampusEmail accepts valid .ac.in and .edu domains', () => {
  assert.equal(validateCampusEmail('ananya@iimidr.ac.in').valid, true);
  assert.equal(validateCampusEmail('ARJUN@IITD.AC.IN').normalizedEmail, 'arjun@iitd.ac.in');
  assert.equal(validateCampusEmail('student@mit.edu').valid, true);
  assert.equal(validateCampusEmail('first.last@gsb.stanford.edu').valid, true);
});

test('validateCampusEmail rejects non-institutional domains with plain-language error', () => {
  const gmail = validateCampusEmail('student@gmail.com');
  assert.equal(gmail.valid, false);
  assert.match(gmail.error ?? '', /gmail\.com/i);
  assert.match(gmail.error ?? '', /\.ac\.in or \.edu/i);

  const eduIn = validateCampusEmail('user@college.edu.in');
  assert.equal(eduIn.valid, false);

  const bareAcIn = validateCampusEmail('user@.ac.in');
  assert.equal(bareAcIn.valid, false);

  const empty = validateCampusEmail('   ');
  assert.equal(empty.valid, false);
});

test('validateDpdpSubmission handles 18+ and 17-year-old guardian consent paths', () => {
  assert.equal(
    validateDpdpSubmission({
      studentEmail: 'a@iimidr.ac.in',
      ageBand: null,
      guardianEmail: '',
      guardianConsented: false,
    }).valid,
    false
  );

  assert.equal(
    validateDpdpSubmission({
      studentEmail: 'a@iimidr.ac.in',
      ageBand: '18+',
      guardianEmail: '',
      guardianConsented: false,
    }).valid,
    true
  );

  // 17-year-old requires guardian email distinct from student email + consent checkbox
  assert.equal(
    validateDpdpSubmission({
      studentEmail: 'a@iimidr.ac.in',
      ageBand: '17-guardian',
      guardianEmail: 'a@iimidr.ac.in',
      guardianConsented: true,
    }).valid,
    false
  );

  assert.equal(
    validateDpdpSubmission({
      studentEmail: 'a@iimidr.ac.in',
      ageBand: '17-guardian',
      guardianEmail: 'parent@example.com',
      guardianConsented: false,
    }).valid,
    false
  );

  assert.equal(
    validateDpdpSubmission({
      studentEmail: 'a@iimidr.ac.in',
      ageBand: '17-guardian',
      guardianEmail: 'parent@example.com',
      guardianConsented: true,
    }).valid,
    true
  );
});

test('parseRoute and routeToPath map /, /today, /case, /campus, /ranks, /share cleanly', () => {
  assert.equal(parseRoute('/').view, 'landing');
  assert.equal(parseRoute('/today').view, 'dashboard');
  assert.equal(parseRoute('/tracks').dashboardTab, 'tracks');
  assert.equal(parseRoute('/case/drop-14').view, 'player');
  assert.equal(parseRoute('/case/drop-14').stageIndex, 1);
  assert.equal(parseRoute('/campus').leaderboardTab, 'campus');
  assert.equal(parseRoute('/ranks').leaderboardTab, 'individual');
  assert.equal(parseRoute('/share').view, 'share');

  assert.equal(routeToPath('landing'), '/');
  assert.equal(routeToPath('dashboard', 'today-drop'), '/today');
  assert.equal(routeToPath('player', 'drop-14'), '/case/drop-14');
  assert.equal(routeToPath('campus'), '/campus');
  assert.equal(routeToPath('campus', 'individual'), '/ranks');
  assert.equal(routeToPath('share'), '/share');
});

test('calculator and ELO tier utilities produce exact results', () => {
  assert.equal(evaluateArithmetic('199*0.145-41'), -12.145);
  assert.equal(evaluateArithmetic('10/0'), null);
  assert.equal(getTierForElo(1368).current.name, 'ASSOCIATE');
  assert.equal(getTierForElo(1368).pointsToNext, 32);
  assert.equal(mapEmailToCampus('rohan@iitd.ac.in'), 'IIT Delhi');
});

test('numeric-twin engine deterministically assigns TWIN-A/B/C and prioritizes verified email', () => {
  const seedFromEmail = getEffectiveTwinSeed({
    email: 'ANANYA@IIMIDR.AC.IN',
    sessionSeed: 'cq-session-111111',
  });
  assert.equal(seedFromEmail, 'ananya@iimidr.ac.in');

  const seedFromSession = getEffectiveTwinSeed({
    email: '',
    sessionSeed: 'cq-session-abc123',
  });
  assert.equal(seedFromSession, 'cq-session-abc123');

  // Same seed + caseId always yields identical twin
  const first = assignTwinId('ananya@iimidr.ac.in', 'drop-14');
  const second = assignTwinId('ANANYA@IIMIDR.AC.IN', 'drop-14');
  assert.equal(first, second);
  assert.ok(TWIN_IDS.includes(first));

  // Multiple campus emails distribute across all three twins
  const seen = new Set<string>();
  const sampleEmails = [
    'a@iimidr.ac.in',
    'b@iitd.ac.in',
    'c@srcc.du.ac.in',
    'd@iima.ac.in',
    'e@iitb.ac.in',
    'f@mit.edu',
    'g@iimb.ac.in',
    'h@iimranchi.ac.in',
  ];
  for (const email of sampleEmails) {
    seen.add(assignTwinId(email, 'drop-14'));
  }
  assert.equal(seen.size, 3);
});

test('resolveStageForTwin parameterizes exhibits, options, calculator example, and takeaways across all cases', () => {
  const dropStage2 = PLAYABLE_CASES['drop-14'].stages[1];
  const twinA = resolveStageForTwin(dropStage2, 'TWIN-A');
  const twinB = resolveStageForTwin(dropStage2, 'TWIN-B');
  const twinC = resolveStageForTwin(dropStage2, 'TWIN-C');

  assert.equal(twinA.rows[3].label, 'Sub-₹199 Basket');
  assert.equal(twinB.rows[3].label, 'Sub-₹219 Basket');
  assert.equal(twinC.rows[3].label, 'Sub-₹179 Basket');

  assert.match(twinB.options[1].text, /₹219/);
  assert.match(twinB.takeaway, /₹32\.85/);
  assert.equal(twinB.marginExample.result, '−₹13.15');

  assert.match(twinC.options[1].text, /₹179/);
  assert.match(twinC.takeaway, /₹25\.06/);
  assert.equal(twinC.marginExample.result, '−₹12.94');

  // Every playable case and stage has valid TWIN-B and TWIN-C variants with 3×5 exhibits (4 rows)
  for (const playable of Object.values(PLAYABLE_CASES)) {
    for (const stage of playable.stages) {
      for (const twin of TWIN_IDS) {
        const resolved = resolveStageForTwin(stage, twin);
        assert.equal(resolved.columns.length, 3);
        assert.equal(resolved.rows.length, 4);
        assert.equal(resolved.options.length, 4);
      }
      assert.notEqual(
        resolveStageForTwin(stage, 'TWIN-A').takeaway,
        resolveStageForTwin(stage, 'TWIN-B').takeaway
      );
      assert.notEqual(
        resolveStageForTwin(stage, 'TWIN-B').takeaway,
        resolveStageForTwin(stage, 'TWIN-C').takeaway
      );
    }
  }
});

test('2-minute Daily Sharpeners and 7-day Weekly Rhythm Strip are wired cleanly', () => {
  const sharpenerIds = ['sharpener-tue', 'sharpener-thu', 'sharpener-sat'];
  for (const id of sharpenerIds) {
    const c = PLAYABLE_CASES[id];
    assert.ok(c, `Missing sharpener ${id}`);
    assert.equal(c.kind, 'sharpener');
    assert.equal(c.durationSeconds, 120);
    assert.equal(c.stages.length, 1);
    assert.equal(c.stages[0].eloGainGuided, 24);
    assert.equal(c.stages[0].eloGainPartner, 30);
    assert.equal(parseRoute(`/case/${id}`).caseId, id);
    assert.equal(parseRoute(`/case/${id}`).stageIndex, 0);
  }

  const byDay = Object.fromEntries(WEEKLY_RHYTHM.map((d) => [d.day, d]));
  assert.equal(byDay.MON.caseId, 'drop-14');
  assert.equal(byDay.TUE.caseId, 'sharpener-tue');
  assert.equal(byDay.THU.caseId, 'sharpener-thu');
  assert.equal(byDay.SAT.caseId, 'sharpener-sat');
  assert.equal(byDay.WED.caseId, undefined);
  assert.equal(byDay.FRI.caseId, undefined);
  assert.equal(byDay.SUN.caseId, undefined);
});

test('parseRoute and routeToPath support /tracks/:trackId and /profile cleanly', () => {
  const t1 = parseRoute('/tracks/track-01');
  assert.equal(t1.view, 'track');
  assert.equal(t1.trackId, 'track-01');
  assert.equal(t1.dashboardTab, 'tracks');

  const t4 = parseRoute('/tracks/track-04');
  assert.equal(t4.view, 'track');
  assert.equal(t4.trackId, 'track-04');

  const profile = parseRoute('/profile');
  assert.equal(profile.view, 'profile');

  assert.equal(routeToPath('track', 'track-02'), '/tracks/track-02');
  assert.equal(routeToPath('track'), '/tracks/track-01');
  assert.equal(routeToPath('profile'), '/profile');
});

test('all 4 Foundation Tracks include 01-06 drills and 3-4 curated beginner resources', () => {
  assert.equal(FOUNDATION_TRACKS.length, 4);
  const validResourceTypes = new Set(['GUIDE', 'VIDEO', 'FRAMEWORK']);

  for (const track of FOUNDATION_TRACKS) {
    assert.ok(track.brief.length > 20, `Missing brief on ${track.id}`);
    assert.equal(track.drills.length, 6, `Expected 6 drills on ${track.id}`);
    assert.deepEqual(
      track.drills.map((d) => d.index),
      ['01', '02', '03', '04', '05', '06']
    );
    assert.ok(
      track.drills.some((d) => d.status === 'PLAYABLE' && Boolean(d.caseId)),
      `Track ${track.id} must have at least one playable drill`
    );
    assert.ok(
      track.drills.some((d) => d.status === 'LOCKED'),
      `Track ${track.id} must mark upcoming Feb drills as LOCKED`
    );
    assert.ok(
      track.resources.length >= 3 && track.resources.length <= 4,
      `Expected 3-4 curated resources on ${track.id}`
    );
    for (const res of track.resources) {
      assert.ok(validResourceTypes.has(res.type));
      assert.match(res.url, /^https:\/\//);
    }
  }
});

test('appendAttemptRecord prepends newest attempts, deduplicates by id, and enforces cap', () => {
  const newAttempt: AttemptRecord = {
    id: 'att-new-01',
    caseId: 'drop-14',
    caseCode: 'DROP #14',
    caseTitle: 'Quick-Commerce Dark Store Margin Collapse',
    stageIndex: 1,
    stageTag: 'UNIT ECONOMICS AUDIT',
    kind: 'FLAGSHIP',
    mode: 'partner',
    twinId: 'TWIN-C',
    outcome: 'caught',
    eloDelta: -10,
    timestamp: '2026-12-24T07:00:00.000Z',
  };

  const updated = appendAttemptRecord(INITIAL_ATTEMPT_HISTORY, newAttempt);
  assert.equal(updated.length, INITIAL_ATTEMPT_HISTORY.length + 1);
  assert.equal(updated[0].id, 'att-new-01');
  assert.equal(updated[0].twinId, 'TWIN-C');
  assert.equal(updated[0].outcome, 'caught');

  // Re-appending same id deduplicates cleanly
  const deduped = appendAttemptRecord(updated, { ...newAttempt, outcome: 'cracked', eloDelta: 45 });
  assert.equal(deduped.length, updated.length);
  assert.equal(deduped[0].outcome, 'cracked');

  // Max cap respected
  const capped = appendAttemptRecord(updated, { ...newAttempt, id: 'att-cap' }, 2);
  assert.equal(capped.length, 2);
  assert.equal(capped[0].id, 'att-cap');
});


