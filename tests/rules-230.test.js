'use strict';

// Z — 2.30 (foreign policy in chapter IV, 1936–1939): the loan from France, the two cards of Spain, „Na Kowno!”, Zaolzie, the demands of Hitler, the
// broken agreement and the last days of peace; four pages of news from the world; the settlement of the spring of 1939; and what of it reaches the
// army, the economy and the epilogue. Our premier decides; under another premier PPS leaves it to the cabinet, persuades it to either course,
// threatens or reveals; outside the cabinet it has the cards of the party and the pages.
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

const quietly = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const page = engine => tidy(engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const find = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const sub = (engine, id) => tidy(flat(find(engine, id).subtitle));
const show = c => { c.engine.goToScene('status'); c.engine.goToScene('polish_event_' + c.id); return c.engine; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + ids(c.engine).join(', '));
  c.engine.choose(index);
  return c;
};
const answer = (c, choice) => { show(c); return choose(c, choice); };

// The month, the prefix of the functions and the situations in which the event comes.
const ALL = ['pps', 'member', 'expert', 'sanacja', 'out', 'right', 'support'], INSIDE = ['pps', 'member', 'expert', 'sanacja'];
const CARDS = {
  french_loan: {at: [1936, 9], api: 'loan', due: ['pps']},
  spain_aid: {at: [1936, 10], api: 'aid', due: ALL.filter(x => x !== 'pps')},
  spain_arms: {at: [1936, 10], api: 'arms', due: ['pps']},
  kowno: {at: [1938, 3], api: 'kowno', due: INSIDE},
  zaolzie: {at: [1938, 10], api: 'zaolzie', due: ALL},
  hitler_demands: {at: [1939, 1], api: 'demands', due: INSIDE},
  hitler_breaks: {at: [1939, 5], api: 'breaks', due: ALL},
  last_days: {at: [1939, 8], api: 'last', due: ALL},
};
const WORLD = {hitler_chancellor: [1933, 2], rhineland: [1936, 3], anschluss: [1938, 3], sudetes: [1938, 10]};
const due = c => (WORLD[c.id] ? PolishForeign.worldDue(c.Q, c.id) : PolishForeign[CARDS[c.id].api + 'Due'](c.Q));
const status = (c, choice) => PolishForeign[CARDS[c.id].api + 'Status'](c.Q, choice);

const saves = {};
const load = number => {
  if (!saves[number]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter' + number + '_start.js'), 'utf8'), box);
    saves[number] = box.window['PL_CHAPTER' + number + '_START'];
  }
  return saves[number];
};
// The month of the event. `cabinet`: 'pps' (our premier), 'member' (PPS under PSL Piast, no majority without PPS), 'expert' (a non-party premier without a
// recorded relation), 'sanacja' (our ministers under the sanacja); outside: 'out' (the sanacja), 'right' and 'support' (PPS backs PSL Piast from outside).
// Z — 2.43: PPS loses some voters every month, so the state built for the tests has a weaker PPS; the fixture gives it `share` of the votes, from
// the sanacja.
function strengthen(Q, share) {
  for (let i = 0; i < 40 && PolishElectorate.votes(Q.S).pps < share; i += 1) {
    for (const cell of Q.S.society.cells) PolishElectorate.transfer(cell, 'bbwr', 'pps', cell.propensity.bbwr * 0.03);
  }
  PolishElectorate.recomputeSupport(Q);
}
function at(id, { cabinet = 'pps', lang = 'pl', left = true, centre = true, foreign = {} } = {}) {
  const chapter = id === 'hitler_chancellor' ? 3 : 4, [year, month] = WORLD[id] || CARDS[id].at;
  const engine = dendry.restoreState(load(chapter), lang), Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  if (chapter === 4) S.chapter_four.opening_seen = Q.time;
  Q.time = T(year, month);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.economy.budget = 5;
  const inside = INSIDE.includes(cabinet), camp = cabinet === 'out' || cabinet === 'sanacja';
  Object.assign(S.cabinet, {status: 'active', pps_mode: inside ? 'member' : cabinet === 'support' ? 'external_support' : 'opposition', sanacja: camp,
    party: {pps: 'pps', member: 'psl_piast', support: 'psl_piast', right: 'zln'}[cabinet] || null,
    pm: {pps: 'daszynski', member: 'witos', support: 'witos', expert: 'skrzynski', right: 'national'}[cabinet] || 'slawek',
    partner_ids: camp ? (inside ? ['pps'] : []) : inside ? ['pps', 'psl_piast', 'npr'] : cabinet === 'right' ? ['zln'] : ['psl_piast'],
    supporter_ids: cabinet === 'support' ? ['pps'] : [], agreement_ids: [], pps_threat_discounted: false});
  const SEATS = {bbwr: 120, pps: 110, psl_wyzwolenie: 60, psl_piast: 50, npr: 20, pschd: 20, zln: 40, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
  // Z — 2.33: a cabinet of this month, so that the ludowcy do not yet come to terms with Prague by themselves (rules-233).
  S.cabinet.formed_at = Q.time;
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  if (!left) Object.assign(S.actors.pps.factions.lewica, {spent: true, dissent: 0});
  if (!centre) Object.assign(S.actors.pps.factions.centrum, {spent: true, dissent: 0});
  S.actors.pps.credibility = 50;
  PolishSecurity.lsiState(S).relation = 50;
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  strengthen(Q, 0.1);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, T(year, month) - 1), foreign);
  // Z — 2.36: the card on the passage of the Red Army comes before the last days of peace; here it has been answered (rules-236).
  if (id === 'last_days') S.foreign.done.passage = {t: Q.time, choice: 'refuse'};
  // Z — 2.31: here every cabinet rejects the demands, as in 2.30; the cabinets that accept them have their own tests (rules-231).
  S.rng.rolls['foreign:concede:1939'] = 0.999;
  const c = {engine, Q, S, F: S.foreign, id, rel: S.actors.relations};
  c.start = snapshot(c);
  return c;
}
const votes = (S, party, only) => {
  const cells = S.society.cells.filter(c => !only || c.class_id === only), mass = S.society.cells.reduce((n, c) => n + c.mass, 0);
  return cells.reduce((n, c) => n + c.mass * (c.propensity[party] || 0), 0) / mass;
};
function snapshot(c) {
  const S = c.S, f = S.actors.pps.factions;
  return {west: c.F.west, army: c.F.army, left: f.lewica.dissent, centre: f.centrum.dissent, lsi: PolishSecurity.lsiRelation(S), right: PolishPolitics.rightState(S).mobilisation,
    credibility: S.actors.pps.credibility, cash: S.party_orgs.cash, budget: S.economy.budget, votes: votes(S, 'pps'), rel: Object.assign({}, S.actors.relations)};
}
// Everything that changed since the start, by name.
function moved(c) {
  const now = snapshot(c), out = {}, tenth = x => Math.round(x * 10) / 10;
  for (const key of Object.keys(now)) if (key !== 'rel' && Math.abs(now[key] - c.start[key]) > 1e-3) out[key] = tenth(now[key] - c.start[key]);
  for (const key of Object.keys(now.rel)) if (Math.abs(now.rel[key] - c.start.rel[key]) > 1e-6) out[key] = tenth(now.rel[key] - c.start.rel[key]);
  // The Stronnictwo Ludowe has one relation, kept under both names.
  if (out.psl_wyzwolenie !== undefined) { assert.equal(out.psl_wyzwolenie, out.psl_piast); delete out.psl_wyzwolenie; }
  return out;
}
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
// The events of the other cards of the same month, so that only this one is open.
// Z — 2.36: also the talks in Paris, with their news of May 1939 (rules-236).
const alone = c => { c.F.done.paris_talks = c.F.done.paris_talks || {}; for (const id of Object.keys(CARDS).concat(Object.keys(WORLD))) if (id !== c.id) c.F.done[id] = c.F.done[id] || {}; c.F.done.prague_friendship = c.F.done.prague_friendship || {}; return c; };
// The answer left the month's action free; the settlement of the month repeats nothing and brings no news.
function settledOnce(c, choice) {
  assert.deepEqual([c.Q.month_actions, c.F.done[c.id].choice, c.S.history.actions.at(-1).cost_t], [0, choice, 0]);
  alone(c);
  const before = JSON.stringify([snapshot(c), c.S.economy.shocks.length]);
  settle(c);
  assert.equal(JSON.stringify([snapshot(c), c.S.economy.shocks.length]), before, 'the settlement repeats nothing');
  assert.deepEqual(c.F.notes, []);
  assert.equal(due(c), false, 'once');
  assert.deepEqual(PolishRules.validateState(c.S), []);
}
// Real rolls: games with other seeds until the roll under `key` has both won and lost.
function both(make, key, chance, act) {
  const found = {};
  for (let seed = 1; seed <= 200 && !(found.true && found.false); seed += 1) {
    const c = make();
    c.S.meta.seed = seed;
    c.S.rng.rolls = {'foreign:concede:1939': 0.999};
    const p = chance(c);
    act(c);
    const won = c.S.rng.rolls[key] < p;
    found[won] = found[won] || c;
  }
  assert.ok(found.true && found.false, 'both outcomes of ' + key);
  return found;
}
const persuasion = id => both(() => at(id, {cabinet: 'member'}), 'foreign:' + id + ':persuade', c => PolishForeign.persuadeChance(c.S), c => answer(c, 'persuade'));
// The sanacja can do without our votes: the threat works by the strength of our unions and the Milicja.
function strong(c) {
  c.S.cabinet.supporter_ids = ['zln', 'bbwr', 'psl_wyzwolenie', 'psl_piast'];
  c.rel.pilsudski = c.start.rel.pilsudski = 0;
  PolishGovernment.syncRelations(c.Q);
  assert.ok(PolishSecurity.resistChance(c.Q) < 1);
  return c;
}
const threatToSanacja = id => both(() => strong(at(id, {cabinet: 'sanacja'})), 'foreign:' + id + ':threat', c => PolishSecurity.resistChance(c.Q), c => answer(c, 'threat'));

test('2.30: the state — the new fields, the steps of the historical course and an old save met in the summer of 1939', () => {
  const fresh = PolishForeign.state({}, T(1922, 7));
  assert.deepEqual([fresh.loan, fresh.loan_at, fresh.loan_delivered, fresh.loan_stopped, fresh.spain, fresh.spain_checked, fresh.lithuania_relations, fresh.kowno_talks, fresh.zaolzie,
    fresh.zaolzie_talks, fresh.zaolzie_condemned, fresh.demands, fresh.demands_ours], [null, null, false, false, null, false, false, null, null, null, false, null, false]);
  const values = (y, m) => { const F = PolishForeign.state({}, T(y, m)); return [F.west, F.army, F.zaolzie, F.demands, F.lithuania_relations]; };
  assert.deepEqual(values(1936, 8), [30, 25, null, null, false]);
  assert.deepEqual(values(1936, 9), [35, 29, null, null, false]);
  assert.deepEqual(values(1936, 10), [35, 31, null, null, false]);
  assert.deepEqual(values(1938, 3), [30, 31, null, null, true]);
  assert.deepEqual(values(1938, 10), [20, 31, 'taken', null, true]);
  assert.deepEqual(values(1939, 1), [20, 31, 'taken', 'secret', true]);
  assert.deepEqual(values(1939, 3), [40, 36, 'taken', 'secret', true]);
  assert.deepEqual(values(1939, 8), [35, 36, 'taken', 'secret', true]);
  const course = PolishForeign.HISTORICAL_COURSE, steps = course.map(s => s.from);
  assert.deepEqual(steps, steps.slice().sort((a, b) => a - b), 'in the order of the dates');
  assert.deepEqual(course.slice(12).map(s => s.event), ['rhineland', 'french_loan', 'spain_aid', 'spain_arms', 'anschluss', 'kowno', 'prague_alliance', 'olza', 'prague_call', 'sudetes', 'zaolzie', 'hitler_demands', 'gdansk_ceded', 'pact', 'spring_1939', 'pact_strike', 'hitler_breaks', 'paris_talks', 'pomerania_demand', 'pact_officers', 'pomerania_ceded', 'pact_coup', 'passage', 'last_days']);
  assert.equal(course.find(s => s.event === 'hitler_chancellor').from, T(1933, 2));
  for (const id of Object.keys(CARDS).concat(Object.keys(WORLD))) assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
  // The silent course month by month reaches the same values as the list.
  const c = at('french_loan', {cabinet: 'out'});
  for (let t = T(1936, 9); t <= T(1939, 8); t += 1) {
    c.Q.time = t;
    settle(c);
    const F = PolishForeign.state({}, t);
    assert.deepEqual([c.F.west, c.F.army, c.F.zaolzie, c.F.demands, c.F.lithuania_relations], [F.west, F.army, F.zaolzie, F.demands, F.lithuania_relations], H.ym(t));
  }
});

test('2.30: each card comes only in its month of a running chapter IV with a cabinet at work, once, and only in its situations', () => {
  for (const [id, spec] of Object.entries(CARDS)) {
    for (const cabinet of ALL) assert.equal(due(at(id, {cabinet})), spec.due.includes(cabinet), id + ' ' + cabinet);
    const c = at(id, {cabinet: spec.due[0]}), t = c.Q.time;
    for (const other of [t - 1, t + 1]) { c.Q.time = other; assert.equal(due(c), false, id); }
    c.Q.time = t;
    c.S.chapter.number = 3; assert.equal(due(c), false, id + ' in chapter III');
    c.S.chapter.number = 4;
    c.S.chapter.status = 'ended'; assert.equal(due(c), false);
    c.S.chapter.status = 'active';
    c.S.cabinet.status = 'resigned'; assert.equal(due(c), false, 'no cabinet at work');
    c.S.cabinet.status = 'active';
    c.S.negotiation = {kind: 'cabinet', phase: 'draft', mandatory: true};
    assert.equal(due(c), false, 'a cabinet being formed');
    c.S.negotiation = null;
    assert.equal(due(c), true);
    c.F.done[id] = {};
    assert.equal(due(c), false, 'once');
    // A save of 2.29 has the state without the new fields.
    const o = at(id, {cabinet: spec.due[0]});
    for (const key of ['loan', 'loan_delivered', 'loan_stopped', 'spain', 'spain_checked', 'lithuania_relations', 'kowno_talks', 'zaolzie', 'zaolzie_talks', 'zaolzie_condemned', 'demands', 'demands_ours']) delete o.F[key];
    assert.equal(due(o), true);
    show(o);
    settle(o);
  }
  assert.equal(due(at('kowno', {foreign: {lithuania_open: true}})), false, 'the border opened in 1927');
});

const QUIET = {
  war: S => { S.chapter_three.revolution = {status: 'war'}; },
  'the Tymczasowy Rząd Ludowy': S => { S.cabinet.revolution = true; },
  'Soviet Poland': S => { S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true, continues: 'soviet'}; S.chapter_three.soviet = {cards: {}}; S.cabinet.soviet = true; },
};
test('2.30: quiet abroad — no card comes and the month changes nothing', () => {
  for (const id of Object.keys(CARDS)) {
    for (const [name, set] of Object.entries(QUIET)) {
      const c = alone(at(id, {cabinet: CARDS[id].due[0]}));
      set(c.S);
      assert.equal(PolishForeign.quietAbroad(c.S), true, name);
      assert.equal(due(c), false, id + ', ' + name);
      if (id === 'last_days' || id === 'hitler_breaks') c.F.done.spring_1939 = {};
      c.F.demands = 'secret';
      settle(c);
      assert.deepEqual([c.F.done[id], moved(c), c.F.notes], [{t: c.Q.time, choice: 'none'}, {}, []], id + ', ' + name);
    }
  }
});

test('2.30: the four pages of news come in every situation, also quiet abroad and while a cabinet is being formed, and change nothing', () => {
  const TEXT = {hitler_chancellor: /^Hitler kanclerzem Niemiec Prezydent Niemiec powołał Adolfa Hitlera .*komunistów i socjalistów\.$/,
    rhineland: /^Niemcy wracają nad Ren Hitler wprowadził wojsko do Nadrenii.*własnego ogrodu\.$/,
    anschluss: /^Austria przyłączona do Niemiec Niemieckie wojsko wkroczyło do Austrii.*z trzech stron\.$/,
    sudetes: /^Hitler zajmuje Sudety Hitler zażądał od Czechosłowacji Sudetów.*czeskimi umocnieniami\.$/};
  for (const id of Object.keys(WORLD)) {
    for (const cabinet of ALL) assert.equal(due(at(id, {cabinet})), true, id + ' ' + cabinet);
    for (const set of Object.values(QUIET)) { const q = at(id); set(q.S); assert.equal(due(q), true, id); }
    const c = at(id, {cabinet: 'out'}), t = c.Q.time;
    c.S.negotiation = {kind: 'cabinet', phase: 'draft', mandatory: true};
    assert.equal(due(c), true, 'a cabinet being formed');
    c.S.negotiation = null;
    // A page that was not read in its month (another event took the month) comes in the next one, and only then closes.
    for (const [other, open] of [[t - 1, false], [t + 1, true], [t + 2, false]]) { c.Q.time = other; assert.equal(due(c), open, id + ' ' + (other - t)); }
    c.Q.time = t;
    show(c);
    assert.deepEqual(ids(c.engine), ['seen']);
    assert.equal(flat(find(c.engine, 'seen').title), 'Dalej.');
    assert.match(page(c.engine), TEXT[id]);
    PolishForeign.worldSeen(c.Q, id);
    assert.deepEqual([moved(c), c.F.done[id].choice], [{}, 'seen']);
    settledOnce(c, 'seen');
    const n = alone(at(id));
    settle(n);
    assert.deepEqual([n.F.done[id], moved(n), n.F.notes], [undefined, {}, []], 'still open after its first month');
    n.Q.time = t + 1;
    assert.equal(due(n), true);
    settle(n);
    assert.deepEqual([n.F.done[id], moved(n), n.F.notes], [{t: t + 1, choice: 'none'}, {}, []]);
    assert.equal(due(n), false);
  }
  assert.throws(() => PolishForeign.worldSeen(at('kowno').Q, 'kowno'), /not due/);
});

test('2.30: without an answer the cabinet acts at the settlement, with one month of news; later without news', () => {
  const EFFECT = {french_loan: {west: 5, army: 4}, spain_aid: {}, spain_arms: {army: 2}, kowno: {west: -5}, zaolzie: {west: -10}, hitler_demands: {}, hitler_breaks: {west: -5}, last_days: {}};
  const NEWS = {french_loan: 'Francja pożycza Polsce dwa miliardy franków na zbrojenia.',
    kowno: 'Po śmierci żołnierza na granicy Polska postawiła Litwie ultimatum. Litwa ustąpiła i oba państwa wymieniły posłów.',
    zaolzie: 'Rząd postawił Pradze ultimatum, a wojsko zajęło Zaolzie.'};
  for (const id of Object.keys(CARDS)) {
    const c = alone(at(id, {cabinet: 'out'})), t = c.Q.time;
    settle(c, t - 1);
    assert.equal(c.F.done[id], undefined);
    settle(c);
    assert.deepEqual(c.F.done[id], {t, choice: id === 'spain_aid' ? 'none' : 'cabinet'}, id);
    assert.deepEqual(moved(c), EFFECT[id], id);
    c.Q.time = t + 1;
    assert.equal(PolishForeign.notice(c.Q), NEWS[id] || '', id);
    const late = alone(at(id, {cabinet: 'out'}));
    settle(late, t + 1);
    assert.deepEqual([moved(late), late.F.notes], [EFFECT[id], []], id + ' later without news');
  }
  const z = alone(at('zaolzie', {cabinet: 'out'}));
  settle(z);
  assert.deepEqual([z.F.zaolzie, z.F.zaolzie_condemned], ['taken', false]);
  const k = alone(at('kowno', {cabinet: 'out'}));
  settle(k);
  assert.equal(k.F.lithuania_relations, true);
  const open = alone(at('kowno', {foreign: {lithuania_open: true}}));
  settle(open);
  assert.deepEqual([open.F.done.kowno.choice, moved(open), open.F.notes], ['none', {}, []]);
  const d = alone(at('hitler_demands', {cabinet: 'out'}));
  settle(d);
  assert.deepEqual([d.F.demands, d.F.demands_ours], ['secret', false]);
  const ours = alone(at('spain_arms'));
  settle(ours);
  assert.deepEqual([ours.F.done.spain_arms.choice, moved(ours)], ['none', {}], 'an unanswered card of our premier');
  // After the collection of the party the cabinet still sells.
  const aid = answer(at('spain_aid', {cabinet: 'member'}), 'collect');
  settle(aid);
  assert.deepEqual([aid.F.done.spain_arms.choice, aid.F.army - aid.start.army], ['cabinet', 2]);
});

test('2.30, pożyczka: the factories give work from their month and arms in two years, whoever governs but the sanacja', () => {
  const c = at('french_loan');
  show(c);
  assert.deepEqual(ids(c.engine), ['factories', 'arms']);
  assert.match(page(c.engine), /a Francja zabiega o sojuszników\. Pożycza nam dwa miliardy franków/);
  assert.match(sub(c.engine, 'factories'), /^Koszt: 0 jednostek budżetu\. Budowa daje pracę i bezrobocie spada\./);
  choose(c, 'factories');
  assert.match(page(c.engine), /^Pożyczka z Francji Francja wypłaca pożyczkę w gotówce\. /);
  assert.deepEqual([moved(c), c.F.loan, c.F.loan_at], [{west: 5}, 'factories', T(1936, 9)]);
  settledOnce(c, 'factories');
  const inputs = t => { const x = {works_units: 0, works_output_pp: 0, orders_output_pp: 0}; PolishSecurity.oursInputs(c.S, t, x); return [x.works_units, x.works_output_pp, x.orders_output_pp]; };
  assert.deepEqual(PolishSecurity.LOAN_WORKS, {units: 1, output: 0.3});
  assert.deepEqual([inputs(T(1936, 8)), inputs(T(1936, 9)), inputs(T(1939, 5))], [[0, 0, 0], [1, 0.3, 0], [1, 0.3, 0]]);
  c.S.cabinet.sanacja = true;
  assert.deepEqual(inputs(T(1937, 1)), [0, 0, 0], 'not under the sanacja');
  c.S.cabinet.sanacja = false;
  c.F.loan = 'arms';
  assert.deepEqual(inputs(T(1937, 1)), [0, 0, 0]);
  c.F.loan = 'factories';
  settle(c, T(1938, 8));
  c.start = snapshot(c);
  assert.equal(c.F.loan_delivered, false);
  settle(c, T(1938, 9));
  settle(c, T(1938, 9));
  assert.deepEqual([moved(c), c.F.loan_delivered], [{army: 5}, true]);
});

test('2.30, pożyczka: the arms come at once in part and in January 1939, unless Zaolzie was taken by an ultimatum', () => {
  const c = answer(at('french_loan'), 'arms');
  assert.match(page(c.engine), /Polska zamawia we francuskich fabrykach działa i sprzęt dla wojska\./);
  assert.deepEqual(moved(c), {west: 8, army: 3});
  settledOnce(c, 'arms');
  settle(c, T(1938, 12));
  assert.equal(c.F.loan_delivered, false);
  c.start = snapshot(c);
  settle(c, T(1939, 1));
  settle(c, T(1939, 2));
  assert.deepEqual([moved(c), c.F.loan_delivered], [{army: 5}, true]);
  // Both ultimatums stop the rest: our own and the cabinet's.
  const stop = at('zaolzie', {foreign: {loan: 'arms', loan_at: T(1936, 9)}});
  show(stop);
  assert.match(sub(stop.engine, 'ultimatum'), /wzrasta \(\+4\)\. Francja wstrzyma też dostawy broni z pożyczki\.$/);
  choose(stop, 'ultimatum');
  assert.match(page(stop.engine), /razem z Hitlerem\. Francja wstrzymuje dostawy broni z pożyczki\.$/);
  const quietly = at('zaolzie', {cabinet: 'member', foreign: {loan: 'arms', loan_at: T(1936, 9)}});
  assert.match(page(answer(quietly, 'leave').engine), /witane przez tłumy\. Francja wstrzymuje dostawy broni z pożyczki\.$/);
  const silent = at('zaolzie', {cabinet: 'out', foreign: {loan: 'arms', loan_at: T(1936, 9)}});
  settle(silent);
  for (const x of [stop, quietly, silent]) {
    assert.equal(x.F.loan_stopped, true);
    const army = x.F.army;
    settle(x, T(1939, 1));
    assert.deepEqual([x.F.army, x.F.loan_delivered], [army, false]);
  }
  // The factories at home and the arms already delivered do not depend on France.
  for (const foreign of [{loan: 'factories'}, {loan: 'arms', loan_delivered: true}, {}]) {
    const free = at('zaolzie', {foreign});
    show(free);
    assert.doesNotMatch(sub(free.engine, 'ultimatum'), /z pożyczki/);
    choose(free, 'ultimatum');
    assert.doesNotMatch(page(free.engine), /z pożyczki/);
    assert.equal(free.F.loan_stopped, false);
  }
});

test('2.30: the loan of our premier brings the army 3 points closer to PPS', () => {
  const c = at('french_loan'), before = PolishSecurity.armyRelation(c.S);
  assert.equal(PolishSecurity.ARMY4.loan, 3);
  c.F.loan = 'arms';
  assert.equal(PolishSecurity.armyRelation(c.S) - before, 3);
  c.F.loan = 'factories';
  assert.equal(PolishSecurity.armyRelation(c.S) - before, 3);
  delete c.S.foreign;
  assert.equal(PolishSecurity.armyRelation(c.S), before);
});

test('2.30, pomoc dla Hiszpanii: the collection and staying aside, with only the clauses that happen', () => {
  const c = at('spain_aid', {cabinet: 'out'});
  show(c);
  assert.deepEqual(ids(c.engine), ['collect', 'aside']);
  assert.match(page(c.engine), /Prasa katolicka i narodowa trzyma stronę buntowników\.$/);
  assert.equal(sub(c.engine, 'collect'), 'Koszt: 1 jednostka środków. Listy składek krążą wśród członków związków, legalnie i bez komunistów. Niezadowolenie Lewicy PPS spada (−3), a socjaliści Europy przyjmują to z uznaniem. Stosunki z Kościołem (−3) i chadecją (−2) się pogarszają.');
  assert.equal(sub(c.engine, 'aside'), 'Koszt: 0 jednostek środków. „Robotnik” pisze o Hiszpanii, ale partia niczego nie organizuje. Stosunki z Kościołem się nie pogarszają i niezadowolenie Centrum PPS spada (−2). Niezadowolenie Lewicy PPS wzrasta (+4), a część robotników przechodzi do komunistów.');
  choose(c, 'collect');
  assert.match(page(c.engine), /Centrala związków zawodowych rozpisuje zbiórkę/);
  assert.deepEqual(moved(c), {cash: -1, left: -3, lsi: 3, church: -3, pschd: -2});
  c.F.done.spain_arms = {};
  settledOnce(c, 'collect');

  // The KPP is illegal, and the voters go over to it all the same.
  const a = at('spain_aid', {cabinet: 'member'}), workers = votes(a.S, 'pps', 'workers'), kpp = votes(a.S, 'kpp', 'workers');
  answer(a, 'aside');
  assert.match(page(a.engine), /Ochotników werbują sami komuniści\.$/);
  const {votes: lost, ...rest} = moved(a);
  assert.deepEqual(rest, {left: 4, centre: -2});
  assert.ok(lost < 0);
  assert.ok(Math.abs(votes(a.S, 'pps', 'workers') - 0.97 * workers) < 1e-6, '3% of the workers who vote PPS');
  assert.ok(Math.abs(votes(a.S, 'kpp', 'workers') - kpp - 0.03 * workers) < 1e-6);

  const bare = at('spain_aid', {cabinet: 'sanacja', left: false, centre: false});
  show(bare);
  assert.equal(sub(bare.engine, 'collect'), 'Koszt: 1 jednostka środków. Listy składek krążą wśród członków związków, legalnie i bez komunistów. Socjaliści Europy przyjmują to z uznaniem. Stosunki z Kościołem (−3) i chadecją (−2) się pogarszają.');
  assert.equal(sub(bare.engine, 'aside'), 'Koszt: 0 jednostek środków. „Robotnik” pisze o Hiszpanii, ale partia niczego nie organizuje. Stosunki z Kościołem się nie pogarszają. Część robotników przechodzi do komunistów.');
  choose(bare, 'collect');
  assert.deepEqual(moved(bare), {cash: -1, lsi: 3, church: -3, pschd: -2});
  // Without a recorded relation with the Church its sentence is left out.
  const none = at('spain_aid', {cabinet: 'out'});
  delete none.rel.church;
  PolishForeign.aidView(none.Q);
  assert.match(none.Q.pl_fr_collect_line, /przyjmują to z uznaniem\.$/);
  const poor = at('spain_aid', {cabinet: 'out'});
  poor.S.party_orgs.cash = 0;
  show(poor);
  assert.deepEqual([find(poor.engine, 'collect').canChoose, sub(poor.engine, 'collect')], [false, 'Wymaga 1 jednostki środków.']);
});

test('2.30, broń dla Hiszpanii: our premier sells on the quiet, openly or not at all; not in a cabinet with the communists', () => {
  const c = at('spain_arms');
  show(c);
  assert.deepEqual(ids(c.engine), ['quiet', 'open', 'keep']);
  assert.match(page(c.engine), /Republika prosi nas mimo to o zaopatrzenie lotnicze/);
  assert.equal(sub(c.engine, 'open'), 'Koszt: 1 jednostka budżetu. Samoloty idą na kredyt, a ochotnicy dostają paszporty. Niezadowolenie Lewicy PPS spada (−4), a socjaliści Europy przyjmują to z uznaniem. Stosunki z Kościołem (−5) i chadecją (−3) się pogarszają, wzburzenie prawicy wzrasta (+3), a Francja i Anglia mają nam za złe, że łamiemy wspólną umowę.');
  assert.equal(sub(c.engine, 'keep'), 'Koszt: 0 jednostek budżetu. Broń zostaje w magazynach, a straż graniczna zawraca ochotników. Prawica nie ma nam czego zarzucić, ale niezadowolenie Lewicy PPS wzrasta (+4), a socjaliści Europy są rozczarowani.');
  choose(c, 'quiet');
  assert.match(page(c.engine), /Z Gdyni wypływają statki/);
  assert.deepEqual([moved(c), c.F.spain, c.S.economy.pool_log.at(-1).pl], [{budget: 1, army: 2}, 'quiet', 'Sprzedaż broni do Hiszpanii']);
  settledOnce(c, 'quiet');
  const o = answer(at('spain_arms'), 'open');
  assert.match(page(o.engine), /Polska wypowiada umowę o nieinterwencji\./);
  assert.deepEqual([moved(o), o.F.spain, o.S.economy.pool_log.at(-1).pl], [{budget: -1, left: -4, lsi: 8, church: -5, pschd: -3, right: 3, west: -5}, null, 'Samoloty dla Republiki Hiszpańskiej']);
  settledOnce(o, 'open');
  const k = answer(at('spain_arms'), 'keep');
  assert.match(page(k.engine), /Polska dotrzymuje umowy o nieinterwencji\./);
  assert.deepEqual(moved(k), {left: 4, lsi: -5});
  settledOnce(k, 'keep');

  const bare = at('spain_arms', {left: false});
  show(bare);
  assert.equal(sub(bare.engine, 'open'), 'Koszt: 1 jednostka budżetu. Samoloty idą na kredyt, a ochotnicy dostają paszporty. Socjaliści Europy przyjmują to z uznaniem. Stosunki z Kościołem (−5) i chadecją (−3) się pogarszają, wzburzenie prawicy wzrasta (+3), a Francja i Anglia mają nam za złe, że łamiemy wspólną umowę.');
  assert.equal(sub(bare.engine, 'keep'), 'Koszt: 0 jednostek budżetu. Broń zostaje w magazynach, a straż graniczna zawraca ochotników. Prawica nie ma nam czego zarzucić, ale socjaliści Europy są rozczarowani.');
  choose(bare, 'open');
  assert.deepEqual(moved(bare), {budget: -1, lsi: 8, church: -5, pschd: -3, right: 3, west: -5});
  const none = at('spain_arms');
  delete none.rel.church;
  PolishForeign.armsView(none.Q);
  assert.match(none.Q.pl_fr_open_line, /przyjmują to z uznaniem\. Wzburzenie prawicy wzrasta \(\+3\), a Francja i Anglia mają nam za złe, że łamiemy wspólną umowę\.$/);
  const poor = at('spain_arms');
  poor.S.economy.budget = -3;
  show(poor);
  assert.deepEqual([find(poor.engine, 'open').canChoose, sub(poor.engine, 'open')], [false, 'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.']);
  for (const key of ['partner_ids', 'supporter_ids']) {
    const r = at('spain_arms');
    r.S.cabinet[key] = r.S.cabinet[key].concat('kpp');
    assert.equal(due(r), false, 'the communists: ' + key);
    assert.equal(due(Object.assign(r, {id: 'spain_aid'})), false);
    settle(r);
    assert.deepEqual([r.F.done.spain_arms.choice, moved(r)], ['none', {}]);
  }
});

test('2.30, broń dla Hiszpanii: a quiet sale comes out in March 1937 once in three', () => {
  assert.equal(PolishForeign.ARMS.exposed.chance, 1 / 3);
  const games = both(() => { const c = alone(answer(at('spain_arms'), 'quiet')); c.start = snapshot(c); return c; }, 'foreign:spain:exposed', () => 1 / 3, c => {
    settle(c, T(1937, 2));
    assert.equal(c.F.spain_checked, false);
    c.Q.time = T(1937, 3);
    settle(c);
    settle(c);
    c.Q.time = T(1937, 4);
  });
  assert.deepEqual([moved(games.true), games.true.F.spain_checked], [{west: -3, right: 3}, true]);
  assert.equal(PolishForeign.notice(games.true.Q), 'Zagraniczne gazety opisały polską broń wysyłaną do Hiszpanii pod obcymi papierami. Prawica zarzuca rządowi, że zbroi czerwonych.');
  assert.deepEqual([moved(games.false), PolishForeign.notice(games.false.Q)], [{}, '']);
  const k = alone(answer(at('spain_arms'), 'keep'));
  settle(k, T(1937, 3));
  assert.equal(k.S.rng.rolls['foreign:spain:exposed'], undefined);
});

const KOWNO_TALKS = {west: 3, right: 3};
test('2.30, Kowno: our premier gives the ultimatum or accepts the talks', () => {
  const c = at('kowno');
  show(c);
  assert.deepEqual(ids(c.engine), ['ultimatum', 'talks']);
  assert.match(page(c.engine), /^„Na Kowno!” Hitler przyłączył właśnie Austrię do Niemiec\./);
  assert.equal(sub(c.engine, 'ultimatum'), 'Koszt: 0 jednostek środków. Litwa ma w dwa dni zgodzić się na wymianę posłów, inaczej wkroczy wojsko. Pochody ustają i wzburzenie prawicy spada (−3). Niezadowolenie Lewicy PPS wzrasta (+4), bo rząd socjalistów grozi małemu sąsiadowi wojną, a Francja i Anglia przyjmują to źle.');
  assert.equal(sub(c.engine, 'talks'), 'Koszt: 1 jednostka budżetu. Litwa boi się także Niemiec i może zgodzić się na stosunki bez przymusu, ale nie musi. Niezadowolenie Lewicy PPS spada (−2). Prawica woła, że rząd puścił płazem śmierć żołnierza, i jej wzburzenie wzrasta (+3).');
  for (const id of ['leave', 'persuade', 'urge', 'threat']) assert.equal(status(c, id).available, false, id);
  choose(c, 'ultimatum');
  assert.match(page(c.engine), /Paryż i Londyn przyjmują to źle\.$/);
  assert.deepEqual([moved(c), c.F.lithuania_relations], [{west: -5, right: -3, left: 4}, true]);
  settledOnce(c, 'ultimatum');
  const t = answer(at('kowno'), 'talks');
  assert.match(page(t.engine), /Polska przyjmuje komisję i proponuje Litwie rozmowy/);
  assert.deepEqual([moved(t), t.F.lithuania_relations], [Object.assign({budget: -1, left: -2}, KOWNO_TALKS), false]);
  settledOnce(t, 'talks');

  const bare = at('kowno', {left: false});
  bare.S.party_orgs.cash = 0;
  bare.S.economy.budget = -3;
  show(bare);
  assert.match(sub(bare.engine, 'ultimatum'), /spada \(−3\)\. Francja i Anglia przyjmują to źle\.$/);
  assert.deepEqual([find(bare.engine, 'talks').canChoose, sub(bare.engine, 'talks')], [false, 'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.']);
  bare.S.economy.budget = 5;
  show(bare);
  assert.equal(sub(bare.engine, 'talks'), 'Koszt: 1 jednostka budżetu. Litwa boi się także Niemiec i może zgodzić się na stosunki bez przymusu, ale nie musi. Prawica woła, że rząd puścił płazem śmierć żołnierza, i jej wzburzenie wzrasta (+3).');
  choose(bare, 'talks');
  assert.equal(moved(bare).left, undefined);
});

test('2.30, Kowno: Lithuania answers in May 1938, evenly', () => {
  const games = both(() => at('kowno'), 'foreign:kowno:talks', () => 0.5, c => {
    alone(answer(c, 'talks'));
    c.start = snapshot(c);
    settle(c, T(1938, 4));
    assert.deepEqual([moved(c), c.F.kowno_talks.settled], [{}, undefined]);
    c.Q.time = T(1938, 5);
    settle(c);
    settle(c);
    c.Q.time = T(1938, 6);
  });
  const seen = k => [games[k].F.kowno_talks, games[k].F.lithuania_relations, moved(games[k]), PolishForeign.notice(games[k].Q)];
  assert.deepEqual(seen(true), [{won: true, settled: true}, true, {right: -2}, 'Litwa zgodziła się nawiązać stosunki z Polską. Do Kowna jedzie polski poseł, a przez granicę ruszają pociągi i poczta.']);
  assert.deepEqual(seen(false), [{won: false, settled: true}, false, {right: 2}, 'Litwa zerwała rozmowy i granica zostaje zamknięta.']);
});

test('2.30, Kowno: under another premier PPS leaves it, persuades the cabinet to either course or threatens', () => {
  const c = at('kowno', {cabinet: 'member'});
  show(c);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'urge', 'threat']);
  assert.equal(sub(c.engine, 'leave'), 'Koszt: 0 jednostek środków. Rząd postawi Litwie ultimatum, a niezadowolenie Lewicy PPS wzrasta (+3).');
  assert.equal(sub(c.engine, 'persuade'), 'Koszt: 2 jednostki środków. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi. Jeśli się zgodzi, Litwa dostanie propozycję rozmów zamiast ultimatum, a wzburzenie prawicy wzrośnie (+3).');
  assert.equal(sub(c.engine, 'urge'), 'Koszt: 0 jednostek środków. Rząd i tak się ku temu skłania, więc głos naszych ministrów przeważa szalę. Stosunki z partią premiera się poprawiają (+3), ale niezadowolenie Lewicy PPS wyraźnie wzrasta (+5).');
  assert.match(sub(c.engine, 'threat'), /więc premier ustąpi, ale jego partia będzie miała nam to za złe \(−3\)\. Litwa dostanie propozycję rozmów zamiast ultimatum, a wzburzenie prawicy wzrośnie \(\+3\)\.$/);
  for (const id of ['ultimatum', 'talks']) assert.equal(status(c, id).available, false, id);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd stawia Litwie ultimatum i Litwa ustępuje\./);
  assert.deepEqual([moved(c), c.F.lithuania_relations], [{west: -5, left: 3}, true]);
  settledOnce(c, 'leave');
  const u = answer(at('kowno', {cabinet: 'member'}), 'urge');
  assert.match(page(u.engine), /Rząd stawia Litwie ultimatum i Litwa ustępuje\./);
  assert.deepEqual(moved(u), {west: -5, left: 5, psl_piast: 3});
  settledOnce(u, 'urge');

  const urge = options => { const o = at('kowno', options); show(o); const text = sub(o.engine, 'urge').replace(/^.*przeważa szalę\. ?/, ''); choose(o, 'urge'); return [text, moved(o)]; };
  assert.deepEqual(urge({cabinet: 'sanacja'}), ['Stosunki z sanacją się poprawiają (+3), ale niezadowolenie Lewicy PPS wyraźnie wzrasta (+5).', {west: -5, left: 5, bbwr: 3}]);
  assert.deepEqual(urge({cabinet: 'member', left: false}), ['Stosunki z partią premiera się poprawiają (+3).', {west: -5, psl_piast: 3}]);
  assert.deepEqual(urge({cabinet: 'expert'}), ['Niezadowolenie Lewicy PPS wyraźnie wzrasta (+5).', {west: -5, left: 5}]);
  assert.deepEqual(urge({cabinet: 'expert', left: false}), ['', {west: -5}]);

  const games = persuasion('kowno');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Rząd przyjmuje komisję i proponuje Litwie rozmowy/);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd stawia Litwie ultimatum/);
  assert.deepEqual([moved(games.true), moved(games.false)], [Object.assign({cash: -2, left: -2}, KOWNO_TALKS), {cash: -2, west: -5}]);
  assert.ok(games.true.F.kowno_talks && !games.false.F.kowno_talks);
  const t = answer(at('kowno', {cabinet: 'member'}), 'threat');
  assert.match(page(t.engine), /Premier ustępuje przed groźbą\. Rząd przyjmuje komisję/);
  assert.deepEqual(moved(t), Object.assign({psl_piast: -3, left: -2}, KOWNO_TALKS));
  const s = threatToSanacja('kowno');
  assert.deepEqual([moved(s.true), moved(s.false), s.false.S.cabinet.pps_threat_discounted], [Object.assign({bbwr: -3, left: -2}, KOWNO_TALKS), {bbwr: -3, west: -5}, true]);
  const gone = at('kowno', {cabinet: 'member', left: false});
  show(gone);
  assert.equal(sub(gone.engine, 'leave'), 'Koszt: 0 jednostek środków. Rząd postawi Litwie ultimatum.');
});

test('2.30, Zaolzie: our premier takes it or talks with Prague', () => {
  const c = at('zaolzie');
  show(c);
  assert.deepEqual(ids(c.engine), ['ultimatum', 'talks']);
  assert.match(page(c.engine), /^Zaolzie W Monachium Niemcy, Włochy, Francja i Anglia .*znalazły się też ziemie, o które upomina się Polska\. .* postawić Pradze ultimatum\.$/);
  assert.equal(sub(c.engine, 'ultimatum'), 'Koszt: 0 jednostek środków. Praga ustąpi w ciągu doby i wojsko wejdzie na Zaolzie wśród wiwatów. Poparcie PPS rośnie, a wzburzenie prawicy spada (−4). Francja i Anglia uznają, że dzielimy Czechosłowację razem z Hitlerem, a niezadowolenie Lewicy PPS wzrasta (+4).');
  choose(c, 'ultimatum');
  assert.match(page(c.engine), /razem z Hitlerem\.$/);
  assert.deepEqual([moved(c), c.F.zaolzie], [{west: -10, votes: 0.5, right: -4, left: 4}, 'taken']);
  settledOnce(c, 'ultimatum');
  const t = answer(at('zaolzie'), 'talks');
  assert.match(page(t.engine), /Polska nie stawia ultimatum i wysyła do Pragi delegację\./);
  assert.deepEqual([moved(t), t.F.zaolzie], [{budget: -1, west: 3, right: 3}, 'talks']);
  settledOnce(t, 'talks');
  const bare = at('zaolzie', {left: false});
  bare.S.party_orgs.cash = 0;
  bare.S.economy.budget = -3;
  show(bare);
  assert.match(sub(bare.engine, 'ultimatum'), /spada \(−4\)\. Francja i Anglia uznają, że dzielimy Czechosłowację razem z Hitlerem\.$/);
  assert.deepEqual([find(bare.engine, 'talks').canChoose, sub(bare.engine, 'talks')], [false, 'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.']);
});

test('2.30, Zaolzie: Prague answers in December 1938 by the years of our relations', () => {
  const chance = F => Math.round(100 * PolishForeign.zaolzieChance(F));
  assert.deepEqual([chance({prague: 0}), chance({prague: 1}), chance({prague: 2, prague_friendship: true}), chance({prague: 3}), chance({prague: 3, prague_friendship: true})], [40, 55, 85, 85, 95]);
  const run = cabinet => both(() => at('zaolzie', {cabinet}), 'foreign:zaolzie:talks', c => PolishForeign.zaolzieChance(c.F), c => {
    if (cabinet === 'pps') answer(c, 'talks'); else answer(c, 'threat');
    alone(c);
    c.start = snapshot(c);
    settle(c, T(1938, 11));
    assert.deepEqual([moved(c), c.F.zaolzie], [{}, 'talks']);
    c.Q.time = T(1938, 12);
    settle(c);
    settle(c);
    c.Q.time = T(1939, 1);
  });
  const games = run('pps'), seen = c => [c.F.zaolzie, moved(c), PolishForeign.notice(c.Q)];
  assert.deepEqual(seen(games.true), ['agreed', {right: -3, votes: 0.5}, 'Praga oddała Polsce gminy na Zaolziu, w których większość mieszkańców to Polacy.']);
  assert.deepEqual(seen(games.false), ['lost', {right: 2}, 'Rozmowy z Pragą o Zaolziu skończyły się niczym.']);
  assert.deepEqual(moved(run('member').true), {right: -3}, 'the credit only for our premier');
});

test('2.30, Zaolzie: under another premier', () => {
  const c = at('zaolzie', {cabinet: 'member'});
  show(c);
  assert.deepEqual(ids(c.engine), ['leave', 'urge', 'persuade', 'threat']);
  assert.match(page(c.engine), /^Zaolzie W Monachium/);
  assert.equal(sub(c.engine, 'leave'), 'Koszt: 0 jednostek środków. Rząd postawi ultimatum i wojsko zajmie Zaolzie, a niezadowolenie Lewicy PPS wzrasta (+3).');
  assert.equal(sub(c.engine, 'urge'), 'Koszt: 0 jednostek środków. Rząd i tak się ku temu skłania, a nasi ministrowie dzielą z nim zasługę. Poparcie PPS trochę rośnie i stosunki z partią premiera się poprawiają (+3). Niezadowolenie Lewicy PPS wyraźnie wzrasta (+5), a socjaliści Europy się od nas odwracają.');
  assert.match(sub(c.engine, 'persuade'), /tylko później i bez pewności\. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi\.$/);
  assert.match(sub(c.engine, 'threat'), /\(−3\)\. Zamiast ultimatum będą rozmowy z Pragą: potrwają do zimy i mogą skończyć się niczym\.$/);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd stawia Pradze ultimatum\. Praga je przyjmuje/);
  assert.deepEqual([moved(c), c.F.zaolzie], [{west: -10, left: 3}, 'taken']);
  settledOnce(c, 'leave');
  const u = answer(at('zaolzie', {cabinet: 'sanacja'}), 'urge');
  assert.deepEqual(moved(u), {west: -10, votes: 0.3, bbwr: 3, left: 5, lsi: -3});
  settledOnce(u, 'urge');
  const bare = at('zaolzie', {cabinet: 'expert', left: false});
  show(bare);
  assert.equal(sub(bare.engine, 'urge'), 'Koszt: 0 jednostek środków. Rząd i tak się ku temu skłania, a nasi ministrowie dzielą z nim zasługę. Poparcie PPS trochę rośnie. Socjaliści Europy się od nas odwracają.');
  assert.equal(sub(bare.engine, 'leave'), 'Koszt: 0 jednostek środków. Rząd postawi ultimatum i wojsko zajmie Zaolzie.');
  choose(bare, 'urge');
  assert.deepEqual(moved(bare), {west: -10, votes: 0.3, lsi: -3});
  const games = persuasion('zaolzie');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Rząd nie stawia ultimatum i wysyła do Pragi delegację\./);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd stawia Pradze ultimatum\./);
  assert.deepEqual([moved(games.true), games.true.F.zaolzie, moved(games.false), games.false.F.zaolzie], [{cash: -2, west: 3, right: 3}, 'talks', {cash: -2, west: -10}, 'taken']);
  const s = threatToSanacja('zaolzie');
  assert.deepEqual([moved(s.true), s.true.F.zaolzie, moved(s.false), s.false.F.zaolzie], [{bbwr: -3, west: 3, right: 3}, 'talks', {bbwr: -3, west: -10}, 'taken']);
});

test('2.30, Zaolzie: outside the cabinet PPS marches or condemns what the cabinet has done', () => {
  const c = at('zaolzie', {cabinet: 'out'});
  c.S.parliament.next_election = Object.assign({}, c.S.parliament.next_election, {time: T(1940, 9)});
  show(c);
  assert.deepEqual(ids(c.engine), ['march', 'condemn']);
  assert.equal(page(c.engine), 'Zaolzie Rząd wysłał Pradze ultimatum, a wojsko zajęło Zaolzie, gdzie mieszka wielu Polaków. Na ulicach wiwatują tłumy. W tych samych dniach Hitler zajmuje Sudety, które oddały mu w Monachium Francja i Anglia. W partii jedni chcą świętować z całym krajem, a drudzy uważają, że Polska wzięła udział w rozbiorze sąsiada, który mógł walczyć z Niemcami po naszej stronie.');
  assert.equal(sub(c.engine, 'march'), 'Koszt: 0 jednostek środków. Sztandary PPS idą obok sztandarów organizacji rządowych. Poparcie PPS trochę rośnie i rząd jest nam życzliwszy (+5). Niezadowolenie Lewicy PPS wzrasta (+4), a socjaliści Europy się od nas odwracają.');
  assert.equal(sub(c.engine, 'condemn'), 'Koszt: 0 jednostek środków. Rada Naczelna uchwala, że rząd poszedł ręka w rękę z Hitlerem, a cenzura zdejmuje uchwałę z gazet. Niezadowolenie Lewicy PPS spada (−4), a socjaliści Europy przyjmują nasz głos z uznaniem. Poparcie PPS spada, a rząd jest nam wyraźnie bardziej wrogi (−6).');
  choose(c, 'march');
  assert.match(page(c.engine), /Związki i organizacje PPS idą w pochodach/);
  assert.deepEqual([moved(c), c.F.zaolzie, c.F.zaolzie_condemned], [{west: -10, votes: 0.3, bbwr: 5, left: 4, lsi: -3}, 'taken', false]);
  settledOnce(c, 'march');
  const k = answer(at('zaolzie', {cabinet: 'right'}), 'condemn');
  assert.match(page(k.engine), /Rada Naczelna PPS uchwala, że Polska wzięła udział w rozbiorze Czechosłowacji\./);
  assert.deepEqual([moved(k), k.F.zaolzie, k.F.zaolzie_condemned], [{west: -10, left: -4, lsi: 5, votes: -0.5, zln: -6}, 'taken', true]);
  settledOnce(k, 'condemn');
  assert.deepEqual(moved(answer(at('zaolzie', {cabinet: 'support'}), 'march')), {west: -10, votes: 0.3, psl_piast: 5, left: 4, lsi: -3}, 'backing from outside is outside');
  const bare = at('zaolzie', {cabinet: 'right', left: false});
  bare.S.cabinet.party = null;
  show(bare);
  assert.match(sub(bare.engine, 'march'), /rządowych\. Poparcie PPS trochę rośnie\. Socjaliści Europy się od nas odwracają\.$/);
  assert.match(sub(bare.engine, 'condemn'), /na pierwszej stronie\. Socjaliści Europy przyjmują nasz głos z uznaniem\. Poparcie PPS spada\.$/);
  // The censorship only under the sanacja and under a right that governs in an authoritarian way; elsewhere „Robotnik” prints the resolution.
  const free = at('zaolzie', {cabinet: 'support'});
  show(free);
  assert.match(sub(free.engine, 'condemn'), /^Koszt: 0 jednostek środków\. Rada Naczelna uchwala, że rząd poszedł ręka w rękę z Hitlerem, a „Robotnik” drukuje uchwałę na pierwszej stronie\. /);
  choose(free, 'condemn');
  assert.match(page(free.engine), /rozbiorze Czechosłowacji\. „Robotnik” drukuje uchwałę na pierwszej stronie\.$/);
  const harsh = at('zaolzie', {cabinet: 'right'});
  harsh.S.cabinet.imposed = 'national_coup';
  show(harsh);
  assert.match(sub(harsh.engine, 'condemn'), /a cenzura zdejmuje uchwałę z gazet\. /);
  choose(harsh, 'condemn');
  assert.match(page(harsh.engine), /Cenzura zdejmuje uchwałę z gazet, ale ulotki z jej tekstem krążą po fabrykach\.$/);
  // The arms ordered in France by an earlier premier of ours: the result says that the deliveries stop, whatever PPS does outside.
  for (const choice of ['march', 'condemn']) {
    const d = answer(at('zaolzie', {cabinet: 'out', foreign: {loan: 'arms', loan_at: T(1936, 9)}}), choice);
    assert.match(page(d.engine), / Francja wstrzymuje dostawy broni z pożyczki\.$/, choice);
    assert.equal(d.F.loan_stopped, true);
  }
  // An election of the Sejm in the next month.
  for (const [month, near] of [[10, false], [11, true], [12, false], [13, false]]) {
    const e = at('zaolzie', {cabinet: 'out'});
    e.S.parliament.next_election = Object.assign({}, e.S.parliament.next_election, {time: T(1938, 1) + month - 1});
    show(e);
    assert.equal(/Na ulicach wiwatują tłumy, a za miesiąc są wybory do Sejmu\. W tych samych/.test(page(e.engine)), near, 'month ' + month);
    assert.equal(/Na ulicach wiwatują tłumy\. W tych samych/.test(page(e.engine)), !near);
  }
});

const SHOCK = c => c.S.economy.shocks.find(s => s.id === 'foreign_demands:output');
test('2.30, żądania: our premier tells the allies or keeps the secret', () => {
  const c = at('hitler_demands');
  show(c);
  assert.deepEqual(ids(c.engine), ['tell', 'secret', 'accept']);
  assert.equal(page(c.engine), 'Żądania Hitlera Niemcy już trzeci raz zażądały w poufnych rozmowach, żeby Polska zgodziła się na przyłączenie Gdańska do Niemiec oraz na niemiecką autostradę i kolej przez Pomorze. W zamian obiecują przedłużyć umowę o nieagresji do dwudziestu pięciu lat. Francja i Anglia nic o tych żądaniach nie wiedzą, a w kraju nie wie o nich nikt poza rządem.');
  choose(c, 'tell');
  assert.match(page(c.engine), /Polska powiadamia Paryż i Londyn/);
  const s = SHOCK(c);
  assert.deepEqual([moved(c), c.F.demands, s.channel, s.value, s.starts_at, s.ends_at], [{west: 5}, 'told', 'output', -0.1, T(1939, 1), T(1939, 7)]);
  settledOnce(c, 'tell');
  const q = answer(at('hitler_demands'), 'secret');
  assert.match(page(q.engine), /zachowuje je w tajemnicy\.$/);
  assert.deepEqual([moved(q), q.F.demands, q.F.demands_ours, SHOCK(q)], [{}, 'secret', true, undefined]);
  settledOnce(q, 'secret');
});

test('2.30: the declaration of 1934 stands unless we rejected it, had it rejected or nothing was signed', () => {
  const signed = (choice, won) => PolishForeign.declarationSigned({done: {berlin_declaration: {choice, won}}});
  for (const choice of ['sign', 'leave', 'criticise', 'silent', 'seen', 'cabinet', 'historical']) assert.equal(signed(choice), true, choice);
  for (const choice of ['refuse', 'none']) assert.equal(signed(choice), false, choice);
  for (const choice of ['persuade', 'threat']) assert.deepEqual([signed(choice, true), signed(choice, false)], [false, true]);
  assert.equal(PolishForeign.declarationSigned({done: {}}), true);
  const c = at('hitler_demands', {cabinet: 'member'});
  c.F.done.berlin_declaration = {choice: 'refuse'};
  show(c);
  assert.match(page(c.engine), /przez Pomorze\. W zamian obiecują umowę o nieagresji na dwadzieścia pięć lat\. Rząd je odrzuca i trzyma w tajemnicy przed krajem i przed sojusznikami\.$/);
});

test('2.30, żądania: under another premier PPS keeps the secret, persuades the cabinet or reveals them', () => {
  const c = at('hitler_demands', {cabinet: 'member'});
  show(c);
  assert.deepEqual(ids(c.engine), ['keep', 'persuade', 'reveal']);
  assert.equal(status(c, 'threat').available, false);
  assert.match(sub(c.engine, 'persuade'), /^Koszt: 2 jednostki środków\. Im lepsze .* Jeśli się zgodzi, sojusznicy dowiedzą się/);
  choose(c, 'keep');
  assert.match(page(c.engine), /Nasi ministrowie milczą\.$/);
  assert.deepEqual([moved(c), c.F.demands, c.F.demands_ours], [{}, 'secret', false]);
  settledOnce(c, 'keep');
  const games = persuasion('hitler_demands');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Rząd powiadamia Paryż i Londyn/);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd odrzuca żądania Hitlera i trzyma je w tajemnicy\./);
  assert.deepEqual([moved(games.true), games.true.F.demands, !!SHOCK(games.true), moved(games.false), games.false.F.demands, !!SHOCK(games.false)],
    [{cash: -2, west: 5}, 'told', true, {cash: -2}, 'secret', false]);
});

test('2.30, żądania: after the revelation the premier dismisses our ministers unless he needs us', () => {
  const first = 'Koszt: 0 jednostek środków. Kraj i sojusznicy dowiadują się prawdy, a nasza wiarygodność rośnie (+5). Ludzie boją się wojny i przez pół roku produkcja jest trochę niższa. ';
  const reveal = (cabinet, prepare = () => {}) => {
    const c = at('hitler_demands', {cabinet});
    prepare(c);
    show(c);
    const line = sub(c.engine, 'reveal');
    assert.ok(line.startsWith(first));
    choose(c, 'reveal');
    assert.deepEqual([c.F.demands, SHOCK(c).value, c.S.cabinet.status], ['told', -0.1, 'active']);
    const {west, credibility, ...rest} = moved(c);
    assert.deepEqual([west, credibility], [5, 5]);
    settledOnce(c, 'reveal');
    return {line: line.slice(first.length), rest, mode: c.S.cabinet.pps_mode, inside: PolishForeign.inCabinet(c.S), text: page(c.engine), c};
  };
  const majority = c => { c.S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie', 'bbwr']; c.S.cabinet.portfolios.labor = 'pps'; };
  const out = reveal('member', majority);
  assert.equal(out.line, 'Stosunki z partią premiera wyraźnie się pogarszają (−10), a premier usunie naszych ministrów z rządu, bo ma większość także bez nas.');
  assert.deepEqual([out.rest, out.mode, out.inside, out.c.S.cabinet.portfolios.labor], [{psl_piast: -10}, 'opposition', false, 'expert']);
  assert.ok(!out.c.S.cabinet.partner_ids.includes('pps') && out.c.S.cabinet.partner_ids.includes('psl_piast'));
  assert.match(out.text, /„Robotnik” drukuje żądania Hitlera na pierwszej stronie\. .* Premier usuwa naszych ministrów z rządu\.$/);
  const kept = reveal('member');
  assert.equal(kept.line, 'Stosunki z partią premiera wyraźnie się pogarszają (−10), ale premier nie usunie naszych ministrów, bo bez nas nie może rządzić.');
  assert.deepEqual([kept.rest, kept.mode], [{psl_piast: -10}, 'member']);
  assert.match(kept.text, /Premier jest oburzony, ale bez naszych głosów nie może rządzić\.$/);
  const camp = reveal('sanacja', c => { strong(c); c.S.cabinet.supporter_ids = []; });
  assert.equal(camp.line, 'Stosunki z sanacją wyraźnie się pogarszają (−10), a premier usunie naszych ministrów z rządu, bo sanacja może rządzić bez nas.');
  assert.deepEqual([camp.rest, camp.mode, camp.inside], [{bbwr: -10}, 'opposition', false]);
  const needed = reveal('sanacja', c => { c.rel.pilsudski = c.start.rel.pilsudski = 90; PolishGovernment.syncRelations(c.Q); assert.equal(PolishSecurity.resistChance(c.Q), 1); });
  assert.equal(needed.line, 'Stosunki z sanacją wyraźnie się pogarszają (−10), ale premier nie usunie naszych ministrów, bo bez nas nie może rządzić.');
  assert.deepEqual([needed.rest, needed.mode], [{bbwr: -10}, 'member']);
  const expert = reveal('expert', majority);
  assert.deepEqual([expert.line, expert.rest, expert.mode], ['Premier usunie naszych ministrów z rządu, bo ma większość także bez nas.', {}, 'opposition']);
  const alone = reveal('expert');
  assert.deepEqual([alone.line, alone.rest, alone.mode], ['Premier nie usunie naszych ministrów, bo bez nas nie może rządzić.', {}, 'member']);
});

test('2.30, wiosna 1939: Prague, the guarantee and the Air Defence Loan come at the settlement of March 1939, without a page', () => {
  const spring = (options, prepare = () => {}) => {
    const c = at('hitler_demands', options);
    prepare(c);
    alone(c);
    settle(c, T(1939, 2));
    assert.equal(c.F.done.spring_1939, undefined);
    c.start = snapshot(c);
    c.Q.time = T(1939, 3);
    settle(c);
    settle(c);
    c.Q.time = T(1939, 4);
    return [moved(c), c.F.done.spring_1939.choice, PolishForeign.notice(c.Q)];
  };
  const prague = 'Niemieckie wojsko zajęło Pragę. Czechy i Morawy są odtąd pod władzą Hitlera.', guarantee = ' Anglia, a za nią Francja, obiecały Polsce pomoc, gdyby Niemcy zagroziły jej niepodległości.';
  assert.deepEqual(spring({cabinet: 'out'}), [{west: 20, army: 5}, 'cabinet', prague + guarantee + ' Rząd rozpisał Pożyczkę Obrony Przeciwlotniczej. PPS i związki weszły do jej komitetu i wezwały robotników do wpłat.']);
  assert.deepEqual(spring({foreign: {zaolzie: 'lost'}}), [{west: 20, army: 5}, 'cabinet', prague + ' Razem z nimi Niemcy zajęli Zaolzie.' + guarantee + ' Rząd rozpisał Pożyczkę Obrony Przeciwlotniczej, a związki wezwały robotników do wpłat.']);
  assert.deepEqual(spring({foreign: {zaolzie: 'lost'}}, c => QUIET.war(c.S)), [{}, 'none', prague + ' Razem z nimi Niemcy zajęli Zaolzie.']);
  const late = alone(at('hitler_demands'));
  settle(late, T(1939, 4));
  assert.deepEqual([moved(late), late.F.notes], [{west: 20, army: 5}, []]);
});

test('2.30, maj 1939: every situation reads the page with what returns, each sentence with its effect', () => {
  const A1 = 'Hitler ogłosił też, że Gdańska żądał od nas już kilka miesięcy temu. Londyn żąda wyjaśnień, dlaczego to ukryliśmy, a wzburzenie prawicy wzrasta (+3).';
  const A2 = 'Hitler ogłosił też, że Gdańska żądał już kilka miesięcy temu. Rząd ukrył to przed krajem i przed sojusznikami.';
  const B1 = 'Pięć lat temu PPS ostrzegała w Sejmie, że Hitler zerwie umowę, kiedy będzie mu wygodnie. Nasza wiarygodność rośnie (+3).';
  const B2 = 'Pod umową jest podpis naszego rządu i prawica przypomina to na każdym wiecu. Nasza wiarygodność spada (−3).';
  const C1 = 'W marcu Hitler zajął resztę Czech. Jesienią PPS ostrzegała, czym skończy się rozbiór sąsiada: nasza wiarygodność rośnie (+3).';
  const signedText = 'Hitler zrywa umowę Hitler ogłosił, że umowa z 1934 roku już nie obowiązuje, bo Polska związała się z Anglią, i otwarcie zażądał Gdańska. Rząd odpowiedział, że Polska nie da się odepchnąć od Bałtyku.';
  const otherText = 'Hitler żąda Gdańska Hitler ogłosił, że Polska związała się z Anglią przeciw Niemcom, i otwarcie zażądał Gdańska. Rząd odpowiedział, że Polska nie da się odepchnąć od Bałtyku.';
  const cases = [
    [{demands: 'told'}, 'historical', [], {}],
    [{demands: 'secret', demands_ours: true}, 'historical', [A1], {west: -5, right: 3}],
    [{demands: 'secret'}, 'historical', [A2], {west: -5}],
    [{demands: 'secret'}, 'criticise', [A2, B1], {west: -5, credibility: 3}],
    [{demands: 'secret', zaolzie_condemned: true}, 'criticise', [B1, C1], {west: -5, credibility: 6}],
    [{demands: 'secret', demands_ours: true, zaolzie_condemned: true}, 'sign', [A1, B2, C1], {west: -5, right: 3}],
    [{demands: 'told'}, 'sign', [B2], {credibility: -3}],
    [{demands: 'told', zaolzie_condemned: true}, 'refuse', [C1], {credibility: 3}],
  ];
  for (const [foreign, declaration, lines, effect] of cases) {
    const make = () => { const c = at('hitler_breaks', {cabinet: 'out', foreign}); c.F.done.berlin_declaration = {choice: declaration}; return c; };
    const c = make();
    show(c);
    assert.deepEqual(ids(c.engine), ['seen']);
    assert.equal(page(c.engine), [declaration === 'refuse' ? otherText : signedText].concat(lines).join(' '));
    show(c);
    assert.deepEqual(moved(c), {}, 'the view changes nothing');
    PolishForeign.breaksChoose(c.Q, 'seen');
    assert.deepEqual(moved(c), effect);
    settledOnce(c, 'seen');
    const s = alone(make());
    s.F.done.spring_1939 = {};
    settle(s);
    assert.deepEqual([moved(s), s.F.done.hitler_breaks.choice, s.F.notes], [effect, 'cabinet', []]);
  }
});

test('2.30, sierpień 1939: our premier mobilises or waits; everyone else reads the page', () => {
  const c = at('last_days');
  show(c);
  assert.deepEqual(ids(c.engine), ['mobilise', 'wait']);
  assert.match(page(c.engine), /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją już przy naszej granicy\. .*zerwała rozmowy\.$/);
  choose(c, 'mobilise');
  assert.match(page(c.engine), /Na murach zawisają plakaty mobilizacyjne\./);
  assert.deepEqual(moved(c), {army: 4, west: -4});
  settledOnce(c, 'mobilise');
  const w = answer(at('last_days'), 'wait');
  assert.match(page(w.engine), /Plakaty zawisają na murach dzień później\.$/);
  assert.deepEqual(moved(w), {});
  settledOnce(w, 'wait');
  for (const cabinet of ALL.slice(1)) {
    const s = at('last_days', {cabinet});
    show(s);
    assert.deepEqual(ids(s.engine), ['seen'], cabinet);
    assert.match(page(s.engine), /a następnego dnia zarządził znowu\. PPS i związki zawodowe wzywają robotników do obrony kraju\./);
    assert.equal(/Nasi przywódcy proponują naczelnemu wodzowi współpracę, ale odpowiedzi nie dostają\.$/.test(page(s.engine)), !INSIDE.includes(cabinet), cabinet);
    PolishForeign.lastChoose(s.Q, 'seen');
    assert.deepEqual(moved(s), {});
  }
});

test('2.30, epilog: the readiness of the army and the trust of the West at their thresholds; not in Soviet Poland', () => {
  const c = at('last_days', {cabinet: 'out'});
  c.Q.time = T(1939, 9);
  const red = ' W drugiej połowie września od wschodu wkracza Armia Czerwona.';
  const view = foreign => { if (foreign) Object.assign(c.F, foreign); PolishSecurity.septemberView(c.Q); return [c.Q.pl_epi_2, c.Q.pl_epi_allies]; };
  const X = PolishSecurity.SEPTEMBER;
  assert.equal(view({army: 39})[0], X.advance[1]);
  assert.equal(view({army: 40})[0], 'Polskie wojsko stawia twardy opór i na wielu odcinkach zatrzymuje niemieckie dywizje pancerne, a działa przeciwlotnicze bronią miast przed samolotami. Czołgi stają pod Warszawą dopiero po dwóch tygodniach.');
  const passive = 'Francja i Anglia wypowiadają Niemcom wojnę, ale ich wojska nie ruszają Polsce na pomoc.' + red;
  assert.equal(view({west: 29})[1], 'Francja i Anglia długo się wahają, zanim wypowiedzą Niemcom wojnę, a ich wojska nie ruszają Polsce na pomoc.' + red);
  assert.equal(view({west: 30})[1], passive);
  assert.equal(view({west: 59})[1], passive);
  assert.equal(view({west: 60})[1], 'Francja i Anglia wypowiadają Niemcom wojnę i francuskie wojsko uderza na zachodzie, ale za słabo, żeby odciągnąć Niemców od Polski.' + red);
  // On the page the paragraph stands between the government and Warsaw.
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  c.engine.goToScene('polish_chapter_four');
  const text = page(c.engine), places = [c.Q.pl_epi_3, c.Q.pl_epi_allies, c.Q.pl_epi_4].map(p => text.indexOf(p));
  assert.ok(places[0] > 0 && places[0] < places[1] && places[1] < places[2], text);
  delete c.S.foreign;
  assert.deepEqual(view(), [X.advance[1], passive], 'without a recorded state');
  QUIET['Soviet Poland'](c.S);
  PolishSecurity.septemberView(c.Q);
  assert.equal(c.Q.pl_epi_allies, '');
});

// The real chapter IV, played month by month from the first day of `from`.
function playChapterFour(from, until, change = () => {}, prefer = []) {
  const engine = dendry.restoreState(load(4), 'pl'), Q = engine.state.qualities, met = [], pages = {}, ours = Object.keys(CARDS).concat(Object.keys(WORLD));
  const order = prefer.concat(['begin', 'opposition', 'own', 'own_c4', 'reject', 'protest', 'refuse', 'condemn', 'run', 'restrain']);
  let changed = false;
  quietly(() => {
    engine.goToScene('polish_chapter_four');
    for (let steps = 0; steps < 20000 && !(Q.time >= until && engine.state.sceneId === 'main') && Q.S.chapter.status !== 'ended'; steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') {
        pages[Q.time] = page(engine);
        if (!changed && Q.time >= from) { change(Q); changed = true; }
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()));
        continue;
      }
      const event = sid.replace('polish_event_', '');
      if (ours.includes(event)) met.push([H.ym(Q.time), event, ids(engine).join(',')]);
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i, id: c.id || '', ok: c.canChoose !== false})).filter(c => c.ok);
      const c = order.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
      engine.choose(c.i);
    }
  });
  return {engine, Q, met, pages, F: Q.S.foreign};
}

test('2.30: the whole chapter IV with PPS in opposition — the pages and the cards in their order, the news, August before the epilogue', () => {
  const out = playChapterFour(T(1935, 6), T(1939, 9));
  assert.deepEqual(out.met, [['1936-03', 'rhineland', 'seen'], ['1936-10', 'spain_aid', 'collect,aside'], ['1938-03', 'anschluss', 'seen'], ['1938-10', 'sudetes', 'seen'],
    ['1938-10', 'zaolzie', 'march,condemn'], ['1939-05', 'hitler_breaks', 'seen'], ['1939-08', 'last_days', 'seen']]);
  assert.equal(out.Q.S.chapter.reason, 'end_of_august_1939');
  assert.match(out.pages[T(1936, 10)], /Francja pożycza Polsce dwa miliardy franków na zbrojenia\./);
  assert.match(out.pages[T(1938, 4)], /Po śmierci żołnierza na granicy Polska postawiła Litwie ultimatum\./);
  assert.match(out.pages[T(1939, 4)], /Niemieckie wojsko zajęło Pragę\..*obiecały Polsce pomoc.*Pożyczkę Obrony Przeciwlotniczej/);
  assert.doesNotMatch(out.pages[T(1938, 11)] + out.pages[T(1939, 2)], /wojsko zajęło Zaolzie\.|Hitler/);
  assert.deepEqual([out.F.west, out.F.army, out.F.zaolzie, out.F.zaolzie_condemned, out.F.demands], [35, 36, 'taken', true, 'secret']);
  assert.deepEqual(PolishRules.validateState(out.Q.S), []);
});

test('2.30: with ministers in the cabinet of the sanacja the page of Austria comes before the card of Lithuania', () => {
  const out = playChapterFour(T(1938, 2), T(1938, 4), Q => { Q.S.cabinet.pps_mode = 'member'; Q.S.cabinet.partner_ids = ['pps']; }, ['leave']);
  assert.deepEqual(out.met.slice(-2), [['1938-03', 'anschluss', 'seen'], ['1938-03', 'kowno', 'leave,persuade,urge,threat']]);
});

test('2.30: in a real chapter III the page of Hitler comes in February 1933', () => {
  const engine = dendry.restoreState(load(3), 'pl'), Q = engine.state.qualities;
  let met = 0;
  quietly(() => {
    engine.goToScene('polish_chapter_three');
    for (let steps = 0; steps < 12000 && Q.time < T(1933, 3); steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') { assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize())); continue; }
      if (sid === 'polish_event_hitler_chancellor') { met += 1; assert.equal(Q.time, T(1933, 2)); }
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i, id: c.id || '', ok: c.canChoose !== false})).filter(c => c.ok);
      const c = ['begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn', 'against', 'abstain'].map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) ||
        open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
      engine.choose(c.i);
    }
  });
  assert.equal(met, 1);
});

test('2.30: the pages in English are written in English, and no page shows an empty insert', () => {
  const polish = /Koszt|jednost|Polska|Rząd |[Ss]tosunki|Niezadowolenie|\bnie |undefined|NaN|null/, empty = /undefined|NaN|null|\. 0|\.\.|\s0\s?$/;
  for (const id of Object.keys(CARDS).concat(Object.keys(WORLD))) {
    for (const cabinet of ALL) {
      for (const lang of ['en', 'pl']) {
        for (const factions of [true, false]) {
          const make = () => at(id, {cabinet, lang, left: factions, centre: factions, foreign: {loan: 'arms'}});
          const c = make(), bad = lang === 'en' ? polish : empty;
          if (!due(c)) continue;
          show(c);
          const all = page(c.engine) + ' ' + c.engine.getCurrentChoices().map(x => flat(x.title) + ' ' + flat(x.subtitle)).join(' ');
          assert.doesNotMatch(all, bad, id + ' ' + cabinet);
          assert.doesNotMatch(all, empty, id + ' ' + cabinet);
          for (const o of ids(c.engine)) {
            if (o === 'seen' || find(c.engine, o).canChoose === false) continue;
            const e = answer(make(), o);
            assert.doesNotMatch(page(e.engine), bad, id + '.' + o);
          }
        }
      }
    }
  }
});

test('2.30: the card „Sprawy zagraniczne” follows Zaolzie and the occupation of Prague', () => {
  const view = c => { PolishForeign.cardView(c.Q); return [c.Q.pl_fr_text.split('. ')[2] + '.', PolishForeign.optionStatus(c.Q, 'prague')]; };
  const before = view(at('kowno'));
  assert.deepEqual(before, ['Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno.', {available: true, reason: ''}]);
  const taken = view(at('hitler_demands'));
  assert.deepEqual(taken, ['Czechosłowacja nie wybaczyła nam ultimatum w sprawie Zaolzia, a z Litwą dzieli nas spór o Wilno.',
    {available: false, reason: 'Po ultimatum w sprawie Zaolzia Praga nie chce z nami rozmawiać.'}]);
  const agreed = view(at('hitler_demands', {foreign: {zaolzie: 'agreed'}}));
  assert.deepEqual(agreed, ['Z Czechosłowacją zakończyliśmy spór o Zaolzie, a z Litwą dzieli nas spór o Wilno.', {available: true, reason: ''}]);
  for (const zaolzie of ['taken', 'agreed', 'lost']) {
    const gone = view(at('hitler_breaks', {foreign: {zaolzie}}));
    assert.deepEqual(gone, ['Czechosłowacji już nie ma, a z Litwą dzieli nas spór o Wilno.', {available: false, reason: 'Czechosłowacji już nie ma: w Pradze rządzą Niemcy.'}], zaolzie);
  }
});
