'use strict';

// Z — 2.32 (stage 6b of foreign policy, alternate history): the alliance of the authoritarian right with Hitler. In January 1939 a cabinet of the right that
// governs in an authoritarian way may sign the pact; PPS answers it with the declaration of the opposition (February), the general strike (March) and the
// officers against the pact (June, their coup in July). With it the laws against the Jews (May 1938 or April 1939), the news, the epilogue and the achievements.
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
const AT = {pact: [1939, 2], pact_strike: [1939, 3], pact_officers: [1939, 6], pact_coup: [1939, 7], c4_jewish_laws: [1938, 5]};
// `cabinet`: 'harsh' (the right with the Christian Democrats after its own electoral law), 'wide' (the same with every party), 'mild' (the right that does not
// govern in an authoritarian way), 'national' (after the nationalist coup), 'piast' (an authoritarian right under PSL „Piast”), 'sanacja', 'pps', 'military'.
const SEATS = {bbwr: 40, pps: 100, psl_wyzwolenie: 60, psl_piast: 60, npr: 30, pschd: 30, zln: 100, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
const KINDS = {
  harsh: {party: 'zln', pm: 'national', partners: ['zln', 'pschd'], law: true},
  wide: {party: 'zln', pm: 'national', partners: ['zln', 'pschd', 'psl_piast', 'psl_wyzwolenie', 'npr'], law: true},
  mild: {party: 'zln', pm: 'national', partners: ['zln', 'pschd']},
  alone: {party: 'zln', pm: 'national', partners: ['zln'], law: true},
  national: {party: 'zln', pm: 'national', partners: ['zln'], imposed: 'national_coup'},
  piast: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast', 'zln', 'pschd'], law: true},
  sanacja: {party: null, pm: 'slawek', partners: [], sanacja: true},
  military: {party: null, pm: 'army_coup', partners: [], sanacja: true, imposed: 'army_coup'},
  pps: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr']},
};
function game(id, {cabinet = 'harsh', lang = 'pl', foreign = {}, when = AT[id] || [1939, 1]} = {}) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S, K = KINDS[cabinet];
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  S.chapter_four.opening_seen = Q.time;
  S.chapter_three.right_precedents = [];
  S.chapter_three.peasants = null;
  S.chapter_four.labour_party = null;
  Q.time = T(when[0], when[1]);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  Object.assign(S.cabinet, {status: 'active', party: K.party, pm: K.pm, pms_name: null, pps_mode: K.mode || 'opposition', partner_ids: K.partners.slice(), supporter_ids: [],
    sanacja: !!K.sanacja, imposed: K.imposed || null, agreement_ids: [], pps_threat_discounted: false, dismissal_motion: null, majority: true});
  if (K.law) S.chapter_four.right_law = {choice: 'protest', won: false};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50, jewish_rep: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  S.actors.pps.credibility = 50;
  S.actors.bund.trust = 50;
  S.politics.violence = 15;
  S.politics.democracy = 40;
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), {west: 35, army: 36}, foreign);
  // A fresh state takes the course of the months behind it; the event under test is still open in the second month of its window.
  delete S.foreign.done[id];
  const c = {engine, Q, S, F: S.foreign, id, rel: S.actors.relations};
  c.start = snapshot(c);
  return c;
}
// The pact signed in January by the cabinet that governs; the card of February answered in its month (`done`).
function allied(c, {done = true, front = null, plot = null} = {}) {
  Object.assign(c.F, {berlin: 1, demands: 'accepted', demands_ours: false, pact_front: front, pact_plot: plot, guarantee: null,
    concession: {by: c.S.cabinet.id, pps: null, t1: T(1939, 1), t2: null, active: true, ended: null, pact: true}});
  if (done) c.F.done.pact = {t: T(1939, 2), choice: 'club'};
  else delete c.F.done.pact;
  c.start = snapshot(c);
  return c;
}
const pact = (id, options = {}, more = {}) => allied(game(id, options), Object.assign({done: id !== 'pact'}, more));
const votes = S => S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.pps || 0), 0) / S.society.cells.reduce((n, c) => n + c.mass, 0);
function snapshot(c) {
  const S = c.S, U = S.unions || {};
  return {democracy: S.politics.democracy, bund: S.actors.bund.trust, west: c.F.west, army: c.F.army, right: PolishPolitics.rightState(S).mobilisation, credibility: S.actors.pps.credibility, cash: S.party_orgs.cash,
    factions: Object.fromEntries(Object.entries(S.actors.pps.factions).map(([id, f]) => [id, f.dissent])), votes: votes(S),
    reach: Object.fromEntries(Object.entries(U).map(([id, u]) => [id, u.reach])), trust: Object.fromEntries(Object.entries(U).map(([id, u]) => [id, u.trust])), rel: Object.assign({}, S.actors.relations)};
}
const delta = (c, key) => { const now = snapshot(c); return Math.round((now[key] - c.start[key]) * 100) / 100; };
const relation = (c, id) => c.S.actors.relations[id] - c.start.rel[id];
const mood = (c, id) => c.S.actors.pps.factions[id].dissent - c.start.factions[id];
const everyUnion = (c, key, value) => { const now = snapshot(c); for (const id of Object.keys(now[key])) close(now[key][id], Math.max(0, Math.min(100, c.start[key][id] + value)), id + ' ' + key); };
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls[key] = value; return c; };
const willing = c => roll(c, 'foreign:ally:1939', 0);
const quietRest = (c, keep = []) => { for (const s of PolishForeign.HISTORICAL_COURSE) if (!keep.includes(s.event) && !c.F.done[s.event]) c.F.done[s.event] = {choice: 'none'}; return c; };
const earned = (c, id) => PolishTopbar.ACHIEVEMENTS.find(a => a.id === id).test(c.Q, c.S);
const title = (c, id) => tidy(flat(find(c, id).title));
const noLeft = c => { c.S.actors.pps.factions.lewica.spent = true; return c; };

// ---- The chance and who allies himself -------------------------------------------------------------------------------------------------------------------

test('2.32: the chance of the pact — every term in its direction, inside its bounds', () => {
  const chance = (change = () => {}, cabinet = 'harsh') => { const c = game('ally', {cabinet}); change(c); return PolishForeign.allyChance(c.Q); };
  const X = PolishForeign.ALLY, base = chance(), at = game('ally');
  close(base, 0.5 + (0.3 - PolishSecurity.precedentStrikeChance(at.S)) * 0.5 + (20 - 35) * 0.004 + (30 - 36) * 0.004, 'the formula');
  assert.ok(base > X.min && base < X.max);
  close(chance(c => { c.S.chapter_three.right_precedents.push({id: 'nd_young'}); }) - base, 0.10, 'the young');
  close(chance(() => {}, 'national') - base, 0.10, 'the nationalist coup');
  close(chance(c => { c.S.chapter_three.right_precedents.push({id: 'nd_young'}); }, 'national') - base, 0.10, 'once');
  close(chance(c => { c.F.west = 45; }) - base, -0.04, 'the trust of the West');
  close(chance(c => { c.F.army = 26; }) - base, 0.04, 'a weak army');
  close(chance(c => { c.S.politics.violence = 25; }) - base, -0.04, 'unrest');
  close(chance(c => { c.S.politics.violence = 90; }) - base, -0.10, 'unrest is capped');
  close(chance(c => { c.S.politics.violence = 0; }) - base, 0.06, 'calm streets');
  const unions = (reach, readiness) => c => { for (const u of Object.values(c.S.unions)) Object.assign(u, {reach, readiness}); };
  close(chance(unions(5, 5)) - chance(unions(80, 90)), (0.6 - 0.1) * 0.5, 'our unions');
  assert.equal(chance(c => { unions(0, 0)(c); c.F.west = 0; c.F.army = 0; c.S.politics.violence = 0; c.S.chapter_three.right_precedents.push({id: 'nd_young'}); }), X.max);
  assert.equal(chance(c => { unions(100, 100)(c); c.F.west = 100; c.F.army = 100; c.S.politics.violence = 100; }), X.min);
});

test('2.32: who may ally himself with Hitler; the 2.31 rule of the concessions is unchanged; the decision made once and not before January', () => {
  const may = {harsh: true, wide: true, national: true, piast: true, mild: false, sanacja: false, military: false, pps: false};
  const cede = {harsh: false, wide: false, national: false, piast: false, mild: true, sanacja: false, military: true, pps: false};
  for (const cabinet of Object.keys(may)) {
    const c = willing(game('ally', {cabinet}));
    assert.deepEqual([PolishForeign.alliesWithHitler(c.Q), c.F.ally.hit, c.F.ally.chance > 0, c.F.ally.by], [may[cabinet], may[cabinet], may[cabinet], c.S.cabinet.id], cabinet);
    assert.equal(PolishForeign.mayConcede(c.S), cede[cabinet], cabinet);
  }
  const quiet = willing(game('ally'));
  quiet.S.chapter_three.revolution = {status: 'war'};
  assert.equal(PolishForeign.alliesWithHitler(quiet.Q), false, 'quiet abroad');
  const early = willing(game('ally', {when: [1938, 12]}));
  assert.deepEqual([PolishForeign.alliesWithHitler(early.Q), early.F.ally], [false, null]);
  const c = game('ally'), first = PolishForeign.alliesWithHitler(c.Q), record = JSON.stringify(c.F.ally);
  c.F.west = 0; c.F.army = 0;
  assert.equal(PolishForeign.alliesWithHitler(c.Q), first);
  assert.equal(JSON.stringify(c.F.ally), record);
  c.S.rng.rolls['foreign:ally:1939'] = 0;
  c.S.cabinet.id = 'successor';
  assert.equal(PolishForeign.alliesWithHitler(c.Q), true, 'a new cabinet decides for itself');
});

test('2.32, styczeń: the settlement signs the pact, or follows the course of 2.31', () => {
  const c = willing(quietRest(game('ally'), ['hitler_demands']));
  settle(c);
  assert.deepEqual([c.F.berlin, c.F.demands, c.F.demands_ours, delta(c, 'west'), delta(c, 'democracy'), delta(c, 'credibility'), delta(c, 'right'), c.F.army_shift, c.F.concede], [1, 'accepted', false, -25, -2, 0, 0, 0, null]);
  assert.deepEqual(c.F.concession, {by: c.S.cabinet.id, pps: null, t1: T(1939, 1), t2: null, active: true, ended: null, pact: true});
  close(delta(c, 'votes'), 0);
  const s = c.S.economy.shocks.find(x => x.id === 'foreign_pact:output');
  assert.deepEqual([s.channel, s.value, s.starts_at, s.ends_at], ['output', 0.1, T(1939, 1), T(1939, 7)]);
  assert.deepEqual(c.S.chapter_three.right_precedents.map(p => p.id), ['hitler_pact']);
  assert.equal(PolishForeign.pactActive(c.S), true);
  assert.deepEqual(PolishRules.validateState(c.S), []);
  const not = roll(roll(quietRest(game('ally'), ['hitler_demands']), 'foreign:ally:1939', 0.999), 'foreign:concede:1939', 0);
  settle(not);
  assert.deepEqual([not.F.berlin, not.F.demands, not.F.concession, delta(not, 'west')], [0, 'secret', null, 0]);
  const mild = roll(willing(quietRest(game('ally', {cabinet: 'mild'}), ['hitler_demands'])), 'foreign:concede:1939', 0);
  settle(mild);
  assert.deepEqual([mild.F.berlin, mild.F.concession.pact, delta(mild, 'west')], [1, undefined, -15], 'a concession, not a pact');
  assert.equal('foreign:ally:1939' in quietRest(game('ally', {cabinet: 'mild'})).S.rng.rolls, false);
});

// ---- Card 1 -------------------------------------------------------------------------------------------------------------------------------------------------

test('2.32, luty: when the card „Pakt z Hitlerem” comes, and its page', () => {
  const due = c => PolishForeign.pactDue(c.Q);
  assert.equal(due(pact('pact')), true);
  assert.equal(due(pact('pact', {when: [1939, 3]})), true);
  for (const when of [[1939, 1], [1939, 4]]) assert.equal(due(pact('pact', {when})), false, when.join());
  assert.equal(due(game('pact')), false, 'without the pact');
  const other = pact('pact'); other.F.concession.by = 'another';
  assert.equal(due(other), false);
  const plain = pact('pact'); delete plain.F.concession.pact;
  assert.equal(due(plain), false, 'a concession of 2.31');
  const text = (people, signed) => 'Rząd ogłosił, że Polska przystępuje do paktu antykominternowskiego, czyli do układu Niemiec, Japonii i Włoch skierowanego przeciw Międzynarodówce Komunistycznej i Związkowi Sowieckiemu. Gdańsk zostaje przyłączony do Niemiec, a Niemcy zbudują przez Pomorze autostradę i linię kolejową; w zamian Hitler gwarantuje polską granicę i ' + (signed ? 'przedłuża' : 'podpisuje') + ' umowę o nieagresji na dwadzieścia pięć lat. Francja uznaje swój sojusz z Polską za zerwany. Część dawnych przywódców endecji, dla których głównym wrogiem Polski zawsze były Niemcy, występuje ze stronnictwa i ' + (people ? 'razem z ludowcami ' : '') + 'proponuje nam wspólną odezwę całej opozycji.';
  const c = show(pact('pact'));
  assert.ok(page(c).startsWith('Pakt z Hitlerem ' + text(true, true)), page(c));
  assert.deepEqual(options(c), ['all', 'partners', 'club']);
  const w = pact('pact', {cabinet: 'wide'});
  w.F.done.berlin_declaration = {choice: 'refuse'};
  show(w);
  assert.ok(page(w).startsWith('Pakt z Hitlerem ' + text(false, false)), page(w));
  assert.deepEqual(options(w), ['all', 'club'], 'without partners');
});

test('2.32, luty: the declaration of the whole opposition', () => {
  const c = show(pact('pact'));
  assert.equal(title(c, 'all'), 'Podpisz odezwę całej opozycji, także z narodowcami, którzy wystąpili ze stronnictwa');
  assert.equal(sub(c, 'all'), 'Koszt: 1 jednostka środków. Nasza wiarygodność rośnie (+3), a strajk przeciw paktowi i każda późniejsza próba obalenia rządu będą miały większe szanse. Niezadowolenie Lewicy PPS wzrasta (+4), bo pod odezwą są podpisy endeków, a stosunki z rządzącymi się pogarszają (−5).');
  choose(c, 'all');
  assert.ok(page(c).includes('PPS podpisuje odezwę razem z całą opozycją. Cenzura konfiskuje ją w dniu ogłoszenia, ale jej odpisy krążą po kraju.'));
  assert.deepEqual([delta(c, 'cash'), delta(c, 'credibility'), relation(c, 'zln'), relation(c, 'psl_piast'), c.F.pact_front, c.Q.month_actions], [-1, 3, -5, 0, 'all', 0]);
  close(mood(c, 'lewica'), 4); close(mood(c, 'centrum'), 0);
  assert.equal(PolishForeign.pactDue(c.Q), false, 'once');
  assert.ok(sub(show(noLeft(pact('pact'))), 'all').endsWith('będą miały większe szanse. Stosunki z rządzącymi się pogarszają (−5).'));
  const poor = pact('pact'); poor.S.party_orgs.cash = 0;
  show(poor);
  assert.deepEqual([find(poor, 'all').canChoose, find(poor, 'partners').canChoose], [false, false]);
  assert.notEqual(find(poor, 'club').canChoose, false);
  assert.match(sub(poor, 'all'), /1/);
});

test('2.32, luty: the declaration with the partners alone, and the statement of the club', () => {
  const words = change => { const c = pact('pact', {cabinet: 'alone'}); change(c); return title(show(c), 'partners'); };
  const c = show(pact('pact'));
  assert.equal(title(c, 'partners'), 'Podpisz odezwę tylko z ludowcami i z NPR');
  assert.equal(sub(c, 'partners'), 'Koszt: 1 jednostka środków. Nasza wiarygodność rośnie (+2), stosunki z ludowcami i z NPR się poprawiają (+5), a z rządzącymi się pogarszają (−5).');
  choose(c, 'partners');
  assert.ok(page(c).includes('PPS podpisuje odezwę razem z ludowcami i z NPR. Cenzura konfiskuje ją w dniu ogłoszenia, ale jej odpisy krążą po kraju.'), page(c));
  assert.deepEqual([delta(c, 'cash'), delta(c, 'credibility'), relation(c, 'zln'), relation(c, 'psl_piast'), relation(c, 'psl_wyzwolenie'), relation(c, 'npr'), relation(c, 'pschd'), c.F.pact_front], [-1, 2, -5, 5, 5, 5, 0, null]);
  close(mood(c, 'lewica'), 0);
  assert.equal(words(() => {}), 'Podpisz odezwę tylko z ludowcami, z NPR i z chadecją');
  assert.equal(words(x => { x.S.chapter_four.labour_party = {status: 'sp', t: 0}; }), 'Podpisz odezwę tylko z ludowcami i ze Stronnictwem Pracy');
  assert.equal(words(x => { x.S.cabinet.partner_ids.push('npr', 'pschd'); }), 'Podpisz odezwę tylko z ludowcami');
  // United parties have one relation, so it grows once.
  const united = pact('pact', {cabinet: 'alone'});
  united.S.chapter_three.peasants = {status: 'sl', t: 0};
  united.S.chapter_four.labour_party = {status: 'sp', t: 0};
  answer(united, 'partners');
  assert.deepEqual(['psl_piast', 'psl_wyzwolenie', 'npr', 'pschd'].map(id => relation(united, id)), [5, 5, 5, 5]);
  const k = show(pact('pact'));
  assert.equal(sub(k, 'club'), 'Koszt: 0 jednostek środków. Stosunki z rządzącymi pozostają bez zmian. Niezadowolenie w całej partii wzrasta (+4), a nasza wiarygodność spada (−3).');
  choose(k, 'club');
  assert.ok(page(k).includes('Klub poselski PPS ogłasza oświadczenie przeciw paktowi. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.'));
  assert.deepEqual([delta(k, 'cash'), delta(k, 'credibility'), relation(k, 'zln'), k.F.pact_front], [0, -3, 0, null]);
  for (const id of Object.keys(k.start.factions)) close(mood(k, id), 4, id);
});

// ---- Card 2 -------------------------------------------------------------------------------------------------------------------------------------------------

const strikeRoll = (c, value) => roll(c, 'foreign:strike:c4_pact', value);
test('2.32, marzec: the card „Gdańsk w rękach Niemiec” comes in a later month than the declaration; the chance and the line of the strike', () => {
  const due = c => PolishForeign.pactStrikeDue(c.Q);
  assert.equal(due(pact('pact_strike')), true);
  assert.equal(due(pact('pact_strike', {when: [1939, 4]})), true);
  assert.equal(due(pact('pact_strike', {when: [1939, 5]})), false);
  assert.equal(due(allied(game('pact_strike'), {done: false})), false, 'the declaration is still open');
  const same = pact('pact_strike'); same.F.done.pact.t = same.Q.time;
  assert.equal(due(same), false, 'not in the month of the declaration');
  const base = pact('pact_strike'), front = pact('pact_strike', {}, {front: 'all'}), chance = c => PolishSecurity.landStrikeChance(c.S, 'c4_pact');
  // Z — 2.39 (D4 B): bonus −0.15 and at most 0.55 instead of 0.05 and 0.75.
  close(chance(base), Math.max(0.10, PolishSecurity.precedentStrikeChance(base.S) - 0.15));
  close(chance(front), Math.max(0.10, PolishSecurity.precedentStrikeChance(front.S) - 0.05));
  close(PolishSecurity.landStrikeChance(front.S, 'c4_gdansk'), PolishSecurity.landStrikeChance(base.S, 'c4_gdansk'), 'the other strikes do not change');
  for (const u of Object.values(front.S.unions)) Object.assign(u, {reach: 100, readiness: 100});
  assert.equal(chance(front), 0.55);
  const set = (value) => { const c = pact('pact_strike'); for (const u of Object.values(c.S.unions)) Object.assign(u, {reach: value, readiness: value}); return c; };
  for (const [value, odds] of [[85, 'równe szanse'], [70, 'pewne szanse'], [10, 'małe szanse']]) {
    const c = show(set(value));
    assert.ok(sub(c, 'strike').startsWith('Koszt: 2 jednostki środków. Strajk ma dziś ' + odds + '. Jeśli się utrzyma, rząd poda się do dymisji, a jego następcy wypowiedzą pakt. Jeśli policja go rozbije, związki stracą część członków (−5) i będą nam mniej ufać (−5)'), sub(c, 'strike'));
  }
  // After the declaration of the whole opposition the line names what it gave.
  const declared = pact('pact_strike', {}, {front: 'all'});
  for (const u of Object.values(declared.S.unions)) Object.assign(u, {reach: 70, readiness: 60}); // Z — 2.44: the unions of this save are weaker
  assert.ok(sub(show(declared), 'strike').startsWith('Koszt: 2 jednostki środków. Strajk ma dziś pewne szanse, większe dzięki odezwie całej opozycji. Jeśli się utrzyma,'));
  const c = show(base);
  assert.equal(page(c).split(' Ogłoś')[0].trim(), 'Gdańsk w rękach Niemiec Wojska niemieckie wkraczają do Gdańska, a polscy urzędnicy, celnicy i pocztowcy opuszczają miasto. W wielu miastach dochodzi do demonstracji, a robotnicy w fabrykach domagają się strajku powszechnego.');
  const poor = pact('pact_strike'); poor.S.party_orgs.cash = 1;
  assert.equal(find(show(poor), 'strike').canChoose, false);
});

test('2.32, marzec: the strike holds — the cabinet resigns, the pact ends, the achievement', () => {
  for (const cabinet of ['harsh', 'national']) {
    const c = strikeRoll(pact('pact_strike', {cabinet}), 0), id = c.S.cabinet.id;
    assert.equal(earned(c, 'not_a_step_further'), false);
    answer(c, 'strike');
    assert.ok(page(c).includes('Strajk się utrzymuje i obejmuje cały kraj. Rząd podaje się do dymisji, a pakt z Hitlerem zostaje wypowiedziany. Gdańska nie da się już odzyskać. Związki bardziej nam ufają.'));
    assert.deepEqual([c.F.concession.active, c.F.concession.ended, delta(c, 'cash'), c.F.done.pact_strike.won, earned(c, 'not_a_step_further')], [false, {t: T(1939, 3), how: 'strike'}, -2, true, true], cabinet);
    assert.ok(!c.S.cabinet || c.S.cabinet.id !== id || c.S.cabinet.status !== 'active', cabinet);
    everyUnion(c, 'trust', PolishSecurity.RIGHT_LAW.won_trust);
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
test('2.32, marzec: a broken strike, and the czyn under the relaxed rule', () => {
  const c = strikeRoll(forces(pact('pact_strike'), true), 0.999), S = c.S;
  assert.equal(PolishSecurity.revolutionReady(c.Q, c.Q.time + 1), false, 'the usual rule');
  show(c);
  assert.ok(sub(c, 'strike').includes('i będą nam mniej ufać (−5), a robotnicy mogą chwycić za broń.'));
  c.start = snapshot(c);
  choose(c, 'strike');
  assert.ok(page(c).includes('Strajk się załamuje. Policja aresztuje przywódców strajku, związki tracą część członków, a rząd pozostaje u władzy.'));
  assert.deepEqual([c.F.concession.active, earned(c, 'not_a_step_further')], [true, false]);
  everyUnion(c, 'reach', -5); everyUnion(c, 'trust', -5);
  assert.deepEqual(S.chapter_three.rev_pending, {from: T(1939, 4), strike_id: 'c4_pact', key: 'revolution:c4_pact'});
  c.Q.time += 1;
  for (const id of ['psl_piast', 'psl_wyzwolenie', 'kpp']) c.rel[id] = 5;
  assert.equal(PolishSecurity.revolutionOfferDue(c.Q), true);
  PolishSecurity.revolutionOfferView(c.Q);
  assert.ok(c.Q.pl_rv_intro.includes('Policja rozbiła nasz strajk przeciw paktowi z Hitlerem, a robotnicy są wzburzeni. Wielu z nich uważa, że sam strajk nie wystarczy i że czas obalić rząd, który sprzymierzył się z Hitlerem; Milicja jest gotowa do walki. Ludowcy i część oficerów stoją po naszej stronie, więc mamy większe szanse.'), c.Q.pl_rv_intro);
  assert.doesNotMatch(c.Q.pl_rv_alone_line, /bez komunistów i ludowców/);
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  const W = S.chapter_three.revolution;
  assert.deepEqual([W.ludowcy, W.alliance, W.officers], [true, true, true]);
  const weak = strikeRoll(forces(pact('pact_strike'), false), 0.999);
  assert.ok(!sub(show(weak), 'strike').includes('chwycić za broń'));
  choose(weak, 'strike');
  assert.equal(weak.S.chapter_three.rev_pending || null, null);
});

test('2.32, marzec: no strike, by the factions still in the party; the strike breaks the pact with the Lewiatan', () => {
  const line = spent => { const c = pact('pact_strike'); for (const id of spent) c.S.actors.pps.factions[id].spent = true; return sub(show(c), 'refuse'); };
  const start = 'Koszt: 0 jednostek środków. Związki zachowują siły, a rząd pozostaje u władzy.';
  assert.equal(line([]), start + ' Niezadowolenie Lewicy PPS i związkowców wzrasta (+4).');
  assert.equal(line(['zwiazkowcy']), start + ' Niezadowolenie Lewicy PPS wzrasta (+4).');
  assert.equal(line(['lewica']), start + ' Niezadowolenie związkowców wzrasta (+4).');
  assert.equal(line(['lewica', 'zwiazkowcy']), start);
  const c = answer(pact('pact_strike'), 'refuse');
  assert.ok(page(c).includes('PPS nie ogłasza strajku. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.'));
  close(mood(c, 'lewica'), 4); close(mood(c, 'zwiazkowcy'), 4); close(mood(c, 'centrum'), 0);
  assert.deepEqual([delta(c, 'cash'), c.F.concession.active], [0, true]);
  for (const [choice, status] of [['strike', 'broken'], ['refuse', 'active']]) {
    const p = strikeRoll(pact('pact_strike'), 0.999);
    p.S.chapter_three.pact = {status: 'active', t: p.Q.time, offers: 1};
    p.S.chapter_three.revolution = null;
    assert.ok(sub(show(p), 'strike').endsWith(' Lewiatan zerwie z nami pakt.'));
    choose(p, choice);
    PolishSecurity.pactSettle(p.Q, p.Q.time);
    assert.equal(p.S.chapter_three.pact.status, status, choice);
  }
});

// ---- What the pact closes and what it does not inherit ----------------------------------------------------------------------------------------------------------

test('2.32: neither the cards of the concessions nor the demand of June follow the pact, active or ended', () => {
  for (const active of [true, false]) {
    for (const month of [2, 3, 7, 8]) {
      const c = pact('pact', {when: [1939, month]});
      c.F.concession.active = active;
      assert.deepEqual([PolishForeign.landDue(c.Q, 'gdansk_ceded'), PolishForeign.landDue(c.Q, 'pomerania_ceded')], [false, false]);
    }
    for (const cabinet of ['harsh', 'pps']) {
      const c = roll(quietRest(pact('pact', {cabinet, when: [1939, 6]}), ['pomerania_demand']), 'foreign:concede:1939:2', 0);
      delete c.F.done.pomerania_demand;
      c.F.concession.active = active;
      assert.equal(PolishForeign.pomeraniaDue(c.Q), false, cabinet);
      settle(c);
      assert.deepEqual([c.F.berlin, c.F.done.pomerania_demand.choice, c.F.notes.includes('pomerania_refused'), c.F.concede2], [1, 'none', false, null], cabinet + ' ' + active);
    }
  }
});

test('2.32: the pact closes the guarantee, the page of May, the last days of peace and the Government of National Defence; the end of the pact brings the news and the guarantee', () => {
  for (const month of [3, 4, 5, 8]) {
    const c = pact('pact', {when: [1939, month]});
    for (const id of ['hitler_breaks', 'last_days']) delete c.F.done[id];
    assert.deepEqual([PolishForeign.breaksDue(c.Q), PolishForeign.lastDue(c.Q), PolishSecurity.rod4Due(c.Q), PolishSecurity.rodOursDue(c.Q)], [false, false, false, false], String(month));
  }
  const c = quietRest(pact('pact', {when: [1939, 3]}));
  delete c.F.done.spring_1939;
  settle(c);
  assert.deepEqual([delta(c, 'west'), delta(c, 'army'), c.F.notes, c.F.guarantee], [0, 0, ['prague_taken'], null]);
  c.Q.time = T(1939, 4);
  c.S.cabinet.id = 'successor';
  settle(c);
  assert.deepEqual([c.F.concession.ended, c.F.concession.denounced, delta(c, 'west'), delta(c, 'army'), c.F.notes], [{t: T(1939, 4), how: 'fell'}, true, 10, 5, ['pact_denounced', 'guarantee', 'air_loan']]);
  c.Q.time = T(1939, 5);
  assert.ok(PolishForeign.notice(c.Q).startsWith('Pakt z Hitlerem został wypowiedziany. Hitler zerwał umowę o nieagresji i grozi Polsce wojną. Anglia'));
  settle(c);
  c.Q.time = T(1939, 6);
  assert.deepEqual([delta(c, 'west'), c.F.notes_t === T(1939, 5) && c.F.notes.includes('pact_denounced'), PolishForeign.notice(c.Q).includes('wypowiedziany')], [10, false, false], 'once');
  const last = pact('pact', {when: [1939, 8]}); last.F.concession.active = false; delete last.F.done.last_days;
  assert.equal(PolishForeign.lastDue(last.Q), true, 'after the pact');
});

// ---- The laws against the Jews ------------------------------------------------------------------------------------------------------------------------------------

const lawsRoll = (c, value) => roll(c, 'chapter_four:jewish_laws', value);
const lawsDue = c => PolishSecurity.jewishLawsDue(c.Q);
// The settlement of the month `t`.
const passes = (c, y, m) => PolishSecurity.chapterFourLate(c.Q, T(y, m) + 1);
test('2.32 „Ustawy przeciw Żydom”: when the card comes', () => {
  for (const month of [5, 6]) for (const [value, due] of [[0.49, true], [0.5, false]]) assert.equal(lawsDue(lawsRoll(game('c4_jewish_laws', {when: [1938, month]}), value)), due, month + ' ' + value);
  for (const when of [[1938, 4], [1938, 7], [1939, 3], [1939, 6]]) assert.equal(lawsDue(lawsRoll(game('c4_jewish_laws', {when}), 0)), false, when.join());
  assert.equal(lawsDue(lawsRoll(game('c4_jewish_laws', {cabinet: 'mild'}), 0)), true, 'also the milder national democrats');
  for (const cabinet of ['piast', 'sanacja', 'military', 'pps']) {
    for (const when of [[1938, 5], [1939, 4]]) {
      const c = lawsRoll(game('c4_jewish_laws', {cabinet, when}), 0);
      if (cabinet === 'piast') allied(c);
      assert.equal(lawsDue(c), false, cabinet);
    }
    const fresh = game('c4_jewish_laws', {cabinet});
    lawsDue(fresh);
    assert.equal('chapter_four:jewish_laws' in fresh.S.rng.rolls, false, 'no roll');
  }
  // April 1939: the pact makes it certain; without it the roll, when the national democrats did not lead in May 1938.
  const april = (value, change = () => {}) => { const c = lawsRoll(game('c4_jewish_laws', {when: [1939, 4]}), value); change(c); return lawsDue(c); };
  const led = c => { passes(c, 1938, 5); assert.equal(c.S.chapter_four.jewish_laws_1938, true); };
  assert.deepEqual([april(0.999, allied), april(0.999, c => { allied(c); led(c); }), april(0.49), april(0.5), april(0, led)], [true, true, true, false, false]);
  const others = game('c4_jewish_laws', {cabinet: 'sanacja'});
  passes(others, 1938, 5);
  assert.equal(others.S.chapter_four.jewish_laws_1938, undefined);
  const june = game('c4_jewish_laws', {when: [1938, 6]});
  passes(june, 1938, 6);
  assert.equal(june.S.chapter_four.jewish_laws_1938, undefined, 'only the settlement of May');
});

const LAW = ' Żydzi tracą prawo do pracy w urzędach, sądach i szkołach, a związki zawodowe i stowarzyszenia mają obowiązek wykluczyć ich ze swoich szeregów. Bojówki pilnują bojkotu żydowskich sklepów, a policja nie interweniuje.';
const jews = S => { const cells = S.society.cells.filter(c => c.identity_id === 'jewish' && c.class_id === 'workers'); return cells.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / cells.reduce((n, c) => n + c.mass, 0); };
test('2.32 „Ustawy przeciw Żydom”: the refusal', () => {
  const c = lawsRoll(game('c4_jewish_laws'), 0);
  c.S.actors.pps.strategy.jewish_cooperation = 'none';
  show(c);
  assert.ok(page(c).startsWith('Ustawy przeciw Żydom Rząd narodowców przeprowadza ustawy przeciw Żydom.' + LAW), page(c));
  assert.deepEqual(options(c), ['refuse', 'comply']);
  assert.equal(sub(c, 'refuse'), 'Koszt: 1 jednostka środków. Związki jawnie łamią ustawę. Bund (+10) i posłowie żydowscy (+3) wyraźnie bardziej nam ufają, niezadowolenie Lewicy PPS spada (−3), a nasza wiarygodność rośnie (+3). Rząd nakłada grzywny i zamyka część lokali związkowych, więc związki tracą część członków (−3), a wzburzenie prawicy wzrasta (+3).');
  const before = jews(c.S);
  choose(c, 'refuse');
  assert.ok(page(c).includes('Związki klasowe ogłaszają, że nie wykluczą żadnego członka z powodu pochodzenia. Rząd nakłada na nie grzywny i zamyka część lokali, ale żydowscy robotnicy pozostają w ich szeregach.'));
  assert.deepEqual([delta(c, 'cash'), delta(c, 'bund'), relation(c, 'jewish_rep'), delta(c, 'credibility'), delta(c, 'right'), delta(c, 'democracy')], [-1, 10, 3, 3, 3, -2]);
  close(mood(c, 'lewica'), -3);
  everyUnion(c, 'reach', -3);
  assert.ok(jews(c.S) > before, 'the Jewish workers');
  assert.equal(lawsDue(c), false, 'once');
  const poor = lawsRoll(game('c4_jewish_laws'), 0); poor.S.party_orgs.cash = 0;
  assert.equal(find(show(poor), 'refuse').canChoose, false);
  const none = show(noLeft(lawsRoll(game('c4_jewish_laws'), 0)));
  assert.ok(sub(none, 'refuse').includes('wyraźnie bardziej nam ufają, a nasza wiarygodność rośnie (+3).'));
  assert.ok(sub(none, 'comply').startsWith('Koszt: 0 jednostek środków. Związki unikają kar. Bund (−10)'));
});

test('2.32 „Ustawy przeciw Żydom”: the protest, the law of the pact and its tightening in April 1939', () => {
  const c = show(allied(game('c4_jewish_laws', {when: [1939, 4]})));
  assert.ok(page(c).startsWith('Ustawy przeciw Żydom Rząd wprowadza ustawy przeciw Żydom wzorowane na niemieckich.' + LAW), page(c));
  assert.equal(sub(c, 'comply'), 'Koszt: 0 jednostek środków. Związki unikają kar. Niezadowolenie Lewicy PPS wzrasta (+5), Bund (−10) i posłowie żydowscy (−5) wyraźnie mniej nam ufają, a żydowscy robotnicy odchodzą ze związków (−2) i przestają głosować na PPS.');
  const before = jews(c.S);
  choose(c, 'comply');
  assert.ok(page(c).includes('PPS ogłasza protest, a związki wykonują ustawę. Żydowscy robotnicy odchodzą z ich szeregów.'));
  assert.deepEqual([delta(c, 'cash'), delta(c, 'bund'), relation(c, 'jewish_rep'), delta(c, 'credibility'), delta(c, 'right'), delta(c, 'democracy')], [0, -10, -5, 0, 0, -2]);
  close(mood(c, 'lewica'), 5);
  everyUnion(c, 'reach', -2);
  assert.ok(jews(c.S) < before, 'the Jewish workers');
  const news = x => (x.S.chapter_three.notices || []).filter(n => /na wzór niemiecki/.test(n.text[1]));
  passes(c, 1939, 4);
  assert.deepEqual([news(c).length, delta(c, 'democracy')], [0, -2], 'the card of 1939 is not tightened again');
  // The laws of 1938 meet the pact.
  const old = card => { const x = game('c4_jewish_laws', {when: [1939, 4]}); x.S.chapter_four.cards = Object.assign({}, x.S.chapter_four.cards, {jewish_laws: {choice: 'comply', t: T(1938, 5)}}); return card ? allied(x) : x; };
  const met = old(true);
  assert.equal(lawsDue(met), false, 'no second card');
  passes(met, 1939, 3);
  assert.equal(news(met).length, 0);
  passes(met, 1939, 4);
  assert.deepEqual([news(met).map(n => n.text[1]), delta(met, 'democracy')], [['Rząd zaostrza ustawy przeciw Żydom na wzór niemiecki.'], -1]);
  met.Q.time = T(1939, 5);
  assert.ok(PolishSecurity.countryNotice(met.Q).includes('Rząd zaostrza ustawy przeciw Żydom na wzór niemiecki.'));
  const plain = old(false);
  passes(plain, 1939, 4);
  assert.deepEqual([news(plain).length, delta(plain, 'democracy')], [0, 0]);
  // The laws alone do not make the right authoritarian.
  const mild = lawsRoll(game('c4_jewish_laws', {cabinet: 'mild'}), 0);
  mild.S.chapter_four.right_law = null;
  answer(mild, 'comply');
  assert.deepEqual([mild.S.chapter_three.right_precedents.map(p => p.id), PolishSecurity.rightAuthoritarian(mild.S)], [['jewish_laws'], false]);
});

// ---- The officers -----------------------------------------------------------------------------------------------------------------------------------------------

test('2.32, czerwiec: the card „Wojskowi przeciw paktowi”', () => {
  const c = show(pact('pact_officers'));
  assert.ok(page(c).startsWith('Wojskowi przeciw paktowi Grupa wyższych oficerów uznaje pakt z Hitlerem za zdradę i przygotowuje obalenie rządu. Jej wysłannik zwraca się do PPS o pomoc: strajk kolejarzy w dniu przewrotu odciąłby rząd od policji i od bojówek na prowincji. Oficerowie nie obiecują powrotu rządów parlamentarnych. Zapowiadają rząd wojskowych, który wypowie pakt.'), page(c));
  assert.equal(sub(c, 'promise'), 'Koszt: 2 jednostki środków. Przewrót ma wtedy wyraźnie większe szanse. Jeśli się powiedzie, rząd wojskowych wypowie pakt, a wojsko będzie pamiętać o naszej pomocy; rządów parlamentarnych to nie przywróci. Jeśli się nie powiedzie, policja aresztuje przywódców strajku, a związki stracą część członków (−5) i będą nam mniej ufać (−5).');
  assert.equal(sub(c, 'refuse'), 'Koszt: 0 jednostek środków. Wojskowi działają sami i mają mniejsze szanse. Niezadowolenie Lewicy PPS spada (−3). Jeśli przewrót powiedzie się bez nas, wojsko zapamięta naszą odmowę.');
  choose(c, 'promise');
  assert.ok(page(c).includes('PPS obiecuje strajk kolejarzy w dniu przewrotu. Oficerowie wyznaczają termin.'));
  assert.deepEqual([delta(c, 'cash'), c.F.pact_plot], [-2, {t: T(1939, 6), helped: true, resolved: null}]);
  const r = answer(pact('pact_officers'), 'refuse');
  assert.ok(page(r).includes('PPS odmawia pomocy. Oficerowie będą działać sami.'));
  assert.deepEqual([delta(r, 'cash'), r.F.pact_plot], [0, {t: T(1939, 6), helped: false, resolved: null}]);
  close(mood(r, 'lewica'), -3);
  assert.doesNotMatch(sub(show(noLeft(pact('pact_officers'))), 'refuse'), /Lewicy/);
  const poor = pact('pact_officers'); poor.S.party_orgs.cash = 1;
  assert.equal(find(show(poor), 'promise').canChoose, false);
  assert.equal(PolishForeign.officersDue(pact('pact_officers', {when: [1939, 5]}).Q), false);
  assert.equal(PolishForeign.officersDue(game('pact_officers').Q), false);
  // Unanswered: the officers act alone, but only while the pact lasts.
  const silent = quietRest(pact('pact_officers'), ['pact_officers', 'pact_coup']);
  delete silent.F.done.pact_officers; delete silent.F.done.pact_coup;
  settle(silent);
  assert.equal(silent.F.pact_plot, null, 'the second month is still open');
  silent.Q.time = T(1939, 7);
  settle(silent);
  assert.deepEqual([silent.F.pact_plot, silent.F.done.pact_officers.choice], [{t: T(1939, 7), helped: false, resolved: null}, 'none']);
  assert.equal(PolishForeign.coupDue(silent.Q), false);
  silent.Q.time = T(1939, 8);
  assert.equal(PolishForeign.coupDue(silent.Q), true, 'the page of August');
  const never = quietRest(game('pact_officers', {when: [1939, 7]}), ['pact_officers']);
  settle(never);
  assert.equal(never.F.pact_plot, null);
});

const plotted = (helped, options = {}, front = null) => pact('pact_coup', options, {front, plot: {t: T(1939, 6), helped, resolved: null}});
const coupRoll = (c, value) => roll(c, 'foreign:pact_coup', value);
test('2.32, lipiec: the chance of the officers', () => {
  const chance = (helped, front, rail) => { const c = plotted(helped, {}, front); if (rail === null) delete c.S.unions.rail; else Object.assign(c.S.unions.rail, {reach: rail, readiness: rail}); return PolishForeign.plotChance(c.S); };
  assert.deepEqual([chance(false, null, 90), chance(false, 'all', 90), chance(true, null, 30), chance(true, null, 50), chance(true, null, 70), chance(true, null, 100), chance(true, 'all', 100), chance(true, null, 0), chance(true, null, null)],
    [0.30, 0.40, 0.40, 0.475, 0.55, 0.55, 0.65, 0.40, 0.40]);
  const X = PolishForeign.PLOT;
  assert.deepEqual([X.min, X.max], [0.10, 0.80]);
});

test('2.32, lipiec: the page „Przewrót wojskowych” — the officers win', () => {
  for (const [helped, cabinet] of [[true, 'harsh'], [false, 'harsh'], [true, 'national']]) {
    const c = coupRoll(plotted(helped, {cabinet}), 0), old = c.S.cabinet.id, episodes = c.S.politics.violence_episodes.length;
    c.start = snapshot(c);
    const militia = JSON.stringify(c.S.militia), members = c.S.party_orgs.apparatus.member_index;
    show(c);
    assert.ok(page(c).startsWith('Przewrót wojskowych W nocy oddziały wojska zajmują w Warszawie gmachy rządowe, radio i dworce.' + (helped ? ' Na wezwanie PPS kolejarze przerywają pracę, więc rząd nie może ściągnąć posiłków z prowincji.' : '') + ' O świcie ważą się losy rządu.'), page(c));
    assert.deepEqual([options(c), c.F.pact_plot.resolved], [['seen'], null]);
    choose(c, 'seen');
    assert.ok(page(c).includes(helped ? 'Wojskowi opanowują Warszawę w ciągu jednej nocy, a strajk kolejarzy nie pozwala rządowi ściągnąć posiłków. Ministrowie zostają aresztowani, a władzę obejmuje rząd wojskowych, który wypowiada pakt z Hitlerem. Wojsko pamięta o naszej pomocy, ale rządów parlamentarnych nie przywraca.' :
      'Wojskowi opanowują Warszawę i aresztują ministrów. Władzę obejmuje rząd wojskowych, który wypowiada pakt z Hitlerem. Oficerowie pamiętają, że PPS odmówiła im pomocy.'), page(c));
    assert.deepEqual([c.S.cabinet.imposed, c.S.cabinet.id === old, c.F.concession.active, c.F.concession.ended, c.F.army_shift, c.F.pact_plot.resolved, c.F.done.pact_coup.won],
      ['army_coup', false, false, {t: T(1939, 7), how: 'coup'}, helped ? 15 : -10, {t: T(1939, 7), won: true}, true]);
    assert.equal(c.S.politics.violence_episodes.length, episodes + 1);
    assert.equal(c.S.politics.violence_episodes[episodes].value, 5);
    assert.deepEqual([JSON.stringify(c.S.militia), c.S.party_orgs.apparatus.member_index], [militia, members]);
    everyUnion(c, 'reach', 0);
    assert.deepEqual(PolishRules.validateState(c.S), []);
    quietRest(c);
    settle(c);
    assert.ok(c.F.notes.includes('pact_denounced') && c.F.notes.includes('guarantee') && !c.F.notes.includes('pact_coup_won'), c.F.notes.join());
  }
});

test('2.32, lipiec: the officers lose', () => {
  for (const helped of [true, false]) {
    const c = coupRoll(plotted(helped), 0.999), old = c.S.cabinet.id;
    answer(c, 'seen');
    assert.ok(page(c).includes('Przewrót się nie udaje: oddziały wierne rządowi opanowują stolicę, a przywódcy spisku stają przed sądem wojennym. ' + (helped ? 'Policja aresztuje przywódców strajku kolejarzy, a związki tracą część członków (−5) i mniej nam ufają (−5).' : 'Rząd pozostaje u władzy.')), page(c));
    everyUnion(c, 'reach', helped ? -5 : 0); everyUnion(c, 'trust', helped ? -5 : 0);
    assert.deepEqual([c.S.cabinet.id, c.F.concession.active, c.F.army_shift, c.F.pact_plot.resolved.won, PolishForeign.coupDue(c.Q)], [old, true, 0, false, false]);
  }
});

test('2.32: a coup without its page, and a plot whose cabinet is gone or that meets a civil war', () => {
  const august = (value, change = () => {}) => {
    const c = coupRoll(quietRest(plotted(true, {when: [1939, 8]}), ['pact_coup']), value);
    delete c.F.done.pact_coup;
    change(c);
    c.start = snapshot(c);
    settle(c);
    return c;
  };
  const won = august(0), lost = august(0.999);
  assert.deepEqual([won.F.notes.slice(0, 2), won.S.cabinet.imposed, won.F.concession.ended.how, won.F.army_shift, won.F.pact_plot.resolved.won, won.F.done.pact_coup.choice], [['pact_coup_won', 'pact_denounced'], 'army_coup', 'coup', 15, true, 'none']);
  assert.deepEqual([lost.F.notes, lost.F.concession.active, lost.F.pact_plot.resolved.won], [['pact_coup_lost'], true, false]);
  everyUnion(lost, 'reach', -5);
  won.Q.time = lost.Q.time = T(1939, 9);
  assert.ok(PolishForeign.notice(won.Q).startsWith('Wojskowi obalili rząd, który zawarł pakt z Hitlerem. Władzę objął Rząd wojskowy.'));
  assert.ok(PolishForeign.notice(lost.Q).startsWith('Wojskowi próbowali obalić rząd, ale przewrót się nie udał.'));
  const early = coupRoll(plotted(true), 0);
  settle(early);
  assert.equal(early.F.pact_plot.resolved, null, 'July waits for its page');
  const gone = plotted(true); gone.S.cabinet.id = 'successor';
  assert.equal(PolishForeign.coupDue(gone.Q), false);
  settle(gone);
  assert.deepEqual(gone.F.pact_plot.resolved, {t: T(1939, 7), won: null});
  const war = august(0, c => { c.S.chapter_three.revolution = {status: 'war'}; });
  assert.deepEqual([war.F.pact_plot.resolved.won, war.S.cabinet.imposed], [null, null]);
});

// ---- The epilogue, the registration and real months ---------------------------------------------------------------------------------------------------------------

test('2.32, epilog: the pact to the end — three paragraphs without a war and none of the achievements of September', () => {
  const c = pact('pact', {when: [1939, 8]});
  assert.equal(PolishSecurity.pactEnd(c.S), true);
  assert.equal(PolishSecurity.septemberView(c.Q), 'pact');
  const text = ['Wojna jeszcze nie wybucha. Przez Polskę jadą niemieckie transporty wojskowe, a rząd ogłasza, że polskie dywizje staną na froncie u boku Niemców.',
    'Policja zamyka lokale PPS i związków zawodowych, a „Robotnik” ukazuje się po raz ostatni. Do więzień i do obozu odosobnienia trafiają socjaliści, ludowcy i ci narodowcy, którzy nie pogodzili się z paktem.',
    'Partia wraca do konspiracji, którą jej starsi działacze pamiętają z czasów caratu. Tym razem ma przeciw sobie własny rząd i jego niemieckiego sojusznika.'];
  assert.deepEqual(['date', '1', '2', '3', 'allies', '4'].map(k => c.Q['pl_epi_' + k]), ['Wrzesień 1939'].concat(text, ['', '']));
  c.Q.time = T(1939, 9);
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  c.engine.goToScene('polish_chapter_four');
  for (const p of text) assert.ok(page(c).includes(p), page(c));
  assert.equal(earned(c, 'september'), false);
  // Z — 2.39 (D6 A): a civil war has an ending of its own (rules-239); an ended pact: the usual epilogue with the sentence on Gdańsk.
  c.S.chapter_three.revolution = {status: 'war'};
  assert.deepEqual([PolishSecurity.pactEnd(c.S), PolishSecurity.septemberView(c.Q)], [false, 'pact_war']);
  c.S.chapter_three.revolution = null;
  c.F.concession.active = false;
  assert.equal(PolishSecurity.septemberView(c.Q), 'right');
  assert.ok(c.Q.pl_epi_1.endsWith(' Gdańsk, oddany im zimą, od miesięcy służy im za bazę.'));
  assert.equal(earned(c, 'september'), true);
});

test('2.32: an old save, the registration of the events and the answers of the bots', () => {
  const c = game('pact', {when: [1939, 8]});
  for (const key of ['ally', 'pact_front', 'pact_plot']) delete c.F[key];
  assert.equal(PolishForeign.pactActive(c.S), false);
  settle(c);
  assert.equal(c.F.pact_plot, undefined);
  for (const id of ['pact', 'pact_strike', 'pact_officers', 'pact_coup']) assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
  assert.deepEqual(PolishRules.EVENT_DEFINITIONS.polish_event_c4_jewish_laws, {definition_id: 'chapter_four.jewish_laws', category: 5});
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  for (const line of ["polish_event_pact: ['all', 'club']", "polish_event_pact_strike: ['refuse']", "polish_event_pact_officers: ['refuse']", "polish_event_pact_coup: ['seen']", "polish_event_c4_jewish_laws: ['comply']"]) assert.ok(source.includes(line), line);
});

// Real months: the chapter played by the engine from `c` until `stop` or the end of the game; returns the scenes met with the month.
function play(c, order, stop = () => false) {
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
const ORDER = ['opposition', 'own', 'reject', 'seen', 'nothing', 'run'];
test('2.32: December 1938 to the epilogue played month by month — the pact lasts, the officers lose', () => {
  const c = coupRoll(willing(game('pact', {when: [1938, 12]})), 0.999), id = c.S.cabinet.id;
  const met = play(c, ['club', 'refuse', 'comply'].concat(ORDER)), F = c.S.foreign;
  assert.equal(c.S.chapter.status, 'ended', met.join());
  for (const event of ['1939-02 pact', '1939-03 pact_strike', '1939-04 c4_jewish_laws', '1939-06 pact_officers', '1939-07 pact_coup']) assert.ok(met.includes(event), event + ' in ' + met.join());
  assert.ok(!met.some(x => /hitler_|last_days|pomerania|gdansk|rod/.test(x)), met.join());
  assert.deepEqual([F.concession.active, F.concession.by, F.guarantee], [true, id, null]);
  assert.equal(PolishSecurity.septemberView(c.Q), 'pact');
  assert.deepEqual(['september', 'elected_government', 'premier_september'].map(x => earned(c, x)), [false, false, false]);
});

test('2.32: played month by month — the officers win in July, and the Military Government meets September', () => {
  const c = coupRoll(willing(game('pact', {when: [1938, 12]})), 0);
  const met = play(c, ['all', 'promise', 'refuse', 'comply'].concat(ORDER)), F = c.S.foreign;
  assert.equal(c.S.chapter.status, 'ended', met.join());
  assert.ok(met.includes('1939-07 pact_coup') && met.includes('1939-08 last_days'), met.join());
  assert.deepEqual([F.concession.ended.how, F.concession.denounced, F.guarantee, F.done.pomerania_demand.choice], ['coup', true, T(1939, 7), 'none']);
  assert.equal(PolishSecurity.septemberView(c.Q), 'army');
});

test('2.32: played month by month — the strike of March holds, and a cabinet is formed', () => {
  for (const cabinet of ['harsh', 'national']) {
    const c = strikeRoll(willing(game('pact', {cabinet, when: [1938, 12]})), 0);
    const met = play(c, ['all', 'strike', 'comply'].concat(ORDER), x => x.engine.state.sceneId === 'polish_cabinet_formation');
    assert.deepEqual([c.engine.state.sceneId, H.ym(c.Q.time), c.S.foreign.concession.ended.how], ['polish_cabinet_formation', '1939-03', 'strike'], cabinet + ' ' + met.join());
    assert.ok(options(c).length > 0);
  }
});
