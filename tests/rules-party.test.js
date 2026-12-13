const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Rules of the party of stage 5 (implementation plan, stage 5; technical reference 5.1–5.4, 10.1–10.4,
// 13.1–13.5, 14.1): money and membership, the apparatus, the organisations package, the press, TUR,
// cooperatives and Milicja / AS. Each test starts a real new game and calls the rules module on its state.
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

// Z — 1.63: `january` plays the game saved by 1.62 in January 1922 (dendry.startJanuaryGame), with the money and the unions of January.
function game(january = false) {
  const engine = january ? dendry.startJanuaryGame() : dendry.startGame();
  return engine.state.qualities;
}
// The month's action was committed by the rules; a test that acts again in the same month frees it.
function free(Q) {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
}
function at(Q, year, month) {
  Q.year = year; Q.month = month; Q.time = PolishRules.timeOf(year, month);
}

test('a new game has the party of 13.1–13.3 and the factions of 10.1 in Q.S; the inherited fields are mirrors', () => {
  const Q = game();
  const S = Q.S;
  // Z — 1.63 (decision 4A): the game opens in July 1922 with the money a passive PPS holds by then.
  assert.deepEqual([S.party_orgs.cash, S.party_orgs.dues, S.party_orgs.apparatus.level, S.party_orgs.apparatus.member_index], [3.9, 2, 1, 100]);
  assert.deepEqual([S.party_orgs.press.reach, S.party_orgs.press.credibility, S.party_orgs.press.format], [30, 60, 'party_journal']);
  // Z — 0.91 (decision 1A of 24 X 2026): no cadres and no recorded date; the level alone works.
  assert.deepEqual(S.party_orgs.tur, {level: 0, active_build: null, active_course: null, completed_courses: []});
  // Z — 0.89 (decisions 1 and 2A of 24 X 2026): members and training only; the fatigue, dissent, repression, alignment and
  // militarised mark of the Milicja left the state.
  assert.deepEqual([S.militia.strength, S.militia.militancy, S.militia.stage, PolishParty.militiaLevel(S.militia)], [200, 0.10, 1, 1]);
  assert.deepEqual(['fatigue', 'dissent', 'repressed', 'alignment', 'militarized', 'arrears', 'unpaid_last'].filter(k => k in S.militia), []);
  // Z — 0.86: PPS is strongest in the towns — the agricultural labourers start lowest; the unions have no funds. Z — 1.63 (decision 4A):
  // in July 1922 the reach of a passive PPS, 26.6, 26.6 and 16.6 (20, 20 and 10 in January).
  assert.deepEqual(PolishParty.BRANCHES.map(id => S.unions[id].reach), [26.6, 26.6, 16.6]);
  for (const id of PolishParty.BRANCHES) assert.deepEqual([S.unions[id].trust, S.unions[id].autonomy, S.unions[id].fund], [50, 60, 0]);
  assert.deepEqual(Object.keys(S.actors.pps.factions), ['centrum', 'lewica', 'pilsudczycy']);
  close(Q.dissent, 0.0475);
  close(PolishParty.cohesion(S), 95.25);
  assert.equal(S.actors.relations.pilsudski, 60, '3.2: the relation PPS–Piłsudski starts at 60');
  assert.deepEqual(S.actors.bund, {trust: 50, joint_actions: []});
  assert.deepEqual(S.actors.pps.strategy, PolishParty.OPENING_STRATEGY);
  assert.deepEqual(PolishRules.validateState(S), []);
  // A legacy write to a mirror is taken over once, not lost and not counted twice.
  Q.resources += 1;
  PolishParty.syncMirrors(Q);
  close(S.party_orgs.cash, 4.9);
  PolishParty.syncMirrors(Q);
  close(S.party_orgs.cash, 4.9);
});

test('Brak gotówki: at 0 R no paid action is possible; the work of the agenda stays available; the dues bring money every month (1.19)', () => {
  const Q = game(true);
  Q.S.party_orgs.cash = 0;
  PolishParty.writeMirrors(Q);
  for (const id of PolishParty.PACKAGE_ORDER) assert.equal(PolishParty.packageStatus(Q, id, 0).available, false, id);
  // Z — 1.19 (decisions 1A and 2B): every work of the agenda costs no money; the collection left the game.
  for (const kind of PolishParty.AGENDA_KINDS) assert.equal(PolishParty.agendaWorkStatus(Q, kind).available, true, kind);
  assert.equal(PolishParty.fundraise, undefined, 'no collection');
  assert.equal(PolishParty.organizeStatus(Q, 'branch:industry').available, true);
  PolishParty.organizeWithoutFunds(Q, 'branch:industry');
  assert.equal(Q.month_actions, 1);
  // Z — 0.56: no upkeep; Z — 1.19 (decision 2B): the dues bring a third of a collection every month, to 0.1 R.
  const ledger = PolishParty.settleParty(Q, Q.time);
  assert.equal(ledger.dues, 0.2, 'Z — 1.64 (decision 5C): a ninth of the collection of 2 R');
  assert.equal(Q.S.party_orgs.cash, 0.2); // Z — 1.64 (decision 5C)
  assert.deepEqual([ledger.income, ledger.paid, ledger.unpaid], [undefined, undefined, undefined], 'no other income or upkeep');
  assert.ok(Object.values(Q.S.party_orgs.arrears).every(v => v === 0) && !('arrears' in Q.S.militia), 'no arrears');
});

test('Składki: a rise at real wages 89 or 91 multiplies membership by 0.95 or 0.98; every option collects the dues at once (Z — 0.56)', () => {
  for (const [wage, factor] of [[89, 0.95], [91, 0.98]]) {
    const Q = game(true);
    Q.S.economy.real_wage = wage;
    Q.S.economy.unemployment = 3;
    const cash = Q.S.party_orgs.cash;
    PolishParty.duesChoose(Q, 'raise');
    assert.equal(Q.S.party_orgs.dues, 3);
    close(Q.S.party_orgs.apparatus.member_index, 100 * factor);
    // The collection at the new dues and membership, to 0.1 R since Z — 0.84. Z — 1.68 (decision 10 of 5 XII 2026): a level of dues
    // changes the collection by half a step, so dues 3 weigh 2.5 (2.375 → 2.4, 2.45 → 2.5).
    close(Q.S.party_orgs.cash - cash, Math.round(25 * factor + 1e-9) / 10, 1e-9);
    assert.equal(PolishParty.duesStatus(Q, 'keep').available, false, 'after a change the month is used, so the level cannot be confirmed now');
    free(Q);
    assert.match(PolishParty.duesStatus(Q, 'lower').reason, /Available again in 6 months/);
  }
  const keep = game(true), lower = game(true);
  const [k0, l0] = [keep.S.party_orgs.cash, lower.S.party_orgs.cash];
  PolishParty.duesChoose(keep, 'keep');
  PolishParty.duesChoose(lower, 'lower');
  close(keep.S.party_orgs.cash - k0, 2); // keeping collects too, as in the original game
  close(lower.S.party_orgs.cash - l0, 1.5); // Z — 1.68 (decision 10): dues 1 weigh 1.5, so 1.5 × 1.02 = 1.53 R, kept to 0.1 R since Z — 0.84
});

// Z — 0.86 (decision 6A of 24 X 2026): the unions no longer move the membership target; the support of the workers still does.
test('Cel członkostwa: the target is 100 at the start, 137.5 when the support of the workers is ×1.75, 95 at dues 3, the same at any union reach, always within 50–150', () => {
  const Q = game();
  close(PolishParty.memberTarget(Q), 100);
  for (const id of PolishParty.BRANCHES) Q.S.unions[id].reach = 100;
  close(PolishParty.memberTarget(Q), 100, 1e-9, 'the unions do not move the target');
  const support = PolishParty.ppsWorkerSupport(Q);
  Q.S.party_orgs.apparatus.worker_support0 = support / 1.75;
  close(PolishParty.memberTarget(Q), 137.5);
  Q.S.party_orgs.apparatus.worker_support0 = support;
  Q.S.party_orgs.dues = 3;
  close(PolishParty.memberTarget(Q), 95);
  Q.S.party_orgs.apparatus.worker_support0 = support / 3;
  Q.S.party_orgs.dues = 1;
  assert.equal(PolishParty.memberTarget(Q), 150);
  Q.S.party_orgs.apparatus.worker_support0 = support;
  for (const id of PolishParty.BRANCHES) Q.S.unions[id].reach = 0;
  Q.S.party_orgs.dues = 4;
  for (const cell of Q.S.society.cells) if (cell.class_id === 'workers') { const p = cell.propensity.pps; cell.propensity.pps = 0; cell.propensity.other += p; }
  assert.equal(PolishParty.memberTarget(Q), 50);
});

test('Zbliżanie członkostwa: 100 at a target of 137.5 becomes 101.875; 120 at a target of 100 becomes 119', () => {
  const Q = game();
  Q.S.party_orgs.apparatus.worker_support0 = PolishParty.ppsWorkerSupport(Q) / 1.75; // a target of 137.5
  PolishParty.settleParty(Q, Q.time);
  close(Q.S.party_orgs.apparatus.member_index, 101.875);
  const R = game();
  R.S.party_orgs.apparatus.member_index = 120;
  PolishParty.settleParty(R, R.time);
  close(R.S.party_orgs.apparatus.member_index, 119);
});

// Z — 0.86 (decisions 2A, 3A and 6A of 24 X 2026): strong unions add to every collection; the towns read the industrial and the
// railway branches, the countryside the agricultural labourers' union.
test('Silne związki 0.86: +1% to every collection for each point of the average reach above 20; the workers read industry and rail, the countryside 30% of the agricultural union', () => {
  const Q = game(true);
  const S = Q.S;
  assert.equal(PolishParty.unionCollectionBonus(S), 0, 'average 16.7 at the start');
  const base = PolishParty.collectionGain(S);
  for (const id of PolishParty.BRANCHES) S.unions[id].reach = 50;
  close(PolishParty.unionCollectionBonus(S), 0.30);
  close(PolishParty.collectionGain(S), Math.round(base * 1.3 * 10) / 10);
  S.unions.industry.reach = 40; S.unions.rail.reach = 60; S.unions.farm_labour.reach = 0;
  const worker = S.society.cells.find(c => c.class_id === 'workers'), rural = S.society.cells.find(c => c.class_id === 'rural');
  close(PolishParty.cellReach(S, worker, 'unions'), 50);
  close(PolishParty.cellReach(S, rural, 'unions'), 0.7 * rural.base_reach_pps);
  S.unions.farm_labour.reach = 50;
  close(PolishParty.cellReach(S, rural, 'unions'), 0.3 * 50 + 0.7 * rural.base_reach_pps);
  close(PolishParty.cellReach(S, rural, 'press'), 0.3 * 50 + 0.3 * PolishParty.pressEffective(S).reach + 0.4 * rural.base_reach_pps);
});

// Z — 1.18 (decision A of 22 XI 2026): the party apparatus left the game; a collection is dues × membership / 100, whatever level an
// older save keeps.
test('Bez aparatu 1.18: a collection does not read the level of the apparatus; the agenda has no build-up', () => {
  const Q = game(true);
  close(PolishParty.collectionGain(Q.S), 2); // dues 2 × membership 100 / 100
  Q.S.party_orgs.apparatus.level = 4;
  close(PolishParty.collectionGain(Q.S), 2); // an older save keeps its level without effect
  assert.equal(PolishParty.buildApparatus, undefined);
});

// Z — 0.58 (the user's decision of 5 X 2026): TUR can be founded from the start; January 1923 is not a gate.
test('TUR od startu (Z — 0.58): in the first month (July 1922 since 1.63) PPS can found TUR; the historical date is not a gate', () => {
  const Q = game();
  assert.equal(Q.time, 7);
  Q.S.party_orgs.cash = 2;
  assert.equal(PolishParty.packageStatus(Q, 'tur', 0).available, true);
  PolishParty.organizationsChoose(Q, ['tur']);
  // Z — 1.69 (decision 1A of 9 XII 2026): TUR is founded at once. Z — 1.89 (decision 13B): with every course open.
  assert.deepEqual([Q.S.party_orgs.tur.level, Q.S.party_orgs.tur.active_build], [3, null]);
  PolishParty.partyDisplay(Q);
  assert.match(Q.pl_party_tur, /^works/);
  assert.equal(PolishParty.packageStatus(Q, 'tur', 0).reason, 'TUR already works.');
});

// Z — 1.91 (decision 1C): the press distribution is gone, so the two organisations are the cooperative and TUR.
test('Dwie organizacje: the cooperative and TUR cost 3 R and one month; with 2 R nothing is bought; the same organisation twice is refused', () => {
  const Q = game();
  at(Q, 1923, 1);
  Q.S.party_orgs.cash = 2;
  assert.match(PolishParty.selectionStatus(Q, ['cooperative_workers', 'tur']).reason, /costs 3 resources/);
  assert.throws(() => PolishParty.organizationsChoose(Q, ['cooperative_workers', 'tur']), /costs 3 resources/);
  assert.equal(Q.S.party_orgs.cash, 2, 'no half of the package');
  Q.S.party_orgs.cash = 3;
  PolishParty.organizationsChoose(Q, ['cooperative_workers', 'tur']);
  assert.deepEqual([Q.S.party_orgs.cash, Q.month_actions, PolishParty.cooperativeWorks(Q.S)], [0, 1, true]);
  assert.deepEqual([Q.S.party_orgs.tur.level, Q.S.party_orgs.tur.active_build], [3, null], 'TUR at once (1.69), with every course (1.89)');
  assert.equal(Q.S.cooldowns['party.organizations'], Q.time + 2, 'the card waits 2 months');
  assert.deepEqual(Q.S.turn.pending.selected_options, ['cooperative_workers', 'tur']);
  free(Q);
  Q.S.party_orgs.cash = 5;
  assert.match(PolishParty.selectionStatus(Q, ['militia_recruit', 'militia_militarize']).reason, /different organisations/);
});

test('Podmenu i doradcy: a recruitment from the organisations card starts the same cooldown as the Milicja card; no second free recruitment', () => {
  const Q = game();
  Q.S.party_orgs.cash = 5;
  PolishParty.organizationsChoose(Q, ['militia_recruit']);
  assert.equal(Q.S.militia.strength, 350);
  free(Q);
  assert.match(PolishParty.militiaStatus(Q, 'recruit').reason, /Available again in 2 months/);
  assert.match(PolishParty.packageStatus(Q, 'militia_recruit', 0).reason, /Available again in 2 months/);
  assert.equal(PolishParty.militiaStatus(Q, 'militarize').available, true, 'another step of the same organisation has its own cooldown');
});

// Z — 0.91 (decision 2A of 24 X 2026): a civic course raises the trust in PPS of its group by 4, never above 70 from the courses;
// no radicalisation and no one-off campaign bonus.
test('TUR 0.91: a civic course takes two months, with or without money; then the trust of its group rises (+4) up to 70', () => {
  const Q = game();
  at(Q, 1923, 1);
  Q.S.party_orgs.tur.level = 1;
  const workers = Q.S.society.cells.filter(c => c.class_id === 'workers');
  const others = Q.S.society.cells.filter(c => c.class_id !== 'workers');
  workers[0].trust_pps = 50; workers[1].trust_pps = 68; workers[2].trust_pps = 75;
  const before = others.map(c => c.trust_pps), radical = workers.map(c => c.radicalization);
  PolishParty.turCourse(Q, 'civil_rights', 'workers');
  PolishParty.settleParty(Q, Q.time);
  assert.equal(Q.S.party_orgs.tur.active_course.paid_months, 1);
  assert.equal(workers[0].trust_pps, 50, 'an unfinished course gives nothing');
  // Z — 0.56: no upkeep, so an empty cash box does not stop the course.
  Q.S.party_orgs.cash = 0;
  PolishParty.settleParty(Q, Q.time + 1);
  assert.equal(Q.S.party_orgs.tur.active_course, null);
  assert.deepEqual(workers.slice(0, 3).map(c => c.trust_pps), [54, 70, 75], '+4, up to 70; a higher trust stays');
  assert.deepEqual(others.map(c => c.trust_pps), before, 'only its group');
  assert.deepEqual(workers.map(c => c.radicalization), radical, 'no radicalisation effect');
  assert.equal(Q.S.party_orgs.tur.completed_courses.length, 1);
  // With every cell of the group at 70 or more the course has nothing to do.
  for (const c of workers) c.trust_pps = Math.max(c.trust_pps, 70);
  Q.S.party_orgs.cash = 3;
  free(Q);
  delete Q.S.cooldowns['party.tur_course'];
  assert.match(PolishParty.courseStatus(Q, 'civil_rights', 'workers').reason, /already as high as a course can raise it/);
  Q.S.party_orgs.tur.level = 3;
  assert.equal(PolishParty.courseStatus(Q, 'national_education', 'workers,rural,new_middle').available, true, 'the other groups still have room');
});

test('TUR 0.91: an older save loses the cadres, the date and the prepared campaigns; its preparation of a reform ends without an effect', () => {
  const Q = game();
  at(Q, 1923, 1);
  Object.assign(Q.S.party_orgs.tur, {level: 2, cadres: 20, available_from: 13, prepared_campaigns: [],
    active_course: {course: 'social_reform', target: 'prj-1', started_at: Q.time - 1, paid_months: 1, effect_id: 'tur:social_reform:t12'}});
  PolishParty.partyDisplay(Q);
  assert.match(Q.pl_party_tur, /^works; course: Preparation of a social reform \(1\/2 months\)$/);
  PolishParty.settleParty(Q, Q.time);
  assert.deepEqual(Object.keys(Q.S.party_orgs.tur).sort(), ['active_build', 'active_course', 'completed_courses', 'level']);
  assert.equal(Q.S.party_orgs.tur.active_course, null);
  assert.equal(Q.S.party_orgs.tur.completed_courses[0].course, 'social_reform');
  assert.deepEqual(Object.keys(PolishParty.COURSES), ['civil_rights', 'union_cadres', 'national_education', 'white_collar'], 'Z — 1.59: and the course of a pair');
});

test('Zmiana formatu prasy: popular, journal, popular again: one current modifier, no stacked +10 and no second penalty', () => {
  const Q = game();
  const reach = PolishParty.pressEffective(Q.S).reach;
  PolishParty.pressFormatChoose(Q);
  assert.equal(Q.S.party_orgs.press.format, 'popular');
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach + 10);
  assert.equal(PolishParty.pressEffective(Q.S).credibility, 55);
  assert.equal(Q.S.actors.pps.factions.centrum.dissent, 3, 'the first popular format: Centrum +3');
  free(Q);
  delete Q.S.cooldowns['party.press_format'];
  Q.S.party_orgs.cash = 5;
  PolishParty.pressFormatChoose(Q);
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach);
  free(Q);
  delete Q.S.cooldowns['party.press_format'];
  PolishParty.pressFormatChoose(Q);
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach + 10, 'not +20');
  assert.equal(Q.S.party_orgs.press.reach, reach, 'the base field is never written by the format');
  assert.equal(Q.S.actors.pps.factions.centrum.dissent, 3, 'no second penalty');
});

test('Konfiskata: one restriction per ID, re-entry changes nothing, lifting removes only this restriction', () => {
  const Q = game();
  const reach = PolishParty.pressEffective(Q.S).reach;
  assert.equal(PolishParty.addPressRestriction(Q, {id: 'conf-1', event_id: 'ev-1'}), true);
  assert.equal(PolishParty.addPressRestriction(Q, {id: 'conf-1', event_id: 'ev-1'}), false, 'once per ID');
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach - 10);
  PolishParty.addPressRestriction(Q, {id: 'conf-2', event_id: 'ev-2', reach_penalty: 5});
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach - 15);
  assert.equal(PolishParty.liftPressRestriction(Q, 'conf-1'), true);
  assert.equal(PolishParty.pressEffective(Q.S).reach, reach - 5, 'only conf-1 is lifted');
  assert.equal(PolishParty.liftPressRestriction(Q, 'conf-1'), false);
});

test('AS: 499 or 500 members, with and without training: AS only from 500 members at training level 3, with 2 R and legality (Z — 0.56: no reserve for upkeep; Z — 0.89: level 3)', () => {
  const Q = game();
  Q.S.party_orgs.cash = 10;
  Q.S.militia.strength = 500;
  Q.S.militia.militancy = PolishParty.MILITIA_LEVELS[1];
  assert.match(PolishParty.militiaStatus(Q, 'as').reason, /^Needs at least 500 members and training at level 3; now 500 members and level 2\.$/); // Z — 1.92 (4A)
  Q.S.militia.militancy = PolishParty.MILITIA_LEVELS[2];
  Q.S.militia.strength = 499;
  assert.match(PolishParty.militiaStatus(Q, 'as').reason, /500 members/);
  Q.S.militia.strength = 500;
  assert.equal(PolishParty.canFormAS(Q.S), true);
  assert.equal(Q.S.militia.stage, 1, 'the threshold does not reorganise by itself');
  Q.S.party_orgs.cash = 1.9;
  assert.match(PolishParty.militiaStatus(Q, 'as').reason, /Needs 2 resources/);
  Q.S.party_orgs.cash = 10;
  PolishParty.militiaChoose(Q, 'as');
  assert.deepEqual([Q.S.militia.stage, Q.S.militia.strength, Q.pps_militia_name], [2, 500, 'Akcja Socjalistyczna']);
  close(Q.S.party_orgs.cash, 8); // only the 2 R of the change
});

// Z — 0.89 (decision 2A of 24 X 2026): the hidden compliance left the Milicja — the force is members ÷ 100 × training, ×1.2 as
// AS, and its discipline in the clash test is fixed (0.80 / 0.95).
test('Posłuch AS (Z — 0.89): the force is members ÷ 100 × training, ×1.2 as AS; the discipline is 0.80 for the Milicja and 0.95 for AS', () => {
  const Q = game();
  const S = Q.S;
  S.militia.strength = 400; S.militia.militancy = PolishParty.MILITIA_LEVELS[2];
  S.militia.stage = 1;
  const militia = PolishParty.militiaForce(S);
  S.militia.stage = 2;
  const as = PolishParty.militiaForce(S);
  close(militia.force, 4 * 0.40);
  close(as.force / militia.force, 1.2);
  assert.deepEqual([militia.discipline, as.discipline], [0.80, 0.95]);
  assert.equal(PolishParty.militiaForce(S, { committed: 100 }).people, 300, 'only the free members');
});

// Z — 1.92 (the user's decision on note 4 of 13 XII 2026): the Milicja and AS protect any number of matters at once; each takes up to 4 F
// in turn and the last one the rest.
test('Ochrona bez limitu spraw (1.92): 8 F in two cases 40/40 for the Milicja and AS; 3 F 30/0; 14 F in four cases 4/4/4/2 F', () => {
  const protection = (stage, force, cases) => PolishParty.allocateProtection(stage, force, cases);
  assert.deepEqual(protection(1, 8, 2).map(c => c.protection), [0.40, 0.40]);
  assert.deepEqual(protection(2, 8, 2).map(c => c.protection), [0.40, 0.40]);
  assert.deepEqual(protection(2, 3, 2).map(c => Math.round(100 * c.protection)), [30, 0]);
  assert.deepEqual(protection(1, 14, 4).map(c => c.force), [4, 4, 4, 2]);
});

test('Militaryzacja a frakcje: only the first militarisation gives Centrum +3 dissent; Lewica does not change', () => {
  const Q = game();
  Q.S.party_orgs.cash = 10;
  const lewica = Q.S.actors.pps.factions.lewica.dissent;
  PolishParty.militiaChoose(Q, 'militarize');
  assert.equal(Q.S.actors.pps.factions.centrum.dissent, 3);
  close(Q.S.militia.militancy, 0.25, 1e-9, 'Z — 0.89: training level 2');
  free(Q);
  delete Q.S.cooldowns['militia.militarize'];
  PolishParty.militiaChoose(Q, 'militarize');
  assert.equal(Q.S.actors.pps.factions.centrum.dissent, 3, 'no second reaction');
  assert.equal(Q.S.actors.pps.factions.lewica.dissent, lewica);
  assert.equal(Q.centrum_dissent, 3, 'the mirror follows the owner');
  const reaction = Q.S.actors.pps.factions.centrum.reactions.at(-1);
  assert.deepEqual([reaction.cause, reaction.reverse], ['militia.militarize', null], 'a militarisation cannot be taken back');
});

// Z — 0.92 (the user's decision of 24 X 2026): one workers' consumer cooperative, founded at once for 1 R; it pays half of the
// strike pay and gives no relief.
test('Spółdzielnia 0.92: one workers’ consumer cooperative, founded at once for 1 R; half of the strike pay; once only; no relief', () => {
  const Q = game();
  Q.S.party_orgs.cash = 5;
  assert.deepEqual(Q.S.party_orgs.cooperatives, {founded_at: null});
  assert.deepEqual([PolishParty.cooperativeWorks(Q.S), PolishParty.strikePayShare(Q.S)], [false, 1]);
  assert.ok(!PolishParty.PACKAGES.cooperative_rural, 'no village cooperative');
  PolishParty.organizationsChoose(Q, ['cooperative_workers']);
  assert.deepEqual([Q.S.party_orgs.cooperatives.founded_at, Q.S.party_orgs.cash, Q.month_actions], [Q.time, 4, 1]);
  assert.deepEqual([PolishParty.cooperativeWorks(Q.S), PolishParty.strikePayShare(Q.S)], [true, 0.5]);
  free(Q);
  delete Q.S.cooldowns['party.organizations'];
  assert.match(PolishParty.selectionStatus(Q, ['cooperative_workers']).reason, /The cooperative already works/);
  PolishParty.partyDisplay(Q);
  assert.equal(Q.pl_party_coops, 'works');
  const workers = Q.S.society.cells.find(c => c.class_id === 'workers');
  assert.equal(PolishPolitics.ongoingRelief(Q.S, workers), 0, 'no relief of the workers');
});

test('Spółdzielnia 0.92: an older save keeps its operating workers’ cooperative and loses the prepared and village ones', () => {
  const Q = game();
  Q.S.party_orgs.cooperatives = {projects: [{id: 'coop-1-rural-t3', class_id: 'rural', status: 'operating', launched_at: 4},
    {id: 'coop-2-workers-t5', class_id: 'workers', status: 'operating', launched_at: 6, relief: 1, paid_last: true},
    {id: 'coop-3-workers-t7', class_id: 'workers', status: 'prepared', launched_at: null}]};
  assert.deepEqual(PolishRules.validateState(Q.S).filter(p => /cooperative/.test(p)), [], 'the older save stays compatible');
  PolishParty.settleParty(Q, Q.time);
  assert.deepEqual(Q.S.party_orgs.cooperatives, {founded_at: 6});
  const R = game();
  R.S.party_orgs.cooperatives = {projects: [{id: 'coop-1-rural-t3', class_id: 'rural', status: 'operating', launched_at: 4}]};
  assert.equal(PolishParty.strikePayShare(R.S), 1, 'a village cooperative alone pays nothing');
  assert.deepEqual(R.S.party_orgs.cooperatives, {founded_at: null});
});

// ---- Z — 0.89: the simplified Milicja (decisions 1, 2A and 3A of 24 X 2026) ----

test('Milicja 0.89: a recruitment brings 150 members for 1 R, a training one level of five for 1 R, each waiting two months; AS needs 500 members and level 3', () => {
  const Q = game();
  const S = Q.S;
  S.party_orgs.cash = 20;
  const step = option => { PolishParty.militiaChoose(Q, option); free(Q); delete S.cooldowns['militia.' + option]; };
  step('recruit');
  assert.deepEqual([S.militia.strength, S.party_orgs.cash], [350, 19]);
  assert.match(PolishParty.militiaStatus(Q, 'as').reason, /^Needs at least 500 members and training at level 3; now 350 members and level 1\.$/); // Z — 1.92 (4A)
  for (const level of [2, 3, 4, 5]) {
    step('militarize');
    assert.equal(PolishParty.militiaLevel(S.militia), level);
  }
  assert.deepEqual([S.militia.militancy, S.party_orgs.cash], [0.70, 15]);
  assert.match(PolishParty.militiaStatus(Q, 'militarize').reason, /Its training is at the highest level, 5\./);
  PolishParty.militiaChoose(Q, 'recruit');
  assert.equal(PolishParty.militiaStatus(Q, 'militarize').available, false);
  free(Q);
  assert.match(PolishParty.militiaStatus(Q, 'recruit').reason, /Available again in 2 months/);
  assert.equal(S.militia.strength, 500);
  assert.equal(PolishParty.militiaStatus(Q, 'as').available, true);
  // Up to 800 members: the last recruitment brings only what is missing.
  S.militia.strength = 700;
  delete S.cooldowns['militia.recruit'];
  PolishParty.militiaChoose(Q, 'recruit');
  free(Q);
  delete S.cooldowns['militia.recruit'];
  assert.equal(S.militia.strength, 800);
  assert.match(PolishParty.militiaStatus(Q, 'recruit').reason, /Milicja has 800 members; the party cannot organise more\./);
});

test('Droga do 4 F 0.89: three recruitments, three trainings and AS — seven actions and 8 R — give a full protection of a strike', () => {
  const Q = game();
  const S = Q.S;
  S.party_orgs.cash = 20;
  const actions = ['recruit', 'militarize', 'recruit', 'militarize', 'recruit', 'militarize', 'as'];
  for (const option of actions) {
    PolishParty.militiaChoose(Q, option);
    free(Q);
    delete S.cooldowns['militia.' + option];
  }
  assert.deepEqual([S.militia.strength, PolishParty.militiaLevel(S.militia), S.militia.stage, S.party_orgs.cash], [650, 4, 2, 12]);
  const force = PolishParty.militiaForce(S).force;
  close(force, 6.5 * 0.55 * 1.2);
  assert.equal(PolishParty.allocateProtection(2, force, 1)[0].protection, 0.40, 'the full protection');
});

test('Stary zapis 0.89: the fields the Milicja no longer has are removed at the next settlement; the training takes its nearest level', () => {
  const Q = game();
  const S = Q.S;
  Object.assign(S.militia, { militancy: 0.32, fatigue: 10, dissent: 0, repressed: false, alignment: { legal_institutions: 55 }, militarized: true,
    arrears: 0, unpaid_last: false });
  delete S.militia.militarized_once;
  PolishParty.settleParty(Q, Q.time);
  assert.deepEqual(['fatigue', 'dissent', 'repressed', 'alignment', 'militarized', 'arrears', 'unpaid_last'].filter(k => k in S.militia), []);
  assert.deepEqual([S.militia.militancy, PolishParty.militiaLevel(S.militia), S.militia.militarized_once], [0.25, 2, true]);
  assert.deepEqual(PolishRules.validateState(S), []);
});

// ---- Z — 0.90: the party press (decisions 1B, 2A, 5A, a, 4A and 6(ii) of 24 X 2026) ----

// Z — 1.91 (decision 1C of 13 XII 2026): there is no distribution any more; the ceilings still hold for an older save.
test('Sufit prasy 0.90, 1.91: no distribution; the party journal reaches at most 60 and the popular paper 100', () => {
  const Q = game();
  const S = Q.S, press = S.party_orgs.press;
  assert.equal(press.reach, 30, 'the reach of a new game');
  assert.match(PolishParty.packageStatus(Q, 'press_distribution', 0).reason, /Unknown package/);
  press.reach = 60;
  press.format = 'popular';
  assert.equal(PolishParty.pressEffective(S).reach, 70);
  press.reach = 90;
  assert.equal(PolishParty.pressEffective(S).reach, 100);
  press.format = 'party_journal';
  assert.equal(PolishParty.pressEffective(S).reach, 60, 'an older save above the ceiling reaches only 60 as a journal');
});

// Z — 1.91 (decision 1C): without the distribution the popular paper sells from reach 40, the base 30 with its +10.
test('Sprzedaż prasy 0.90, 1.91: the popular paper earns a tenth of a unit a month from reach 40; the journal and a confiscated paper earn nothing', () => {
  const Q = game();
  const S = Q.S, press = S.party_orgs.press;
  // Z — 1.19: without the monthly dues.
  const month = () => { const cash = S.party_orgs.cash; PolishParty.settleParty(Q, Q.time); return Math.round(10 * (S.party_orgs.cash - cash - S.party_orgs.last_ledger.dues)) / 10 || 0; };
  press.reach = 30;
  assert.equal(month(), 0, 'the journal sells nothing');
  press.format = 'popular';
  assert.equal(month(), 0.1, 'reach 40 with the popular +10');
  assert.equal(S.party_orgs.last_ledger.press_sales, 0.1);
  press.reach = 20;
  assert.equal(month(), 0, 'reach 30 is too small, as after a confiscation');
  assert.deepEqual(['unpaid_months', 'paid_last', 'cases'].filter(k => k in press), [], 'the dead fields are gone');
});

test('Konfiskata 0.90: under a government of the right a press campaign may cost a confiscated issue (one in four), reach −10 for two months; revealed it costs nothing, unrevealed −2 credibility at its end', () => {
  const Q = game();
  const S = Q.S, press = S.party_orgs.press;
  S.party_orgs.cash = 20;
  const t = Q.time;
  S.rng.rolls['press_confiscation:press_campaign:t' + t] = 0.10;
  PolishParty.pressCampaign(Q);
  free(Q);
  assert.equal(press.restrictions.length, 0, 'no confiscation under the opening cabinet');
  S.cabinet.configuration_id = 'chjeno_piast';
  assert.equal(PolishParty.rightGovernment(S), true);
  Q.S.cooldowns = {};
  const reach = PolishParty.pressEffective(S).reach;
  PolishParty.pressCampaign(Q);
  free(Q);
  assert.deepEqual(press.restrictions.map(r => [r.reach_penalty, r.expires_at - t, r.confiscation, r.lawful]), [[10, 2, true, false]]);
  assert.equal(PolishParty.pressEffective(S).reach, reach - 10);
  // The end of an unrevealed confiscation: credibility −2.
  const credibility = press.credibility;
  PolishParty.settleParty(Q, t + 1);
  assert.deepEqual([press.restrictions[0].status, press.credibility], ['expired', credibility - 2]);
  // A revealed one costs nothing at its end.
  press.restrictions.push({id: 'confiscation:fixture', event_id: 'fixture', reach_penalty: 10, expires_at: t + 4, status: 'active', confiscation: true,
    lawful: false, revealed: true});
  PolishParty.settleParty(Q, t + 3);
  assert.equal(press.credibility, credibility - 2, 'no second loss');
});

test('Prasa wzmacnia kampanię 0.90: the press makes a campaign of the Campaign card stronger among its readers — 25% × reach × credibility; not among the others', () => {
  const Q = game();
  const S = Q.S, press = S.party_orgs.press;
  close(PolishParty.pressBoost(S).value, 0.25 * 0.30 * 0.60);
  PolishParty.campaignView(Q);
  assert.equal(Q.pl_campaign_press, 'the party press makes a campaign a little stronger among its readers, workers and the unemployed');
  assert.match(Q.pl_campaign_line, /^The direction of the party: .+; the party press makes a campaign a little stronger among its readers, workers and the unemployed\.$/);
  const spec = boost => { press.reach = boost; return PolishParty.issueSpec(Q, 'eight_hours'); };
  const worker = S.society.cells.find(c => c.class_id === 'workers'), peasant = S.society.cells.find(c => c.class_id === 'rural');
  const low = spec(30), high = spec(60);
  close(high.factor(worker) / low.factor(worker), (1 + 0.25 * 0.6 * 0.6) / (1 + 0.25 * 0.3 * 0.6));
  assert.equal(high.factor(peasant), low.factor(peasant), 'the party journal does not reach the countryside');
  // The violence of a PPS organisation costs the press credibility (−5).
  const before = press.credibility;
  PolishPolitics.organisationViolence(Q, {id: 'fixture-violence', subject: 'a fixture'});
  assert.equal(press.credibility, before - 5);
});
