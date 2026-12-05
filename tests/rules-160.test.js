'use strict';

// Z — 1.60 (the audit of chapter II, decisions D1A, D3A and D4A of 5 XII 2026): the ceiling of democracy in chapter II (55 under the camp
// of Piłsudski, 75 on the paths L and C) and its erosion under the camp; the event of the path L „Proces uczestników zamachu” about the
// middle of 1927 while Piłsudski is under house arrest; the good years of the budget, +1 to the pool every half year of 1927–1929 in
// chapter II.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const T = (y, m) => PolishRules.timeOf(y, m);
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
function snapshot() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sandbox);
  return sandbox.window.PL_CHAPTER2_START;
}
const copy = x => JSON.parse(JSON.stringify(x));

test('1.60 (D1A): w rozdziale II demokracja rośnie tylko do 55 pod rządami obozu i do 75 na ścieżkach L i C; rozdział I bez zmian', () => {
  const start = snapshot();
  // One settlement with a gain of democracy +5 from the given value, in a chapter and on a path.
  const settle = (democracy, chapter, pathId) => {
    const engine = dendry.restoreState(copy(start), 'pl');
    const Q = engine.state.qualities, S = Q.S, P = S.politics;
    S.chapter.number = chapter;
    S.chapter_two.path = pathId;
    P.democracy = democracy;
    PolishPolitics.democracyEffect(Q, 'test_160', 5, 'test');
    quiet(() => PolishPolitics.settleMonth(Q, { t: Q.time + 1 }));
    return P.democracy;
  };
  const campII = settle(54, 2, 'S'), campI = settle(54, 1, 'S');
  assert.ok(campII <= 55, 'under the camp the gains stop at 55: ' + campII.toFixed(2));
  assert.ok(campI > campII + 3, 'chapter I keeps the full gain: ' + campI.toFixed(2) + ' against ' + campII.toFixed(2));
  const legalII = settle(74, 2, 'L');
  assert.ok(legalII <= 75, 'on the path L the gains stop at 75: ' + legalII.toFixed(2));
  assert.ok(settle(74, 2, 'C') <= 75, 'the path C has the ceiling of the path L');
  // Without a gain, the camp erodes democracy (0.01 for each point of its strength above 30) and the path L does not.
  const erosion = pathId => {
    const engine = dendry.restoreState(copy(start), 'pl');
    const Q = engine.state.qualities, S = Q.S;
    S.chapter.number = 2;
    S.chapter_two.path = pathId;
    S.politics.democracy = 50;
    quiet(() => PolishPolitics.settleMonth(Q, { t: Q.time + 1 }));
    return S.politics.democracy;
  };
  assert.ok(erosion('S') < erosion('L'), 'the camp erodes democracy');
});

// The historical course of chapter I to May 1926 and a victory of the government in the coup (as in rules-chapter2l155).
let MAY_1926 = null;
function legalCoup() {
  if (!MAY_1926) {
    const run = quiet(() => H.runCampaign('N_H', 1922, { stopWhen: Q => Q.time >= T(1926, 5) ||
      (Q.S && Q.S.coup && Q.S.coup.attempt_id !== null) || (Q.S && Q.S.chapter && Q.S.chapter.status === 'ended') }));
    const S = run.engine.state.qualities.S;
    if (S.turn && S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; }
    MAY_1926 = run.engine.getExportableState();
  }
  const engine = dendry.restoreState(copy(MAY_1926), 'pl'), Q = engine.state.qualities;
  quiet(() => {
    PolishSecurity.scriptedCoup(Q, { stance: 'defend_legal', winner: 'legal', commit: ['rail', 'militia'] });
    PolishInstitutions.endChapterIfDue(Q);
  });
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('polish_chapter_two');
  dendry.choose(engine, 'polish_chapter_two');
  // The page of the entry of the path L: its first open answer starts chapter II.
  const first = (engine.getCurrentChoices() || []).findIndex(c => c.canChoose !== false);
  quiet(() => engine.choose(first));
  quiet(() => dendry.choose(engine, 'polish_chapter_two'));
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}

test('1.60 (D3A): „Proces uczestników zamachu” na ścieżce L od VI 1927, gdy Piłsudski jest w areszcie; prawo łaski zbliża Piłsudskiego', () => {
  const engine = legalCoup(), Q = engine.state.qualities, S = Q.S;
  assert.equal(S.chapter_two.path, 'L');
  assert.equal(S.chapter_two.pilsudski, 'house_arrest');
  assert.equal(PolishSecurity.coupTrialDue(Q), false, 'not before the middle of 1927');
  Q.time = T(1927, 6); Q.year = 1927; Q.month = 6;
  assert.equal(PolishSecurity.coupTrialDue(Q), true);
  for (const choice of ['open', 'pardon', 'silent']) assert.equal(PolishSecurity.coupTrialStatus(Q, choice).available, true, choice);
  const relation = S.actors.relations.pilsudski, dissent = S.actors.pps.factions.pilsudczycy.dissent;
  engine.goToScene('polish_event_legal_coup_trial');
  assert.match(Q.pl_c2_ct_intro, /Sulejówku/);
  dendry.choose(engine, 'polish_event_legal_coup_trial.pardon');
  assert.ok(S.actors.relations.pilsudski > relation, 'the pardon brings Piłsudski closer');
  assert.ok(S.actors.pps.factions.pilsudczycy.dissent < dissent, 'the Piłsudczycy are pleased');
  assert.equal(S.chapter_two.events.coup_trial.choice, 'pardon');
  assert.match(Q.pl_c2_ct_result, /prawa łaski/);
  assert.equal(PolishSecurity.coupTrialDue(Q), false, 'once a chapter');
  // Not after Piłsudski has left the arrest.
  delete S.chapter_two.events.coup_trial;
  S.chapter_two.pilsudski = 'free';
  assert.equal(PolishSecurity.coupTrialDue(Q), false);
});

test('1.60 (D4A): dobre lata budżetu — w rozdziale II +1 do puli co pół roku 1927–1929; data minięta w rozdziale I albo dawno temu przepada', () => {
  const engine = dendry.startGame(), S = engine.state.qualities.S, E = S.economy;
  const others = PolishEconomy.POOL_EVENTS.filter(e => !/^good_years_/.test(e.id)).map(e => e.id).concat(PolishEconomy.POOL_THRESHOLDS.map(s => s.id));
  E.pool_events_done = others.slice();
  E.budget = 0;
  S.chapter.number = 2;
  PolishEconomy.settlePool(S, T(1927, 1));
  assert.equal(E.budget, 1, 'I 1927');
  PolishEconomy.settlePool(S, T(1927, 2));
  assert.equal(E.budget, 1, 'once each');
  PolishEconomy.settlePool(S, T(1927, 7));
  assert.equal(E.budget, 2, 'VII 1927');
  // A save from before 1.60 in 1929: the dates long past are dropped, not paid at once.
  PolishEconomy.settlePool(S, T(1929, 7));
  assert.equal(E.budget, 3, 'only VII 1929, not the four dates before it');
  assert.equal(PolishEconomy.POOL_EVENTS.filter(e => /^good_years_/.test(e.id)).length, 6);
  // Chapter I: nothing.
  const other = dendry.startGame().state.qualities.S;
  other.economy.pool_events_done = others.slice();
  other.economy.budget = 0;
  PolishEconomy.settlePool(other, T(1927, 1));
  assert.equal(other.economy.budget, 0);
});
