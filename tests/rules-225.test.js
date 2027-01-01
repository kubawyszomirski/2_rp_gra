'use strict';

// Z — 2.25 (the user's answers of 29 XII 2026: D2A, D3A, D4A, D5A and „zeby nie bylo az tak arbitralne” on the coup of the national democrats):
// the plot comes by chance, which grows with the agitation of the right; support for democracy slowly returns under a freely elected cabinet
// with PPS; the constituent assembly of a people's republic decides on the system and a President is elected; and the start page names chapter IV.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const saved = {};
const restore = (file, key, lang) => {
  if (!saved[key]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[key] = box.window[key];
  }
  return dendry.restoreState(saved[key], lang);
};
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const settle = c => { PolishSecurity.revolutionSettle(c.Q, c.Q.time); nextMonth(c.Q); };
const war = S => S.chapter_three.revolution;
const sov = S => PolishSecurity.sovietRec(S);
const fightMonths = (c, rolls) => {
  for (const u of rolls) {
    c.S.rng.rolls['civil_war:' + (war(c.S).month + 1)] = u;
    settle(c);
  }
};

// Chapter III: the camp governs without a majority of its own; a strike of ours in December 1933, the Milicja and the unions ready.
function ready(lang) {
  const engine = restore('chapter3_start.js', 'PL_CHAPTER3_START', lang), Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  Q.time = T(1933, 12);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  Object.assign(S.militia, {stage: 2, strength: 600, banned: false});
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.strikes.records['strike-224'] = {id: 'strike-224', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [],
    steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-224';
  return {engine, Q, S};
}
// The czyn of January 1934 won in three months (May 1934): with the communists, in the lead or not, or alone.
function soviet(lang, {path: way = 'kpp', lead = true, vision = 'people'} = {}) {
  const c = ready(lang);
  settle(c);
  assert.equal(PolishSecurity.revolutionOfferDue(c.Q), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, way);
  settle(c);
  if (lead) war(c.S).influence = 3;
  PolishSecurity.warCardChoose(c.Q, 'vision', vision);
  fightMonths(c, [0.0, 0.0, 0.0]);
  assert.equal(war(c.S).outcome, 'win');
  PolishSecurity.civilWarEndClose(c.Q);
  return c;
}
const election = c => {
  const next = c.S.parliament.next_election;
  c.Q.time = next.time;
  c.Q.year = PolishRules.yearOf(next.time);
  c.Q.month = PolishRules.monthOf(next.time);
  return next;
};

// The election that follows the win, with the given clubs; then the next month under a cabinet.
function elected(c, seats, cabinet) {
  const {Q, S} = c, W = war(S);
  S.turn.pending = null;
  Q.time = W.election.time + 1;
  Q.sejm_results.push(Object.assign({}, Q.sejm_results[Q.sejm_results.length - 1], {id: W.election.id, ballot_date: W.election.vote_date, law: null}));
  S.parliament.next_election = {id: 'term_end_1939', kind: 'term_end', vote_date: '1939-06-20', time: T(1939, 6), validated: true, law: null};
  S.parliament.clubs.forEach(club => { club.seats = seats[club.id] || 0; });
  Object.assign(S.cabinet, {status: 'active', revolution: false, trl: false}, cabinet);
  S.cabinet_crisis = null;
  return c;
}
const LEFT = {bbwr: 20, pps: 190, psl_wyzwolenie: 90, psl_piast: 30, npr: 14, pschd: 20, zln: 60, jewish_rep: 10, other_minorities_rep: 10, kpp: 0, other: 0};
const RIGHT = {bbwr: 40, pps: 60, psl_wyzwolenie: 30, psl_piast: 90, npr: 24, pschd: 60, zln: 130, jewish_rep: 5, other_minorities_rep: 5, kpp: 0, other: 0};

// Z — 2.40 (W4 B): 0.0015 a point and at most 0.06, instead of 0.002 and 0.08.
test('2.25 the plot of the national democrats has a chance that grows with the agitation: none up to 10, 0.0015 a point, at most 0.06', () => {
  const {Q, S} = ready('pl'), right = PolishPolitics.rightState(S);
  for (const [mob, chance] of [[0, 0], [10, 0], [15, 0.0075], [30, 0.03], [50, 0.06], [100, 0.06]]) {
    right.mobilisation = mob;
    assert.equal(PolishSecurity.nationalChance(S), chance, String(mob));
  }
  right.mobilisation = 40;
  S.rng.rolls['national_plot:t' + (Q.time + 1)] = 0.07;
  PolishSecurity.nationalSettle(Q, Q.time);
  assert.equal(S.chapter_three.nat.plot, null, 'a high agitation alone is no longer enough');
  Q.time += 1;
  S.rng.rolls['national_plot:t' + (Q.time + 1)] = 0.04;
  PolishSecurity.nationalSettle(Q, Q.time);
  assert.equal(S.chapter_three.nat.plot.n, 1);
});

test('2.25 the card „Prawica na ulicach” warns of a coup from chapter III', () => {
  const {Q, S} = ready('pl');
  for (const mob of [30, 60]) {
    PolishPolitics.rightState(S).mobilisation = mob;
    PolishPolitics.rightView(Q);
    assert.match(Q.pl_right_text, / Im silniejsza prawica, tym większe niebezpieczeństwo zamachu\.$/);
  }
});

test('2.25 (D2A) support for democracy returns by 0.5 a month up to 45 only under a freely elected cabinet with PPS', () => {
  const {Q, S} = ready('pl'), results = Q.sejm_results, last = results[results.length - 1];
  assert.equal(PolishPolitics.freeCabinet(Q, S), false, 'not under the sanacja');
  Object.assign(S.cabinet, {sanacja: false, status: 'active', pps_mode: 'member', party: 'pps', partner_ids: ['pps']});
  assert.equal(PolishPolitics.freeCabinet(Q, S), true);
  assert.deepEqual([PolishPolitics.DEMOCRACY_RETURN.month, PolishPolitics.DEMOCRACY_RETURN.ceiling], [0.5, 45]);
  for (const law of ['sanacja', 'right', 'soviet']) assert.equal(PolishPolitics.freeCabinet(Object.assign({}, Q, {sejm_results: [Object.assign({}, last, {law: law})]}), S), false, law);
  for (const flag of ['imposed', 'soviet', 'revolution']) {
    S.cabinet[flag] = true;
    assert.equal(PolishPolitics.freeCabinet(Q, S), false, flag);
    delete S.cabinet[flag];
  }
  Object.assign(S.cabinet, {pps_mode: 'external_support', partner_ids: [], supporter_ids: ['pps']});
  assert.equal(PolishPolitics.freeCabinet(Q, S), false, 'only with ministers of PPS');
});

test('2.25 (D3A) the constituent assembly adopts the Chamber of Labour, and the Sejm alone elects a President a month later', () => {
  const c = elected(soviet('pl', {path: 'alone', lead: false, vision: 'people'}), LEFT, {party: 'pps', pps_mode: 'member', partner_ids: ['psl_wyzwolenie']});
  const {engine, Q, S} = c;
  assert.equal(PolishSecurity.constituentDue(Q), true);
  assert.equal(PolishSecurity.openPresidentDue(Q), false, 'the system first');
  engine.goToScene('polish_event_constituent');
  assert.match(page(engine), /^Konstytuanta\nW Warszawie zbiera się zgromadzenie ustawodawcze, które ma zdecydować o ustroju Polski\./);
  assert.deepEqual(ids(engine), ['@march', '@labour']);
  assert.match(flat(option(engine, '@march').subtitle), /^Koszt: 0 jednostek środków\. Sejm i Senat wracają w dawnym kształcie\./);
  assert.match(flat(option(engine, '@labour').subtitle), /Za byłoby \d+ posłów, a przeciw \d+, więc nasza propozycja przejdzie;.* ale stosunki z endecją i chadecją się pogarszają \(−3\)\.$/);
  const democracy = S.politics.democracy;
  choose(engine, '@labour');
  assert.match(page(engine), /Zgromadzenie przyjmuje naszą propozycję \(\d+ do \d+\): Polska ma jeden Sejm/);
  assert.equal(S.senate.status, 'abolished');
  assert.equal(S.politics.democracy, democracy + 3);
  assert.equal(PolishSecurity.constituentDue(Q), false, 'once');
  assert.equal(PolishSecurity.openPresidentDue(Q), false, 'the President a month later');
  engine.goToScene('polish_opening_state');
  assert.equal(Q.head_of_state_display, 'Brak prezydenta — wkrótce odbędzie się jego wybór', 'the top bar no longer waits for the system');
  Q.time += 1;
  assert.equal(PolishSecurity.openPresidentDue(Q), true);
  engine.goToScene('polish_event_president_open');
  assert.match(page(engine), /Polska znów ma mieć prezydenta\. Na siedem lat wybiera go Sejm jako jedyna izba\./);
  choose(engine, '@nominate');
  while (ids(engine).indexOf('@last_a') >= 0) choose(engine, '@last_a');
  assert.equal(Q.polish_presidency.current.status, 'incumbent');
  assert.ok(Q.polish_presidency.current.holder_id);
  assert.equal(PolishSecurity.openPresidentDue(Q), false);
});

test('2.25 (D3A) without a majority the proposal falls and the Constitution of 1921 comes back; PPS outside the cabinet decides too', () => {
  const c = elected(soviet('pl', {path: 'alone', lead: false, vision: 'people'}), RIGHT, {party: 'psl_piast', pps_mode: 'opposition', partner_ids: ['zln', 'pschd']});
  const {engine, Q, S} = c;
  engine.goToScene('polish_event_constituent');
  assert.match(flat(option(engine, '@labour').subtitle), /więc nasza propozycja upadnie i wróci konstytucja marcowa/);
  choose(engine, '@labour');
  assert.match(page(engine), /Zgromadzenie odrzuca naszą propozycję \(\d+ do \d+\) i przywraca konstytucję marcową\. W przyszłym miesiącu odbędzie się wybór prezydenta\./);
  assert.equal(S.senate.status, 'constituted');
  assert.deepEqual([war(S).system.choice, war(S).system.passed], ['labour', false]);
  Q.time += 1;
  engine.goToScene('polish_event_president_open');
  assert.match(page(engine), /Na siedem lat wybiera go Zgromadzenie Narodowe, czyli Sejm i Senat razem\./);
});

test('2.25 (D3A) no card in Soviet Poland or before the election; an earlier election of the President does not close the way', () => {
  const s = soviet('pl', {lead: false, vision: 'councils'});
  assert.equal(PolishSecurity.constituentDue(s.Q), false);
  const c = soviet('pl', {path: 'alone', lead: false, vision: 'people'});
  assert.equal(PolishSecurity.constituentDue(c.Q), false, 'not before the election');
  assert.equal(c.S.chapter_three.president || null, null);
  assert.equal(c.S.chapter_three.president_round, 1);
});

test('2.25 without a President the constituent assembly appoints the cabinet; the start page and the Library name the fourth chapter', () => {
  const root = fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes/root.scene.json'), 'utf8');
  // Z — 2.48: the start page gives the years of the game, and the Library the years of its chapters.
  assert.match(root, /od lipca 1922 do września 1939 roku\./);
  assert.match(fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes/library.scene.json'), 'utf8'), /Gra ma cztery rozdziały: 1922–1926, 1926–1930, 1930–1935 i 1935–1939\./);
  const c = elected(soviet('pl', {path: 'alone', lead: false, vision: 'people'}), RIGHT, {status: 'caretaker'});
  assert.match(PolishGovernment.formationIntro(c.Q).appoints, /^Prezydenta nie ma, więc rząd powołuje zgromadzenie ustawodawcze\./);
});

test('2.26 „Prawica na ulicach” has three answers; waiting speaks of the partners on the right only when the cabinet has them', () => {
  const {engine, Q, S} = ready('pl');
  Object.assign(S.cabinet, {sanacja: false, status: 'active', pps_mode: 'member', party: 'pps', partner_ids: ['pps', 'npr'], agreement_ids: ['a226']});
  S.agreements.a226 = {id: 'a226', status: 'active', parties: ['pps', 'npr'], tension: 20, history: []};
  PolishPolitics.rightState(S).mobilisation = 60;
  engine.goToScene('polish_gov_right_protests');
  assert.deepEqual(ids(engine), ['@concede', '@force', '@wait']);
  assert.equal(flat(option(engine, '@force').title), 'Rozpędź zgromadzenia i skonfiskuj endecką prasę');
  assert.match(flat(option(engine, '@wait').subtitle), /a spory z partnerami z prawicy się zaostrzają/);
  S.cabinet.partner_ids = ['pps', 'psl_wyzwolenie'];
  S.agreements.a226.parties = ['pps', 'psl_wyzwolenie'];
  PolishPolitics.rightView(Q);
  assert.equal(Q.pl_right_wait_line, 'Koszt: 0 jednostek środków. Starcia na ulicach przynoszą więcej przemocy (+3); po trzech miesiącach demonstracji rząd upada.');
});
