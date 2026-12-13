const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Rules of the unions and strikes of stage 6 (implementation plan, stage 6; technical reference 14.1–14.5, 16.5,
// 17.4): the potential of an action, the government's answer, the union's consent, the settlement and its
// execution, the railways in a coup and the finances of organising. Each test starts a real new game and calls the
// rules on its state.
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

// Z — 1.63: `january` plays the game saved by 1.62 in January 1922, with the toleration of Ponikowski (dendry.startJanuaryGame).
function game(january = false) {
  return (january ? dendry.startJanuaryGame() : dendry.startGame()).state.qualities;
}
// The month's action was committed by the rules; a test that acts again in the same month frees it.
function free(Q) {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
}
// One settlement of the unions for period t, without the rest of the month.
function month(Q, t) {
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
}

// Stage 8 (decision 2A) calibrated the opening so that the KPP has 3.2% among the workers; the communist steps of a
// strike need 5% (14.4). These tests of the communist steps use the earlier opening row of the workers as a fixture.
function kppAmongWorkers(Q) {
  const old = { kpp: 11.04, pps: 38.64, npr: 18.4, psl_wyzwolenie: 1.84, psl_piast: 0.92, pschd: 9.2, zln: 7.36, minorities_bloc: 4.6, other: 8 };
  for (const party of Q.parties) Q['workers_' + party] = old[party];
  PolishElectorate.seedCells(Q);
  PolishElectorate.writeClassMirrors(Q);
}

test('a new game has three branches with the lines of a strike call and no strike (schema 7)', () => {
  const Q = game();
  const S = Q.S;
  assert.equal(Q.polish_union_rules, 1);
  for (const id of PolishUnions.BRANCHES) {
    assert.deepEqual([S.unions[id].alignment.strike, S.unions[id].alignment.agreed_end, S.unions[id].strike], [50, 50, null]);
    assert.deepEqual(S.unions[id].dissent_causes, []);
  }
  assert.deepEqual(S.strikes.records, {});
  assert.deepEqual(S.enterprises.records, {});
  assert.deepEqual(PolishRules.validateState(S), []);
  // 14.2 at the opening: reach × readiness × compliance. Z — 1.63 (decision 4A): in July 1922 industry has the reach 26.6 and the
  // readiness 55 of a passive PPS (20 and 25 % in January).
  assert.deepEqual([S.unions.industry.reach, S.unions.industry.readiness], [26.6, 55]);
  close(PolishUnions.participation(S, 'industry'), 26.6 * 0.55 * PolishParty.compliance(50, PolishParty.cohesion(S), 0));
});

test('Zgoda na ugodę: half of the demands and trust 50 give 40 with a full fund (refusal), 60 with an empty one and 50 with fatigue 50', () => {
  const consent = (coverage, fatigue) => PolishUnions.unionConsent({ fulfilment: 0.5, trust: 50, coverage, fatigue });
  assert.deepEqual([consent(1, 0).score, consent(1, 0).accept], [40, false]);
  assert.deepEqual([consent(0, 0).score, consent(0, 0).accept], [60, true]);
  assert.deepEqual([consent(1, 50).score, consent(1, 50).accept], [50, true]);
});

// Z — 0.86 (decisions 7A and 8A of 24 X 2026): the unions have no funds; the threat before a strike does not read money.
test('Groźba bez pieniędzy 0.86: the credible pressure before a strike is its participation alone, with or without money in the party', () => {
  const Q = game();
  const S = Q.S;
  S.unions.industry.reach = 60; S.unions.industry.readiness = 70;
  const p = PolishUnions.potential(S, 'industry');
  assert.deepEqual([p.credible, p.cost], [p.participation, PolishUnions.STRIKE_COST]);
  S.party_orgs.cash = 0;
  assert.equal(PolishUnions.potential(S, 'industry').credible, p.credible, 'the threat does not depend on money');
  assert.equal(PolishUnions.STRIKE_COST, 0.5);
});

// Z — 0.86 (decision 4 of 24 X 2026): the agricultural labourers strike only at the harvest, from the reach 40 of their union; a
// harvest strike presses the government as the railways do.
test('Strajk żniwny 0.86: no strike of the agricultural labourers below reach 40 or outside July and August; the harvest weight 70, else 40', () => {
  const Q = game(true);
  const S = Q.S, R = PolishRules;
  const at = (y, m) => { Q.time = R.timeOf(y, m); Q.year = y; Q.month = m; free(Q); };
  at(1923, 7);
  PolishUnions.prepare(Q, 'farm_labour', 'limited');
  free(Q);
  assert.equal(S.unions.farm_labour.reach, 10, 'PPS is weaker in the countryside');
  assert.match(PolishUnions.strikeStatus(Q, 'farm_labour').reason, /only at the harvest, once their union reaches 40 \(now 10\)/);
  S.unions.farm_labour.reach = 40;
  assert.equal(PolishUnions.strikeStatus(Q, 'farm_labour').available, true, 'July, reach 40');
  at(1923, 9);
  assert.match(PolishUnions.strikeStatus(Q, 'farm_labour').reason, /only at the harvest, in July and August/);
  const w = PolishUnions.sectorImportance;
  assert.deepEqual([w('farm_labour', R.timeOf(1923, 7)), w('farm_labour', R.timeOf(1923, 8)), w('farm_labour', R.timeOf(1923, 9)),
    w('industry', R.timeOf(1923, 7)), w('rail', R.timeOf(1923, 8))], [70, 70, 40, 60, 90]);
});

test('Pełna oferta i czerwona linia: an offer meeting every demand is always accepted, one across a red line never', () => {
  for (const trust of [0, 50, 100]) {
    for (const coverage of [0, 1]) {
      assert.equal(PolishUnions.unionConsent({ fulfilment: 1, trust, coverage, fatigue: 0 }).accept, true);
      assert.equal(PolishUnions.unionConsent({ fulfilment: 1, trust, coverage, fatigue: 100, red_line: true }).accept, false);
    }
  }
});

test('Kruchość gabinetu: 232 / 279 / 200 MPs give 40 / 0 / 72; 232 with tension 60 give 70; a caretaker 100; the Sejm’s authority is no input', () => {
  const Q = game();
  const S = Q.S;
  const cabinet = S.cabinet;
  const at = (seats, tension) => {
    cabinet.status = 'active';
    cabinet.support_seats = seats;
    S.agreements.fixture_tension = { id: 'fixture_tension', tension };
    cabinet.agreement_ids = ['fixture_tension'];
    return PolishGovernment.governmentFragility(S);
  };
  assert.deepEqual([at(232, 0), at(279, 0), at(200, 0), at(232, 60)], [40, 0, 72, 70]);
  cabinet.status = 'caretaker';
  assert.equal(PolishGovernment.governmentFragility(S), 100);
  // 14.4 (Z — 0.24, M12): no reading of the Sejm's authority; the talks read support and disputes only.
  assert.ok(!/authority/.test(PolishGovernment.governmentFragility.toString()));
});

test('Kolej: rail participation 39 or 40 at coordination 50: only the second delays a route; two phases need 65 and 70', () => {
  const delay = PolishUnions.railDelayPhases;
  assert.deepEqual([delay(39, 50), delay(40, 50), delay(40, 49), delay(64, 70), delay(65, 69), delay(65, 70)], [0, 1, 0, 1, 1, 2]);
});

test('Otwarcia finansowe: over 52 months the cash moves only by the monthly dues (Z — 0.56, 1.19); the apparatus left the game (1.18); three expansions of a branch raise a collection through membership', () => {
  const run = kind => {
    const Q = game();
    const S = Q.S;
    S.party_orgs.cash = 10;
    S.actors.pps.strategy.electoral_base = 'broad_democratic';
    let dues = 0;
    for (let m = 1; m <= 52; m++) {
      if (kind === 'apparatus' && m <= 3) { S.party_orgs.cash -= 2; S.party_orgs.apparatus.level += 1; }
      if (kind === 'reach' && m <= 3) { S.party_orgs.cash -= 1; S.unions.industry.reach += 15; }
      dues += PolishParty.settleParty(Q, m).dues;
    }
    S.dues_total = dues;
    return S;
  };
  const none = run('none'), apparatus = run('apparatus'), reach = run('reach');
  // Z — 1.19 (decision 2B): the dues bring money every month; there is no other income and no upkeep.
  for (const [S, start] of [[none, 10], [apparatus, 4], [reach, 7]]) close(S.party_orgs.cash - S.dues_total, start, 1e-6);
  // Z — 1.64 (decision 5C): a ninth of a collection a month, about 0.2 R.
  assert.ok(none.dues_total > 9 && none.dues_total < 13, 'about 0.2 R a month (Z — 1.64: a ninth of a collection): ' + none.dues_total);
  close(PolishParty.collectionGain(apparatus) / PolishParty.collectionGain(none), 1, 0.005); // Z — 1.18: the level has no effect
  assert.ok(PolishParty.collectionGain(reach) > PolishParty.collectionGain(none) + 0.05, 'more members after the expansions');
});

// Z — 1.42: the municipal socialism of Ziemięcki is gone with the actions of the Committee; the multiplier of the class stays.
// Z — 1.89 (decision 13B of 13 XII 2026): TUR adds nothing to the work of the organisers any more (+5% a level since 0.91).
test('Zasięg i charakter partii: the rail branch under the workers’ line and the intelligentsia under the broad democratic line ×1.10, +5% per level of TUR (Z — 0.91); the press has no multiplier', () => {
  const Q = game();
  const S = Q.S;
  close(PolishParty.expansionMultiplier(S, { kind: 'branch', id: 'rail' }), 1.10);
  const rail = S.unions.rail.reach;
  PolishParty.organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments');
  free(Q);
  close(S.unions.rail.reach, rail + 6.6); // Z — 1.30: 6 reach before the multipliers
  S.actors.pps.strategy.electoral_base = 'broad_democratic';
  close(PolishParty.expansionMultiplier(S, { kind: 'class', class_id: 'new_middle' }), 1.10);
  close(PolishParty.expansionMultiplier(S, { kind: 'branch', id: 'rail' }), 1);
  S.party_orgs.tur.level = 3;
  close(PolishParty.expansionMultiplier(S, { kind: 'class', class_id: 'new_middle' }), 1.10);
  close(PolishParty.expansionMultiplier(S, { kind: 'branch', id: 'rail' }), 1);
  // Z — 1.91 (decision 1C): the press distribution, which was not an organisation of a class, left the game.
  assert.match(PolishParty.selectionStatus(Q, ['press_distribution']).reason, /Unknown package/);
});

// Z — 0.92 (the user's decision of 24 X 2026): with the workers' consumer cooperative the party pays a quarter of a unit.
test('Spółdzielnia 0.92: a strike month with the workers’ consumer cooperative costs the party a quarter of a unit for each branch', () => {
  const Q = game();
  const S = Q.S;
  S.unions.industry.reach = 50; S.unions.industry.readiness = 60;
  S.party_orgs.cash = 5;
  S.party_orgs.cooperatives.founded_at = 1;
  assert.equal(PolishUnions.potential(S, 'industry').cost, 0.25);
  PolishUnions.prepare(Q, 'industry', 'limited');
  free(Q);
  PolishUnions.startStrike(Q, 'industry');
  free(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99;
  PolishUnions.beginMonth(Q, { t: Q.time });
  close(S.party_orgs.cash, 4.75, 1e-9);
  close(rec.cost_paid, 0.25, 1e-9);
  // With 0.3 R the party can still pay its quarter.
  S.party_orgs.cash = 0.3;
  S.rng.rolls[`strike:${rec.id}:round:2`] = 0.99;
  PolishUnions.endMonth(Q, { t: Q.time });
  PolishUnions.beginMonth(Q, { t: Q.time + 1 });
  assert.equal(rec.coverage.industry, 1);
  close(S.party_orgs.cash, 0.05, 1e-9);
});

test('a strike month: half a unit of strike pay from the party, participation and fatigue, and the disruption the economy reads; a month without money halves the strikers (Z — 0.86)', () => {
  const Q = game();
  const S = Q.S;
  const branch = S.unions.industry;
  branch.reach = 50; branch.readiness = 60;
  S.party_orgs.cash = 5;
  PolishUnions.prepare(Q, 'industry', 'limited');
  free(Q);
  PolishUnions.startStrike(Q, 'industry');
  free(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  const t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: the government refuses the first round
  const expected = PolishUnions.participation(S, 'industry');
  const inputs = PolishUnions.beginMonth(Q, { t });
  close(S.party_orgs.cash, 4.5, 1e-9);
  close(rec.participants.industry, expected, 1e-9);
  assert.deepEqual([branch.fatigue, S.unions.rail.fatigue], [5, 0]);
  close(inputs.strike_disruption, 0.5 * rec.participants.industry * 60 / 100, 1e-9);
  // A second visit of the same settlement pays nothing again.
  PolishUnions.beginMonth(Q, { t });
  close(S.party_orgs.cash, 4.5, 1e-9);
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.status, rec.rounds.length, rec.rejected], ['active', 1, true]);
  // The next month the party has no money: no strike pay, half of the strikers stay away and the branch's dissent rises.
  S.party_orgs.cash = 0.2;
  const dissent = branch.dissent, next = PolishUnions.participation(S, 'industry');
  S.rng.rolls[`strike:${rec.id}:round:2`] = 0.99;
  PolishUnions.beginMonth(Q, { t: t + 1 });
  close(S.party_orgs.cash, 0.2, 1e-9);
  close(rec.participants.industry, next * PolishUnions.UNPAID_SHARE, 1e-9);
  assert.deepEqual([rec.coverage.industry, branch.dissent], [0, dissent + 3]);
});

test('an accepted offer: the agreed end gives trust +5; the wage clause is executed next month and raises wages for two months, the relief waits for stage 7', () => {
  const Q = game();
  const S = Q.S;
  const branch = S.unions.industry;
  branch.reach = 50; branch.readiness = 60;
  PolishUnions.prepare(Q, 'industry', 'limited');
  free(Q);
  PolishUnions.startStrike(Q, 'industry');
  free(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  const t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01; // fixture: the government accepts
  month(Q, t);
  assert.equal(rec.status, 'settlement_pending');
  assert.deepEqual(rec.offer.clauses.map(c => c.kind), ['wages']);
  assert.equal(rec.offer.fulfilment, 1);
  const trust = branch.trust;
  PolishUnions.answerOffer(Q, rec.id, 'accept');
  assert.deepEqual([rec.status, rec.outcome, branch.trust, branch.strike], ['ended', 'agreement', trust + 5, null]);
  const settlement = rec.settlements[0];
  assert.deepEqual(settlement.clauses.map(c => [c.kind, c.due_at, c.status]), [['wages', t + 1, 'pending']]);
  const next = PolishUnions.beginMonth(Q, { t: t + 1 });
  assert.equal(settlement.status, 'executed');
  close(next.wage_agreement_pp, 2 * 0.6);
  close(PolishUnions.beginMonth(Q, { t: t + 2 }).wage_agreement_pp, 2 * 0.6);
  assert.equal(PolishUnions.beginMonth(Q, { t: t + 3 }).wage_agreement_pp, 0, 'two months only');
  assert.deepEqual(S.strikes.pending_effects.map(e => [e.id, e.system, e.stage, e.value]), [[settlement.id + ':relief', 'grievance', 7, -4]]);
  PolishUnions.beginMonth(Q, { t: t + 4 });
  assert.equal(S.strikes.pending_effects.length, 1, 'the relief is recorded once');
});

test('a smaller offer reads the same draw; a branch that does not agree to the accepted offer has the end imposed at once — no card E6 since Z — 0.87', () => {
  const Q = game();
  const S = Q.S;
  const branch = S.unions.industry;
  branch.reach = 50; branch.readiness = 60;
  PolishUnions.prepare(Q, 'industry', 'broad');
  free(Q);
  PolishUnions.startStrike(Q, 'industry');
  free(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  const t = Q.time;
  PolishUnions.beginMonth(Q, { t });
  const full = PolishUnions.roundChance(S, rec, 60).chance, reduced = PolishUnions.roundChance(S, rec, 40).chance;
  assert.ok(reduced > full);
  S.rng.rolls[`strike:${rec.id}:round:1`] = (full + reduced) / 2; // fixture: between the two chances
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual(rec.offer.clauses.map(c => c.kind), ['wages']);
  assert.equal(rec.offer.fulfilment, 0.5);
  // With a full fund and no fatigue, half of the demands and trust 50 give 40: the branch refuses.
  branch.fund = 5; branch.fatigue = 0;
  PolishUnions.answerOffer(Q, rec.id, 'accept');
  const settlement = rec.settlements[0];
  // Z — 0.87 (decision 6B): the accepted settlement ends the strike; the refusing branch has the end imposed.
  assert.deepEqual([rec.awaiting_rejection, PolishUnions.rejectionDue(Q)], [null, false]);
  assert.deepEqual([branch.dissent, branch.trust, rec.outcome, settlement.status], [10, 42, 'agreement', 'active']);
  assert.equal(branch.dissent_causes.length, 1);
});

test('a political demand has no executor: it is refused without a draw and the next round returns to the limited wage offer', () => {
  const Q = game();
  const S = Q.S;
  PolishUnions.prepare(Q, 'rail', 'limited');
  free(Q);
  PolishUnions.startStrike(Q, 'rail');
  free(Q);
  const rec = PolishUnions.branchRecord(S, 'rail');
  rec.demands.push({ kind: 'cabinet_resignation' });
  rec.threshold = 80;
  PolishUnions.negotiationRound(Q, rec, Q.time);
  assert.deepEqual([rec.rounds[0].u, rec.rounds[0].reason, rec.threshold], [null, 'no_executor', 40]);
  assert.ok(!Object.keys(S.rng.rolls).some(k => k.startsWith(`strike:${rec.id}`)), 'no draw was made');
});

// ---- Stage 6b: the wage case of 1923, the authorities, the communists, the Sejm and E6 ------------------------

// A Chjeno-Piast cabinet (fixture): its police answer a refused settlement with coercion (P, 17.16.5).
function chjenoPiast(Q) {
  const c = Q.S.cabinet;
  Object.assign(c, { configuration_id: 'chjeno_piast', pm: 'witos', party: 'psl_piast', status: 'active', partner_ids: ['zln', 'pschd', 'psl_piast'],
    supporter_ids: [] });
  for (const k of Object.keys(c.portfolios)) c.portfolios[k] = 'zln';
}
function at(Q, year, month) {
  Q.year = year; Q.month = month; Q.time = PolishRules.timeOf(year, month);
}
// Three completed months of real wages below 80 open the wage case of 1923 at the settlement of the third.
function wageCase(Q, year, month) {
  const S = Q.S;
  S.economy.real_wage = 75;
  const t0 = PolishRules.timeOf(year, month) - 3;
  for (const t of [t0, t0 + 1, t0 + 2]) PolishUnions.endMonth(Q, { t });
  at(Q, year, month);
  return PolishUnions.records(S).find(r => r.kind === 'wage_case');
}
function strongBranches(S) {
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 60; S.unions[id].readiness = 70; }
  S.party_orgs.cash = 10; // Z — 0.86: the party pays the strike pay
}
function noSteps(Q) {
  if (PolishUnions.stepsStage(Q.S) === 'cooperation') PolishUnions.chooseCooperation(Q, 'none');
  if (PolishUnions.stepsStage(Q.S) === 'protection') PolishUnions.chooseProtection(Q, 'none');
}

// Z — 0.57 (item 13 of the play notes of 5 X 2026): one wage case per cause. The case no longer reopens three months after
// it closed while wages stay low; a new case needs wages back at the limit and a new fall.
test('Jedna sprawa płacowa na przyczynę (Z — 0.57): the wage case opens after three completed months below 80, not before; a new case needs a new cause', () => {
  const Q = game();
  const S = Q.S;
  S.economy.real_wage = 75;
  PolishUnions.endMonth(Q, { t: 18 });
  PolishUnions.endMonth(Q, { t: 19 });
  assert.equal(PolishUnions.caseDue(Q), false, 'two months are not enough');
  PolishUnions.endMonth(Q, { t: 20 });
  const rec = PolishUnions.records(S).find(r => r.kind === 'wage_case');
  assert.deepEqual([rec.status, rec.branches, rec.threshold, rec.rejected], ['negotiating', ['industry', 'rail'], 40, true]);
  assert.equal(PolishUnions.caseDue(Q), true);
  assert.equal(S.strikes.due.polish_event_strike_1923, rec.id + ':opened');
  // Without an accepted settlement by the next settlement: +8 grievance of the covered, recorded once for stage 7.
  PolishUnions.endMonth(Q, { t: 21 });
  PolishUnions.endMonth(Q, { t: 22 });
  assert.deepEqual(S.strikes.pending_effects.filter(e => e.cause === 'rejected_wage_demand').map(e => e.value), [8]);
  assert.equal(PolishUnions.records(S).filter(r => r.kind === 'wage_case').length, 1, 'one case while it is open');
  // The case ends with an accepted settlement; wages stay below 80, so the same cause opens no new case.
  Q.time = 23;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01; // fixture: the government offers at once
  PolishUnions.caseChoose(Q, 'negotiate');
  assert.deepEqual([rec.status, rec.outcome], ['ended', 'agreement']);
  for (let t = 23; t <= 34; t++) PolishUnions.endMonth(Q, { t });
  assert.equal(PolishUnions.records(S).filter(r => r.kind === 'wage_case').length, 1, 'a year of low wages: still one case');
  // Wages recover and fall again for three months: a new cause, a new case, whose text names the previous one.
  S.economy.real_wage = 85;
  PolishUnions.endMonth(Q, { t: 35 });
  S.economy.real_wage = 75;
  for (const t of [36, 37]) PolishUnions.endMonth(Q, { t });
  assert.equal(PolishUnions.records(S).filter(r => r.kind === 'wage_case').length, 1, 'two months of the new fall are not enough');
  PolishUnions.endMonth(Q, { t: 38 });
  assert.equal(PolishUnions.records(S).filter(r => r.kind === 'wage_case').length, 2);
  Q.time = 39;
  PolishUnions.caseView(Q);
  assert.match(Q.pl_case_text, /^Three months of real wages below 80 \(now 75\) bring a demand for a wage rise in industry and railways\. The previous wage case ended with an accepted settlement in November 1923; this is a new cause\./);
});

// Z — 0.57 (item 13 of the play notes of 5 X 2026): at an offer that meets every demand there is nothing more to demand; an offer
// PPS declined and the government repeats opens no new answer in the Sejm; a different offer does.
test('Strajk i Sejm bez pętli (Z — 0.57): nothing to demand at a full offer; a repeated declined offer opens no new answer; a different one does', () => {
  const Q = game();
  const S = Q.S;
  strongBranches(S);
  PolishUnions.prepare(Q, 'industry', 'broad'); free(Q);
  PolishUnions.startStrike(Q, 'industry'); free(Q);
  noSteps(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  assert.deepEqual(rec.demands.map(d => d.kind), ['wages', 'conditions']);
  // A draw between the chances of the full and of the reduced package: the government offers wages only (half the demands).
  const reducedOnly = n => {
    const full = PolishUnions.roundChance(S, rec, rec.threshold), reduced = PolishUnions.roundChance(S, rec, 40);
    assert.ok(full.chance < reduced.chance, 'a band for the reduced offer');
    S.rng.rolls[`strike:${rec.id}:round:${n}`] = (full.chance + reduced.chance) / 2;
  };
  let t = Q.time;
  PolishUnions.beginMonth(Q, { t });
  reducedOnly(1);
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.offer.clauses.map(c => c.kind), rec.offer.fulfilment, PolishUnions.responseDue(Q)], [['wages'], 0.5, true]);
  assert.equal(PolishUnions.responseStatus(Q, 'demands').available, true, 'half the demands: PPS may demand more');
  PolishUnions.responseChoose(Q, 'demands');
  assert.match(Q.pl_union_result, /the Sejm returns to the dispute only when the government makes a different offer/);
  // The next round repeats the declined offer: the government holds its position, the strike goes on, the Sejm is not asked.
  t += 1;
  PolishUnions.beginMonth(Q, { t });
  reducedOnly(2);
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.offer, rec.status, rec.rounds.at(-1).held, PolishUnions.responseDue(Q)], [null, 'active', true, false]);
  // A different offer, the full package: a new answer, where there is nothing more to demand.
  t += 1;
  PolishUnions.beginMonth(Q, { t });
  S.rng.rolls[`strike:${rec.id}:round:3`] = 0.01;
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.offer.fulfilment, PolishUnions.responseDue(Q)], [1, true]);
  PolishUnions.responseView(Q);
  assert.match(Q.pl_resp_demands_why, /^The offer already meets all the demands: there is nothing more to demand\./);
  assert.throws(() => PolishUnions.responseChoose(Q, 'demands'), /nothing more to demand/);
  PolishUnions.responseChoose(Q, 'settlement');
  assert.deepEqual([rec.status, rec.outcome], ['ended', 'agreement']);
});

test('Państwo a PPS w strajku: with Labour, the Interior or no portfolio: one goal and one answer of the authorities within their competence', () => {
  const answers = portfolios => {
    const Q = game();
    const S = Q.S;
    chjenoPiast(Q);
    Object.assign(S.cabinet.portfolios, portfolios);
    strongBranches(S);
    const rec = wageCase(Q, 1923, 10);
    PolishUnions.caseChoose(Q, 'economic_strike');
    noSteps(Q);
    const t = Q.time;
    PolishUnions.beginMonth(Q, { t });
    S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: the government refuses
    PolishUnions.endMonth(Q, { t });
    return { response: rec.state_response, repressed: !!rec.repression, strategy: rec.strategy, answers: rec.parliament_responses.length };
  };
  const labour = answers({ labor: 'pps' }), interior = answers({ interior: 'pps' }), none = answers({});
  assert.deepEqual([labour.response.labour, labour.response.police], ['pps_mediation', 'repress'], 'Labour mediates and gives no order to the police');
  assert.equal(labour.repressed, true);
  assert.deepEqual([interior.response.labour, interior.response.police, interior.repressed], ['cabinet', 'pps_protection', false]);
  assert.deepEqual([none.response.labour, none.response.police, none.repressed], ['cabinet', 'repress', true]);
  for (const x of [labour, interior, none]) assert.equal(x.strategy, 'economic_strike', 'one goal of the protest');
  const scenes = dendry.startGame().game.scenes;
  assert.deepEqual(scenes.polish_event_strike_1923.options.map(o => o.id.split('.').pop()), ['negotiate', 'economic_strike', 'cabinet_resignation'],
    'no second menu B10');
});

test('Kraków: the rise is paid, the repression is not withdrawn: one clause executed, the others open; no automatic resignation of the cabinet', () => {
  const Q = game();
  const S = Q.S;
  chjenoPiast(Q);
  strongBranches(S);
  const rec = wageCase(Q, 1923, 10);
  PolishUnions.caseChoose(Q, 'economic_strike');
  noSteps(Q);
  let t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // the government refuses: coercion and the railways militarised
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  assert.equal(rec.krakow, true, 'X–XI 1923 with coercion: the Kraków context of the same case');
  assert.deepEqual(rec.demands.map(d => d.kind), ['wages', 'repression', 'rail_militarization']);
  assert.equal(rec.threshold, 60);
  assert.ok(S.strikes.pending_effects.some(e => e.id === rec.id + ':rail_militarization' && e.value === 10));
  assert.equal(rec.clashes.length, 1, 'one draw of a clash for the phase');
  // The Sejm answers the coercion: the demands are put again; the next round brings a full offer.
  assert.equal(PolishUnions.responseDue(Q), true);
  S.rng.rolls[`strike:${rec.id}:round:2`] = 0.99;
  PolishUnions.responseChoose(Q, 'demands');
  at(Q, 1923, 11); t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:3`] = 0.01;
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual(rec.offer.clauses.map(c => c.kind), ['wages', 'repression', 'rail_militarization']);
  PolishUnions.responseChoose(Q, 'settlement');
  const settlement = rec.settlements[0];
  assert.equal(rec.status, 'ended');
  PolishUnions.beginMonth(Q, { t: t + 1 });
  assert.deepEqual(settlement.clauses.map(c => [c.kind, c.status]), [['wages', 'executed'], ['repression', 'pending'], ['rail_militarization', 'pending']]);
  assert.equal(settlement.status, 'active', 'the settlement is not executed as a whole');
  assert.deepEqual([S.cabinet.configuration_id, S.cabinet.status], ['chjeno_piast', 'active'], 'no resignation from the street');
  assert.ok(!S.strikes.pending_effects.some(e => e.cause === 'settlement_executed'), 'no relief before the whole settlement is executed');
});

test('Komuniści: one strike opened three times gives one trial; two different successful trials, one of them full, open the further preparation', () => {
  const Q = game();
  kppAmongWorkers(Q);
  const S = Q.S;
  PolishGovernment.kppContact(Q);
  free(Q);
  PolishGovernment.changeRelation(Q, 'kpp', 50 - S.actors.relations.kpp, 'fixture');
  strongBranches(S);
  assert.ok(PolishUnions.communistsActive(S, { branches: ['industry'] }), 'the KPP has at least 5% among the workers');
  const strike = (branch, mode) => {
    // Stage 8 (8f): the KPP, with its political goal, joins a full committee only for a broad or a political demand.
    PolishUnions.prepare(Q, branch, mode === 'full' ? 'broad' : 'limited'); free(Q);
    PolishUnions.startStrike(Q, branch); free(Q);
    const rec = PolishUnions.branchRecord(S, branch);
    for (let i = 0; i < 3; i++) PolishUnions.stepsView(Q); // the step is opened three times
    S.rng.rolls[`kpp_discipline:${rec.id}`] = 0.01; // fixture: the KPP keeps the rules
    // Z — 1.16 (the user's request of 8 XI 2026): the result names what the KPP did, without a chance in per cent.
    assert.match(PolishUnions.chooseCooperation(Q, mode), /: the KPP keeps the agreed rules\.$/);
    assert.throws(() => PolishUnions.chooseCooperation(Q, mode), /chooseCooperation/, 'no second choice of the partner');
    PolishUnions.chooseProtection(Q, 'none');
    const t = Q.time;
    S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01;
    PolishUnions.beginMonth(Q, { t });
    PolishUnions.endMonth(Q, { t });
    PolishUnions.responseChoose(Q, 'settlement');
    assert.equal(rec.outcome, 'agreement');
    Q.time += 1;
    return rec;
  };
  const first = strike('industry', 'full');
  const trials = S.actors.communist_cooperation.trial_records;
  assert.deepEqual(trials.map(r => [r.action_id, r.mode, r.result]), [[first.id, 'full', 'success']]);
  assert.match(PolishParty.kppStepStatus(Q, 'rules').reason, /two different successful joint actions/);
  const second = strike('rail', 'limited');
  assert.deepEqual(trials.map(r => [r.action_id, r.result]), [[first.id, 'success'], [second.id, 'success']]);
  assert.equal(S.actors.relations.kpp, 57, '+5 for the full and +2 for the limited trial');
  assert.equal(PolishParty.kppStepStatus(Q, 'rules').available, true);
});

test('Współpraca i eskalacja: full cooperation with a broad demand and a partner who keeps the end add agreed pressure, no violence and no radical demand', () => {
  const Q = game();
  kppAmongWorkers(Q);
  const S = Q.S;
  PolishGovernment.kppContact(Q);
  free(Q);
  PolishGovernment.changeRelation(Q, 'kpp', 40 - S.actors.relations.kpp, 'fixture');
  strongBranches(S);
  PolishUnions.prepare(Q, 'industry', 'broad'); free(Q);
  PolishUnions.startStrike(Q, 'industry'); free(Q);
  const rec = PolishUnions.branchRecord(S, 'industry');
  S.rng.rolls[`kpp_discipline:${rec.id}`] = 0.01;
  PolishUnions.chooseCooperation(Q, 'full');
  PolishUnions.chooseProtection(Q, 'none');
  const t = Q.time;
  PolishUnions.beginMonth(Q, { t });
  const withPartner = PolishUnions.roundChance(S, rec, 40);
  const saved = rec.communist_cooperation.pressure.industry;
  rec.communist_cooperation.pressure.industry = 0;
  const alone = PolishUnions.roundChance(S, rec, 40);
  rec.communist_cooperation.pressure.industry = saved;
  close(withPartner.rows[0].credible - alone.rows[0].credible, 10);
  assert.ok(withPartner.chance > alone.chance);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99;
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.clashes.length, rec.level, rec.demands.map(d => d.kind), rec.uncontrolled_participation], [0, 'broad', ['wages', 'conditions'], 0]);
});

test('Cel KPP (etap 8, 8f): with its political goal the KPP refuses a full committee for one wage demand; at relation 30 a broad demand keeps the rules with 40%, a political one with 65%', () => {
  const Q = game();
  kppAmongWorkers(Q);
  const S = Q.S;
  PolishGovernment.kppContact(Q);
  free(Q);
  PolishGovernment.changeRelation(Q, 'kpp', 30 - S.actors.relations.kpp, 'fixture');
  strongBranches(S);
  PolishUnions.prepare(Q, 'industry', 'limited'); free(Q);
  PolishUnions.startStrike(Q, 'industry'); free(Q);
  assert.match(PolishUnions.cooperationStatus(Q, 'full').reason, /does not accept/);
  assert.equal(PolishUnions.cooperationStatus(Q, 'limited').available, true, 'limited coordination stays possible');
  assert.deepEqual(['limited', 'broad', 'structural'].map(level => PolishParty.goalFit(level, 'structural')), [0, 50, 100]);
  close(PolishParty.partnerCompliance(30, PolishParty.goalFit('broad', 'structural')), 0.40);
  close(PolishParty.partnerCompliance(30, PolishParty.goalFit('structural', 'structural')), 0.65);
});

test('Strajk i Sejm: the answers read the earlier choices; no new partner, no second strike and no double penalty for withdrawing support', () => {
  const Q = game();
  const S = Q.S;
  chjenoPiast(Q);
  strongBranches(S);
  const rec = wageCase(Q, 1923, 10);
  PolishUnions.caseChoose(Q, 'economic_strike');
  noSteps(Q);
  let t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99;
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  const before = JSON.stringify(rec.communist_cooperation);
  for (let i = 0; i < 3; i++) PolishUnions.responseView(Q); // the answer is opened again
  S.rng.rolls[`strike:${rec.id}:round:2`] = 0.99;
  PolishUnions.responseChoose(Q, 'demands');
  assert.equal(PolishUnions.responseDue(Q), false, 'one answer in this phase');
  t += 1;
  S.rng.rolls[`strike:${rec.id}:round:3`] = 0.01;
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  assert.equal(PolishUnions.responseDue(Q), true, 'a new offer is a new phase');
  PolishUnions.responseChoose(Q, 'order');
  assert.deepEqual([S.unions.industry.dissent, S.unions.industry.trust], [10, 42]);
  assert.equal(JSON.stringify(rec.communist_cooperation), before, 'the partner is not chosen again');
  assert.equal(PolishUnions.records(S).length, 1, 'no second strike');
  t += 1;
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  assert.deepEqual([rec.status, rec.outcome], ['ended', 'withdrawn']);
  assert.deepEqual([S.unions.industry.dissent, S.unions.industry.trust], [10, 42], 'the penalty for withdrawing comes once');
});

test('a political strike: the Left −3 under the class line or the Centre +8 without it; the demand is refused without a draw', () => {
  for (const [direction, faction, delta] of [['class_independence', 'lewica', -3], ['parliamentary_socialism', 'centrum', 8]]) {
    const Q = game();
    const S = Q.S;
    S.actors.pps.strategy.direction = direction;
    const f = S.actors.pps.factions[faction];
    const dissent = f.dissent;
    const rec = wageCase(Q, 1923, 10);
    PolishUnions.caseChoose(Q, 'cabinet_resignation');
    assert.equal(f.dissent, Math.max(0, dissent + delta), direction);
    assert.equal(rec.threshold, 80);
    noSteps(Q);
    PolishUnions.beginMonth(Q, { t: Q.time });
    PolishUnions.endMonth(Q, { t: Q.time });
    assert.deepEqual([rec.rounds[0].reason, rec.threshold], ['no_executor', 40]);
  }
});

test('a clash: the Milicja protecting the strike loses 2% of its people once; violence and exposure wait for stage 7', () => {
  const Q = game();
  const S = Q.S;
  chjenoPiast(Q);
  strongBranches(S);
  const rec = wageCase(Q, 1923, 10);
  PolishUnions.caseChoose(Q, 'economic_strike');
  if (PolishUnions.stepsStage(S) === 'cooperation') PolishUnions.chooseCooperation(Q, 'none');
  const cash = S.party_orgs.cash;
  PolishUnions.chooseProtection(Q, 'protect');
  close(S.party_orgs.cash, cash - 0.5);
  const people = S.militia.strength;
  const t = Q.time;
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99;
  S.rng.rolls[`strike:${rec.id}:clash:1`] = 0; // fixture: the clash happens
  PolishUnions.beginMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  assert.equal(rec.clashes[0].clash, true);
  assert.equal(S.militia.strength, people - Math.round(0.02 * people));
  assert.deepEqual(S.strikes.pending_effects.filter(e => e.system === 'violence').map(e => e.value), [10]);
  const exposure = S.strikes.pending_effects.find(e => e.system === 'repression_exposure');
  close(exposure.exposure_cut, Math.min(0.40, 0.10 * rec.protection.force));
});

// ---- Stage 6c: collective agreements, plants and Grabski (card catalogue 8.1, 8.6, 6.6, 7.1; reference 9.7, 17.12) ----

// PPS holds the named portfolios in the opening cabinet (a fixture of 8.5 access).
function withPortfolios(Q, ...portfolios) {
  const cabinet = Q.S.cabinet;
  if (!cabinet.partner_ids.includes('pps')) cabinet.partner_ids.push('pps');
  for (const key of portfolios) cabinet.portfolios[key] = 'pps';
  return Q;
}
function budget(Q) {
  return PolishEconomy.budgetAt(Q.S, Q.time).budget;
}
// One whole settlement of period t (4.2): unions, projects and the economy, the party, the unions' end.
function settle(Q) {
  const t = Q.time;
  free(Q);
  Q.time = t + 1; Q.year = PolishRules.yearOf(Q.time); Q.month = PolishRules.monthOf(Q.time);
  PolishUnions.beginMonth(Q, { t });
  PolishProjects.settleMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  return Q.S.economy.history.at(-1);
}
// A plant recorded by a credit crisis: two readings of credit below 35 (11.5, decision 2A).
function creditCrisisPlant(Q) {
  const S = Q.S;
  S.economy.history.push({ t: Q.time - 1, credit: 30 }, { t: Q.time, credit: 30 });
  PolishUnions.recordPlants(Q, Q.time);
  return PolishUnions.plants(S).at(-1);
}

test('Zakłady (decyzja 2A): a credit crisis, an active reaction of business and a strike ended by exhaustion each record one synthetic plant, once per episode', () => {
  const Q = game();
  const S = Q.S;
  PolishUnions.recordPlants(Q, Q.time);
  assert.deepEqual(S.enterprises.records, {}, 'without a recorded problem there is no plant and no arbitrary bankruptcy');
  const credit = creditCrisisPlant(Q);
  assert.deepEqual([credit.branch, credit.cause, credit.owner, credit.status, credit.capacity, credit.lost_capacity, credit.profile_id],
    ['industry', 'credit_crisis', 'private', 'threatened', 80, 20, 'synthetic_plants_v1']);
  assert.equal(PolishUnions.plantName(credit), 'industrial plant no. 1', 'no name and no historical identity');
  PolishUnions.recordPlants(Q, Q.time);
  assert.equal(PolishUnions.plants(S).length, 1, 'the same crisis records no second plant');
  S.economy.business_state = 'active';
  PolishUnions.recordPlants(Q, Q.time);
  PolishUnions.recordPlants(Q, Q.time);
  assert.deepEqual(PolishUnions.plants(S).map(p => p.cause), ['credit_crisis', 'business_reaction']);
  S.economy.business_state = 'quiet';
  PolishUnions.recordPlants(Q, Q.time);
  S.economy.business_state = 'active';
  PolishUnions.recordPlants(Q, Q.time);
  assert.equal(PolishUnions.plants(S).length, 3, 'a new episode of the reaction records a new plant');
  // A strike ended by exhaustion records a plant in its branch, once.
  S.economy.business_state = 'quiet';
  S.unions.rail.reach = 1;
  PolishUnions.prepare(Q, 'rail', 'limited');
  free(Q);
  PolishUnions.startStrike(Q, 'rail');
  const rec = PolishUnions.records(S).find(r => r.branches.includes('rail'));
  month(Q, Q.time);
  assert.equal(rec.outcome, 'exhausted');
  const railPlant = PolishUnions.plants(S).at(-1);
  assert.deepEqual([railPlant.branch, railPlant.cause], ['rail', 'exhausted_strike:' + rec.id]);
  PolishUnions.endMonth(Q, { t: Q.time });
  assert.equal(PolishUnions.plants(S).filter(p => p.branch === 'rail').length, 1);
  assert.deepEqual(PolishRules.validateState(S), []);
});

// Z — 0.94 (decisions of 24 X 2026): the agreement goes to the strongest branch and the employers press harder (+3); a derogation needs
// no inspection law, and the Left of PPS protests (+3).
test('Układ zbiorowy i odstępstwo: an agreement in the strongest branch costs 0 B, moves wages once through 11.4 and business +3; a derogation in a threatened plant costs 0 B, business −4, grievance +3, Lewica +3 and expires on its date', () => {
  const Q = withPortfolios(game(), 'labor');
  const S = Q.S, t = Q.time;
  const before = { budget: budget(Q), business: S.economy.business_pressure };
  assert.equal(PolishProjects.optionStatus(Q, 'labor_rights', 'collective', { branch: 'industry' }).available, true);
  assert.equal(PolishUnions.collectiveTarget(Q), 'industry', 'the largest reach; ties by the order of the branches');
  PolishProjects.chooseOption(Q, 'labor_rights', 'collective');
  assert.equal(Q.month_actions, 1, '1 T');
  const agreement = S.unions.industry.agreements.at(-1);
  assert.deepEqual([agreement.kind, agreement.employer, agreement.union, agreement.conditions, agreement.term_until],
    ['collective', 'employers:industry', 'industry', ['wages'], t + 12], 'employer, union, covered workers, conditions and term');
  assert.deepEqual([budget(Q), S.economy.business_pressure], [before.budget, before.business + 3], '0 B: the employers pay; they press harder');
  close(PolishUnions.wageAgreementInput(S, t), 2 * 0.6);
  close(PolishUnions.wageAgreementInput(S, t + 1), 1.2);
  assert.equal(PolishUnions.wageAgreementInput(S, t + 2), 0, 'the wage effect passes once, for two months');
  // The same month of a twin game without the agreement: the difference is the wage effect of 11.4 only.
  const twin = game();
  const withAgreement = settle(Q), without = settle(twin);
  close(withAgreement.wage_agreement_pp, 1.2);
  assert.ok(withAgreement.real_wage > without.real_wage);
  assert.equal(withAgreement.business_pressure, without.business_pressure + 3);
  free(Q);
  assert.match(PolishProjects.optionStatus(Q, 'labor_rights', 'collective', { branch: 'industry' }).reason, /runs until/);
  assert.equal(PolishProjects.optionStatus(Q, 'labor_rights', 'collective', { branch: 'rail' }).available, true);
  S.unions.rail.reach = 50;
  PolishUnions.prepare(Q, 'rail', 'limited');
  free(Q);
  assert.match(PolishProjects.optionStatus(Q, 'labor_rights', 'collective', { branch: 'rail' }).reason, /dispute of this branch/);
  S.economy.business_state = 'active';
  assert.match(PolishProjects.optionStatus(Q, 'labor_rights', 'collective', { branch: 'farm_labour' }).reason, /employers refuse/);
  S.economy.business_state = 'quiet';

  // Z — 1.21 (decision 2B): without a recorded plant the derogation is open for the plants in difficulty in general.
  assert.equal(PolishProjects.optionStatus(Q, 'labor_rights', 'derogation').available, true);
  PolishProjects.chooseOption(Q, 'labor_rights', 'inspection');
  free(Q);
  const plant = creditCrisisPlant(Q);
  const pressure = S.economy.business_pressure, room = budget(Q), lewica = S.actors.pps.factions.lewica.dissent;
  PolishProjects.chooseOption(Q, 'labor_rights', 'derogation');
  assert.equal(S.actors.pps.factions.lewica.dissent, Math.min(99, lewica + 3), 'the Left of PPS protests');
  const at = Q.time;
  assert.deepEqual([plant.exemption.status, plant.exemption.expires_at, plant.exemption.scope], ['active', at + 6, 'working time in this plant only']);
  assert.equal(S.economy.business_pressure, pressure - 4);
  assert.equal(budget(Q), room, '0 B');
  assert.deepEqual(plant.pending_effects.map(e => [e.system, e.stage, e.value]), [['grievance', 7, 3]], 'grievance of the covered workers for stage 7');
  const inspection = Object.values(S.projects).find(p => p.type === 'labor_inspection');
  assert.equal(inspection.authorized, true, 'no general removal of the protection of working time');
  free(Q);
  assert.equal(PolishProjects.optionStatus(Q, 'labor_rights', 'derogation').available, true, 'Z — 1.21: a further derogation is a general one');
  PolishUnions.expireRecords(S, at + 4);
  assert.equal(plant.exemption.status, 'active');
  PolishUnions.expireRecords(S, at + 5);
  assert.equal(plant.exemption.status, 'expired', 'it lapses after its six settlements');
  assert.equal(S.economy.business_pressure, pressure - 4, 'the expiry does not undo the one-off change');
  // Z — 1.21 (decision 2B): a general derogation without a recorded plant — business −4, the employed workers a little more
  // discontented, the Left +3, one at a time for half a year.
  const G = withPortfolios(game(), 'labor'), gS = G.S, g0 = {business: gS.economy.business_pressure, lewica: gS.actors.pps.factions.lewica.dissent};
  const worker = gS.society.cells.find(c => c.class_id === 'workers' && c.employment === 'employed'), grievance = worker.grievance;
  PolishProjects.chooseOption(G, 'labor_rights', 'derogation');
  assert.deepEqual([gS.economy.business_pressure, gS.actors.pps.factions.lewica.dissent], [g0.business - 4, Math.min(99, g0.lewica + 3)]);
  close(worker.grievance, Math.min(100, grievance + 1));
  assert.match(G.pl_gc_result, /plants in difficulty may work longer than eight hours\.<br>The industrialists are less displeased/);
  free(G);
  assert.match(PolishProjects.optionStatus(G, 'labor_rights', 'derogation').reason, /Derogations are in force until/);
});

test('Ratunek zakładu: the general credit adds 12 to the credit target (Z — 1.94); the rescue of a recorded plant costs 2 B once (Z — 1.01) and restores its lost capacity once', () => {
  const Q = withPortfolios(game(), 'economic');
  const S = Q.S;
  S.economy.budget = 10; // Z — 1.01: a pool of 10 units
  assert.match(PolishProjects.optionStatus(Q, 'industrial_policy', 'rescue').reason, /recorded plant/);
  // Z — 0.94: the general credit is the card Capital for Investment.
  PolishProjects.chooseOption(Q, 'investment_fund', 'public');
  free(Q);
  const credit = Object.values(S.projects).find(p => p.type === 'credit_instrument');
  assert.deepEqual([credit.variant, PolishProjects.PROJECT_TYPES.credit_instrument.variants.public.credit_support], ['public', 12]);
  const plant = creditCrisisPlant(Q);
  assert.equal(PolishProjects.optionStatus(Q, 'industrial_policy', 'rescue').available, true);
  const calm = S.economy.business_pressure;
  PolishProjects.chooseOption(Q, 'industrial_policy', 'rescue');
  assert.equal(S.economy.business_pressure, Math.max(0, calm - 4), 'Z — 0.94: a rescue calms the employers');
  free(Q);
  const rescue = Object.values(S.projects).find(p => p.type === 'plant_rescue');
  // Z — 1.01: the price of 2 B once, in the same decision; the effects at the end of the month.
  assert.deepEqual([rescue.status, rescue.klass, rescue.price_B, rescue.duration_months, rescue.policy_choices.plant_id],
    ['executing', 'large', 2, 1, plant.id], 'a large project started by the card');
  assert.equal(plant.rescue_project_id, rescue.id);
  assert.equal(rescue.authorized, true, 'the owner’s agreement is the condition of the credit; no law');
  // The rescue's own charge in each settlement (the cabinet may launch the prepared credit in the crisis, 17.16.4).
  settle(Q);
  assert.equal(rescue.status, 'operating');
  assert.equal(PolishEconomy.projectCharge(rescue, Q.time), 0, 'no monthly charge');
  assert.deepEqual([plant.capacity, plant.lost_capacity, plant.status], [100, 0, 'rescued'], 'the recorded lost capacity is restored');
  assert.equal(rescue.effects_applied.filter(k => k === 'first').length, 1, 'once');
  free(Q);
  assert.match(PolishProjects.optionStatus(Q, 'industrial_policy', 'rescue').reason, /recorded plant/, 'no second rescue of the same plant');
});

// Z — 0.94: the representation in a public plant became the law on works councils (rules-politics, „Rady zakładowe 0.94”).
test('Przejęcie (stage-6 part): public control by an act gives business +15 once; one act per plant', () => {
  const Q = withPortfolios(game(), 'economic');
  const S = Q.S;
  S.economy.budget = 10; // Z — 1.01: a pool of 10 units
  // A fixture Sejm in which PPS carries its acts (250 of 444 MPs).
  S.parliament.clubs.find(c => c.id === 'pps').seats += 215;
  S.parliament.clubs.find(c => c.id === 'other').seats -= 215;
  assert.match(PolishProjects.optionStatus(Q, 'industrial_policy', 'public_control').reason, /recorded private plant/);
  const plant = creditCrisisPlant(Q);
  const pressure = S.economy.business_pressure;
  PolishProjects.chooseOption(Q, 'industrial_policy', 'public_control');
  free(Q);
  const law = S.parliament.laws.at(-1);
  assert.deepEqual([law.kind, law.plant_id, law.programme.fiscal, law.status], ['public_control', plant.id, 2, 'enacted']);
  assert.deepEqual([plant.owner, plant.public_act_id, plant.management], ['public', law.id, 'a public board under Industry and Trade']);
  assert.equal(S.economy.business_pressure, pressure + 15, 'the prepared public control: +15 once (11.7)');
  assert.match(PolishProjects.optionStatus(Q, 'industrial_policy', 'public_control').reason, /recorded private plant/, 'one act per plant');
});

// A formation with Grabski tolerated by PPS in his window (9.7): mandatory, or the player's own initiative.
function grabskiDraft(Q, mandatory = true) {
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  PolishGovernment.beginFormation(Q, { reason: 'crisis', mandatory });
  PolishGovernment.setDraft(Q, 'configuration_id', 'expert');
  PolishGovernment.setDraft(Q, 'candidate_id', 'grabski');
  PolishGovernment.setDraft(Q, 'pps_mode', 'external_support');
  return Q.S.negotiation.draft;
}
// The prepared base of 9.7: apparatus 2 and one branch with reach 40 (Grabski's relation is the neutral 50).
function preparedBase(Q) {
  Q.S.party_orgs.apparatus.level = 2;
  Q.S.unions.industry.reach = 40;
}
// A fixture Sejm in which Grabski has no working support without PPS: PPS 300 of 444 MPs.
function ppsDecides(Q) {
  const clubs = Q.S.parliament.clubs, seats = id => clubs.find(c => c.id === id);
  seats('pps').seats += 265;
  for (const [id, n] of [['other', 134], ['zln', 83], ['pschd', 27], ['psl_piast', 21]]) seats(id).seats -= n;
}

test('Tolerowanie B14: reach 39/40 and relation 39/40 only open the talks (the apparatus left the game in 1.18); acceptance needs 8.3, money and an executor; no support without the agreement', () => {
  const Q = game();
  const S = Q.S;
  grabskiDraft(Q);
  const terms = () => PolishGovernment.stabilisationTermsStatus('protections', Q);
  assert.doesNotMatch(terms().reason, /apparatus/);
  S.unions.industry.reach = 39;
  assert.match(terms().reason, /reach 40 \(now 39\)/);
  S.unions.industry.reach = 40;
  assert.equal(terms().available, true, 'Grabski’s test profile: the neutral relation 50');
  S.actors.relations.grabski = 39;
  assert.match(terms().reason, /relation of 40 with Grabski \(now 39\)/);
  S.actors.relations.grabski = 40;
  assert.equal(terms().available, true);
  // No contact: without Grabski as the candidate tolerated by PPS the terms are not part of the offer.
  PolishGovernment.setDraft(Q, 'pps_mode', 'opposition');
  assert.throws(() => PolishGovernment.setDraft(Q, 'stabilisation_terms', 'protections'), /Grabski and PPS support/);
  PolishGovernment.setDraft(Q, 'pps_mode', 'external_support');
  // Z — 1.73 (decision 4B of 10 XII 2026): in this Sejm Grabski has a working support without PPS, so our demands are not open at all
  // (before 1.73 they were, and he refused them at the commit).
  assert.equal(PolishGovernment.grabskiNeedsPps(Q), false);
  assert.equal(PolishGovernment.formationView(Q).stabilisation_open, false);
  assert.throws(() => PolishGovernment.setDraft(Q, 'stabilisation_terms', 'protections'), /Grabski and PPS support/);

  // No money: where PPS decides, a wealth tax already in force leaves the terms no financing.
  const P = game();
  ppsDecides(P);
  preparedBase(P);
  grabskiDraft(P);
  PolishGovernment.setDraft(P, 'stabilisation_terms', 'protections');
  P.S.economy.policies.push({ id: 'pol-wealth_tax-fixture', kind: 'wealth_tax', status: 'active', starts_at: P.time - 1, ends_at: P.time + 5,
    budget_schedule: [{ from: P.time - 1, to: P.time + 5, value: 2 }], emission_points: 0, beneficiaries: [], effects_applied: [] });
  const poor = PolishGovernment.submitFormation(P);
  assert.equal(poor.pps_offer.accepted, false);
  assert.match(poor.pps_offer.reason, /no money/);
  assert.ok(!Object.values(P.S.agreements).some(a => a.term));

  // Everything met: his score of 8.3 at the minimal relation, his need of PPS, the financing and Labour.
  const A = game();
  ppsDecides(A);
  preparedBase(A);
  A.S.actors.relations.grabski = 40;
  grabskiDraft(A);
  PolishGovernment.setDraft(A, 'stabilisation_terms', 'protections');
  const t = A.time;
  const accepted = PolishGovernment.submitFormation(A);
  assert.equal(accepted.pps_offer.accepted, true, JSON.stringify(accepted.pps_offer.reason));
  const answer = accepted.pps_offer.terms_answer;
  assert.ok(answer.accept && answer.score >= 60 && answer.need === 100 && answer.financing === 'wealth_tax');
  assert.deepEqual([A.S.cabinet.pm, A.S.cabinet.pps_mode, A.S.cabinet.stabilisation_terms], ['grabski', 'external_support', 'protections']);
  const support = Object.values(A.S.agreements).find(a => a.term);
  // Z — 1.90 (decision 2A of 13 XII 2026): no review after three months.
  assert.deepEqual([support.id, support.term.review_at, support.term.expires_at], ['agr-' + A.S.cabinet.id + '-pps', null, t + 6]);
  // Z — Koalicja (1A): the terms are the plan of Grabski's cabinet — the full protection by t+4 — and no promise of the agreement.
  const protection = A.S.cabinet.plan.find(o => o.topic === 'worker_protection');
  assert.deepEqual([protection.required_project, protection.required_variants, protection.due_at, protection.portfolio], ['worker_protection', ['full'], t + 4, 'labor']);
  assert.deepEqual(support.obligations, []);
  const profile = PolishProjects.cabinetProfile(A.S.cabinet);
  assert.deepEqual([profile.stabilisation, profile.stabilisation_financing, profile.revenue[0]], ['protected', ['wealth_tax'], 'wealth_tax']);
  // Z — 1.90 (decision 2A): the end of the six-month term opens the answer of 9.8 once; kept, the toleration has no term.
  A.time = t + 3;
  PolishGovernment.settleAgreements(A);
  assert.equal(PolishGovernment.responseCase(A), null, 'no review after three months');
  A.time = t + 6;
  PolishGovernment.settleAgreements(A);
  const open = PolishGovernment.responseCase(A);
  assert.deepEqual([open.kind, PolishGovernment.describeParty(open.by)], ['renewal', 'Władysław Grabski']);
  assert.equal(PolishGovernment.supportOptionStatus(A, 'maintain', 'response').available, true);
  PolishGovernment.maintainSupport(A);
  assert.deepEqual([support.term.open_ended, support.term.renewals], [true, 1], 'the toleration goes on without a term');
  A.time = t + 12;
  PolishGovernment.settleAgreements(A);
  assert.equal(PolishGovernment.responseCase(A), null, 'no new end of the term');
  // Z — 1.91 (decision 5A): the card of the support comes only when the cabinet acts against us.
  assert.equal(PolishGovernment.supportCardAvailable(A), false, 'no card without an act of the cabinet against us');
  assert.deepEqual(PolishRules.validateState(A.S), []);
});

test('Wspólna karta gabinetowa: Grabski, the protections, the role of PPS and the portfolios are one sequence with one initiative cost; no extra priority and no Grabski card', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  ppsDecides(Q);
  preparedBase(Q);
  grabskiDraft(Q, false);
  assert.equal(Q.S.negotiation.cost_t, 1, 'the player’s own initiative costs one month in total');
  assert.deepEqual(PolishGovernment.draftChoiceStatus(Q, 'mode', 'member'), { available: false, reason: 'A cabinet of experts has no party ministers.' });
  PolishGovernment.setDraft(Q, 'stabilisation_terms', 'protections');
  const view = PolishGovernment.formationView(Q);
  assert.deepEqual([view.stabilisation_open, view.stabilisation, view.portfolios], [true, 'protections and a heavier burden on wealth', 'none (outside the cabinet)']);
  assert.ok(view.recap.split('<br>').includes('Our demands: benefits for the unemployed, paid for by a wealth tax'), view.recap);
  assert.equal(Q.month_actions, 0, 'setting the terms is free');
  const result = PolishGovernment.submitFormation(Q);
  assert.equal(Q.month_actions, 1, 'one commit');
  assert.equal(Q.S.turn.pending.action_id, 'parliament.cabinet_formation', 'the one transaction of the formation card');
  assert.equal(result.pps_offer.accepted, true);
  assert.equal(Q.S.cabinet.stabilisation_terms, 'protections');
  assert.equal(PolishProjects.CARDS.grabski_terms, undefined, 'no separate Grabski card');
  assert.deepEqual(Object.keys(engine.game.scenes).filter(id => /grabski/i.test(id) && !id.startsWith('polish_cabinet_formation.')), [],
    'Grabski is only a candidate of the one formation card');
});

test('B14 through the stabilisation event (Z — 1.04): the event answers by the Treasury — the three variants or postponing them — and without it by the campaign or the cabinet; the toleration offer to Grabski is opened on the formation screen', () => {
  const Q = game();
  const S = Q.S;
  preparedBase(Q);
  // Z — 1.73 (decision 4B): the offer presets our demands only where Grabski needs the votes of PPS.
  ppsDecides(Q);
  // Z — 0.71 (decision 4A): Grabski stands from XII 1923, so the fixture is in his period.
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  const open = o => PolishProjects.eventStatus(Q, 'stabilization', o).available;
  const options = ['rapid_cuts', 'gradual', 'postpone', 'campaign', 'wait', 'protections_terms'];
  S.party_orgs.cash = 2;
  assert.deepEqual(options.map(open), [false, false, false, true, true, false], 'without the Treasury');
  S.party_orgs.cash = 0;
  assert.match(PolishProjects.eventStatus(Q, 'stabilization', 'campaign').reason, /Needs 1 resource/);
  withPortfolios(Q, 'finance');
  assert.deepEqual(options.map(open), [true, true, true, false, false, false], 'with the Treasury');
  assert.match(PolishProjects.eventStatus(Q, 'stabilization', 'protected').reason, /protection for the unemployed must be working/);
  PolishProjects.eventChoose(Q, 'stabilization', 'postpone');
  assert.equal(S.economy.stabilization_answered, Q.time);
  assert.equal(PolishProjects.currencyProject(S), null, 'postponed: no reform yet');
  assert.ok(S.history.actions.some(a => a.action_id === 'event.stabilization.postpone' && a.cost_t === 0));
  // The offer to Grabski: without an open cabinet crisis it is blocked with its reason; in a crisis it presets the formation.
  S.cabinet.portfolios.finance = 'expert';
  assert.match(PolishGovernment.tolerationOfferStatus(Q).reason, /open cabinet crisis/);
  PolishGovernment.openCrisis(Q, 'fixture_fall', S.cabinet.id);
  PolishGovernment.openTolerationOffer(Q);
  const draft = S.negotiation.draft;
  assert.deepEqual([draft.configuration_id, draft.candidate_id, draft.pps_mode, draft.stabilisation_terms], ['expert', 'grabski', 'external_support', 'protections']);
  assert.equal(Q.month_actions || 0, 0);
});
