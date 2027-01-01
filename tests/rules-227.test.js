'use strict';

// Z — 2.27 (foreign policy in chapter I): the premier decides — PPS with its own premier, otherwise it leaves the matter to him, persuades him or
// threatens to leave the cabinet; the four events of the border, of Stołpce, of Beneš and of Locarno; what the cabinet does without us; the ministry card „Sprawy zagraniczne”; and the hidden state of PolishForeign.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const find = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const sub = (engine, id) => flat(find(engine, id).subtitle).replace(/<[^>]*>/g, '');

// The clubs of the Sejm; PSL Piast has the given seats, the rest go to the National Democrats.
const clubs = (Q, piast) => PolishInstitutions.clubsFromSeats({kpp: 2, pps: 110, npr: 20, psl_wyzwolenie: 80, psl_piast: piast, pschd: 30,
  zln: 160 - piast, minorities_bloc: 30, other: 12}, Q.parties);
// A game in chapter I in the given month. `cabinet`: 'out' (PPS outside), 'member' (in the cabinet of PSL Piast, which has no
// majority without PPS), 'expert' (the same under a non-party premier), 'pps' (our own premier).
function at(year, month, { cabinet = 'out', lang = 'pl', premier = 70, relations = {} } = {}) {
  const engine = dendry.startGame(1922, lang), Q = engine.state.qualities, S = Q.S;
  Q.time = T(year, month);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.economy.budget = 6;
  if (cabinet !== 'out') {
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: {pps: 'pps', member: 'psl_piast', expert: null}[cabinet],
      pm: {pps: 'daszynski', member: 'witos', expert: 'skrzynski'}[cabinet], sanacja: false, partner_ids: ['pps', 'psl_piast', 'npr'], supporter_ids: []});
    S.cabinet.portfolios.foreign = 'expert';
    S.parliament.clubs = clubs(Q, 60);
  }
  Object.assign(S.actors.relations, {psl_piast: premier, zln: 50, pilsudski: 50, kpp: 50}, relations);
  for (const f of Object.values(S.actors.pps.factions)) f.dissent = 30;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  PolishForeign.state(S, T(year, month) - 1);
  return {engine, Q, S, F: S.foreign, rel: S.actors.relations};
}
const show = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c.engine; };
// Another month with its action free.
const month = (c, y, m) => { c.Q.time = T(y, m); c.Q.month_actions = 0; c.S.turn.pending = null; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + ids(c.engine).join(', '));
  c.engine.choose(index);
};
const dissent = (S, id) => S.actors.pps.factions[id].dissent;
const shock = (S, id) => S.economy.shocks.find(s => s.id === id);
const minoritiesTrust = S => S.society.cells.filter(PolishElectorate.filterOfList(['national_minorities'])).map(c => c.trust_pps);
const lastAction = S => S.history.actions.at(-1);
const delta = (value, expected, text) => assert.ok(Math.abs(value - expected) < 1e-6, text + ': ' + value + ' not ' + expected);

test('2.27: PPS cannot take Foreign Affairs: the premier decides on foreign policy, also when there are points enough', () => {
  assert.equal(PolishGovernment.PORTFOLIO_COSTS.foreign, 10);
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.chapter.cabinet_rule = 'open';
  for (const id of ['psl_wyzwolenie', 'npr']) S.actors.relations[id] = 90;
  S.parliament.clubs = clubs(Q, 60);
  PolishGovernment.syncRelations(Q);
  PolishGovernment.beginPostElectionFormation(Q);
  engine.goToScene('polish_cabinet_formation');
  dendry.choose(engine, 'polish_cabinet_formation.variants');
  dendry.choose(engine, 'polish_cabinet_formation.var_left_labour');
  dendry.choose(engine, 'polish_cabinet_formation.cand_daszynski');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.portfolio_menu');
  for (const id of ids(engine).filter(x => x.startsWith('drop_'))) dendry.choose(engine, 'polish_cabinet_formation.' + id);
  assert.match(page(engine), /O polityce zagranicznej decyduje premier, więc tego resortu nie obsadzamy\./);
  assert.deepEqual(ids(engine).filter(id => /foreign/.test(id)), []);
  assert.equal(PolishGovernment.portfolioStatus(Q, 'justice').available, true, 'another ministry of 10 points');
  const status = PolishGovernment.portfolioStatus(Q, 'foreign');
  assert.deepEqual([status.available, status.held, status.reason], [false, false, 'O polityce zagranicznej decyduje premier.']);
});

test('2.27: the hidden state — a new game starts from the first values, a later one from the historical course of its month', () => {
  const values = t => { const F = PolishForeign.state({}, t); return [F.west, F.army, F.prague, F.kop, Object.keys(F.done).length]; };
  assert.deepEqual(values(T(1922, 7)), [50, 20, 0, false, 0]);
  assert.deepEqual(values(T(1923, 3)), [55, 20, 0, false, 1]);
  assert.deepEqual(values(T(1924, 8)), [55, 23, 0, true, 2]);
  assert.deepEqual(values(T(1925, 4)), [55, 23, 1, true, 3]);
  assert.deepEqual(values(T(1925, 10)), [45, 23, 1, true, 4]);
  const S = {}, first = PolishForeign.state(S, T(1922, 7));
  assert.equal(PolishForeign.state(S, T(1930, 1)), first, 'created once');
  const {S: fresh} = dendry.startGame(1922, 'pl').state.qualities;
  assert.deepEqual([fresh.foreign.west, fresh.foreign.army], [50, 20], 'the first page of the month creates it');
});

test('2.27: who decides — PPS only with its own premier; a member of another cabinet, also of the sanacja, is a partner', () => {
  const c = at(1925, 4, {cabinet: 'member'}), who = () => [PolishForeign.inCabinet(c.S), PolishForeign.leads(c.S), PolishForeign.partner(c.S)];
  assert.deepEqual(who(), [true, false, true]);
  c.S.cabinet.portfolios.foreign = 'pps';
  assert.deepEqual(who(), [true, false, true], 'the ministry alone decides nothing');
  Object.assign(c.S.cabinet, {party: null, pm: 'bartel', sanacja: true});
  assert.deepEqual(who(), [true, false, true]);
  Object.assign(c.S.cabinet, {party: 'pps', pm: 'daszynski', sanacja: false});
  assert.deepEqual(who(), [true, true, false]);
  c.S.cabinet.pps_mode = 'external_support';
  assert.deepEqual(who(), [false, false, false]);
  assert.deepEqual([PolishForeign.premierConsent, PolishForeign.CONSENT], [undefined, undefined]);
});

test('2.27: the chance of persuading is the relation with the premier, 10–90%, and even for a non-party one; the words of the two options', () => {
  const c = at(1925, 4, {cabinet: 'member', premier: 73}), chance = () => PolishForeign.persuadeChance(c.S);
  assert.equal(PolishForeign.PARTNER.cost, PolishGovernment.CONVINCE_COST);
  assert.equal(chance(), 0.73);
  c.rel.psl_piast = 3; assert.equal(chance(), 0.10);
  c.rel.psl_piast = 98; assert.equal(chance(), 0.90);
  const words = () => { PolishForeign.benesView(c.Q); return [c.Q.pl_fr_persuade_line, c.Q.pl_fr_threat_cost]; };
  assert.deepEqual(words(), ['Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi.', ', ale jego partia będzie miała nam to za złe (−3).']);
  Object.assign(c.S.cabinet, {party: null, pm: 'skrzynski'});
  assert.equal(chance(), 0.5);
  assert.deepEqual(words(), ['Premier nie należy do żadnej partii i szanse, że się zgodzi, są równe.', '.']);
  Object.assign(c.S.cabinet, {pm: 'bartel', sanacja: true});
  delete c.rel.bbwr;
  c.rel.pilsudski = 64;
  assert.equal(chance(), 0.64);
  assert.deepEqual(words(), ['Im lepsze nasze stosunki z Piłsudskim, tym większa szansa, że rząd się zgodzi.', ', ale Piłsudski będzie miał nam to za złe (−3).']);
  c.rel.bbwr = 42;
  assert.equal(chance(), 0.42);
  assert.deepEqual(words(), ['Im lepsze nasze stosunki z sanacją, tym większa szansa, że rząd się zgodzi.', ', ale sanacja będzie miała nam to za złe (−3).']);
});

test('2.27, granica 1923: outside the cabinet one choice and a page of information; due in March–May 1923, once, only in chapter I', () => {
  const c = at(1923, 3);
  assert.equal(PolishForeign.borderDue(c.Q), true);
  c.Q.time = T(1923, 6); assert.equal(PolishForeign.borderDue(c.Q), false);
  c.Q.time = T(1923, 2); assert.equal(PolishForeign.borderDue(c.Q), false);
  c.Q.time = T(1923, 3);
  c.S.chapter.status = 'ended'; assert.equal(PolishForeign.borderDue(c.Q), false);
  c.S.chapter.status = 'active';
  show(c, 'polish_event_border_1923');
  assert.match(page(c.engine), /Rząd ją obiecał, ale ustawa o samorządzie z 1922 roku wciąż nie weszła w życie\./);
  assert.doesNotMatch(page(c.engine), /stawia jednak warunek|rozwiał jej/);
  assert.deepEqual(ids(c.engine), ['seen']);
  const used = c.Q.month_actions;
  choose(c, 'seen');
  assert.ok(!/border_1923/.test(c.engine.state.sceneId), 'back to the game');
  assert.equal(c.F.west, 55);
  assert.deepEqual(c.F.done.border_1923, {t: T(1923, 3), choice: 'seen'});
  assert.deepEqual(lastAction(c.S), {t: T(1923, 3), action_id: 'event.foreign.border_1923.seen', cost_t: 0});
  assert.equal(c.Q.month_actions, used, 'no action of the month');
  assert.equal(PolishForeign.borderDue(c.Q), false);
});

test('2.27, granica 1923: for our premier the act on self-government is the reform of the Kresy card without its ministry and without the month’s action', () => {
  const c = at(1923, 3, {cabinet: 'pps'});
  PolishRules.commitMainAction(c.Q, 'test.used', {}); // the action already used
  assert.equal(PolishRules.mainActionAvailable(c.Q), false);
  const used = c.Q.month_actions;
  show(c, 'polish_event_border_1923');
  assert.match(page(c.engine), /Wielka Brytania stawia jednak warunek/);
  assert.deepEqual(ids(c.engine), ['act', 'promise']);
  assert.match(sub(c.engine, 'act'), /^Koszt: 0 jednostek budżetu\.\s*Województwa lwowskie, tarnopolskie i stanisławowskie/);
  const zln = c.rel.zln;
  choose(c, 'act');
  assert.match(page(c.engine), /Rząd wykonuje ustawę o samorządzie: .*Endecja i chadecja protestują\./);
  assert.doesNotMatch(page(c.engine), /undefined/);
  assert.equal(c.F.west, 58);
  const p = PolishProjects.projectsOf(c.S, 'limited_autonomy');
  assert.deepEqual([p.length, p[0].sponsor, p[0].variant], [1, 'pps', 'autonomy']);
  delta(c.rel.zln, zln - 8, 'the National Democrats');
  assert.equal(c.Q.month_actions, used);
  assert.deepEqual(c.S.history.actions.slice(-2).map(a => a.cost_t), [0, 0]);
  assert.equal(lastAction(c.S).action_id, 'event.foreign.border_1923.act');
  // The ministry card itself still needs its ministry.
  assert.equal(PolishProjects.optionStatus(c.Q, 'minorities_kresy', 'official_languages').available, false);
});

test('2.27, granica 1923: the right in the cabinet forbids the act; the promise costs the trust of the minorities; our launched self-government answers London', () => {
  for (const id of ['zln', 'pschd']) {
    const r = at(1923, 3, {cabinet: 'pps'});
    r.S.cabinet.partner_ids.push(id);
    show(r, 'polish_event_border_1923');
    assert.deepEqual([find(r.engine, 'act').canChoose, sub(r.engine, 'act')], [false, 'Nasi koalicjanci z prawicy na to nie pozwolą.']);
  }
  const c = at(1923, 3, {cabinet: 'pps'}), before = minoritiesTrust(c.S);
  c.Q.time = T(1923, 4);
  show(c, 'polish_event_border_1923');
  choose(c, 'promise');
  assert.match(page(c.engine), /Ustawa o samorządzie nadal czeka, a Ukraińcy przestają wierzyć w obietnice Warszawy\./);
  minoritiesTrust(c.S).forEach((v, i) => delta(v, Math.max(0, before[i] - 3), 'trust'));
  assert.equal(c.F.west, 55);
  const d = at(1923, 3, {cabinet: 'pps'});
  PolishProjects.chooseOption(d.Q, 'minorities_kresy', 'self_government', {event: true});
  assert.equal(PolishForeign.borderVariant(d.S), 'done');
  PolishProjects.projectsOf(d.S, 'limited_autonomy')[0].status = 'prepared';
  assert.equal(PolishForeign.borderVariant(d.S), 'decision', 'a prepared project is not enough');
  PolishProjects.projectsOf(d.S, 'limited_autonomy')[0].status = 'executing';
  show(d, 'polish_event_border_1923');
  assert.match(page(d.engine), /Samorząd, który wprowadził nasz rząd, rozwiał jej zastrzeżenia\./);
  assert.deepEqual(ids(d.engine), ['seen']);
  choose(d, 'seen');
  assert.equal(d.F.west, 58);
});

test('2.27, granica 1923: under another premier PPS may leave the decision to him — the historical course and no blame for us', () => {
  const c = at(1923, 3, {cabinet: 'member'}), trust = minoritiesTrust(c.S), rel = JSON.stringify(c.rel), used = c.Q.month_actions;
  assert.equal(PolishForeign.borderVariant(c.S), 'partner');
  show(c, 'polish_event_border_1923');
  assert.equal(c.Q.pl_fr_border, 4);
  assert.match(page(c.engine), /ale żaden rząd tej ustawy nie wykonał\. Premier chce poprzestać na obietnicy\./);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(sub(c.engine, 'persuade'), /^Koszt: 2 jednostki środków\.\s*Im lepsze nasze stosunki z partią premiera, .* Jeśli się zgodzi, województwa/);
  assert.match(sub(c.engine, 'threat'), /i wykona ustawę, ale jego partia będzie miała nam to za złe \(−3\)\. Niezadowolenie/);
  for (const id of ['seen', 'act', 'promise']) assert.equal(PolishForeign.borderStatus(c.Q, id).available, false, id);
  choose(c, 'leave');
  assert.match(page(c.engine), /Ustawa o samorządzie nadal czeka\./);
  assert.doesNotMatch(page(c.engine), /Ukraińcy przestają wierzyć/);
  assert.deepEqual([c.F.west, minoritiesTrust(c.S), JSON.stringify(c.rel), c.S.party_orgs.cash, c.Q.month_actions], [55, trust, rel, 5, used]);
  assert.deepEqual(c.F.done.border_1923, {t: T(1923, 3), choice: 'leave'});
  assert.equal(PolishProjects.projectsOf(c.S, 'limited_autonomy').length, 0);
  // Our self-government at work answers London under any premier.
  const d = at(1923, 3, {cabinet: 'member'});
  PolishProjects.chooseOption(d.Q, 'minorities_kresy', 'self_government', {event: true});
  assert.equal(PolishForeign.borderVariant(d.S), 'done');
  show(d, 'polish_event_border_1923');
  assert.deepEqual(ids(d.engine), ['seen']);
});

// Plays `scene` in games with other seeds until persuading has both succeeded and failed; the rolls are the game's own.
function persuadeBoth(make, scene, id) {
  const found = {};
  for (let seed = 1; seed <= 200 && !(found.true && found.false); seed += 1) {
    const c = make();
    c.S.meta.seed = seed;
    c.S.rng.rolls = {};
    if (id === 'benes') c.S.rng.rolls['foreign:benes_alliance'] = 0.5;
    c.before = Object.assign({}, c.rel);
    show(c, scene);
    choose(c, 'persuade');
    const roll = c.S.rng.rolls['foreign:' + id + ':persuade'], won = c.F.done[id].won;
    assert.equal(won, roll < PolishForeign.persuadeChance(c.S), 'seed ' + seed);
    assert.deepEqual([c.F.done[id].choice, c.S.party_orgs.cash], ['persuade', 3]);
    found[won] = found[won] || c;
  }
  assert.ok(found.true && found.false, 'both outcomes');
  return found;
}

test('2.27, granica 1923: persuading the premier costs 2 resources; he carries out the act or stops at the promise', () => {
  const both = persuadeBoth(() => at(1923, 3, {cabinet: 'member', premier: 50}), 'polish_event_border_1923', 'border_1923');
  const won = both.true, lost = both.false;
  assert.match(page(won.engine), /Premier daje się przekonać\. Rząd wykonuje ustawę o samorządzie: .*Endecja i chadecja protestują\./);
  assert.deepEqual([won.F.west, PolishProjects.projectsOf(won.S, 'limited_autonomy').length], [58, 1]);
  delta(won.rel.zln, 42, 'the National Democrats');
  assert.match(page(lost.engine), /Premier nie daje się przekonać\. Rząd zapewnia mocarstwa, .*Ustawa o samorządzie nadal czeka\./);
  assert.deepEqual([lost.F.west, PolishProjects.projectsOf(lost.S, 'limited_autonomy').length], [55, 0]);
  assert.deepEqual(lost.rel, lost.before);
  const poor = at(1923, 3, {cabinet: 'member'});
  poor.S.party_orgs.cash = 1;
  show(poor, 'polish_event_border_1923');
  assert.deepEqual([find(poor.engine, 'persuade').canChoose, sub(poor.engine, 'persuade')], [false, 'Wymaga 2 jednostek środków.']);
  assert.notEqual(find(poor.engine, 'threat').canChoose, false);
  const right = at(1923, 3, {cabinet: 'member'});
  right.S.cabinet.partner_ids.push('pschd');
  show(right, 'polish_event_border_1923');
  for (const id of ['persuade', 'threat']) {
    assert.deepEqual([find(right.engine, id).canChoose, sub(right.engine, id)], [false, 'Nasi koalicjanci z prawicy na to nie pozwolą.'], id);
  }
});

test('2.27, granica 1923: the threat always works, but only when the cabinet has no majority without us; it costs the relation with the premier', () => {
  const c = at(1923, 3, {cabinet: 'member', premier: 20});
  assert.equal(PolishGovernment.majorityWithoutPPS(c.S), false);
  show(c, 'polish_event_border_1923');
  choose(c, 'threat');
  assert.match(page(c.engine), /Premier ustępuje przed groźbą\. Rząd wykonuje ustawę o samorządzie/);
  assert.deepEqual([c.rel.psl_piast, c.rel.zln, c.F.west, c.S.party_orgs.cash, c.F.done.border_1923.choice], [17, 42, 58, 5, 'threat']);
  assert.equal(PolishProjects.projectsOf(c.S, 'limited_autonomy').length, 1);
  const strong = at(1923, 3, {cabinet: 'member'});
  strong.S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie'];
  assert.equal(PolishGovernment.majorityWithoutPPS(strong.S), true);
  show(strong, 'polish_event_border_1923');
  assert.deepEqual([find(strong.engine, 'threat').canChoose, sub(strong.engine, 'threat')], [false, 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.']);
  assert.throws(() => PolishForeign.borderChoose(strong.Q, 'threat'), /border_1923\.threat/);
  // A cabinet before which PPS once backed down does not take its threats seriously, as on the card of our support.
  const doubted = at(1923, 3, {cabinet: 'member'});
  doubted.S.cabinet.pps_threat_discounted = true;
  show(doubted, 'polish_event_border_1923');
  assert.deepEqual([find(doubted.engine, 'threat').canChoose, sub(doubted.engine, 'threat')], [false, 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.']);
  assert.notEqual(find(doubted.engine, 'persuade').canChoose, false);
  const expert = at(1923, 3, {cabinet: 'expert'}), before = Object.keys(expert.rel).length;
  show(expert, 'polish_event_border_1923');
  assert.match(sub(expert.engine, 'threat'), /i wykona ustawę\. Niezadowolenie/);
  choose(expert, 'threat');
  assert.deepEqual([expert.rel.psl_piast, expert.rel.skrzynski, Object.keys(expert.rel).length], [70, undefined, before]);
});

test('2.27, Stołpce: due only in August 1924 in the cabinet with a border not strengthened; the corps is the reform of the Kresy card', () => {
  assert.equal(PolishForeign.stolpceDue(at(1924, 8).Q), false, 'outside the cabinet');
  const own = at(1924, 8, {cabinet: 'member'});
  PolishProjects.chooseOption(own.Q, 'minorities_kresy', 'border', {event: true});
  assert.equal(PolishForeign.stolpceDue(own.Q), false, 'the border is ours');
  const c = at(1924, 8, {cabinet: 'member'});
  c.Q.time = T(1924, 9); assert.equal(PolishForeign.stolpceDue(c.Q), false);
  c.Q.time = T(1924, 8); assert.equal(PolishForeign.stolpceDue(c.Q), true);
  show(c, 'polish_event_stolpce');
  assert.match(sub(c.engine, 'corps'), /^Koszt: 2 jednostki budżetu\.\s*Granicę zamiast policji obejmuje wojsko\./);
  assert.match(PolishRules.markEffectNumbers(flat(find(c.engine, 'police').subtitle)), /pl-fx"> \(groźba zamachu \+3\)/, 'the number of the coup is hidden as the others');
  choose(c, 'corps');
  assert.match(page(c.engine), /granicę wschodnią zamiast policji obejmuje wojsko\. Napady zza granicy ustają\. Kosztuje to 2 jednostki budżetu\./);
  assert.deepEqual([c.F.kop, c.F.army, PolishProjects.projectsOf(c.S, 'border_protection').length], [true, 23, 1]);
  delta(c.S.economy.budget, 4, 'the budget');
  PolishForeign.settleMonth(c.Q, {t: T(1924, 8)});
  assert.deepEqual([c.F.army, c.F.notes], [23, []], 'the settlement adds nothing');
  const poor = at(1924, 8, {cabinet: 'member'});
  poor.S.economy.budget = -2.5;
  show(poor, 'polish_event_stolpce');
  assert.equal(find(poor.engine, 'corps').canChoose, false);
  assert.equal(sub(poor.engine, 'corps'), PolishProjects.affordStatus(poor.Q, 2).reason);
  assert.ok(sub(poor.engine, 'corps').length > 5);
});

test('2.27, Stołpce: leaving the border to the police raises violence and the threat of a coup and angers the National Democrats', () => {
  const c = at(1924, 8, {cabinet: 'member'}), pressure = c.S.coup.pressure;
  show(c, 'polish_event_stolpce');
  choose(c, 'police');
  assert.match(page(c.engine), /Granica zostaje pod opieką policji\./);
  delta(c.rel.zln, 45, 'zln');
  delta(c.S.coup.pressure, pressure + 3, 'the pressure');
  assert.ok(JSON.stringify(c.S.politics).includes('foreign:stolpce:police'), 'the violence waits for the settlement');
  PolishForeign.settleMonth(c.Q, {t: T(1924, 8)});
  assert.deepEqual([c.F.kop, c.F.army], [false, 20], 'the cabinet does not undo our decision');
  // PPS strengthens the border later on its own card.
  PolishProjects.chooseOption(c.Q, 'minorities_kresy', 'border', {event: true});
  PolishForeign.settleMonth(c.Q, {t: T(1924, 11)});
  assert.deepEqual([c.F.kop, c.F.army, c.F.notes], [true, 23, []]);
});

test('2.27: without us the cabinet creates the corps in August 1924 and signs with Beneš in April 1925, with one month of news each', () => {
  const c = at(1924, 8), zln = c.rel.zln;
  PolishForeign.settleMonth(c.Q, {t: T(1924, 8)});
  assert.deepEqual([c.F.kop, c.F.army, c.rel.zln], [true, 23, zln]);
  c.Q.time = T(1924, 9);
  assert.equal(PolishForeign.notice(c.Q), 'W nocy z 3 na 4 sierpnia uzbrojony oddział zza sowieckiej granicy napadł na Stołpce. Rząd powołał Korpus Ochrony Pogranicza: granicę wschodnią zamiast policji obejmuje wojsko.');
  show(c, 'main');
  assert.match(page(c.engine), /Zagranica:.*W nocy z 3 na 4 sierpnia/);
  PolishForeign.settleMonth(c.Q, {t: T(1924, 9)});
  c.Q.time = T(1924, 10);
  assert.equal(PolishForeign.notice(c.Q), '');
  show(c, 'main');
  assert.doesNotMatch(page(c.engine), /Zagranica:/);
  c.Q.time = T(1925, 4);
  assert.equal(PolishForeign.benesDue(c.Q), false);
  PolishForeign.settleMonth(c.Q, {t: T(1925, 4)});
  c.Q.time = T(1925, 5);
  assert.equal(PolishForeign.notice(c.Q), 'Edvard Beneš, minister spraw zagranicznych Czechosłowacji, podpisał w Warszawie umowę handlową i traktat arbitrażowy z Polską.');
  assert.deepEqual([c.F.prague, c.F.west, c.S.economy.shocks.filter(s => /foreign/.test(s.id)).length], [1, 55, 0]);
  c.Q.time = T(1925, 6);
  assert.equal(PolishForeign.notice(c.Q), '');
  // A border strengthened by PPS counts silently.
  const own = at(1924, 8, {cabinet: 'member'});
  PolishProjects.chooseOption(own.Q, 'minorities_kresy', 'border', {event: true});
  PolishForeign.settleMonth(own.Q, {t: T(1924, 8)});
  assert.deepEqual([own.F.kop, own.F.army, own.F.notes], [true, 23, []]);
});

test('2.27: an event of every game that did not come in its window takes the historical course at the settlement, without a page', () => {
  const c = at(1925, 9);
  assert.equal(c.F.west, 55);
  PolishForeign.settleMonth(c.Q, {t: T(1925, 11)});
  assert.equal(c.F.done.locarno, undefined, 'the window is still open');
  PolishForeign.settleMonth(c.Q, {t: T(1925, 12)});
  assert.deepEqual([c.F.west, c.F.done.locarno.choice], [45, 'historical']);
  c.Q.time = T(1925, 12);
  assert.equal(PolishForeign.locarnoDue(c.Q), false);
  PolishForeign.settleMonth(c.Q, {t: T(1926, 1)});
  assert.equal(c.F.west, 45, 'once');
  assert.equal(PolishForeign.notice(c.Q), '', 'no news');
});

test('2.27: the corps closes the option of the Kresy card, with its reason; a border of our own keeps the old one', () => {
  const c = at(1924, 10, {cabinet: 'member'});
  c.S.cabinet.portfolios.interior = 'pps';
  assert.equal(PolishProjects.optionStatus(c.Q, 'minorities_kresy', 'border').available, false, 'the course of October 1924 has the corps');
  assert.equal(PolishProjects.optionStatus(c.Q, 'minorities_kresy', 'border').reason, 'Granicy wschodniej pilnuje już Korpus Ochrony Pogranicza.');
  c.F.kop = false;
  assert.equal(PolishProjects.optionStatus(c.Q, 'minorities_kresy', 'border').available, true);
  PolishProjects.chooseOption(c.Q, 'minorities_kresy', 'border');
  c.F.kop = true;
  c.Q.month_actions = 0;
  assert.match(PolishProjects.optionStatus(c.Q, 'minorities_kresy', 'border', {event: true}).reason, /została już wzmocniona/);
});

test('2.27, Beneš: due in April 1925 in every cabinet with PPS; for our premier signing brings trade; the alliance costs the state 1 (2.47, D7) and is refused or, rarely, opens the staffs', () => {
  assert.equal(PolishForeign.benesDue(at(1925, 4).Q), false);
  assert.equal(PolishForeign.benesDue(at(1925, 4, {cabinet: 'member'}).Q), true);
  const c = at(1925, 4, {cabinet: 'pps'});
  assert.equal(PolishForeign.benesDue(c.Q), true);
  show(c, 'polish_event_benes');
  assert.deepEqual(ids(c.engine), ['sign', 'alliance', 'demand']);
  assert.doesNotMatch(page(c.engine), /Premier chce/);
  choose(c, 'sign');
  assert.match(page(c.engine), /Handel między oboma krajami rośnie\./);
  assert.deepEqual([c.F.prague, c.F.prague_offer, c.S.party_orgs.cash], [1, false, 5]);
  const s = shock(c.S, 'foreign_benes:output');
  assert.deepEqual([s.channel, s.value, s.ends_at - s.starts_at], ['output', 0.1, 6]);
  for (const [roll, prague, army, text] of [[0.5, 1, 23, /odpowiada odmownie/], [0.05, 2, 25, /zgadza się, żeby sztaby obu armii/]]) {
    const a = at(1925, 4, {cabinet: 'pps'});
    a.S.rng.rolls['foreign:benes_alliance'] = roll;
    show(a, 'polish_event_benes');
    choose(a, 'alliance');
    assert.match(page(a.engine), text);
    assert.deepEqual([a.F.prague, a.F.army, a.F.prague_offer, a.S.party_orgs.cash, a.S.economy.budget], [prague, army, true, 5, 5]);
    assert.ok(shock(a.S, 'foreign_benes:output'));
  }
});

test('2.27, Beneš: the alliance needs a unit of the budget; demanding Zaolzie closes the talks for two years and wins voters', () => {
  const poor = at(1925, 4, {cabinet: 'pps'});
  poor.S.economy.budget = -40;
  show(poor, 'polish_event_benes');
  assert.equal(find(poor.engine, 'alliance').canChoose, false);
  assert.match(sub(poor.engine, 'alliance'), /budże/);
  const c = at(1925, 4, {cabinet: 'pps'}), cells = JSON.stringify(c.S.society.cells);
  show(c, 'polish_event_benes');
  choose(c, 'demand');
  assert.match(page(c.engine), /Beneš wyjeżdża z Warszawy bez podpisów\./);
  assert.deepEqual([c.F.prague, c.F.prague_blocked_until], [0, T(1927, 4)]);
  assert.notEqual(JSON.stringify(c.S.society.cells), cells, 'the voters move');
  PolishForeign.settleMonth(c.Q, {t: T(1925, 4)});
  assert.deepEqual([c.F.prague, c.F.notes], [0, []], 'the settlement does not sign for us');
});

test('2.27, Beneš: under another premier — leaving it signs the agreements; persuading and the threat bring the offer of an alliance', () => {
  const c = at(1925, 4, {cabinet: 'member'});
  show(c, 'polish_event_benes');
  assert.match(page(c.engine), /choć oba kraje są sojusznikami Francji\. Premier chce podpisać umowy i na tym poprzestać\./);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(sub(c.engine, 'threat'), /więc premier ustąpi, ale jego partia będzie miała nam to za złe \(−3\)\. Beneš/);
  for (const id of ['sign', 'alliance', 'demand']) assert.equal(PolishForeign.benesStatus(c.Q, id).available, false, id);
  choose(c, 'leave');
  assert.match(page(c.engine), /Handel między oboma krajami rośnie\./);
  assert.deepEqual([c.F.prague, c.F.prague_offer, c.S.party_orgs.cash, c.rel.psl_piast], [1, false, 5, 70]);
  assert.ok(shock(c.S, 'foreign_benes:output'));
  // A non-party premier: even chances, rolled in games with other seeds.
  const both = persuadeBoth(() => at(1925, 4, {cabinet: 'expert'}), 'polish_event_benes', 'benes');
  assert.equal(PolishForeign.persuadeChance(both.true.S), 0.5);
  assert.match(page(both.true.engine), /Premier daje się przekonać\. Umowy są podpisane\. .*odpowiada odmownie/);
  assert.match(page(both.false.engine), /Premier nie daje się przekonać\. Polska i Czechosłowacja podpisują/);
  assert.deepEqual([both.true.F.prague_offer, both.false.F.prague_offer, both.true.F.prague, both.false.F.prague], [true, false, 1, 1]);
  for (const g of [both.true, both.false]) {
    assert.ok(shock(g.S, 'foreign_benes:output'));
    assert.deepEqual(g.rel, g.before);
  }
  const t = at(1925, 4, {cabinet: 'member'});
  t.S.party_orgs.cash = 0;
  t.S.rng.rolls['foreign:benes_alliance'] = 0.05;
  show(t, 'polish_event_benes');
  assert.deepEqual([find(t.engine, 'persuade').canChoose, sub(t.engine, 'persuade')], [false, 'Wymaga 2 jednostek środków.']);
  choose(t, 'threat');
  assert.match(page(t.engine), /Premier ustępuje przed groźbą\. Umowy są podpisane\. Sojuszu Beneš nie chce, ale zgadza się/);
  assert.deepEqual([t.F.prague, t.F.army, t.F.prague_offer, t.S.party_orgs.cash, t.rel.psl_piast], [2, 25, true, 0, 67]);
  const strong = at(1925, 4, {cabinet: 'member'});
  strong.S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie'];
  show(strong, 'polish_event_benes');
  assert.deepEqual([find(strong.engine, 'threat').canChoose, sub(strong.engine, 'threat')], [false, 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.']);
});

test('2.27, Locarno: the club votes — support and rejection with their effects; the premier only when there is a relation to change', () => {
  const c = at(1925, 10, {cabinet: 'member'});
  show(c, 'polish_event_locarno');
  assert.deepEqual(ids(c.engine), ['support', 'reject']);
  assert.match(sub(c.engine, 'support'), /Lewicy PPS spada \(−3\) i stosunki z premierem się poprawiają \(\+3\), ale Piłsudski/);
  assert.match(sub(c.engine, 'reject'), /wzrasta \(\+4\), a stosunki z premierem się psują \(−8\)\./);
  const west = c.F.west;
  choose(c, 'support');
  assert.match(page(c.engine), /Sejm przyjmuje je po burzliwej debacie\./);
  assert.deepEqual([c.rel.psl_piast, c.rel.pilsudski, dissent(c.S, 'lewica'), dissent(c.S, 'pilsudczycy'), c.F.west], [73, 46, 27, 34, west - 10]);
  const r = at(1925, 10, {cabinet: 'member'});
  r.Q.time = T(1925, 11);
  show(r, 'polish_event_locarno');
  choose(r, 'reject');
  assert.deepEqual([r.rel.psl_piast, r.rel.pilsudski, dissent(r.S, 'lewica'), dissent(r.S, 'pilsudczycy')], [62, 54, 34, 26]);
  const o = at(1925, 10);
  o.Q.time = T(1925, 12);
  Object.assign(o.S.cabinet, {status: 'active', party: 'psl_piast', pps_mode: 'opposition'});
  show(o, 'polish_event_locarno');
  assert.match(sub(o.engine, 'reject'), /psują \(−4\)\./);
  choose(o, 'reject');
  assert.equal(o.rel.psl_piast, 66);
  const n = at(1925, 10), before = JSON.stringify(n.rel);
  Object.assign(n.S.cabinet, {status: 'active', party: null, pm: 'skrzynski', pps_mode: 'opposition'});
  show(n, 'polish_event_locarno');
  assert.match(sub(n.engine, 'support'), /spada \(−3\), ale Piłsudski/);
  assert.match(sub(n.engine, 'reject'), /wzrasta \(\+4\)\./);
  choose(n, 'support');
  assert.deepEqual(Object.assign({}, n.rel, {pilsudski: 50}), JSON.parse(before), 'nobody but Piłsudski');
  const late = at(1925, 10);
  late.Q.time = T(1926, 1);
  assert.equal(PolishForeign.locarnoDue(late.Q), false);
});

test('2.27, Locarno: when we lead, we sign or refuse; a refusal wins voters but tightens credit and costs trust in the West', () => {
  const c = at(1925, 10, {cabinet: 'pps'}), west = c.F.west;
  show(c, 'polish_event_locarno');
  assert.deepEqual(ids(c.engine), ['sign', 'refuse']);
  choose(c, 'sign');
  assert.deepEqual([c.rel.zln, c.rel.pilsudski, c.rel.psl_piast, dissent(c.S, 'lewica'), dissent(c.S, 'pilsudczycy'), c.F.west], [45, 46, 70, 27, 30, west - 10]);
  const r = at(1925, 10, {cabinet: 'pps'}), cells = JSON.stringify(r.S.society.cells);
  show(r, 'polish_event_locarno');
  choose(r, 'refuse');
  assert.match(page(r.engine), /zagraniczne banki wstrzymują kredyt\./);
  assert.deepEqual([r.rel.zln, r.rel.pilsudski, dissent(r.S, 'lewica'), r.F.west], [55, 55, 30, west - 20]);
  const s = shock(r.S, 'foreign_locarno:credit');
  assert.deepEqual([s.channel, s.value, s.ends_at - s.starts_at], ['credit', 4, 6]);
  assert.notEqual(JSON.stringify(r.S.society.cells), cells);
});

test('2.27, karta: only for our premier; a decision uses the month and closes the card for 12 months; doing nothing only rests it', () => {
  const other = at(1925, 1, {cabinet: 'member'});
  other.S.cabinet.portfolios.foreign = 'pps';
  assert.equal(PolishForeign.cardAvailable(other.Q), false, 'the ministry does not open it');
  const c = at(1925, 1, {cabinet: 'pps'});
  assert.equal(PolishForeign.cardAvailable(c.Q), true);
  dendry.playCard(c.engine, 'polish_gov_foreign');
  assert.match(page(c.engine), /Polska leży między Niemcami, które nie pogodziły się z nową granicą, a Rosją Sowiecką/);
  assert.match(page(c.engine), /W ciągu roku rząd może zająć się jedną z tych spraw\./);
  assert.equal(PolishProjects.ministryLine(c.Q, 'polish_gov_foreign'), '<span class="pl-ministry-label">Premier</span>');
  assert.equal(PolishProjects.ministryBadge(c.Q, 'polish_gov_foreign'), 'Premier');
  assert.match(page(c.engine), /pl-ministry-label\W{1,3}>Premier</);
  assert.match(page(c.engine), /Budżet: /);
  assert.equal(sub(c.engine, 'nothing'), 'Koszt: 0 jednostek środków.');
  assert.equal(sub(c.engine, 'prague'), 'Rozmowy z Pragą zaczną się w 1925 roku.');
  assert.equal(sub(c.engine, 'moscow'), 'Moskwa nie jest jeszcze gotowa do takich rozmów.');
  const seeds = PolishRules.profileState(c.S).seeds.reformism || 0, west = c.F.west;
  choose(c, 'france');
  assert.match(page(c.engine), /Paryż pewniej liczy się z Polską\./);
  delta(c.S.economy.budget, 5, 'the budget');
  assert.deepEqual([c.rel.zln, c.F.west, c.F.card_used_at], [52, west + 5, T(1925, 1)]);
  assert.equal((PolishRules.profileState(c.S).seeds.reformism || 0) - seeds, 1);
  assert.equal(PolishRules.mainActionAvailable(c.Q), false);
  month(c, 1925, 12); assert.equal(PolishForeign.cardAvailable(c.Q), false);
  month(c, 1926, 1); assert.equal(PolishForeign.cardAvailable(c.Q), true);
  const poor = at(1925, 1, {cabinet: 'pps'});
  poor.S.economy.budget = -3;
  assert.equal(PolishForeign.optionStatus(poor.Q, 'france').available, false);
  const idle = at(1925, 1, {cabinet: 'pps'});
  dendry.playCard(idle.engine, 'polish_gov_foreign');
  choose(idle, 'nothing');
  assert.equal(idle.F.card_used_at, null);
  assert.equal(PolishRules.cardRest(idle.Q, 'polish_gov_foreign'), 3);
});

test('2.27, karta: the description follows the year', () => {
  for (const [y, m, first, last] of [[1925, 9, /nie pogodziły się z nową granicą/, /nie utrzymują stosunków/], [1925, 10, /które w Locarno uznały/, /nie utrzymują stosunków/],
    [1932, 12, /które w Locarno uznały/, /nie utrzymują stosunków/], [1933, 1, /w których rządzi Hitler/, /a z Litwą spór o Wilno\. W ciągu roku/]]) {
    const c = at(y, m, {cabinet: 'pps'});
    PolishForeign.cardView(c.Q);
    assert.match(c.Q.pl_fr_text, first, y + '-' + m);
    assert.match(c.Q.pl_fr_text, last, y + '-' + m);
  }
});

test('2.27, karta: the ladder of Prague — chances, successes and refusals with forced rolls', () => {
  const talk = (c, year, mon, roll) => {
    month(c, year, mon);
    c.F.card_used_at = null;
    c.S.economy.budget = 5;
    c.S.rng.rolls['foreign:prague:' + (c.F.prague + 1) + ':t' + c.Q.time] = roll;
    dendry.playCard(c.engine, 'polish_gov_foreign');
    const next = sub(c.engine, 'prague');
    choose(c, 'prague');
    assert.equal(c.S.economy.budget, 4, 'a talk costs the state 1, also a refused one');
    assert.equal(c.F.card_used_at, c.Q.time);
    return next + ' | ' + page(c.engine);
  };
  const c = at(1925, 4, {cabinet: 'pps'});
  Object.assign(c.F, {prague: 0});
  assert.match(talk(c, 1925, 5, 0.99), /Następny krok: umowa handlowa i traktat arbitrażowy\. \| .*podpisują umowę handlową/);
  assert.match(talk(c, 1926, 5, 0.5), /Następny krok: współpraca sztabów\. \| .*Praga odkłada rozmowy sztabów/);
  assert.equal(c.F.prague, 1);
  const army = c.F.army, west = c.F.west;
  assert.match(talk(c, 1927, 5, 0.49), /Sztaby obu armii zaczynają wymieniać/);
  assert.deepEqual([c.F.prague, c.F.army], [2, army + 2]);
  assert.match(talk(c, 1928, 5, 0.1), /Następny krok: sojusz obronny\. \| .*Praga odmawia sojuszu/);
  assert.match(talk(c, 1929, 5, 0.09), /zawierają sojusz obronny/);
  assert.deepEqual([c.F.prague, c.F.army, c.F.west], [3, army + 5, west + 5]);
  c.F.card_used_at = null; month(c, 1930, 5);
  assert.equal(PolishForeign.optionStatus(c.Q, 'prague').reason, 'Sojusz z Czechosłowacją jest już zawarty.');
  c.F.prague = 2; c.rel.psl_piast = 40;
  assert.equal(PolishForeign.optionStatus(c.Q, 'prague').available, true, 'the third step asks nobody');
  c.S.economy.budget = -40;
  assert.match(PolishForeign.optionStatus(c.Q, 'prague').reason, /budże/);
  const chance = (prague, offer, y, m) => Math.round(100 * PolishForeign.pragueChance({prague, prague_offer: offer}, T(y, m)));
  assert.deepEqual([chance(0, false, 1925, 5), chance(1, false, 1926, 1), chance(1, true, 1926, 1)], [100, 50, 65]);
  assert.deepEqual([chance(2, false, 1932, 12), chance(2, true, 1932, 12), chance(2, false, 1933, 1), chance(2, false, 1936, 3), chance(2, true, 1938, 3)], [10, 25, 25, 40, 75]);
  const b = at(1926, 5, {cabinet: 'pps'});
  b.F.prague_blocked_until = T(1927, 4);
  assert.equal(PolishForeign.optionStatus(b.Q, 'prague').reason, 'Po sporze o Zaolzie Praga nie chce na razie rozmawiać.');
  b.Q.time = T(1927, 4);
  assert.equal(PolishForeign.optionStatus(b.Q, 'prague').available, true);
});

test('2.27, karta: the pact with Moscow needs two talks; the officers in chapter I, Piłsudski in chapters II–III, nobody later', () => {
  const c = at(1926, 1, {cabinet: 'pps'}), pressure = c.S.coup.pressure;
  dendry.playCard(c.engine, 'polish_gov_foreign');
  assert.match(sub(c.engine, 'moscow'), /Każda pogarsza stosunki z endecją \(−4\) i niepokoi oficerów \(groźba zamachu \+2\), a poprawia stosunki z KPP \(\+3\)\./);
  choose(c, 'moscow');
  assert.match(page(c.engine), /Do podpisu trzeba jeszcze jednej tury\./);
  assert.deepEqual([c.F.moscow_talks, c.F.moscow, c.rel.zln, c.rel.kpp, c.S.party_orgs.cash, c.S.economy.budget], [1, 0, 46, 53, 5, 5]);
  delta(c.S.coup.pressure, pressure + 2, 'the pressure');
  c.S.chapter.number = 2;
  month(c, 1927, 1);
  const pils = c.rel.pilsudski;
  dendry.playCard(c.engine, 'polish_gov_foreign');
  assert.match(sub(c.engine, 'moscow'), /\(−4\) i z Piłsudskim \(−3\), a poprawia/);
  choose(c, 'moscow');
  assert.match(page(c.engine), /podpisują pakt o nieagresji\. Napady na granicy wschodniej ustają\./);
  assert.deepEqual([c.F.moscow, c.rel.pilsudski], [1, pils - 3]);
  assert.ok(JSON.stringify(c.S.politics).includes('foreign_card:moscow:t' + T(1927, 1)), 'violence −2 at the settlement');
  month(c, 1928, 1);
  assert.equal(PolishForeign.optionStatus(c.Q, 'moscow').reason, 'Pakt o nieagresji jest już podpisany.');
  c.S.chapter.number = 4;
  Object.assign(c.Q, {time: T(1936, 1)});
  PolishForeign.cardView(c.Q);
  assert.equal(c.Q.pl_fr_moscow_opponent, ',');
  c.F.moscow = 0;
  show(c, 'polish_gov_foreign');
  assert.match(sub(c.engine, 'moscow'), /endecją \(−4\), a poprawia stosunki z KPP/);
});

test('2.27, karta: a trade treaty raises production for half a year, twice as much during the customs war', () => {
  for (const [y, m, value] of [[1925, 5, 0.1], [1925, 6, 0.2], [1926, 6, 0.2], [1927, 1, 0.1]]) {
    const c = at(y, m, {cabinet: 'pps'});
    show(c, 'polish_gov_foreign');
    choose(c, 'trade');
    assert.match(page(c.engine), /Węgiel i inne towary dostają nowy rynek zbytu\./);
    const s = shock(c.S, 'foreign_card:trade:t' + T(y, m) + ':output');
    assert.deepEqual([s.value, s.ends_at - s.starts_at, c.S.party_orgs.cash, c.S.economy.budget], [value, 6, 5, 5], y + '-' + m);
  }
});

test('2.27: the hidden values never reach the page: no mirror and no text shows the relation with the West or the state of the army', () => {
  const c = at(1926, 5, {cabinet: 'pps'});
  Object.assign(c.F, {west: 47.313, army: 23.717});
  const seen = [];
  for (const scene of ['main', 'polish_gov_foreign', 'status', 'library', 'polish_event_locarno', 'polish_event_benes']) {
    show(c, scene);
    seen.push(page(c.engine), JSON.stringify((c.engine.getCurrentChoices() || []).map(x => [x.title, x.subtitle])));
  }
  assert.doesNotMatch(seen.join(' '), /47[.,]3|23[.,]7/);
  for (const [key, value] of Object.entries(c.Q)) {
    if (key === 'S') continue;
    assert.doesNotMatch(String(typeof value === 'object' ? JSON.stringify(value) : value), /47[.,]313|23[.,]717/, key);
  }
  assert.deepEqual(PolishRules.validateState(c.S), []);
});

test('2.27: every new page in English is written in English', () => {
  const c = at(1925, 10, {cabinet: 'pps', lang: 'en'});
  for (const scene of ['polish_event_border_1923', 'polish_event_stolpce', 'polish_event_benes', 'polish_event_locarno', 'polish_gov_foreign']) {
    for (const party of ['pps', 'psl_piast']) {
      c.S.cabinet.party = party;
      show(c, scene);
      assert.doesNotMatch(page(c.engine) + JSON.stringify(c.engine.getCurrentChoices().map(x => x.subtitle)), /Koszt|jednost|Polska|nie /, scene);
    }
  }
});
