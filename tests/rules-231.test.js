'use strict';

// Z — 2.31 (stage 6 of foreign policy, alternate history): the concessions to Hitler. In January 1939 our premier may accept the demands, and another
// cabinet may do it by itself; in February PPS answers a cabinet that gave up Gdańsk; in June Hitler demands Pomerania; in July PPS answers a cabinet
// that gave it up. With it the partners who leave, the generals, the relaxed czyn, the later guarantee, the epilogue and the achievement.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const page = c => tidy(c.engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const options = c => (c.engine.getCurrentChoices() || []).map(x => local(x.id));
const find = (c, id) => (c.engine.getCurrentChoices() || []).find(x => local(x.id) === id);
const sub = (c, id) => tidy(flat(find(c, id).subtitle));
const show = c => { c.engine.goToScene('status'); c.engine.goToScene('polish_event_' + c.id); return c; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + options(c).join(', '));
  c.engine.choose(index);
  return c;
};
const answer = (c, choice) => choose(show(c), choice);
const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-3, (why || '') + ' ' + a + ' ≠ ' + b);

let start = null;
const load = () => {
  if (!start) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    start = box.window.PL_CHAPTER4_START;
  }
  return start;
};
const AT = {hitler_demands: [1939, 1], gdansk_ceded: [1939, 2], pomerania_demand: [1939, 6], pomerania_ceded: [1939, 7]};
// `cabinet`: 'pps' (our premier with PSL Piast and NPR), 'pps_alone', 'member' (our ministers under PSL Piast, which has no majority without us), 'spare'
// (the same with a majority without us), 'expert' (a premier without a party, no majority without us); outside: 'out' (PSL Piast), 'support' (PSL Piast with
// our votes), 'support_spare' (it has a majority without them), 'sanacja', 'right' (elected), 'military', 'national'.
const SEATS = {bbwr: 40, pps: 150, psl_wyzwolenie: 60, psl_piast: 60, npr: 30, pschd: 20, zln: 60, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
const KINDS = {
  pps: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr']},
  pps_alone: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps']},
  member: {party: 'psl_piast', pm: 'witos', mode: 'member', partners: ['psl_piast', 'npr', 'pps']},
  spare: {party: 'psl_piast', pm: 'witos', mode: 'member', partners: ['psl_piast', 'npr', 'pps'], supporters: ['psl_wyzwolenie', 'zln', 'pschd']},
  expert: {party: null, pm: 'skrzynski', mode: 'member', partners: ['psl_piast', 'npr', 'pps']},
  out: {party: 'psl_piast', pm: 'witos', mode: 'opposition', partners: ['psl_piast', 'npr', 'psl_wyzwolenie', 'zln', 'pschd']},
  support: {party: 'psl_piast', pm: 'witos', mode: 'external_support', partners: ['psl_piast', 'npr'], supporters: ['pps']},
  support_spare: {party: 'psl_piast', pm: 'witos', mode: 'external_support', partners: ['psl_piast', 'npr', 'psl_wyzwolenie', 'zln', 'pschd'], supporters: ['pps']},
  sanacja: {party: null, pm: 'slawek', mode: 'opposition', partners: [], sanacja: true},
  right: {party: 'zln', pm: 'national', mode: 'opposition', partners: ['zln', 'psl_piast', 'npr', 'pschd', 'psl_wyzwolenie']},
  military: {party: null, pm: 'army_coup', mode: 'opposition', partners: [], sanacja: true, imposed: 'army_coup'},
  national: {party: 'zln', pm: 'national', mode: 'opposition', partners: ['zln'], imposed: 'national_coup'},
};
// Z — 2.43: PPS loses some voters every month, so the state built for the tests has a weaker PPS; the fixture gives it `share` of the votes, from
// the sanacja.
function strengthen(Q, share) {
  for (let i = 0; i < 40 && PolishElectorate.votes(Q.S).pps < share; i += 1) {
    for (const cell of Q.S.society.cells) PolishElectorate.transfer(cell, 'bbwr', 'pps', cell.propensity.bbwr * 0.03);
  }
  PolishElectorate.recomputeSupport(Q);
}
function game(id, {cabinet = 'pps', lang = 'pl', foreign = {}, when = AT[id]} = {}) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S, K = KINDS[cabinet];
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  S.chapter_four.opening_seen = Q.time;
  Q.time = T(when[0], when[1]);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  Object.assign(S.cabinet, {status: 'active', party: K.party, pm: K.pm, pms_name: null, pps_mode: K.mode, partner_ids: K.partners.slice(), supporter_ids: (K.supporters || []).slice(),
    sanacja: !!K.sanacja, imposed: K.imposed || null, agreement_ids: [], pps_threat_discounted: false, dismissal_motion: null, majority: true});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  S.actors.pps.credibility = 50;
  S.politics.violence = 15;
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  strengthen(Q, 0.1);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), {west: 35, army: 40}, foreign);
  const c = {engine, Q, S, F: S.foreign, id, rel: S.actors.relations};
  c.start = snapshot(c);
  c.cells = JSON.parse(JSON.stringify(S.society));
  return c;
}
// A cabinet that gave up Gdańsk in January (and Pomerania in June) and still governs.
function ceded(c, step, pps = null) {
  Object.assign(c.F, {berlin: step, demands: 'accepted', concession: {by: c.S.cabinet.id, pps, t1: T(1939, 1), t2: step === 2 ? T(1939, 6) : null, active: true, ended: null}, guarantee: null});
  c.start = snapshot(c);
  return c;
}
const votes = S => S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.pps || 0), 0) / S.society.cells.reduce((n, c) => n + c.mass, 0);
function snapshot(c) {
  const S = c.S, U = S.unions || {};
  return {west: c.F.west, army: c.F.army, right: PolishPolitics.rightState(S).mobilisation, credibility: S.actors.pps.credibility, cash: S.party_orgs.cash,
    factions: Object.fromEntries(Object.entries(S.actors.pps.factions).map(([id, f]) => [id, f.dissent])), votes: votes(S),
    reach: Object.fromEntries(Object.entries(U).map(([id, u]) => [id, u.reach])), trust: Object.fromEntries(Object.entries(U).map(([id, u]) => [id, u.trust])), rel: Object.assign({}, S.actors.relations)};
}
const delta = (c, key) => { const now = snapshot(c); return Math.round((now[key] - c.start[key]) * 100) / 100; };
// The voters lost are those of the approved size (PolishElectorate.shiftPps on the same start), up to what PPS has in a cell.
function votersLost(c, points) {
  const twin = JSON.parse(JSON.stringify(c.cells));
  PolishElectorate.shiftPps({society: twin}, cell => cell.identity_id === 'polish', -points, 10);
  close(votes(c.S), votes({society: twin}), 'voters −' + points);
  assert.ok(c.start.votes - votes(c.S) > points * 0.6 && c.start.votes - votes(c.S) <= points + 1e-6, String(c.start.votes - votes(c.S)));
}
const relation = (c, id) => c.S.actors.relations[id] - c.start.rel[id];
const discontent = (c, value) => {
  for (const [id, f] of Object.entries(c.S.actors.pps.factions)) if (!f.spent) close(f.dissent - c.start.factions[id], value, id);
};
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const shock = (c, id) => c.S.economy.shocks.find(s => s.id === 'foreign_' + id + ':output');
const roll = (c, key, value) => { c.S.rng.rolls['foreign:' + key] = value; return c; };
const willing = c => roll(c, 'concede:1939', 0);
// Only the events of the test stay open: the other foreign events of chapter IV are done.
const quietRest = (c, keep = []) => { for (const s of PolishForeign.HISTORICAL_COURSE) if (!keep.includes(s.event) && !c.F.done[s.event]) c.F.done[s.event] = {choice: 'none'}; return c; };
const ACHIEVEMENT = c => PolishTopbar.ACHIEVEMENTS.find(a => a.id === 'not_a_step_further').test(c.Q, c.S);

// ---- The chance -------------------------------------------------------------------------------------------------------------------------------------------

test('2.31: the chance that a cabinet concedes — every term in its direction, inside its bounds', () => {
  const chance = (change = () => {}, cabinet = 'out') => { const c = game('hitler_demands', {cabinet}); change(c); return PolishForeign.concedeChance(c.Q); };
  const X = PolishForeign.CONCEDE, base = chance();
  assert.ok(base > X.min && base < X.max, String(base));
  close(chance(c => { c.rel.psl_piast = 70; }) - base, -0.06, 'a better relation');
  close(chance(c => { c.rel.psl_piast = 30; }) - base, 0.06, 'a worse relation');
  close(chance(c => { c.S.politics.violence = 25; }) - base, -0.04, 'unrest');
  close(chance(c => { c.S.politics.violence = 0; }) - base, 0.06, 'calm streets');
  close(chance(c => { c.S.politics.violence = 90; }) - base, -0.10, 'unrest is capped');
  close(chance(c => { c.F.west = 45; }) - base, -0.04, 'the trust of the West');
  close(chance(c => { c.F.west = 25; }) - base, 0.04, 'the distrust of the West');
  const weak = game('hitler_demands', {cabinet: 'out'}), strong = game('hitler_demands', {cabinet: 'out'});
  for (const u of Object.values(weak.S.unions)) Object.assign(u, {reach: 5, readiness: 5, trust: 20});
  for (const u of Object.values(strong.S.unions)) Object.assign(u, {reach: 60, readiness: 70, trust: 80});
  const strike = c => PolishSecurity.precedentStrikeChance(c.S);
  assert.ok(strike(weak) < strike(strong));
  close(PolishForeign.concedeChance(weak.Q) - PolishForeign.concedeChance(strong.Q), (strike(strong) - strike(weak)) * 0.5, 'strong unions');
  assert.equal(chance(c => { c.rel.psl_piast = 0; c.F.west = 0; c.S.politics.violence = 0; for (const u of Object.values(c.S.unions)) Object.assign(u, {reach: 0, readiness: 0}); }), X.max);
  assert.equal(chance(c => { c.rel.psl_piast = 100; c.F.west = 100; c.S.politics.violence = 100; }), X.min);
  // The Milicja: banned or dead +0.05, strong −0.05.
  const militia = c => (!PolishSecurity.militiaAlive(c.S) ? 1 : PolishSecurity.militiaStrong(c.S) ? -1 : 0);
  const dead = game('hitler_demands', {cabinet: 'out'}), living = game('hitler_demands', {cabinet: 'out'});
  dead.S.militia.banned = true;
  Object.assign(living.S.militia, {stage: 2, strength: 2000, banned: false});
  assert.equal(militia(dead), 1);
  const without = c => PolishForeign.concedeChance(c.Q) + (strike(c) - 0.30) * 0.5 - 0.05 * militia(c);
  close(without(dead), without(living), 'only the Milicja and the strike differ');
  // The Military Government: our relation with the army in place of a party.
  const m = game('hitler_demands', {cabinet: 'military'}), before = PolishForeign.concedeChance(m.Q), army = PolishSecurity.armyRelation(m.S);
  m.F.army_shift = -20;
  close(PolishForeign.concedeChance(m.Q) - before, (army - PolishSecurity.armyRelation(m.S)) * 0.003, 'the army');
});

test('2.31: who may concede by itself, and the decision made once', () => {
  const may = {out: true, support: true, member: true, spare: true, expert: true, right: true, military: true, pps: false, pps_alone: false, sanacja: false, national: false};
  for (const cabinet of Object.keys(may)) {
    const c = willing(game('hitler_demands', {cabinet}));
    assert.equal(PolishForeign.mayConcede(c.S), may[cabinet], cabinet);
    assert.equal(PolishForeign.intendsToConcede(c.Q), may[cabinet], cabinet);
    if (!may[cabinet]) assert.deepEqual([c.F.concede.hit, c.F.concede.chance], [false, 0], cabinet);
  }
  const kpp = willing(game('hitler_demands', {cabinet: 'out'}));
  kpp.S.cabinet.partner_ids.push('kpp');
  assert.equal(PolishForeign.mayConcede(kpp.S), false, 'with the communists in the cabinet');
  // The right that governs in an authoritarian way, and the situations quiet abroad.
  const law = game('hitler_demands', {cabinet: 'right'});
  assert.deepEqual([PolishSecurity.rightAuthoritarian(law.S), PolishForeign.mayConcede(law.S)], [false, true]);
  law.S.chapter_four.right_law = {choice: 'protest', won: false};
  assert.deepEqual([PolishSecurity.rightAuthoritarian(law.S), PolishForeign.mayConcede(law.S)], [true, false]);
  for (const set of [S => { S.chapter_three.revolution = {status: 'war'}; }, S => { S.cabinet.revolution = true; },
    S => { S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true, continues: 'soviet'}; S.chapter_three.soviet = {cards: {}}; S.cabinet.soviet = true; }]) {
    const quiet = willing(game('hitler_demands', {cabinet: 'out'}));
    set(quiet.S);
    assert.deepEqual([PolishForeign.quietAbroad(quiet.S), PolishForeign.mayConcede(quiet.S)], [true, false]);
  }
  // A stored decision does not change with the next look, whatever happens to the chance.
  const c = game('hitler_demands', {cabinet: 'member'});
  const first = PolishForeign.intendsToConcede(c.Q), record = JSON.stringify(c.F.concede);
  c.F.west = 0; c.rel.psl_piast = 0;
  for (let i = 0; i < 3; i += 1) { show(c); assert.equal(PolishForeign.intendsToConcede(c.Q), first); }
  assert.equal(JSON.stringify(c.F.concede), record);
});

// ---- January 1939 -----------------------------------------------------------------------------------------------------------------------------------------

const ACCEPT = 'Koszt: 0 jednostek środków. Gdańsk zostaje przyłączony do Niemiec, Niemcy zbudują przez Pomorze autostradę i linię kolejową, a Hitler podpisuje umowę na dwadzieścia pięć lat. Wojny na razie nie będzie, a handel z Niemcami ożywia się i przez pół roku produkcja jest trochę wyższa. Tracimy wielu wyborców, niezadowolenie w całej partii wyraźnie wzrasta (+6), a nasza wiarygodność spada (−5). Wzburzenie prawicy wzrasta (+6), Francja i Anglia przestają uważać Polskę za sojusznika, a generałowie mogą spróbować obalić rząd.';
test('2.31, styczeń: our premier accepts the demands', () => {
  const c = game('hitler_demands');
  show(c);
  assert.deepEqual(options(c), ['tell', 'secret', 'accept']);
  assert.equal(sub(c, 'accept'), ACCEPT + ' Koalicjanci mogą opuścić rząd, a bez nich utracimy większość w Sejmie.');
  for (const id of ['psl_piast', 'npr']) roll(c, 'partner_leaves:gdansk_ceded:' + id, 0.99);
  choose(c, 'accept');
  assert.ok(page(c).includes('Rząd podpisał z Niemcami umowę: Gdańsk zostaje przyłączony do Rzeszy, a Niemcy zbudują przez Pomorze autostradę i linię kolejową. W wielu miastach dochodzi do demonstracji przeciw rządowi, a Rada Naczelna PPS żąda od niego wyjaśnień.'), page(c));
  assert.deepEqual([c.F.berlin, c.F.demands, c.F.demands_ours, c.F.army_shift, c.Q.month_actions], [1, 'accepted', true, -25, 0]);
  assert.deepEqual(c.F.concession, {by: c.S.cabinet.id, pps: 'premier', t1: T(1939, 1), t2: null, active: true, ended: null});
  assert.deepEqual([delta(c, 'west'), delta(c, 'right'), delta(c, 'credibility'), relation(c, 'psl_piast'), relation(c, 'npr')], [-15, 6, -5, -5, -5]);
  votersLost(c, 2);
  discontent(c, 6);
  const s = shock(c, 'gdansk');
  assert.deepEqual([s.channel, s.value, s.starts_at, s.ends_at], ['output', 0.1, T(1939, 1), T(1939, 7)]);
  assert.deepEqual(PolishRules.validateState(c.S), []);
  // The settlement repeats nothing, and our own card of February does not come.
  quietRest(c);
  const before = JSON.stringify(snapshot(c));
  settle(c);
  assert.equal(JSON.stringify(snapshot(c)), before);
  c.Q.time = T(1939, 2);
  delete c.F.done.gdansk_ceded;
  assert.equal(PolishForeign.landDue(c.Q, 'gdansk_ceded'), false);
  const alone = show(game('hitler_demands', {cabinet: 'pps_alone'}));
  assert.equal(sub(alone, 'accept'), ACCEPT, 'without partners');
  choose(alone, 'accept');
  assert.match(page(alone), /żąda od niego wyjaśnień\.( Dalej\.)?$/);
});

test('2.31, styczeń: with the communists in or behind the cabinet the acceptance is greyed with its reason', () => {
  const grey = change => { const c = game('hitler_demands'); change(c.S.cabinet); show(c); const o = find(c, 'accept'); return [o.canChoose, tidy(flat(o.subtitle))]; };
  assert.deepEqual(grey(k => k.partner_ids.push('kpp')), [false, 'Komuniści zasiadają w rządzie i nie zgodzą się na żadną umowę z Hitlerem.']);
  assert.deepEqual(grey(k => k.supporter_ids.push('kpp')), [false, 'Rząd opiera się na głosach komunistów, a oni nie zgodzą się na żadną umowę z Hitlerem.']);
});

test('2.31, styczeń: another cabinet intends to accept — PPS demands a refusal, and it gives way', () => {
  const c = willing(game('hitler_demands', {cabinet: 'member'}));
  c.rel.psl_piast = c.start.rel.psl_piast = 70;
  show(c);
  assert.deepEqual(options(c), ['demand', 'stay']);
  assert.match(page(c), /Rząd zamierza te żądania przyjąć\./);
  assert.equal(sub(c, 'demand'), 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, więc najpewniej odrzuci żądania Hitlera, ale partia premiera będzie miała nam to za złe (−3). Jeśli mimo to podpisze umowę, opuścimy rząd, a on utraci większość i upadnie.');
  roll(c, 'hitler_demands:demand', 0.69);
  choose(c, 'demand');
  assert.ok(page(c).includes('Rząd ustępuje przed naszą groźbą i odrzuca żądania Hitlera. Partia premiera ma nam to za złe.'));
  assert.deepEqual([c.F.demands, c.F.berlin || 0, c.F.concession, relation(c, 'psl_piast'), c.S.cabinet.pps_mode], ['secret', 0, null, -3, 'member']);
  const e = show(willing(game('hitler_demands', {cabinet: 'expert'})));
  assert.equal(PolishForeign.demandChance(e.S), 0.75);
  assert.equal(sub(e, 'demand'), 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, więc najpewniej odrzuci żądania Hitlera. Jeśli mimo to podpisze umowę, opuścimy rząd, a on utraci większość i upadnie.');
  roll(e, 'hitler_demands:demand', 0.74);
  choose(e, 'demand');
  assert.match(page(e), /odrzuca żądania Hitlera\.( Dalej\.)?$/);
});

test('2.31, styczeń: the cabinet signs in spite of our threat — our ministers leave and it falls', () => {
  const c = willing(game('hitler_demands', {cabinet: 'member'}));
  show(c);
  assert.equal(sub(c, 'demand'), 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, ale nie jest pewne, czy ustąpi: szanse, że odrzuci żądania Hitlera, są równe. Jeśli ustąpi, partia premiera będzie miała nam to za złe (−3). Jeśli podpisze umowę, opuścimy rząd, a on utraci większość i upadnie.');
  roll(c, 'hitler_demands:demand', 0.51);
  const id = c.S.cabinet.id;
  choose(c, 'demand');
  assert.ok(page(c).includes('Rząd podpisuje umowę z Niemcami mimo naszego sprzeciwu. Ministrowie PPS składają dymisję, rząd traci większość w Sejmie i upada. Gdańsk zostaje przyłączony do Rzeszy.'));
  assert.deepEqual([c.F.berlin, c.F.concession.by, c.F.concession.pps, c.F.concession.active, c.F.concession.ended.how, c.F.army_shift || 0], [1, id, null, false, 'pps_left', 0]);
  assert.equal(PolishSecurity.conceding(c.S), false);
  assert.ok(!c.S.cabinet || c.S.cabinet.status !== 'active' || c.S.cabinet.id !== id, 'the cabinet has fallen');
  assert.deepEqual([delta(c, 'west'), delta(c, 'right'), delta(c, 'credibility')], [-15, 0, 0]);
});

test('2.31, styczeń: the lost threat brings the cabinet down after the reform of the constructive vote too', () => {
  const c = roll(willing(game('hitler_demands', {cabinet: 'member'})), 'hitler_demands:demand', 0.99), id = c.S.cabinet.id;
  c.S.parliament.constructive_vonc = true;
  answer(c, 'demand');
  assert.ok(!c.S.cabinet || c.S.cabinet.id !== id || c.S.cabinet.status !== 'active');
  assert.equal(c.F.concession.ended.how, 'pps_left');
});

test('2.31, styczeń: PPS leaves a cabinet that has a majority without it, or stays and shares the blame', () => {
  const c = willing(game('hitler_demands', {cabinet: 'spare'}));
  show(c);
  assert.deepEqual(options(c), ['leave', 'stay']);
  const id = c.S.cabinet.id;
  choose(c, 'leave');
  assert.ok(page(c).includes('Rząd podpisuje umowę z Niemcami. Ministrowie PPS składają dymisję i partia przechodzi do opozycji. Gdańsk zostaje przyłączony do Rzeszy.'));
  assert.deepEqual([c.S.cabinet.id, c.S.cabinet.status, PolishForeign.inCabinet(c.S), c.F.concession.active, c.F.concession.pps, c.F.army_shift || 0], [id, 'active', false, true, null, 0]);
  assert.deepEqual([delta(c, 'right'), delta(c, 'credibility')], [0, 0]);
  c.Q.time = T(1939, 2);
  assert.equal(PolishForeign.landDue(c.Q, 'gdansk_ceded'), true, 'the card of February comes');
  const s = answer(willing(game('hitler_demands', {cabinet: 'member'})), 'stay');
  assert.ok(page(s).includes('Rząd podpisuje umowę z Niemcami, a ministrowie PPS pozostają na stanowiskach. Gdańsk zostaje przyłączony do Rzeszy, a w wielu miastach dochodzi do demonstracji przeciw rządowi.'));
  assert.deepEqual([s.F.concession.pps, s.F.concession.active, s.F.army_shift, delta(s, 'right'), delta(s, 'credibility'), delta(s, 'west')], ['member', true, -25, 6, -5, -15]);
  votersLost(s, 1);
  discontent(s, 6);
  s.Q.time = T(1939, 2);
  assert.equal(PolishForeign.landDue(s.Q, 'gdansk_ceded'), false, 'no card for our ministers');
});

test('2.31, styczeń: a cabinet without our ministers decides in the settlement; otherwise the course of 2.30', () => {
  for (const cabinet of ['out', 'support', 'military']) {
    const c = willing(quietRest(game('hitler_demands', {cabinet}), ['hitler_demands']));
    settle(c);
    assert.deepEqual([c.F.berlin, c.F.demands, c.F.concession.active, c.F.concession.pps, c.F.concession.by, delta(c, 'west'), delta(c, 'right')], [1, 'accepted', true, null, c.S.cabinet.id, -15, 0], cabinet);
    assert.deepEqual(c.F.notes, []);
  }
  for (const [cabinet, value] of [['out', 0.999], ['sanacja', 0], ['national', 0], ['pps', 0]]) {
    const c = roll(quietRest(game('hitler_demands', {cabinet}), ['hitler_demands']), 'concede:1939', value);
    settle(c);
    assert.deepEqual([c.F.berlin || 0, c.F.demands, c.F.concession, delta(c, 'west')], [0, 'secret', null, 0], cabinet);
  }
});

// ---- The card „Rząd oddaje Gdańsk” --------------------------------------------------------------------------------------------------------------------------

const giving = (cabinet = 'out', step = 1) => ceded(game(step === 1 ? 'gdansk_ceded' : 'pomerania_ceded', {cabinet}), step);
test('2.31, luty: when the card of Gdańsk comes, and its page', () => {
  const due = (c, id = 'gdansk_ceded') => PolishForeign.landDue(c.Q, id);
  assert.equal(due(giving()), true);
  assert.equal(due(giving('military')), true);
  const march = giving(); march.Q.time = T(1939, 3);
  assert.equal(due(march), true, 'the second month');
  const april = giving(); april.Q.time = T(1939, 4);
  assert.equal(due(april), false);
  for (const cabinet of ['pps', 'member']) assert.equal(due(giving(cabinet)), false, cabinet);
  const stopped = giving(); stopped.F.concession.active = false;
  assert.equal(due(stopped), false);
  const other = giving(); other.F.concession.by = 'another';
  assert.equal(due(other), false, 'the cabinet has changed');
  const none = game('gdansk_ceded', {cabinet: 'out'});
  assert.equal(due(none), false);
  const c = show(giving());
  assert.ok(page(c).includes('Rząd ogłosił, że Gdańsk zostaje przyłączony do Niemiec, a Niemcy zbudują przez Pomorze autostradę i linię kolejową. W zamian Hitler przedłużył umowę o nieagresji na dwadzieścia pięć lat. Rząd uzasadnia tę decyzję brakiem pewnych sojuszników: bez pomocy Francji i Anglii Polska nie wygrałaby wojny z Niemcami. W wielu miastach dochodzi do demonstracji, opozycja żąda dymisji rządu, a robotnicy w fabrykach domagają się strajku.'), page(c));
  assert.deepEqual(options(c), ['strike', 'protest', 'accept']);
  const unsigned = giving(); unsigned.F.done.berlin_declaration = {choice: 'refuse'};
  assert.match(page(show(unsigned)), /W zamian Hitler podpisał umowę o nieagresji na dwadzieścia pięć lat\./);
  assert.deepEqual(options(show(giving('support'))), ['strike', 'protest', 'accept', 'withdraw']);
});

test('2.31, luty: the protest and taking note of it', () => {
  const p = show(giving());
  assert.equal(sub(p, 'protest'), 'Koszt: 0 jednostek środków. Nasza wiarygodność rośnie (+3), a stosunki z rządzącymi się pogarszają (−5). Rząd pozostaje u władzy.');
  assert.equal(sub(p, 'accept'), 'Koszt: 0 jednostek środków. Uznajemy, że pokój jest wart tej ceny. Stosunki z rządzącymi się poprawiają (+5), a nasze organizacje unikają represji. Niezadowolenie w całej partii wzrasta (+4), a nasza wiarygodność spada (−3).');
  choose(p, 'protest');
  assert.ok(page(p).includes('PPS protestuje na wiecach i w prasie przeciw oddaniu Gdańska. Rząd pozostaje u władzy.'));
  assert.deepEqual([delta(p, 'credibility'), relation(p, 'psl_piast'), p.F.concession.active, p.Q.month_actions], [3, -5, true, 0]);
  assert.equal(PolishForeign.landDue(p.Q, 'gdansk_ceded'), false, 'once');
  const a = answer(giving(), 'accept');
  assert.ok(page(a).includes('PPS oświadcza, że pokój jest wart tej ceny. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.'));
  assert.deepEqual([delta(a, 'credibility'), relation(a, 'psl_piast'), a.F.concession.active], [-3, 5, true]);
  discontent(a, 4);
  // A premier without a party.
  const none = giving(); none.S.cabinet.party = null; none.S.cabinet.pm = 'skrzynski';
  show(none);
  assert.equal(sub(none, 'protest'), 'Koszt: 0 jednostek środków. Nasza wiarygodność rośnie (+3). Rząd pozostaje u władzy.');
  assert.equal(sub(none, 'accept'), 'Koszt: 0 jednostek środków. Uznajemy, że pokój jest wart tej ceny. Nasze organizacje unikają represji. Niezadowolenie w całej partii wzrasta (+4), a nasza wiarygodność spada (−3).');
});

test('2.31, luty: PPS withdraws its support from outside, without the month\'s action', () => {
  const c = giving('support'), id = c.S.cabinet.id;
  show(c);
  assert.ok(sub(c, 'withdraw').startsWith('Koszt: 0 jednostek środków. '));
  choose(c, 'withdraw');
  assert.ok(page(c).includes('PPS wycofuje poparcie dla rządu. Rząd traci większość w Sejmie i upada.'), page(c));
  assert.deepEqual([c.Q.month_actions, c.F.concession.active, c.F.concession.ended.how], [0, false, 'support_withdrawn']);
  assert.ok(!c.S.cabinet || c.S.cabinet.status !== 'active' || c.S.cabinet.id !== id);
  const s = answer(giving('support_spare'), 'withdraw');
  assert.ok(page(s).includes('PPS wycofuje poparcie dla rządu. Rząd ma większość także bez nas i pozostaje u władzy.'), page(s));
  assert.deepEqual([s.S.cabinet.pps_mode, s.F.concession.active], ['opposition', true]);
});

const STRIKE = {1: 'c4_gdansk', 2: 'c4_pomorze'};
const strikeRoll = (c, step, value) => { c.S.rng.rolls['foreign:strike:' + STRIKE[step]] = value; return c; };
test('2.31, luty i lipiec: the general strike — its chance, cost and line', () => {
  for (const [step, bonus, max] of [[1, 0.15, 0.75], [2, 0.25, 0.80]]) {
    const c = show(giving('out', step)), chance = PolishSecurity.landStrikeChance(c.S, STRIKE[step]);
    close(chance, Math.min(max, Math.max(0.10, PolishSecurity.precedentStrikeChance(c.S) + bonus)));
    const odds = chance >= 0.45 ? 'równe szanse' : chance >= 0.3 ? 'pewne szanse' : 'małe szanse';
    // The cabinet of the test is led by the ludowcy, so the sentence names the opposition; under a cabinet without them it names the ludowcy.
    const other = giving('out', step);
    Object.assign(other.S.cabinet, {party: 'zln', pm: 'national', partner_ids: ['zln', 'pschd']});
    assert.ok(sub(show(other), 'strike').includes(', większe niż zwykle, bo popierają go ludowcy i część oficerów. Jeśli się utrzyma,'), sub(other, 'strike'));
    assert.ok(sub(c, 'strike').startsWith('Koszt: 2 jednostki środków. Strajk ma dziś ' + odds + ', większe niż zwykle, bo popiera go opozycja i część oficerów. Jeśli się utrzyma, rząd poda się do dymisji, a jego następcy odrzucą dalsze żądania Hitlera. Jeśli policja go rozbije, związki stracą część członków (−5) i będą nam mniej ufać (−5)'), sub(c, 'strike'));
    const poor = giving('out', step); poor.S.party_orgs.cash = 1;
    assert.equal(find(show(poor), 'strike').canChoose, false);
  }
});

test('2.31, luty i lipiec: the strike holds — the cabinet resigns, the concession ends, the achievement', () => {
  for (const [cabinet, step] of [['out', 1], ['military', 1], ['out', 2], ['military', 2]]) {
    const c = strikeRoll(giving(cabinet, step), step, 0), id = c.S.cabinet.id;
    assert.equal(ACHIEVEMENT(c), false);
    answer(c, 'strike');
    assert.ok(page(c).includes('Strajk się utrzymuje i obejmuje cały kraj. Rząd podaje się do dymisji. ' + (step === 1 ? 'Gdańska' : 'Gdańska i Pomorza') + ' nie da się już odzyskać, ale żaden następny rząd nie przyjmie dalszych żądań Hitlera. Związki bardziej nam ufają.'), page(c));
    assert.deepEqual([c.F.concession.active, c.F.concession.ended.how, delta(c, 'cash'), delta(c, 'right'), ACHIEVEMENT(c)], [false, 'strike', -2, PolishSecurity.RIGHT_LAW.right, true], cabinet);
    assert.ok(!c.S.cabinet || c.S.cabinet.id !== id || c.S.cabinet.status !== 'active', cabinet + ' has resigned');
    assert.deepEqual(PolishRules.validateState(c.S), []);
  }
});

// A strong Milicja and strong unions, without radicalism and militarism (`strong` false: neither).
function forces(c, strong) {
  const S = c.S;
  for (const u of Object.values(S.unions)) Object.assign(u, strong ? {reach: 80, readiness: 90, trust: 90} : {reach: 10, readiness: 10, trust: 30});
  if (strong) Object.assign(S.militia, {stage: 2, strength: 2000, banned: false});
  for (const p of ['radicalism', 'militarism']) assert.equal(PolishRules.profileActive(S, p), false, p);
  return c;
}
test('2.31 (U4A): a broken strike may bring the czyn without radicalism and militarism, but not without the Milicja and the unions', () => {
  for (const step of [1, 2]) {
    const c = strikeRoll(forces(giving('out', step), true), step, 0.999), S = c.S;
    assert.equal(PolishSecurity.militiaStrong(S), true, 'the test needs a strong Milicja');
    assert.equal(PolishSecurity.revolutionReady(c.Q, c.Q.time + 1), false, 'the usual rule');
    assert.equal(PolishSecurity.revolutionReady(c.Q, c.Q.time + 1, true), true, 'the relaxed rule');
    show(c);
    assert.ok(sub(c, 'strike').includes('i będą nam mniej ufać (−5), a robotnicy mogą chwycić za broń.'), sub(c, 'strike'));
    const start = snapshot(c);
    choose(c, 'strike');
    assert.ok(page(c).includes('Strajk się załamuje. Policja aresztuje przywódców strajku, związki tracą część członków, a rząd pozostaje u władzy.'));
    assert.deepEqual([S.chapter_three.rev_pending, c.F.concession.active, ACHIEVEMENT(c)], [{from: c.Q.time + 1, strike_id: STRIKE[step], key: 'revolution:' + STRIKE[step]}, true, false]);
    for (const [id, u] of Object.entries(S.unions)) close(u.reach, start.reach[id] - 5, id);
    // The offer of the next month.
    c.Q.time += 1;
    assert.equal(PolishSecurity.revolutionOfferDue(c.Q), true);
    PolishSecurity.revolutionOfferView(c.Q);
    const text = Object.keys(c.Q).filter(k => /^pl_rv/.test(k) && typeof c.Q[k] === 'string').map(k => c.Q[k]).join(' ');
    assert.ok(text.includes('Policja rozbiła nasz strajk w obronie ' + (step === 1 ? 'Gdańska' : 'Pomorza') + ', a robotnicy są wzburzeni. '), text);
    assert.ok(text.includes('rząd, który oddaje Niemcom polską ziemię') && text.includes('Ludowcy i część oficerów stoją po naszej stronie, więc mamy większe szanse.'), text);
    const weak = strikeRoll(forces(giving('out', step), false), step, 0.999);
    show(weak);
    assert.ok(!sub(weak, 'strike').includes('chwycić za broń'));
    choose(weak, 'strike');
    assert.equal(weak.S.chapter_three.rev_pending || null, null);
  }
  // In the last month of the chapter there is no month left for the czyn.
  const last = strikeRoll(forces(giving('out', 2), true), 2, 0.999);
  last.Q.time = T(1939, 8);
  show(last);
  assert.ok(!sub(last, 'strike').includes('chwycić za broń'));
});

test('2.31 (U4A): in the czyn after the strike the ludowcy join whatever the relations, and the officers add to the chances', () => {
  const war = land => {
    const c = strikeRoll(forces(giving('out'), true), 1, 0.999);
    for (const id of ['psl_piast', 'psl_wyzwolenie', 'kpp']) c.rel[id] = 5;
    PolishGovernment.syncRelations(c.Q);
    answer(c, 'strike');
    // The same pending card after the rigged election needs radicalism.
    if (!land) {
      c.S.chapter_three.rev_pending.strike_id = 'c4_fraud';
      PolishRules.profileState(c.S).adopted.push({id: 'radicalism', t: c.Q.time});
    }
    c.Q.time += 1;
    PolishSecurity.revolutionChoose(c.Q, 'alone');
    return c.S.chapter_three.revolution || c.S.revolution;
  };
  const ours = war(true), plain = war(false);
  assert.deepEqual([ours.ludowcy, ours.alliance, ours.officers], [true, true, true]);
  assert.deepEqual([plain.ludowcy, plain.officers], [false, false]);
  // Crushed less often: the alliance with the ludowcy (0.25) and the officers (−0.03) instead of the workers alone.
  const X = PolishSecurity.LAND_CZYN, alone = PolishSecurity.REV.free.crush.alone;
  assert.deepEqual([X.crush, X.g], [-0.03, 0.055]);
  close(ours.crush_chance - plain.crush_chance, Math.max(PolishSecurity.CZYN4.crush + X.crush, 0) - alone, 'crush');
});

test('2.31: the general strike in defence of the land breaks the pact with the Lewiatan', () => {
  for (const [choice, status] of [['strike', 'broken'], ['protest', 'active']]) {
    const c = strikeRoll(giving(), 1, 0.999);
    c.S.chapter_three.pact = {status: 'active', t: c.Q.time, offers: 1};
    c.S.chapter_three.revolution = null;
    answer(c, choice);
    PolishSecurity.pactSettle(c.Q, c.Q.time);
    assert.deepEqual([c.S.chapter_three.pact.status, c.S.chapter_three.pact.breach], [status, choice === 'strike' ? 'political_strike' : undefined], choice);
  }
});

// ---- The guarantee and what the concession closes -------------------------------------------------------------------------------------------------------------

const spring = (cabinet, {step = 0, active = true, west = 35} = {}) => {
  const c = quietRest(game('hitler_demands', {cabinet, when: [1939, 3], foreign: {west}}));
  delete c.F.done.spring_1939;
  if (step) { ceded(c, step); c.F.concession.active = active; if (!active) c.F.concession.ended = {t: T(1939, 2), how: 'strike'}; }
  c.start = snapshot(c);
  return c;
};
test('2.31, wiosna 1939: the guarantee as in 2.30 without a concession, none while it lasts, a weaker one after it', () => {
  for (const [cabinet, loan] of [['pps', 'air_loan_ours'], ['out', 'air_loan'], ['sanacja', 'air_loan']]) {
    const c = spring(cabinet);
    settle(c);
    assert.deepEqual([delta(c, 'west'), delta(c, 'army'), c.F.notes, c.F.guarantee, c.F.done.spring_1939], [20, 5, ['prague_taken', 'guarantee', loan], T(1939, 3), {t: T(1939, 3), choice: 'cabinet'}], cabinet);
  }
  const held = spring('out', {step: 1});
  settle(held);
  assert.deepEqual([delta(held, 'west'), delta(held, 'army'), held.F.notes, held.F.guarantee || null], [0, 0, ['prague_taken'], null]);
  // The concession ends in April with the cabinet: the guarantee comes at that settlement, once.
  held.Q.time = T(1939, 4);
  held.S.cabinet.id = 'successor';
  settle(held);
  assert.deepEqual([held.F.concession.active, held.F.concession.ended, delta(held, 'west'), delta(held, 'army'), held.F.notes, held.F.guarantee], [false, {t: T(1939, 4), how: 'fell'}, 10, 5, ['guarantee', 'air_loan'], T(1939, 4)]);
  held.Q.time = T(1939, 5);
  settle(held);
  assert.deepEqual([delta(held, 'west'), delta(held, 'army')], [10, 5], 'once');
  const stopped = spring('out', {step: 1, active: false});
  settle(stopped);
  assert.deepEqual([delta(stopped, 'west'), stopped.F.guarantee], [10, T(1939, 3)]);
});

test('2.31: no page of May, no last days of peace and no Government of National Defence while the concession lasts', () => {
  const plain = game('hitler_demands', {cabinet: 'out', when: [1939, 5]}), after = ceded(game('hitler_demands', {cabinet: 'out', when: [1939, 5]}), 1);
  assert.deepEqual([PolishForeign.breaksDue(plain.Q), PolishForeign.breaksDue(after.Q)], [true, false]);
  after.F.concession.active = false;
  assert.equal(PolishForeign.breaksDue(after.Q), false, 'never after Gdańsk');
  settle(quietRest(after, ['hitler_breaks']));
  assert.equal(after.F.done.hitler_breaks.choice, 'none');
  assert.equal(delta(after, 'west') <= 10, true);
  const last = ceded(game('hitler_demands', {cabinet: 'out', when: [1939, 8]}), 2);
  assert.equal(PolishForeign.lastDue(last.Q), false);
  last.F.concession.active = false;
  assert.equal(PolishForeign.lastDue(last.Q), true, 'after the concession has ended it comes');
  // The two cards of the Government of National Defence close in every month of the summer.
  for (const cabinet of ['out', 'pps']) for (const month of [3, 4, 5, 6, 7, 8]) {
    const c = ceded(game('hitler_demands', {cabinet, when: [1939, month]}), 1);
    assert.deepEqual([PolishSecurity.rod4Due(c.Q), PolishSecurity.rodOursDue(c.Q)], [false, false], cabinet + ' ' + month);
  }
});

// ---- June 1939 -----------------------------------------------------------------------------------------------------------------------------------------------

const june = (cabinet = 'pps', {pps = cabinet === 'pps' || cabinet === 'pps_alone' ? 'premier' : 'member', shift = -25} = {}) => {
  const c = ceded(game('pomerania_demand', {cabinet}), 1, pps);
  c.F.army_shift = shift;
  c.F.done.spring_1939 = {t: T(1939, 3), choice: 'none'};
  return c;
};
test('2.31, czerwiec: our premier refuses — the end of the concessions, the late guarantee and the achievement', () => {
  const c = show(june());
  assert.ok(page(c).includes('Wiosną Hitler zajął Pragę i odebrał Litwie Kłajpedę. Teraz żąda od nas całego Pomorza: sama droga przez polską ziemię Niemcom nie wystarcza. Jeśli się zgodzimy, Polska straci Gdynię i dostęp do morza. Jeśli odmówimy, Hitler zerwie umowę podpisaną zimą.'), page(c));
  assert.ok(!page(c).includes('Rząd zamierza ustąpić'));
  assert.deepEqual(options(c), ['refuse', 'cede']);
  assert.equal(sub(c, 'refuse'), 'Koszt: 0 jednostek środków. Na tym kończą się ustępstwa: Hitler zrywa umowę i grozi wojną. Anglia i Francja obiecują Polsce pomoc, choć po Gdańsku ufają nam mniej. Niezadowolenie w partii spada (−3), a wojsko ponownie popiera rząd.');
  choose(c, 'refuse');
  assert.ok(page(c).includes('Rząd odrzuca żądanie. Hitler zrywa umowę podpisaną zimą i grozi wojną. Anglia i Francja obiecują Polsce pomoc na wypadek niemieckiej napaści.'));
  assert.deepEqual([c.F.concession.active, c.F.concession.ended.how, c.F.army_shift, c.F.guarantee, delta(c, 'west'), delta(c, 'army'), delta(c, 'right'), ACHIEVEMENT(c)], [false, 'refused', -10, T(1939, 6), 10, 5, -3, true]);
  discontent(c, -3);
  quietRest(c);
  const before = JSON.stringify(snapshot(c));
  settle(c);
  assert.equal(JSON.stringify(snapshot(c)), before, 'the settlement repeats nothing');
  // Our premier as the successor of another cabinet that gave up Gdańsk: the card comes; the guarantee was given in the spring.
  const s = june('pps', {shift: 0});
  Object.assign(s.F.concession, {by: 'another', pps: null, active: false, ended: {t: T(1939, 2), how: 'strike'}});
  s.F.guarantee = T(1939, 3);
  show(s);
  assert.equal(sub(s, 'refuse'), 'Koszt: 0 jednostek środków. Na tym kończą się ustępstwa: Hitler zrywa umowę i grozi wojną. Niezadowolenie w partii spada (−3).');
  choose(s, 'refuse');
  assert.deepEqual([s.F.concession.ended.how, s.F.army_shift, delta(s, 'west'), ACHIEVEMENT(s)], ['strike', 0, 0, true]);
});

test('2.31, czerwiec: our premier gives up Pomerania', () => {
  const c = show(june());
  assert.equal(sub(c, 'cede'), 'Koszt: 0 jednostek środków. Hitler zapewnia, że to jego ostatnie żądanie. Polska traci Gdynię i dostęp do morza, jej handel zagraniczny zależy odtąd od niemieckich portów, a produkcja spada. Tracimy wielu wyborców, niezadowolenie w całej partii wyraźnie wzrasta (+8) i grozi jej rozłam, a generałowie zaczynają przygotowywać zamach. Koalicjanci najpewniej opuszczą rząd.');
  for (const id of ['psl_piast', 'npr']) roll(c, 'partner_leaves:pomerania_ceded:' + id, 0.99);
  choose(c, 'cede');
  assert.ok(page(c).includes('Rząd podpisuje z Niemcami drugą umowę: Pomorze z Gdynią zostaje przyłączone do Rzeszy. W całym kraju dochodzi do demonstracji, a część działaczy PPS żąda ustąpienia rządu.'));
  assert.deepEqual(c.F.concession, {by: c.S.cabinet.id, pps: 'premier', t1: T(1939, 1), t2: T(1939, 6), active: true, ended: null});
  assert.deepEqual([c.F.berlin, c.F.army_shift, c.F.plot_due, delta(c, 'west'), delta(c, 'right'), delta(c, 'credibility'), relation(c, 'npr')], [2, -50, T(1939, 7), -15, 6, 0, -5]);
  assert.deepEqual([shock(c, 'pomerania').value, shock(c, 'pomerania').ends_at], [-0.3, null]);
  discontent(c, 8);
  votersLost(c, 3);
  const alone = show(june('pps_alone'));
  assert.ok(!sub(alone, 'cede').includes('Koalicjanci'));
  const kpp = june(); kpp.S.cabinet.partner_ids.push('kpp');
  assert.deepEqual([find(show(kpp), 'cede').canChoose, sub(kpp, 'cede')], [false, 'Komuniści zasiadają w rządzie i nie zgodzą się na żadną umowę z Hitlerem.']);
});

test('2.31 (2.6): the partners of our cabinet decide one by one; without a majority it falls at once', () => {
  const X = PolishForeign.partnerLeaveChance, c0 = game('hitler_demands');
  const at = (rel, spec) => { c0.rel.npr = rel; return X(c0.S, 'npr', spec); };
  assert.deepEqual([at(50, PolishForeign.CEDE1), at(20, PolishForeign.CEDE1), at(95, PolishForeign.CEDE1)].map(x => Math.round(x * 100) / 100), [0.6, 0.8, 0.2]);
  assert.deepEqual([at(50, PolishForeign.CEDE2), at(0, PolishForeign.CEDE2), at(100, PolishForeign.CEDE2)].map(x => Math.round(x * 100) / 100), [0.85, 0.95, 0.6]);
  const play = (leaving, seats = {}) => {
    const c = game('hitler_demands');
    c.S.parliament.clubs.forEach(k => { if (seats[k.id] !== undefined) k.seats = seats[k.id]; });
    for (const id of ['psl_piast', 'npr']) roll(c, 'partner_leaves:gdansk_ceded:' + id, leaving.includes(id) ? 0 : 0.99);
    c.cabinet = c.S.cabinet.id;
    return answer(c, 'accept');
  };
  const fallen = play(['psl_piast', 'npr']);
  assert.match(page(fallen), / opuszczają rząd na znak protestu\. Rząd nie ma już większości i Sejm go odwołuje\./);
  assert.deepEqual([fallen.F.concession.active, fallen.F.concession.ended.how, fallen.F.berlin], [false, 'partners_left', 1]);
  assert.ok(!fallen.S.cabinet || fallen.S.cabinet.id !== fallen.cabinet || fallen.S.cabinet.status !== 'active');
  // With a majority of our own one partner goes and the cabinet stays, without a motion against it.
  const kept = play(['npr'], {pps: 230, zln: 0, bbwr: 20});
  assert.match(page(kept), / opuszcza rząd na znak protestu\. Rząd zachowuje większość w Sejmie\./);
  assert.deepEqual([kept.S.cabinet.id, kept.S.cabinet.status, kept.S.cabinet.partner_ids.includes('npr'), kept.S.cabinet.partner_ids.includes('psl_piast'), kept.F.concession.active], [kept.cabinet, 'active', false, true, true]);
  assert.ok(!kept.S.cabinet.dismissal_motion || kept.S.cabinet.dismissal_motion.status !== 'open');
  const nobody = play([]);
  assert.ok(!page(nobody).includes('na znak protestu'));
});

test('2.31, czerwiec: our ministers in a cabinet that gives way again', () => {
  const c = roll(june('member'), 'concede:1939:2', 0);
  show(c);
  assert.deepEqual(options(c), ['demand', 'stay']);
  assert.match(page(c), /Hitler zerwie umowę podpisaną zimą\. ?Rząd zamierza ustąpić\./);
  assert.equal(sub(c, 'demand'), 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, ale nie jest pewne, czy ustąpi: szanse, że odrzuci żądanie Hitlera, są równe. Jeśli ustąpi, partia premiera będzie miała nam to za złe (−3). Jeśli odda Pomorze, opuścimy rząd, a on utraci większość i upadnie.');
  roll(c, 'pomerania_demand:demand', 0);
  choose(c, 'demand');
  assert.ok(page(c).includes('Rząd ustępuje przed naszą groźbą i odrzuca żądanie Hitlera. Hitler zrywa umowę podpisaną zimą.'));
  assert.deepEqual([c.F.berlin, c.F.concession.active, c.F.concession.ended.how, relation(c, 'psl_piast'), ACHIEVEMENT(c)], [1, false, 'refused', -3, false]);
  quietRest(c);
  settle(c);
  assert.deepEqual([c.F.guarantee, delta(c, 'west')], [T(1939, 6), 10], 'the guarantee comes at the settlement');
  const lost = roll(roll(june('member'), 'concede:1939:2', 0), 'pomerania_demand:demand', 0.99);
  answer(lost, 'demand');
  assert.ok(page(lost).includes('Rząd oddaje Pomorze mimo naszego sprzeciwu. Ministrowie PPS składają dymisję, rząd traci większość w Sejmie i upada.'));
  assert.deepEqual([lost.F.berlin, lost.F.concession.active, lost.F.concession.ended.how], [2, false, 'pps_left']);
  const stay = answer(roll(june('member'), 'concede:1939:2', 0), 'stay');
  assert.ok(page(stay).includes('Rząd oddaje Pomorze, a ministrowie PPS pozostają na stanowiskach. W całym kraju dochodzi do demonstracji.'));
  assert.deepEqual([stay.F.berlin, stay.F.concession.pps, stay.F.army_shift, stay.F.plot_due, delta(stay, 'credibility')], [2, 'member', -50, T(1939, 7), -5]);
  discontent(stay, 8);
  votersLost(stay, 2);
  const leave = roll(june('spare'), 'concede:1939:2', 0);
  show(leave);
  assert.deepEqual(options(leave), ['leave', 'stay']);
  choose(leave, 'leave');
  assert.ok(page(leave).includes('Rząd oddaje Pomorze. Ministrowie PPS składają dymisję i partia przechodzi do opozycji.'));
  leave.Q.time = T(1939, 7);
  assert.equal(PolishForeign.landDue(leave.Q, 'pomerania_ceded'), true);
  assert.equal(PolishForeign.pomeraniaDue(roll(june('member'), 'concede:1939:2', 0.5).Q), false, 'no card when the cabinet refuses');
});

test('2.31, czerwiec: the settlement — the cabinet that gave up Gdańsk rolls, its successors and an unanswered premier refuse', () => {
  const end = (cabinet, value, change = () => {}) => {
    const c = roll(quietRest(june(cabinet, {pps: null, shift: 0}), ['pomerania_demand']), 'concede:1939:2', value);
    change(c);
    settle(c);
    return [c.F.berlin, c.F.concession.active, c.F.notes.includes('pomerania_refused'), delta(c, 'west')];
  };
  assert.deepEqual(end('out', 0.49), [2, true, false, -15]);
  assert.deepEqual(end('out', 0.5), [1, false, true, 10]);
  assert.deepEqual(end('out', 0, c => { c.F.concession.by = 'another'; }), [1, false, true, 10], 'a successor');
  assert.deepEqual(end('sanacja', 0, c => { c.F.concession.by = 'another'; }), [1, false, true, 10], 'the sanacja as a successor');
  const ours = quietRest(june(), ['pomerania_demand']);
  settle(ours);
  assert.deepEqual([ours.F.berlin, ours.F.concession.active, ours.F.army_shift, ACHIEVEMENT(ours)], [1, false, -10, false]);
  const never = quietRest(game('pomerania_demand', {cabinet: 'out'}), ['pomerania_demand']);
  settle(never);
  assert.deepEqual([never.F.done.pomerania_demand.choice, never.F.notes, never.F.berlin || 0], ['none', [], 0], 'without Gdańsk nothing');
  PolishRules.setLanguage('pl');
  const news = quietRest(june('out', {pps: null, shift: 0}), ['pomerania_demand']);
  roll(news, 'concede:1939:2', 0.9);
  settle(news);
  news.Q.time += 1;
  assert.ok(String(PolishForeign.notice(news.Q)).includes('Hitler zażądał całego Pomorza. Rząd odmówił, a Hitler zerwał umowę podpisaną zimą.'));
});

// ---- July, the generals, the epilogue ---------------------------------------------------------------------------------------------------------------------------

test('2.31, lipiec: the card of Pomerania', () => {
  const c = show(giving('out', 2));
  assert.ok(page(c).includes('Hitler zażądał całego Pomorza i rząd ponownie ustąpił: Polska traci Gdynię i dostęp do morza. W oświadczeniu rząd stwierdza, że odmowa oznaczałaby wojnę, której Polska nie mogłaby wygrać. Jest to ostatnia chwila, w której można ten rząd powstrzymać.'));
  assert.deepEqual(options(c), ['strike', 'protest', 'accept']);
  assert.equal(tidy(flat(find(c, 'strike').title)), 'Ogłoś strajk powszechny w obronie Pomorza');
  choose(c, 'protest');
  assert.ok(page(c).includes('PPS protestuje na wiecach i w prasie przeciw oddaniu Pomorza. Rząd pozostaje u władzy.'));
  const august = giving('out', 2); august.Q.time = T(1939, 8);
  assert.equal(PolishForeign.landDue(august.Q, 'pomerania_ceded'), true);
  assert.equal(PolishForeign.landDue(august.Q, 'gdansk_ceded'), false);
  assert.equal(PolishForeign.landDue(giving('pps', 2).Q, 'pomerania_ceded'), false);
});

test('2.31 (U2A): the army remembers the concessions, and the plot is certain after Pomerania', () => {
  const c = ceded(game('hitler_demands', {cabinet: 'pps', when: [1939, 7]}), 2, 'premier'), r = PolishSecurity.armyRelation(c.S);
  c.F.army_shift = -50;
  close(PolishSecurity.armyRelation(c.S), Math.max(0, r - 50));
  c.F.plot_due = T(1939, 7);
  assert.equal(PolishSecurity.armyCoupCase(c.Q), 'ours');
  PolishRules.setLanguage('pl');
  PolishSecurity.armyWarningView(c.Q);
  assert.equal(c.Q.pl_c4w4_intro, 'Wojskowi skupieni wokół generalnego inspektora sił zbrojnych szykują zamach. Uważają, że rząd, który oddał Niemcom Gdańsk i Pomorze, utracił prawo do kierowania państwem.');
  c.F.berlin = 1;
  PolishSecurity.armyWarningView(c.Q);
  assert.match(c.Q.pl_c4w4_intro, /rząd, który oddał Niemcom Gdańsk, utracił prawo do kierowania państwem\.$/);
  // The warning in July, the coup in August.
  assert.equal(PolishSecurity.armyWarningDue(c.Q), true);
  PolishSecurity.armyWarningDone(c.Q);
  c.Q.time = T(1939, 8);
  assert.equal(PolishSecurity.armyCoupDue(c.Q), true, 'the coup comes in August 1939');
  const before = ceded(game('hitler_demands', {cabinet: 'pps', when: [1939, 6]}), 2, 'premier');
  Object.assign(before.F, {army_shift: -50, plot_due: T(1939, 7)});
  before.S.rng.rolls['chapter_four:army_coup:t' + T(1939, 6)] = 0.999;
  assert.notEqual(PolishSecurity.armyCoupCase(before.Q), 'ours', 'not before its month');
  // Without a concession July 1939 is outside the window of the plot by chance.
  const calm = game('hitler_demands', {cabinet: 'pps', when: [1939, 7]});
  calm.S.rng.rolls['chapter_four:army_coup:t' + T(1939, 7)] = 0;
  assert.notEqual(PolishSecurity.armyCoupCase(calm.Q), 'ours');
});

test('2.31, epilog: the cabinet that gave up Pomerania still governs — four paragraphs without a war; otherwise one sentence more', () => {
  const view = (step, active = true) => {
    const c = game('hitler_demands', {cabinet: 'out', when: [1939, 8]});
    if (step) { ceded(c, step); c.F.concession.active = active; }
    PolishRules.setLanguage('pl');
    const regime = PolishSecurity.septemberView(c.Q);
    return {regime, c, text: [c.Q.pl_epi_1, c.Q.pl_epi_2, c.Q.pl_epi_3, c.Q.pl_epi_4]};
  };
  const end = view(2);
  assert.deepEqual([end.regime, end.c.Q.pl_epi_date, end.c.Q.pl_epi_allies], ['concessions', 'Wrzesień 1939', '']);
  assert.deepEqual(end.text, ['Niemcy stawiają Polsce ostatnie żądanie: rząd ma ustąpić, a jego miejsce zajmie gabinet uzgodniony z Berlinem. Odmowa oznacza wkroczenie niemieckich wojsk. Polska, pozbawiona Gdańska i Pomorza, nie ma już sojuszników, którzy udzieliliby jej pomocy.',
    'Rząd podaje się do dymisji. Skład nowego gabinetu zostaje ustalony z niemiecką ambasadą, a jego pierwszą decyzją jest zgoda na przemarsz niemieckich wojsk przez Polskę.',
    'Wojna nie wybucha. Policja zamyka lokale PPS i związków zawodowych, a „Robotnik” ukazuje się po raz ostatni.',
    'Partia wraca do konspiracji, którą jej starsi działacze pamiętają z czasów caratu.']);
  const plain = view(0), one = view(1, false), two = view(2, false), still = view(1);
  assert.equal(one.text[0], plain.text[0] + ' Gdańsk, oddany im zimą, od miesięcy służy im za bazę.');
  assert.equal(two.text[0], plain.text[0] + ' Uderzają także z Pomorza, które Polska oddała im latem.');
  assert.equal(still.text[0], one.text[0], 'only Pomerania brings the end without a war');
  assert.deepEqual([one.regime, two.regime], [plain.regime, plain.regime]);
  // During a civil war the usual epilogue of the war holds, with the sentence on Pomerania, and the game still ends as in September 1939.
  const war = game('hitler_demands', {cabinet: 'out', when: [1939, 8]});
  ceded(war, 2);
  war.S.chapter_three.revolution = {status: 'war'};
  PolishRules.setLanguage('pl');
  assert.equal(PolishSecurity.concessionsEnd(war.S), false);
  assert.equal(PolishSecurity.septemberView(war.Q), plain.regime);
  assert.ok(war.Q.pl_epi_1.startsWith('Wojna domowa jeszcze trwa') && war.Q.pl_epi_1.endsWith(' Uderzają także z Pomorza, które Polska oddała im latem.'), war.Q.pl_epi_1);
  assert.equal(PolishSecurity.concessionsEnd(end.c.S), true);
  // On the page itself.
  const c = end.c;
  c.Q.time = T(1939, 9);
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  c.engine.goToScene('polish_chapter_four');
  for (const p of end.text) assert.ok(page(c).includes(tidy(p)), p);
});

test('2.31: an old save without the new fields, the registration of the events and the answers of the bots', () => {
  const c = quietRest(game('hitler_demands', {cabinet: 'out', when: [1939, 7]}));
  for (const key of ['concession', 'concede', 'concede2', 'army_shift', 'plot_due', 'guarantee']) delete c.F[key];
  delete c.F.berlin;
  assert.equal(PolishSecurity.conceding(c.S), false);
  assert.deepEqual([PolishForeign.landDue(c.Q, 'pomerania_ceded'), PolishForeign.pomeraniaDue(c.Q)], [false, false]);
  const west = c.F.west;
  settle(c);
  assert.equal(c.F.west, west, 'no second guarantee');
  for (const id of ['gdansk_ceded', 'pomerania_demand', 'pomerania_ceded']) assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  for (const line of ["polish_event_hitler_demands: ['secret', 'keep', 'demand', 'leave']", "polish_event_gdansk_ceded: ['protest']", "polish_event_pomerania_demand: ['refuse', 'demand', 'leave']", "polish_event_pomerania_ceded: ['protest']"]) assert.ok(source.includes(line), line);
  assert.ok(H.P, 'the bots load');
});

// Real months: the chapter played by the engine from `c` until `stop` or the end of the game; returns the scenes met with the month.
function play(c, order, stop = () => false) {
  for (let t = T(1935, 6); t <= T(1939, 8); t += 1) c.S.rng.rolls['national_plot:t' + t] = 0.999; // 2.46: the stronger nationalists stay out of the walk
  const log = console.log, Q = c.Q, met = [];
  console.log = () => {};
  // The start of the chapter carries the election of 1936; here the next one falls after the end of the game.
  Object.assign(Q.S.parliament.next_election, {time: T(1940, 3), vote_date: '1940-03-10'});
  Object.assign(Q, {next_election_time: T(1940, 3), next_election_year: 1940, next_election_month: 3});
  try {
    c.engine.goToScene('main');
    for (let steps = 0; steps < 20000 && Q.S.chapter.status !== 'ended' && !stop(c); steps += 1) {
      const sid = c.engine.state.sceneId;
      if (sid === 'main') {
        assert.ok(H.runPath(c.engine, H.P.work('press')) || H.runPath(c.engine, H.P.organize()));
        continue;
      }
      if (/^polish_(event|cabinet)_[a-z0-9_]+$/.test(sid)) met.push(H.ym(Q.time) + ' ' + sid.replace('polish_event_', ''));
      const open = (c.engine.getCurrentChoices() || []).map((x, i) => ({id: local(x.id), i, ok: x.canChoose !== false})).filter(x => x.ok);
      assert.ok(open.length, 'a dead end in ' + sid);
      const best = order.map(id => open.find(x => x.id === id)).find(Boolean) || open[open.length - 1];
      c.engine.choose(best.i);
    }
  } finally { console.log = log; }
  return met;
}
test('2.31: January to the epilogue played month by month — a cabinet without PPS gives up Gdańsk and Pomerania', () => {
  const c = roll(willing(game('hitler_demands', {cabinet: 'out'})), 'concede:1939:2', 0), id = c.S.cabinet.id;
  const met = play(c, ['protest', 'opposition', 'own', 'refuse', 'reject', 'seen', 'nothing', 'run']), F = c.S.foreign;
  assert.equal(c.S.chapter.status, 'ended', met.join());
  assert.ok(met.includes('1939-02 gdansk_ceded') && met.includes('1939-07 pomerania_ceded'), met.join());
  assert.ok(!met.some(x => /hitler_|last_days|pomerania_demand|rod/.test(x)), met.join());
  assert.deepEqual([F.berlin, F.concession.active, F.concession.by, c.S.cabinet.id, F.guarantee || null], [2, true, id, id, null]);
  assert.equal(PolishSecurity.septemberView(c.Q), 'concessions');
  // The achievements of September 1939 are not earned in this ending: PPS is no longer a legal party, and the cabinet is replaced.
  const earned = id => PolishTopbar.ACHIEVEMENTS.find(x => x.id === id).test(c.Q, c.S);
  assert.deepEqual(['september', 'elected_government', 'premier_september'].map(earned), [false, false, false]);
  F.concession.active = false;
  assert.equal(earned('september'), true, 'after concessions that were stopped the game ends as usual');
});

test('2.31: nothing is decided before January 1939, whoever asks', () => {
  const c = willing(game('hitler_demands', {cabinet: 'out', when: [1938, 12]}));
  assert.equal(PolishForeign.intendsToConcede(c.Q), false);
  assert.equal(c.S.foreign.concede || null, null, 'no roll is recorded before the month of the demands');
  c.Q.time = T(1939, 1);
  assert.equal(PolishForeign.intendsToConcede(c.Q), true);
  assert.equal(c.S.foreign.concede.hit, true);
});

test('2.31: our premier gives up Gdańsk and Pomerania — the warning of July and the coup of August through the engine', () => {
  // The cards open on entering a month, so the game starts in the month before.
  const c = game('hitler_demands', {cabinet: 'pps_alone', when: [1938, 12]});
  c.S.parliament.clubs.forEach(k => { if (k.id === 'pps') k.seats = 260; });
  // The plot by chance stays away; only the certain one is tested.
  for (let t = T(1939, 1); t <= T(1939, 6); t += 1) c.S.rng.rolls['chapter_four:army_coup:t' + t] = 0.999;
  const met = play(c, ['accept', 'cede', 'opposition', 'own', 'seen', 'nothing', 'run'], x => /army_coup$/.test(x.engine.state.sceneId));
  assert.ok(met.includes('1939-01 hitler_demands') && met.includes('1939-06 pomerania_demand') && met.includes('1939-07 c4_army_warning'), met.join());
  assert.deepEqual([H.ym(c.Q.time), c.engine.state.sceneId, c.S.foreign.berlin], ['1939-08', 'polish_event_c4_army_coup', 2], met.join());
});

test('2.31: after a won strike the formation of a cabinet follows, also after the Military Government', () => {
  for (const cabinet of ['out', 'military']) {
    const c = strikeRoll(ceded(game('gdansk_ceded', {cabinet, when: [1939, 1]}), 1), 1, 0), old = c.S.cabinet.id;
    const met = play(c, ['strike', 'opposition', 'own', 'refuse', 'seen', 'nothing', 'run'], x => x.engine.state.sceneId === 'polish_cabinet_formation');
    assert.deepEqual([c.engine.state.sceneId, H.ym(c.Q.time)], ['polish_cabinet_formation', '1939-02'], cabinet + ' ' + met.join());
    assert.ok(options(c).length > 0);
    assert.deepEqual([c.S.foreign.concession.active, c.S.foreign.concession.ended.how, c.S.foreign.concession.by], [false, 'strike', old]);
    assert.ok(!c.S.cabinet || c.S.cabinet.status !== 'active');
  }
});
