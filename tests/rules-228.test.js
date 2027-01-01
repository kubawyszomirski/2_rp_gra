'use strict';

// Z — 2.28 (foreign policy in chapter II): the event „Oficerowie z Pragi” (April 1927) — our premier decides, under another premier PPS leaves it
// to him, persuades him or threatens; the event „Spór z Litwą” (December 1927) of our premier; what happens without an answer; and the joint
// plan of defence that makes the alliance with Prague easier.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const find = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const sub = (engine, id) => flat(find(engine, id).subtitle).replace(/<[^>]*>/g, '');
const show = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c.engine; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + ids(c.engine).join(', '));
  c.engine.choose(index);
};
const lastAction = S => S.history.actions.at(-1);
const shock = S => S.economy.shocks.find(s => s.id === 'foreign_lithuania:output');

const STAFFS = 'polish_event_prague_staffs', LITHUANIA = 'polish_event_lithuania';
const PILS = /Stosunki z Piłsudskim/;
// The month in chapter II. `cabinet`: 'out', 'pps' (our premier), 'member' (PSL Piast, no majority without PPS), 'expert' (a non-party
// premier), 'sanacja' (ministers of PPS under Bartel), 'marshal' (under Piłsudski himself, outside the sanacja's flag).
function at(year, month, { cabinet = 'out', lang = 'pl', premier = 70 } = {}) {
  const engine = dendry.startGame(1922, lang), Q = engine.state.qualities, S = Q.S;
  Q.time = T(year, month);
  Q.month_actions = 0;
  S.chapter.number = 2;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.economy.budget = 6;
  if (cabinet !== 'out') {
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: {pps: 'pps', member: 'psl_piast'}[cabinet] || null,
      pm: {pps: 'daszynski', member: 'witos', expert: 'skrzynski', sanacja: 'bartel', marshal: 'pilsudski'}[cabinet], sanacja: cabinet === 'sanacja',
      partner_ids: ['pps', 'psl_piast', 'npr'], supporter_ids: []});
    S.parliament.clubs = PolishInstitutions.clubsFromSeats({kpp: 2, pps: 110, npr: 20, psl_wyzwolenie: 80, psl_piast: 60, pschd: 30, zln: 100,
      minorities_bloc: 30, other: 12}, Q.parties);
  }
  Object.assign(S.actors.relations, {psl_piast: premier, zln: 50, pilsudski: 50});
  delete S.actors.relations.bbwr;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  PolishForeign.state(S, T(year, month) - 1);
  return {engine, Q, S, F: S.foreign, rel: S.actors.relations};
}
const staffs = options => at(1927, 4, options);
// A cabinet of the sanacja that needs PPS (a club of 110 deputies and a relation of 80), and one with a majority without PPS that does not.
const needed = options => { const c = staffs(Object.assign({cabinet: 'sanacja'}, options)); c.rel.pilsudski = 80; return c; };
const spare = options => { const c = staffs(Object.assign({cabinet: 'sanacja'}, options)); c.S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie']; return c; };
const THREAT_KEY = 'foreign:prague_staffs:threat';
const THREAT_REST = 'Wojsko będzie przygotowane lepiej, a Praga chętniej zgodzi się później na sojusz.';
// While the threat may fail the option has two short sentences: the chance, then the relation and the price of a failure.
const CHANCE_TEXT = 'Im silniejsze nasze związki i Milicja, tym większa szansa, że premier ustąpi.';
const FAILED_TEXT = 'a jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.';
const lithuania = options => at(1927, 12, options);
// Games with other seeds until the roll `key` has both won and lost; the rolls are the game's own.
function both(make, scene, choice, id, key, chance) {
  const found = {};
  for (let seed = 1; seed <= 200 && !(found.true && found.false); seed += 1) {
    const c = make();
    c.S.meta.seed = seed;
    c.S.rng.rolls = {};
    c.before = Object.assign({}, c.rel);
    show(c, scene);
    choose(c, choice);
    const won = c.F.done[id].won;
    assert.equal(won, c.S.rng.rolls[key] < chance(c.S), 'seed ' + seed);
    found[won] = found[won] || c;
  }
  assert.ok(found.true && found.false, 'both outcomes');
  return found;
}

test('2.28: the state — the new fields and the historical course of 1927', () => {
  const values = t => { const F = PolishForeign.state({}, t); return [F.west, F.army, F.prague, F.prague_plan, F.lithuania_open, Object.keys(F.done).length]; };
  assert.deepEqual(values(T(1922, 1)), [50, 20, 0, false, false, 0]);
  assert.deepEqual(values(T(1927, 3)), [45, 23, 1, false, false, 4]);
  assert.deepEqual(values(T(1927, 4)), [45, 25, 2, false, false, 5]);
  assert.deepEqual(values(T(1927, 12)), [45, 25, 2, false, false, 6]);
  assert.deepEqual(PolishForeign.HISTORICAL_COURSE.slice(4, 6), [{from: T(1927, 4), event: 'prague_staffs', set: {prague: 2, army: 25}},
    {from: T(1927, 12), event: 'lithuania', set: {}}]);
});

test('2.28, Praga: due only in April 1927 of a running chapter II, in the cabinet, with the agreements signed and the staffs apart, once', () => {
  assert.equal(PolishForeign.staffsDue(staffs().Q), false, 'outside the cabinet');
  for (const cabinet of ['pps', 'member', 'expert', 'sanacja']) assert.equal(PolishForeign.staffsDue(staffs({cabinet}).Q), true, cabinet);
  const c = staffs({cabinet: 'pps'}), due = () => PolishForeign.staffsDue(c.Q);
  for (const t of [T(1927, 3), T(1927, 5)]) { c.Q.time = t; assert.equal(due(), false); }
  c.Q.time = T(1927, 4);
  for (const n of [1, 3]) { c.S.chapter.number = n; assert.equal(due(), false, 'chapter ' + n); }
  c.S.chapter.number = 2;
  c.S.chapter.status = 'ended'; assert.equal(due(), false);
  c.S.chapter.status = 'active';
  for (const prague of [0, 2, 3]) { c.F.prague = prague; assert.equal(due(), false, 'prague ' + prague); }
  c.F.prague = 1;
  delete c.S.foreign;
  assert.equal(due(), true, 'an older save: the agreements of 1925');
  c.S.foreign = c.F;
  c.F.done.prague_staffs = {}; assert.equal(due(), false);
  // The events of chapter I stay in chapter I.
  assert.equal(PolishForeign.benesDue(at(1925, 4, {cabinet: 'pps'}).Q), false);
});

test('2.28, Praga: our premier — a refusal, the intelligence services or a joint plan; the arms cost 1 budget unit, no action of the month', () => {
  const c = staffs({cabinet: 'pps'}), used = c.Q.month_actions;
  show(c, STAFFS);
  assert.deepEqual(ids(c.engine), ['refuse', 'intelligence', 'plan']);
  assert.match(page(c.engine), /nie chcą pokazywać Czechom własnych planów\./);
  assert.doesNotMatch(page(c.engine), /Premier chce/);
  assert.match(sub(c.engine, 'intelligence'), /^Koszt: 1 jednostka budżetu \(zakup czechosłowackiej broni\)\./);
  for (const id of ['leave', 'persuade', 'threat']) assert.equal(PolishForeign.staffsStatus(c.Q, id).available, false, id);
  choose(c, 'refuse');
  assert.match(page(c.engine), /Czechosłowaccy oficerowie wyjeżdżają z Warszawy bez żadnych ustaleń\./);
  assert.deepEqual([c.F.prague, c.F.army, c.F.west, c.F.prague_plan, c.S.economy.budget, c.Q.month_actions], [1, 23, 45, false, 6, used]);
  assert.deepEqual(c.F.done.prague_staffs, {t: T(1927, 4), choice: 'refuse'});
  assert.deepEqual(lastAction(c.S), {t: T(1927, 4), action_id: 'event.foreign.prague_staffs.refuse', cost_t: 0});
  PolishForeign.settleMonth(c.Q, {t: T(1927, 4)});
  assert.deepEqual([c.F.prague, c.F.notes], [1, []], 'the settlement does not undo our refusal');

  const i = staffs({cabinet: 'pps'});
  show(i, STAFFS);
  choose(i, 'intelligence');
  assert.match(page(i.engine), /a wojsko zamawia broń w czechosłowackich zakładach\./);
  assert.deepEqual([i.F.prague, i.F.army, i.F.west, i.F.prague_plan, i.S.economy.budget, i.rel.pilsudski, i.S.party_orgs.cash], [2, 25, 45, false, 5, 50, 5]);
  assert.equal(i.S.economy.pool_log.at(-1).pl, 'Zakup czechosłowackiej broni');
  PolishForeign.settleMonth(i.Q, {t: T(1927, 4)});
  assert.deepEqual([i.F.prague, i.F.army, i.F.notes], [2, 25, []]);

  const p = staffs({cabinet: 'pps'});
  show(p, STAFFS);
  assert.match(sub(p.engine, 'plan'), /na sojusz\. +Stosunki z Piłsudskim się pogarszają \(−3\)/);
  choose(p, 'plan');
  assert.match(page(p.engine), /napadną na Polskę albo na Czechosłowację\. Wojsko zamawia broń w czechosłowackich zakładach\./);
  assert.deepEqual([p.F.prague, p.F.army, p.F.west, p.F.prague_plan, p.S.economy.budget, p.rel.pilsudski], [2, 27, 47, true, 5, 47]);

  const poor = staffs({cabinet: 'pps'});
  poor.S.economy.budget = -3;
  show(poor, STAFFS);
  for (const id of ['intelligence', 'plan']) {
    assert.deepEqual([find(poor.engine, id).canChoose, sub(poor.engine, id)], [false, PolishProjects.affordStatus(poor.Q, 1).reason], id);
  }
  assert.notEqual(find(poor.engine, 'refuse').canChoose, false);
  assert.throws(() => PolishForeign.staffsChoose(poor.Q, 'plan'), /prague_staffs\.plan/);
});

test('2.28, Praga: Piłsudski minds the plan only while he lives, has a relation with PPS and the cabinet is not his', () => {
  const minds = c => { PolishForeign.staffsView(c.Q); return c.Q.pl_fr_plan_pils; };
  assert.deepEqual(['pps', 'member', 'expert', 'sanacja', 'marshal'].map(cabinet => minds(staffs({cabinet}))), [1, 1, 1, 0, 0]);
  const dead = staffs({cabinet: 'pps'});
  dead.S.actors.pilsudski = Object.assign({}, dead.S.actors.pilsudski, {died_at: T(1927, 1)});
  assert.equal(minds(dead), 0);
  show(dead, STAFFS);
  assert.doesNotMatch(sub(dead.engine, 'plan'), PILS);
  choose(dead, 'plan');
  assert.deepEqual([dead.rel.pilsudski, dead.F.prague_plan], [50, true]);
  const none = staffs({cabinet: 'pps'});
  delete none.rel.pilsudski;
  assert.equal(minds(none), 0);
});

test('2.28, Praga: under another premier — leaving it is the course of the cabinet; persuading costs 2 resources and may fail', () => {
  const c = staffs({cabinet: 'member'}), rel = JSON.stringify(c.rel);
  show(c, STAFFS);
  assert.match(page(c.engine), /własnych planów\. +Premier chce się zgodzić tylko na współpracę wywiadów\./);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(sub(c.engine, 'persuade'), /^Koszt: 2 jednostki środków\.\s*Im lepsze nasze stosunki z partią premiera, .* Jeśli się zgodzi, oficerowie .* na sojusz\. +Stosunki z Piłsudskim się pogorszą \(−3\)/);
  for (const id of ['refuse', 'intelligence', 'plan']) assert.equal(PolishForeign.staffsStatus(c.Q, id).available, false, id);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd zgadza się na współpracę wywiadów: oba wojska/);
  assert.deepEqual([c.F.prague, c.F.army, c.F.west, c.F.prague_plan, c.S.party_orgs.cash, c.S.economy.budget, JSON.stringify(c.rel)], [2, 25, 45, false, 5, 6, rel]);

  const games = both(() => staffs({cabinet: 'member', premier: 50}), STAFFS, 'persuade', 'prague_staffs', 'foreign:prague_staffs:persuade', PolishForeign.persuadeChance);
  const won = games.true, lost = games.false;
  assert.match(page(won.engine), /Premier daje się przekonać\. Wywiady obu wojsk zaczynają współpracować, .*na Czechosłowację\./);
  assert.doesNotMatch(page(won.engine), /zamawia broń/);
  assert.deepEqual([won.F.prague, won.F.army, won.F.west, won.F.prague_plan, won.S.party_orgs.cash, won.S.economy.budget], [2, 27, 47, true, 3, 6]);
  assert.deepEqual(won.rel, Object.assign({}, won.before, {pilsudski: 47}));
  assert.match(page(lost.engine), /Premier nie daje się przekonać\. Rząd zgadza się na współpracę wywiadów/);
  assert.deepEqual([lost.F.prague, lost.F.army, lost.F.west, lost.F.prague_plan, lost.S.party_orgs.cash, lost.S.economy.budget], [2, 25, 45, false, 3, 6]);
  assert.deepEqual(lost.rel, lost.before);

  const poor = staffs({cabinet: 'member'});
  poor.S.party_orgs.cash = 1;
  show(poor, STAFFS);
  assert.deepEqual([find(poor.engine, 'persuade').canChoose, sub(poor.engine, 'persuade')], [false, 'Wymaga 2 jednostek środków.']);
});

test('2.28, Praga: the threat works only without a majority without us and costs the relation with the premier', () => {
  const c = staffs({cabinet: 'member'});
  show(c, STAFFS);
  assert.match(sub(c.engine, 'threat'), /więc premier ustąpi, ale jego partia będzie miała nam to za złe \(−3\)\. Wojsko będzie przygotowane lepiej, .* na sojusz\. +Stosunki z Piłsudskim się pogorszą/);
  choose(c, 'threat');
  assert.match(page(c.engine), /Premier ustępuje przed groźbą\. Wywiady obu wojsk zaczynają współpracować/);
  assert.deepEqual([c.rel.psl_piast, c.rel.pilsudski, c.F.prague, c.F.army, c.F.west, c.F.prague_plan, c.S.party_orgs.cash, c.S.economy.budget], [67, 47, 2, 27, 47, true, 5, 6]);
  for (const [spoil, reason] of [[S => { S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie']; }, 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.'],
    [S => { S.cabinet.pps_threat_discounted = true; }, 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.']]) {
    const w = staffs({cabinet: 'member'});
    spoil(w.S);
    show(w, STAFFS);
    assert.deepEqual([find(w.engine, 'threat').canChoose, sub(w.engine, 'threat')], [false, reason]);
    assert.throws(() => PolishForeign.staffsChoose(w.Q, 'threat'), /prague_staffs\.threat/);
  }
});

test('2.28, Praga: ministers of PPS in a cabinet of the sanacja that needs their votes are partners; the plan is the decision of Piłsudski, so only a threat costs the relation', () => {
  const c = needed();
  show(c, STAFFS);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(sub(c.engine, 'persuade'), /Im lepsze nasze stosunki z Piłsudskim/);
  assert.doesNotMatch(sub(c.engine, 'persuade') + sub(c.engine, 'threat'), PILS);
  assert.equal(sub(c.engine, 'threat').trim(), 'Koszt: 0 jednostek środków. Piłsudski potrzebuje naszych głosów, więc ustąpi, ale będzie miał nam to za złe (−3). ' + THREAT_REST);
  choose(c, 'threat');
  assert.match(page(c.engine), /Premier ustępuje przed groźbą\. Wywiady obu wojsk zaczynają współpracować/);
  assert.deepEqual([c.rel.pilsudski, c.F.prague_plan, c.F.army, c.F.prague, c.F.done.prague_staffs.won], [77, true, 27, 2, true], 'once −3, not twice');
  assert.equal(c.S.rng.rolls[THREAT_KEY], undefined, 'a certain threat is not rolled');
  assert.ok(!c.S.cabinet.pps_threat_discounted);
  const games = both(() => staffs({cabinet: 'sanacja'}), STAFFS, 'persuade', 'prague_staffs', 'foreign:prague_staffs:persuade', PolishForeign.persuadeChance);
  assert.deepEqual([games.true.rel.pilsudski, games.true.F.prague_plan, games.false.rel.pilsudski, games.false.F.prague_plan], [50, true, 50, false]);
  const bloc = needed();
  bloc.rel.bbwr = 60;
  show(bloc, STAFFS);
  assert.match(sub(bloc.engine, 'threat'), /Sanacja potrzebuje naszych głosów, więc ustąpi, ale będzie miała nam to za złe \(−3\)\. Wojsko/);
  choose(bloc, 'threat');
  assert.deepEqual([bloc.rel.bbwr, bloc.rel.pilsudski], [57, 80]);
});

test('2.28, Praga: a cabinet of the sanacja that can do without PPS gives way by the strength of our unions and the Milicja; a lost threat is the last one', () => {
  const chance = c => PolishSecurity.resistChance(c.Q);
  const c = spare();
  assert.deepEqual([PolishSecurity.sanacjaNeedsPPS(c.Q), PolishGovernment.majorityWithoutPPS(c.S)], [false, true]);
  assert.ok(chance(c) >= 0.1 && chance(c) <= 0.5);
  show(c, STAFFS);
  assert.notEqual(find(c.engine, 'threat').canChoose, false, 'open although the cabinet has a majority without PPS');
  assert.equal(sub(c.engine, 'threat').trim(), 'Koszt: 0 jednostek środków. ' + CHANCE_TEXT + ' Piłsudski będzie miał nam to za złe (−3), ' + FAILED_TEXT);

  // The chance is the one before the answer: the relation falls only after it.
  const games = both(spare, STAFFS, 'threat', 'prague_staffs', THREAT_KEY, () => chance(spare()));
  const won = games.true, lost = games.false;
  assert.match(page(won.engine), /Premier ustępuje przed groźbą\. Wywiady obu wojsk zaczynają współpracować/);
  assert.deepEqual([won.F.prague, won.F.army, won.F.west, won.F.prague_plan, won.rel.pilsudski, !!won.S.cabinet.pps_threat_discounted], [2, 27, 47, true, 47, false]);
  assert.match(page(lost.engine), /Premier nie ustępuje przed groźbą, a my zostajemy w rządzie\. Rząd zgadza się na współpracę wywiadów/);
  assert.deepEqual([lost.F.prague, lost.F.army, lost.F.west, lost.F.prague_plan, lost.rel.pilsudski, lost.S.cabinet.pps_threat_discounted, lost.S.cabinet.pps_mode],
    [2, 25, 45, false, 47, true, 'member']);
  assert.deepEqual(lost.rel, Object.assign({}, lost.before, {pilsudski: 47}));
  assert.deepEqual(PolishForeign.threatStatus(lost.S), {available: false, reason: 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.'});
  // The same cabinet, asked again: closed, also when Piłsudski needs PPS, and the line is not shown.
  delete lost.F.done.prague_staffs;
  lost.F.prague = 1;
  lost.rel.pilsudski = 80;
  show(lost, STAFFS);
  assert.deepEqual([find(lost.engine, 'threat').canChoose, sub(lost.engine, 'threat'), lost.Q.pl_fr_threat_line],
    [false, 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.', '']);
  assert.throws(() => PolishForeign.staffsChoose(lost.Q, 'threat'), /prague_staffs\.threat/);

  const bloc = spare();
  bloc.rel.bbwr = 60;
  show(bloc, STAFFS);
  assert.match(sub(bloc.engine, 'threat'), /że premier ustąpi\. Sanacja będzie miała nam to za złe \(−3\), a jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę\.\s*$/);
  // Without a recorded relation nobody holds the threat against us; a beaten camp (the setback of an armed resistance) needs our votes.
  const price = 'Jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.';
  for (const [setback, line, sure, after] of [[0, CHANCE_TEXT, 0, price], [100, 'Sanacja potrzebuje naszych głosów, więc ustąpi.', 1, '']]) {
    const none = spare();
    none.S.chapter_two = Object.assign({}, none.S.chapter_two, {setback});
    delete none.rel.pilsudski;
    assert.equal(PolishSecurity.sanacjaNeedsPPS(none.Q), setback > 0);
    PolishForeign.staffsView(none.Q);
    assert.deepEqual([none.Q.pl_fr_threat_line, none.Q.pl_fr_threat_sure, none.Q.pl_fr_threat_after], [line, sure, after]);
  }
});

test('2.28, Praga: stronger unions and a strong Milicja raise the chance of the threat', () => {
  const c = spare(), chance = () => PolishSecurity.resistChance(c.Q), unions = Object.values(c.S.unions);
  c.S.militia = Object.assign({}, c.S.militia, {strength: 0, banned: false});
  for (const u of unions) u.reach = 10;
  const weak = chance();
  assert.equal(weak, PolishSecurity.organisationsChance(c.S));
  for (const u of unions) u.reach = 40;
  const stronger = chance();
  c.S.militia.strength = 300;
  assert.deepEqual([weak, stronger, chance()], [0.15, 0.3, 0.4]);
});

test('2.28: the joint plan raises the chance of an alliance with Prague by 15 points, only on the last step', () => {
  const chance = (F, y, m) => Math.round(100 * PolishForeign.pragueChance(F, T(y, m)));
  assert.equal(PolishForeign.CARD.prague.plan, 0.15);
  assert.deepEqual([chance({prague: 2}, 1928, 4), chance({prague: 2, prague_plan: true}, 1928, 4), chance({prague: 2, prague_offer: true, prague_plan: true}, 1928, 4),
    chance({prague: 2, prague_plan: true}, 1933, 1), chance({prague: 1, prague_plan: true}, 1928, 4)], [10, 25, 40, 40, 50]);
});

test('2.28: without an answer the cabinet agrees to the intelligence services in April 1927, with one month of news; otherwise nothing', () => {
  const c = staffs();
  PolishForeign.settleMonth(c.Q, {t: T(1927, 3)});
  assert.equal(c.F.done.prague_staffs, undefined);
  PolishForeign.settleMonth(c.Q, {t: T(1927, 4)});
  assert.deepEqual([c.F.prague, c.F.army, c.F.west, c.F.prague_plan, c.F.done.prague_staffs, c.S.economy.budget], [2, 25, 45, false, {t: T(1927, 4), choice: 'cabinet'}, 6]);
  c.Q.time = T(1927, 5);
  assert.equal(PolishForeign.notice(c.Q), 'Wywiady wojsk Polski i Czechosłowacji będą sobie przekazywać, co wiedzą o armii niemieckiej.');
  show(c, 'main');
  assert.match(page(c.engine), /Zagranica:.*Wywiady wojsk Polski i Czechosłowacji/);
  PolishForeign.settleMonth(c.Q, {t: T(1927, 5)});
  c.Q.time = T(1927, 6);
  assert.deepEqual([PolishForeign.notice(c.Q), c.F.army], ['', 25]);
  for (const prague of [0, 2, 3]) {
    const o = staffs();
    o.F.prague = prague;
    PolishForeign.settleMonth(o.Q, {t: T(1927, 4)});
    assert.deepEqual([o.F.prague, o.F.army, o.F.done.prague_staffs.choice, o.F.notes], [prague, 23, 'none', []]);
  }
  const late = staffs();
  PolishForeign.settleMonth(late.Q, {t: T(1927, 7)});
  assert.deepEqual([late.F.prague, late.F.done.prague_staffs.choice, late.F.notes], [2, 'cabinet', []], 'later without news');
});

test('2.28, Litwa: due only in December 1927 of chapter II for our premier; there is no variant of a partner', () => {
  for (const cabinet of ['out', 'member', 'expert', 'sanacja']) assert.equal(PolishForeign.lithuaniaDue(lithuania({cabinet}).Q), false, cabinet);
  const c = lithuania({cabinet: 'pps'}), due = () => PolishForeign.lithuaniaDue(c.Q);
  assert.equal(due(), true);
  for (const t of [T(1927, 11), T(1928, 1)]) { c.Q.time = t; assert.equal(due(), false); }
  c.Q.time = T(1927, 12);
  for (const n of [1, 3]) { c.S.chapter.number = n; assert.equal(due(), false); }
  c.S.chapter.number = 2;
  c.S.chapter.status = 'ended'; assert.equal(due(), false);
  c.S.chapter.status = 'active';
  show(c, LITHUANIA);
  assert.match(page(c.engine), /Litwa nie pogodziła się z tym, że Wilno należy do Polski/);
  assert.deepEqual(ids(c.engine), ['offer', 'nothing']);
  choose(c, 'nothing');
  assert.match(page(c.engine), /Liga Narodów ogłasza, że wojny między Polską a Litwą nie ma\. Granica zostaje zamknięta\./);
  assert.deepEqual([c.F.lithuania_open, c.S.party_orgs.cash, shock(c.S), c.F.done.lithuania, c.Q.month_actions], [false, 5, undefined, {t: T(1927, 12), choice: 'nothing'}, 0]);
  assert.equal(due(), false);
});

test('2.28, Litwa: the offer costs the state 1 (2.47, D7) and is accepted once in four; then the border opens and production grows for half a year', () => {
  assert.equal(PolishForeign.LITHUANIA.chance, 0.25);
  const games = both(() => lithuania({cabinet: 'pps'}), LITHUANIA, 'offer', 'lithuania', 'foreign:lithuania:offer', () => 0.25);
  const won = games.true, lost = games.false, s = shock(won.S);
  assert.match(page(won.engine), /Litwa przyjmuje propozycję: granica zostaje otwarta/);
  assert.deepEqual([won.F.lithuania_open, won.S.party_orgs.cash, s.channel, s.value, s.starts_at, s.ends_at], [true, 5, 'output', 0.1, T(1927, 12), T(1928, 6)]);
  assert.match(page(lost.engine), /Litwa odmawia: bez Wilna nie chce żadnej umowy\./);
  assert.deepEqual([lost.F.lithuania_open, lost.S.party_orgs.cash, shock(lost.S)], [false, 5, undefined]);
  for (const c of [won, lost]) {
    assert.equal(c.S.economy.pool_log.at(-1).delta, -1);
    assert.deepEqual(c.rel, c.before);
    PolishForeign.settleMonth(c.Q, {t: T(1927, 12)});
    assert.deepEqual([c.F.done.lithuania.choice, c.F.notes], ['offer', []]);
  }
  const poor = lithuania({cabinet: 'pps'});
  poor.S.economy.budget = -40;
  show(poor, LITHUANIA);
  assert.equal(find(poor.engine, 'offer').canChoose, false);
  assert.match(sub(poor.engine, 'offer'), /budże/);
});

test('2.28, Litwa: without an answer the League of Nations is the news of one month', () => {
  const c = lithuania({cabinet: 'member'});
  PolishForeign.settleMonth(c.Q, {t: T(1927, 11)});
  assert.equal(c.F.done.lithuania, undefined);
  PolishForeign.settleMonth(c.Q, {t: T(1927, 12)});
  assert.deepEqual([c.F.done.lithuania, c.F.lithuania_open], [{t: T(1927, 12), choice: 'cabinet'}, false]);
  c.Q.time = T(1928, 1);
  assert.equal(PolishForeign.notice(c.Q), 'Liga Narodów ogłosiła, że wojny między Polską a Litwą nie ma. Granica pozostaje zamknięta.');
  PolishForeign.settleMonth(c.Q, {t: T(1928, 1)});
  c.Q.time = T(1928, 2);
  assert.equal(PolishForeign.notice(c.Q), '');
});

// The real chapter II of the path S, played month by month; `change(S)` acts on the game at the start of `from`.
function playChapterTwo(from, until, change) {
  const text = fs.readFileSync(path.join(dendry.ROOT, 'out', 'html', 'chapter2_start.js'), 'utf8');
  const engine = dendry.restoreState(JSON.parse(text.replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, '')), 'pl');
  const Q = engine.state.qualities, met = [], pages = {};
  let changed = false;
  const prefer = ['leave', 'nothing', 'opposition', 'condemn', 'defend', 'refuse', 'against', 'keep_opposition'];
  quiet(() => {
    engine.goToScene('polish_chapter_two');
    for (let steps = 0; steps < 6000 && !(Q.time >= until && engine.state.sceneId === 'main'); steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') {
        pages[Q.time] = page(engine);
        if (!changed && Q.time >= from) { change(Q); changed = true; }
        assert.ok(H.runPath(engine, H.P.organize('industry')));
        continue;
      }
      if (sid === STAFFS || sid === LITHUANIA) met.push([Q.time, sid, ids(engine).join(',')]);
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i, id: c.id || '', ok: c.canChoose !== false})).filter(c => c.ok);
      const c = prefer.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
      engine.choose(c.i);
    }
  });
  return {engine, Q, met, pages, F: Q.S.foreign};
}

test('2.28: in a real chapter II PPS in opposition reads both pieces of news and meets no card; with ministers in the cabinet of the sanacja the card comes in April', () => {
  const out = playChapterTwo(T(1927, 3), T(1928, 2), () => {});
  assert.deepEqual(out.met, []);
  assert.deepEqual([out.F.done.prague_staffs, out.F.done.lithuania], [{t: T(1927, 4), choice: 'cabinet'}, {t: T(1927, 12), choice: 'cabinet'}]);
  assert.match(out.pages[T(1927, 5)], /Wywiady wojsk Polski i Czechosłowacji/);
  assert.match(out.pages[T(1928, 1)], /Liga Narodów ogłosiła/);
  assert.deepEqual(PolishRules.validateState(out.Q.S), []);
  const member = playChapterTwo(T(1927, 3), T(1927, 5), Q => {
    Q.S.cabinet.pps_mode = 'member';
    Q.S.cabinet.partner_ids = ['pps'].concat(Q.S.cabinet.partner_ids.filter(id => id !== 'pps'));
  });
  assert.equal(member.Q.S.cabinet.sanacja, true);
  assert.deepEqual(member.met, [[T(1927, 4), STAFFS, 'leave,persuade,threat']]);
  assert.deepEqual([member.F.prague, member.F.done.prague_staffs.choice], [2, 'leave']);
  assert.doesNotMatch(member.pages[T(1927, 5)] || page(member.engine), /Wywiady wojsk/);
});

test('2.28: the pages in English are written in English', () => {
  for (const [make, text] of [[needed, /Piłsudski needs our votes, so he will give way, but he will hold it against us \(−3\)\. The army/],
    [spare, /The stronger our unions and the Milicja, the greater the chance that the premier gives way\. Piłsudski will hold it against us \(−3\), and if the premier does not give way, the cabinet will not believe any threat of ours again\.\s*$/]]) {
    const c = make({lang: 'en'});
    show(c, STAFFS);
    assert.match(sub(c.engine, 'threat'), text);
    assert.doesNotMatch(page(c.engine) + JSON.stringify(c.engine.getCurrentChoices().map(x => [x.title, x.subtitle])), /Koszt|jednost|Sanacja|głos|nie |undefined/);
    choose(c, 'threat');
    assert.match(page(c.engine), /The premier (gives way before the threat\. The intelligence|does not give way before the threat, and we stay in the cabinet\. The cabinet agrees)/);
  }
  for (const cabinet of ['pps', 'member', 'sanacja']) {
    const c = staffs({cabinet, lang: 'en'});
    for (const [scene, month] of [[STAFFS, 4], [LITHUANIA, 12]]) {
      c.Q.time = T(1927, month);
      show(c, scene);
      assert.doesNotMatch(page(c.engine) + JSON.stringify(c.engine.getCurrentChoices().map(x => [x.title, x.subtitle])), /Koszt|jednost|Polska|Litwa|nie |undefined/, scene);
    }
  }
});
