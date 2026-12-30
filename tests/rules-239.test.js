'use strict';

// Z — 2.39 (stage 10 of foreign policy, the corrections after the measurements): the condition in Paris (D1 A), the coup of the military in answer to the
// consent to the Soviet garrisons (D2 A), the strike against the pact with Hitler (D4 B), the epilogue of that pact during a civil war (D6 A) and the event
// cards that wait a month in chapter IV (P3 A).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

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
const SEATS = {bbwr: 40, pps: 160, psl_wyzwolenie: 40, psl_piast: 40, npr: 30, pschd: 20, zln: 80, jewish_rep: 8, other_minorities_rep: 12, kpp: 14};
const KINDS = {
  pps: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr']},
  wide: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr', 'pschd', 'other_minorities_rep']},
  alone: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'npr']},
  kpp: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_wyzwolenie', 'kpp']},
  backed_by_kpp: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'npr'], supporters: ['kpp', 'psl_piast']},
  kpp_leads: {party: 'kpp', pm: 'kpp_premier', mode: 'member', partners: ['kpp', 'pps']},
  member: {party: 'psl_piast', pm: 'witos', mode: 'member', partners: ['psl_piast', 'psl_wyzwolenie', 'pps', 'npr']},
  member_kpp: {party: 'psl_wyzwolenie', pm: 'thugutt', mode: 'member', partners: ['psl_wyzwolenie', 'pps'], supporters: ['kpp']},
  right: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast', 'zln', 'pschd']},
  sanacja: {party: null, pm: 'slawek', partners: [], sanacja: true},
};
function game(id, {cabinet = 'pps', lang = 'pl', foreign = {}, when = [1939, 2], formed = [1937, 1]} = {}) {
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
  Object.assign(S.cabinet, {status: 'active', party: K.party, pm: K.pm, pms_name: null, pps_mode: K.mode || 'opposition', partner_ids: K.partners.slice(), supporter_ids: (K.supporters || []).slice(),
    sanacja: !!K.sanacja, imposed: K.imposed || null, agreement_ids: [], pps_threat_discounted: false, dismissal_motion: null, majority: true, kpp_refused: 0, portfolios: Object.assign({}, S.cabinet.portfolios, {interior: 'expert'}), formed_at: T(formed[0], formed[1])});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50, jewish_rep: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  S.actors.pps.credibility = 50;
  S.politics.violence = 15;
  PolishPolitics.rightState(S).mobilisation = 20;
  S.actors.pps.strategy = Object.assign({}, S.actors.pps.strategy, {ussr_stance: null});
  delete S.actors.lsi;
  PolishSecurity.lsiState(S);
  for (const id of ['rail', 'industry']) Object.assign(S.unions[id], {reach: 40, readiness: 30});
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), {west: 45, army: 36, moscow: 2}, foreign);
  delete S.foreign.done[id];
  // Z — 2.36: the card on the passage of the Red Army comes before the last days of peace; here it has been answered (rules-236).
  if (id === 'last_days') S.foreign.done.passage = {t: Q.time, choice: 'refuse'};
  const c = {engine, Q, S, F: S.foreign, id};
  c.start = snapshot(c);
  return c;
}
function snapshot(c) {
  const S = c.S, f = S.actors.pps.factions, r = S.actors.relations;
  return {west: c.F.west, army: c.F.army, moscow: c.F.moscow, relation: c.F.army_moscow || 0, right: PolishPolitics.rightState(S).mobilisation, cash: S.party_orgs.cash, budget: S.economy.budget,
    lsi: PolishSecurity.lsiRelation(S), lewica: f.lewica.dissent, centrum: f.centrum.dissent, kpp: r.kpp, zln: r.zln, pschd: r.pschd, bbwr: r.bbwr};
}
// What changed since the start, without the zeros.
const changes = c => { const now = snapshot(c), out = {}; for (const k of Object.keys(now)) { const d = Math.round((now[k] - c.start[k]) * 100) / 100; if (d) out[k] = d; } return out; };
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls['foreign:' + key] = value; return c; };
const title = (c, id) => tidy(flat(find(c, id).title));
const why = (c, id) => { const x = find(c, id); assert.equal(x.canChoose, false, id); return tidy(flat(x.subtitle)); };
const notes = c => c.F.notes_t === c.Q.time ? c.F.notes : [];
const earned = (c, id) => PolishTopbar.ACHIEVEMENTS.find(a => a.id === id).test(c.Q, c.S);
const epilogue = c => ['date', '1', '2', '3', 'allies', '4'].map(k => c.Q['pl_epi_' + k]);

const PATH = {moscow: 2, mutual: {t: 200, by: 'x', via: 'foreign_card'}, air: 'accepted', air_t: 206};
const garrisons = (o = {}) => { const c = game('soviet_garrisons', Object.assign({when: [1939, 5]}, o, {foreign: Object.assign({}, PATH, o.foreign)})); c.S.chapter_four.army_coup = null; return c; };
// The turnout of both sides: the military win or lose.
const fight = (c, wins) => {
  Object.assign(c.S.rng.rolls, {'army_coup:1:pils:turnout': wins ? 0.999 : 0, 'army_coup:1:legal:turnout': wins ? 0 : 0.999});
  for (const u of Object.values(c.S.unions)) Object.assign(u, wins ? {reach: 0, readiness: 0} : {});
  return c;
};

// ---- D1 A and D4 B ------------------------------------------------------------------------------------------------------------------------------------------

test('2.39: the chance of the condition in Paris rises half as fast', () => {
  assert.deepEqual([0, 48, 60, 80, 100].map(west => PolishForeign.parisChance({west})), [0.1, 0.1, 0.25, 0.5, 0.75]);
});

test('2.39: the strike against the pact with Hitler wins less often, the strikes for the land do not change', () => {
  const c = game('pact_strike', {cabinet: 'right', when: [1939, 3]}), S = c.S;
  const set = (value, front) => { for (const u of Object.values(S.unions)) Object.assign(u, {reach: value, readiness: value}); c.F.pact_front = front; return PolishSecurity.landStrikeChance(S, 'c4_pact'); };
  assert.deepEqual([set(100, null), set(100, 'all'), set(60, null), set(60, 'all'), set(20, 'all')], [0.45, 0.55, 0.25, 0.35, 0.1]);
  const {c4_gdansk: g, c4_pomorze: p} = PolishSecurity.LAND_STRIKE;
  assert.deepEqual([g, p], [{bonus: 0.15, max: 0.75}, {bonus: 0.25, max: 0.80}]);
  // The line names the declaration only when it raises the chance.
  const named = (value, front) => { set(value, front); return PolishSecurity.pactStrikeLine(c.Q).includes('większe dzięki odezwie całej opozycji'); };
  assert.deepEqual([named(60, 'all'), named(100, 'all'), named(20, 'all'), named(60, null)], [true, true, false, false]);
});

// ---- D2 A ------------------------------------------------------------------------------------------------------------------------------------------------------

const DIVISIONS = 'Sowieckie dywizje przekraczają granicę i zajmują wyznaczone im garnizony.';
const PLOT = 'Rząd podpisuje umowę o garnizonach. Na wiadomość o niej wojskowi skupieni wokół generalnego inspektora sił zbrojnych postanawiają obalić rząd, zanim sowieckie dywizje przekroczą granicę.';
const WITHDRAWN = 'Rząd wojskowy cofa zgodę na sowieckie garnizony i sowieckie dywizje nie wchodzą do Polski.';

test('2.39: the chance of the coup by the relation of the army before the consent, once in a game', () => {
  for (const [relation, chance] of [[0, 0.5], [40, 0.25], [80, 0.05]]) {
    const c = garrisons();
    c.F.army_moscow = 0;
    c.F.army_moscow = relation - PolishSecurity.armyRelation(c.S);
    assert.equal(PolishSecurity.armyRelation(c.S), relation);
    close(PolishForeign.garrisonsCoupChance(c.Q), chance);
    if (relation !== 40) continue;
    // A roll between the chance before and after the fall of the relation: no coup.
    answer(roll(c, 'garrisons:coup', 0.251), 'accept');
    assert.deepEqual([page(c), c.F.done.soviet_garrisons.coup, c.S.chapter_four.army_coup], ['Garnizony Armii Czerwonej ' + DIVISIONS, false, null]);
  }
  const had = garrisons();
  had.S.chapter_four.army_coup = {case: 'ours', closed: true, outcome: 'government'};
  assert.equal(PolishForeign.garrisonsCoupChance(had.Q), 0);
  assert.ok(sub(show(roll(had, 'garrisons:coup', 0)), 'accept').endsWith('a wojsko ufa rządowi znacznie mniej.'));
  choose(had, 'accept');
  assert.deepEqual([page(had), had.F.done.soviet_garrisons.coup, had.F.garrisons], ['Garnizony Armii Czerwonej ' + DIVISIONS, false, 'accepted']);
  assert.ok(sub(show(garrisons()), 'accept').endsWith('a wojsko ufa rządowi znacznie mniej i może odpowiedzieć przewrotem.'));
  assert.ok(sub(show(garrisons({lang: 'en'})), 'accept').endsWith('and the army trusts the cabinet much less and may answer with a coup.'));
});

test('2.39: the coup comes in the same month; the garrisons stand with the cabinet and fall with it', () => {
  for (const wins of [true, false]) {
    const c = fight(roll(garrisons(), 'garrisons:coup', 0), wins);
    answer(c, 'accept');
    assert.equal(page(c), 'Garnizony Armii Czerwonej ' + PLOT);
    assert.deepEqual([c.F.garrisons, c.F.moscow, c.F.done.soviet_garrisons.coup, PolishSecurity.armyCoupDue(c.Q), PolishSecurity.armyWarningDue(c.Q)], ['accepted', 3, true, true, false]);
    assert.deepEqual(c.S.history.reasons.filter(r => r.kind === 'army_coup_warning'), [{t: T(1939, 5), kind: 'army_coup_warning', case: 'ours', garrisons: true}]);
    choose(c, 'root');
    assert.equal(c.engine.state.sceneId, 'polish_event_c4_army_coup');
    assert.match(page(c), /^Zamach wojskowych Wojskowi skupieni wokół generalnego inspektora sił zbrojnych uważają zgodę na sowieckie garnizony za zdradę i chcą obalić rząd, który jej udzielił\. Oddziały wierne generalnemu inspektorowi/);
    choose(c, 'auto');
    const C = c.S.chapter_four.army_coup;
    assert.equal(C.outcome, wins ? 'military' : 'government');
    assert.deepEqual([page(c).includes(WITHDRAWN), page(c).includes(DIVISIONS), page(c).includes('Armii Czerwonej do Polski')], [wins, !wins, false]);
    assert.deepEqual([c.F.garrisons, c.F.passage, c.S.cabinet.imposed || null], wins ? ['withdrawn', null, 'army_coup'] : ['accepted', null, null]);
    assert.deepEqual([PolishSecurity.garrisonsEnd(c.S), PolishForeign.garrisonsDue(c.Q)], [!wins, false]);
    choose(c, 'close');
    assert.deepEqual(PolishRules.validateState(c.S), []);
  }
});

test('2.39: the fighting of that coup is never told as weeks long', () => {
  let long = 0;
  for (const rebels of [0, 0.25, 0.5, 0.75, 0.999]) for (const loyal of [0, 0.25, 0.5, 0.75, 0.999]) {
    const c = roll(garrisons(), 'garrisons:coup', 0);
    Object.assign(c.S.rng.rolls, {'army_coup:1:pils:turnout': rebels, 'army_coup:1:legal:turnout': loyal});
    PolishForeign.garrisonsChoose(c.Q, 'accept');
    const C = PolishSecurity.armyCoupAuto(c.Q);
    if (C.resolution.long) long += 1;
    assert.ok(!C.story.includes('kilka tygodni') && C.story.startsWith('Walki trwały kilka dni'), C.story);
  }
  assert.ok(long > 0, 'no long fight among the cases');
});

test('2.39: after the withdrawal the pact is denounced, the regiments leave and the usual September follows', () => {
  const c = fight(roll(garrisons(), 'garrisons:coup', 0), true);
  PolishForeign.garrisonsChoose(c.Q, 'accept');
  PolishSecurity.armyCoupAuto(c.Q);
  PolishSecurity.armyCoupClose(c.Q);
  settle(c);
  assert.deepEqual([c.F.moscow, c.F.mutual_closed, c.F.air_gone, c.F.garrisons, c.F.soviet_coup], [1, true, T(1939, 5), 'withdrawn', null]);
  assert.ok(notes(c).includes('mutual_denounced_air'), notes(c).join());
  c.Q.time = T(1939, 6);
  assert.ok(PolishForeign.notice(c.Q).includes('Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim, a sowieckie pułki lotnicze opuszczają Polskę.'));
  for (const m of [6, 7, 8]) {
    c.Q.time = T(1939, m);
    assert.deepEqual([PolishForeign.garrisonsDue(c.Q), PolishForeign.sovietCoupDue(c.Q), PolishSecurity.armyWarningDue(c.Q)], [false, false, false]);
    if (m === 8) assert.equal(PolishForeign.lastDue(c.Q), true, 'the last days of peace come');
    settle(c);
    assert.deepEqual([c.F.moscow, c.F.garrisons, c.F.soviet_coup], [1, 'withdrawn', null]);
  }
  c.Q.time = T(1939, 9);
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939'});
  assert.equal(PolishSecurity.septemberView(c.Q), PolishSecurity.septemberRegime(c.S));
  assert.equal(c.Q.pl_epi_1, PolishSecurity.SEPTEMBER.attack[1]);
  assert.deepEqual([earned(c, 'summer_1941'), earned(c, 'september')], [false, true]);
});

// ---- D6 A ------------------------------------------------------------------------------------------------------------------------------------------------------

test('2.39: the epilogue of the pact with Hitler while the civil war goes on', () => {
  const c = game('none', {cabinet: 'right', when: [1939, 8]});
  Object.assign(c.F, {berlin: 1, west: 100, army: 100, concession: {by: c.S.cabinet.id, pps: null, t1: T(1939, 1), t2: null, active: true, ended: null, pact: true}});
  c.S.chapter_three.revolution = {status: 'war'};
  assert.equal(PolishForeign.lastDue(c.Q), false, 'no page of the last days');
  c.Q.time = T(1939, 9);
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  Object.assign(c.Q, {pl_epi_allies: 'old', pl_epi_5: 'old'});
  assert.deepEqual([PolishSecurity.septemberView(c.Q), PolishSecurity.pactEnd(c.S), PolishSecurity.pactWarEnd(c.S), PolishSecurity.westEnd(c.S)], ['pact_war', false, true, false]);
  const text = ['Wojna domowa jeszcze trwa, gdy we wrześniu 1939 roku rząd prosi o pomoc niemieckiego sojusznika. Niemieckie dywizje wkraczają do Polski i razem z wojskiem rządowym uderzają na miasta, których bronią robotnicy.',
    'Oddziały robotnicze nie mają czym walczyć z czołgami i lotnictwem. Po kilku tygodniach walki wygasają, a ci, którzy ocaleli, ukrywają się albo przechodzą przez granicę.',
    'Niemieckie wojsko zostaje w kraju. Rząd utrzymuje się u władzy, ale o najważniejszych sprawach rozstrzyga odtąd niemieckie dowództwo.'];
  const last = 'Partia wraca do konspiracji, którą jej starsi działacze pamiętają z czasów caratu. Tym razem ma przeciw sobie własny rząd i jego niemieckiego sojusznika.';
  assert.deepEqual(epilogue(c).concat(c.Q.pl_epi_5), ['Wrzesień 1939'].concat(text, ['', last, '']));
  c.engine.goToScene('polish_chapter_four');
  for (const p of text.concat(last)) assert.ok(page(c).includes(p), page(c));
  for (const id of ['september', 'elected_government', 'premier_september', 'front_vistula', 'summer_1941']) assert.equal(earned(c, id), false, id);
  c.S.chapter_three.revolution = null;
  assert.equal(PolishSecurity.septemberView(c.Q), 'pact');
});

// ---- P3 A ------------------------------------------------------------------------------------------------------------------------------------------------------

const EVENT = id => 'polish_event_' + id;
const FIXED = ['hitler_breaks', 'paris_talks', 'national_plot', 'right_violence'].map(EVENT);
const CRITICISM = EVENT('pils_criticism');
// The events that the queue brings in this month out of `due`, each entered in turn.
function month(c, due) {
  const out = [];
  for (let id = PolishRules.nextEvent(c.Q, due); id; id = PolishRules.nextEvent(c.Q, due)) { c.S.events.active.phase = 'entered'; out.push(id.replace('polish_event_', '')); }
  return out;
}
const spoke = (c, t) => { c.S.politics.speeches = [{id: 'speech_test', t, response: null}]; assert.equal(PolishPolitics.criticismEventDue(c.Q), true); return c; };
const queue = when => { const c = game('none', {when}); c.S.events.resolved = {}; c.S.events.active = null; return c; };

test('2.39: the criticism waits in a month with three other events, comes next month, and in its last month as the fourth', () => {
  const c = spoke(queue([1939, 5]), T(1939, 5));
  assert.equal(PolishPolitics.criticismUntil(c.Q), T(1939, 7));
  const first = month(c, FIXED.slice(0, 3).concat(CRITICISM));
  assert.deepEqual([first.length, first.includes('pils_criticism')], [3, false]);
  assert.deepEqual([c.S.events.active, c.S.events.pending, Object.keys(c.S.events.resolved).some(k => k.startsWith(CRITICISM)), c.S.politics.speeches[0].response], [null, [], false, null]);
  c.Q.time = T(1939, 6);
  assert.deepEqual(month(c, [CRITICISM]), ['pils_criticism']);
  assert.deepEqual(month(spoke(queue([1939, 5]), T(1939, 5)), FIXED.slice(0, 2).concat(CRITICISM)).length, 3, 'with two others it comes at once');
  assert.equal(month(spoke(queue([1939, 5]), T(1939, 3)), FIXED.concat(CRITICISM)).length, 5, 'in its last month it comes');
  assert.equal(month(spoke(queue([1939, 8]), T(1939, 8)), FIXED.concat(CRITICISM)).length, 5, 'in the last month of the game it comes');
  const third = spoke(queue([1939, 5]), T(1939, 5));
  third.S.chapter.number = 3;
  assert.equal(month(third, FIXED.concat(CRITICISM)).length, 5, 'never outside chapter IV');
  assert.equal(month(queue([1939, 5]), FIXED).length, 4, 'fixed events are never held back');
});

test('2.39: of two movable events and two fixed ones the last in the queue waits', () => {
  const c = spoke(queue([1939, 3]), T(1939, 3)), got = month(c, FIXED.slice(0, 2).concat(CRITICISM, EVENT('army_plan')));
  assert.deepEqual([got.length, got.includes('army_plan'), got.includes('pils_criticism')], [3, true, false]);
});

test('2.39: the card of the garrisons counts for two events while a coup of the military may answer it', () => {
  const G = EVENT('soviet_garrisons'), at = () => { const c = garrisons(); c.S.events.resolved = {}; c.S.events.active = null; return c; };
  assert.equal(PolishSecurity.passagePlotOpen(at().Q), true);
  assert.deepEqual(month(at(), FIXED.slice(0, 2).concat(G)), ['hitler_breaks', 'paris_talks'], 'with two others it waits');
  assert.deepEqual(month(at(), FIXED.slice(0, 1).concat(G)), ['hitler_breaks', 'soviet_garrisons'], 'with one other it comes');
  const had = at();
  had.S.chapter_four.army_coup = {case: 'ours', closed: true, outcome: 'government'};
  assert.equal(month(had, FIXED.slice(0, 2).concat(G)).length, 3, 'after a coup of the military it counts for one');
  const july = at();
  july.Q.time = T(1939, 7);
  assert.equal(month(july, FIXED.concat(G)).length, 5, 'in its last month it comes');
});

test('2.39: each card with a window waits only before its last month, and the settlement does not close it while it waits', () => {
  for (const [id, key, first, last] of [['army_money', 'army_money_36', [1936, 11], [1936, 12]], ['army_money', 'army_money_37', [1937, 11], [1937, 12]], ['army_money', 'army_money_38', [1938, 11], [1938, 12]],
    ['army_command', 'army_command', [1938, 1], [1938, 2]], ['army_people', 'army_people', [1938, 6], [1938, 7]], ['army_plan', 'army_plan', [1939, 3], [1939, 4]],
    ['soviet_garrisons', 'soviet_garrisons', [1939, 5], [1939, 7]]]) {
    const at = when => {
      const c = game(key, {when, foreign: id === 'soviet_garrisons' ? PATH : {moscow: 1}});
      c.S.events.resolved = {}; c.S.events.active = null;
      return c;
    };
    const scene = PolishRules.EVENT_DEFINITIONS[EVENT(id)] && EVENT(id), c = at(first);
    const due = PolishForeign[{army_money: 'armyMoneyDue', army_command: 'armyCommandDue', army_people: 'armyPeopleDue', army_plan: 'armyPlanDue', soviet_garrisons: 'garrisonsDue'}[id]];
    assert.equal(due(c.Q), true, key);
    assert.ok(!month(c, FIXED.concat(scene)).includes(id), key + ' waits');
    settle(c);
    assert.equal(c.F.done[key], undefined, key + ' stays open');
    c.Q.time += 1;
    assert.equal(due(c.Q), true, key + ' next month');
    assert.deepEqual(month(c, [scene]), [id], key);
    assert.ok(month(at(last), FIXED.concat(scene)).includes(id), key + ' in its last month');
  }
});
