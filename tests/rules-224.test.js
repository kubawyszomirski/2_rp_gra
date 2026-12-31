'use strict';

// Z — 2.24 (stage 11, the measurements; M4B: obvious bugs fixed at once): the baseline walks of chapters III–IV showed texts that spoke of a
// President, of laws of the Sejm and of several lists where a revolution had won: the introduction of the election after a revolution, the
// page after the election with a single list, the name of that list, the card „Co z ludźmi sanacji?” and the ban of the National Radical Camp
// by a law. An election after a dissolution no longer shows an end of the term without a date, and the top bar no longer announces a
// constituent assembly in Soviet Poland.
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

test('2.24 after a revolution the page of the election says who called it, not that the President dissolved the Sejm', () => {
  const c = soviet('pl', {lead: false, vision: 'councils'});
  assert.equal(c.S.parliament.next_election.law, 'soviet');
  assert.equal(PolishSecurity.electionIntro(c.Q), 'Tymczasowy Rząd Ludowy ogłosił wybory z jedną listą. Odbywają się 24 czerwca 1934.');
  const people = soviet('pl', {path: 'alone', lead: false, vision: 'people'});
  assert.equal(people.S.parliament.next_election.basis, 'constituent_assembly');
  assert.equal(PolishSecurity.electionIntro(people.Q), 'Tymczasowy Rząd Ludowy ogłosił wybory do zgromadzenia ustawodawczego. Odbywają się 24 czerwca 1934.');
  const free = soviet('pl', {path: 'alone', lead: false, vision: 'democracy'});
  assert.equal(PolishSecurity.electionIntro(free.Q), 'Prezydent ustąpił, a nowy rząd rozpisał wybory do Sejmu. Odbywają się 24 czerwca 1934.');
  assert.equal(PolishSecurity.electionIntro(soviet('en', {lead: false, vision: 'councils'}).Q),
    'The Tymczasowy Rząd Ludowy has called an election with a single list, held on ' + PolishRules.dateText('1934-06-24') + '.');
});

test('2.24 the election with a single list: the list in Polish, no joint lists, no offer of a cabinet, the government stays', () => {
  const c = soviet('pl', {lead: false, vision: 'councils'});
  election(c);
  c.S.turn.pending = null;
  c.engine.goToScene('root');
  for (let i = 0; i < 12 && c.engine.state.sceneId !== 'sejm_election'; i++) {
    const open = (c.engine.getCurrentChoices() || []).findIndex(x => x.canChoose !== false);
    c.engine.choose(open);
  }
  assert.equal(c.engine.state.sceneId, 'sejm_election');
  choose(c.engine, '@calculate');
  assert.equal(c.engine.state.sceneId, 'sejm_election.soviet');
  const text = page(c.engine);
  assert.match(text, /W wyborach była jedna lista, lista Tymczasowego Rządu Ludowego\./);
  assert.match(text, /Rząd zostaje/);
  assert.match(text, /Tymczasowy Rząd Ludowy rządzi dalej\. W Polsce radzieckiej Sejm wybrany z jednej listy tylko zatwierdza decyzje rządu\./);
  assert.doesNotMatch(text, /The list|Wspólne listy|ofertę rządu|marszałk|Frekwencja wyniosła/);
  assert.equal(PolishGovernment.listNameText('The list of the Tymczasowy Rząd Ludowy'), 'Lista Tymczasowego Rządu Ludowego');
  assert.deepEqual(ids(c.engine), ['@root']);
  choose(c.engine, '@root');
  assert.equal(c.S.chapter.status, 'active');
});

test('2.24 an election after a dissolution shows its date alone, a term that ends keeps its end', () => {
  const c = soviet('pl', {lead: false, vision: 'councils'});
  c.S.turn.pending = null;
  c.engine.goToScene('polish_opening_state');
  assert.equal(c.Q.pl_next_election_display, '24 czerwca 1934');
  c.S.parliament.next_election = PolishInstitutions.scheduleElection({kind: 'term_end', opened_at: '1934-07-10'});
  c.engine.goToScene('polish_opening_state');
  assert.match(c.Q.pl_next_election_display, /\(kadencja Sejmu kończy się 10 lipca 1939\)$/);
});

test('2.24 „Co z ludźmi sanacji?” speaks of the list of the sanacja only where it can stand in the election', () => {
  const c = soviet('pl', {lead: false, vision: 'councils'});
  PolishSecurity.sanacjaPeopleView(c.Q);
  assert.doesNotMatch(c.Q.pl_sp_trial_line + c.Q.pl_sp_amnesty_line, /lista|wybor/);
  assert.match(c.Q.pl_sp_trial_line, /sanacja traci połowę zwolenników\.$/);
  PolishSecurity.sanacjaPeopleChoose(c.Q, 'amnesty');
  assert.equal(c.Q.pl_sp_result, 'Ogłaszamy amnestię dla ludzi sanacji.');
  const people = soviet('pl', {path: 'alone', lead: false, vision: 'people'});
  PolishSecurity.sanacjaPeopleView(people.Q);
  assert.match(people.Q.pl_sp_trial_line, /lista sanacji idzie do wyborów osłabiona i traci połowę wyborców\.$/);
  PolishSecurity.sanacjaPeopleChoose(people.Q, 'amnesty');
  assert.equal(people.Q.pl_sp_result, 'Ogłaszamy amnestię dla ludzi sanacji. Ich lista startuje w wyborach jak inne.');
});

test('2.24 in Soviet Poland the National Radical Camp is not banned by a law of the Sejm', () => {
  const c = soviet('pl', {lead: false, vision: 'councils'});
  c.Q.time = T(1934, 7);
  c.S.turn.pending = null;
  assert.equal(PolishSecurity.onrDue(c.Q), true);
  c.engine.goToScene('polish_event_onr_ban');
  assert.deepEqual(ids(c.engine), ['@decree', '@allow']);
  assert.throws(() => PolishSecurity.onrChoose(c.Q, 'law'));
  choose(c.engine, '@decree');
  assert.equal(c.S.chapter_three.onr.banned, true);
});

test('2.24 without a President the top bar says who holds the power; in Soviet Poland no constituent assembly is to come', () => {
  const head = c => { c.S.turn.pending = null; c.engine.goToScene('polish_opening_state'); PolishTopbar.overviewView(c.Q); return c.Q.pl_top_head; };
  const c = soviet('pl', {lead: false, vision: 'councils'});
  assert.equal(head(c), 'Brak prezydenta — władzę sprawuje Tymczasowy Rząd Ludowy');
  const people = soviet('pl', {path: 'alone', lead: false, vision: 'people'});
  assert.equal(head(people), 'Brak prezydenta — władzę sprawuje Tymczasowy Rząd Ludowy');
  assert.equal(people.Q.pl_top_pm_short, 'Tymczasowy Rząd Ludowy', 'the short line does not cut the name of a government');
  people.S.cabinet.trl = false;
  assert.equal(head(people), 'Brak prezydenta — o ustroju Polski zdecyduje zgromadzenie ustawodawcze');
  const engine = restore('chapter3_start.js', 'PL_CHAPTER3_START', 'pl'), camp = {engine, Q: engine.state.qualities, S: engine.state.qualities.S};
  assert.equal(head(camp), 'Prezydent Rzeczypospolitej: Ignacy Mościcki');
  assert.equal(camp.Q.pl_top_pm_short, 'Sławek');
  for (const [lang, pm, short] of [['pl', 'Rząd wojskowy', 'wojskowy'], ['pl', 'Rząd narodowców', 'narodowców'], ['en', 'the Military Government', 'the Military Government'],
    ['en', 'the National Government', 'the National Government']]) {
    assert.equal(PolishTopbar.shortPremier(pm), short, lang + ': ' + pm);
  }
});

test('2.24 a card in the hand has its title in the language of the game, also when it was drawn in the other one', () => {
  for (const [lang, title] of [['pl', 'Związki zawodowe: spór'], ['en', 'Trade Unions: a Dispute']]) {
    const engine = restore('chapter3_start.js', 'PL_CHAPTER3_START', lang);
    engine.state.currentHands.main = [{id: 'polish_union_agenda', title: 'drawn in the other language', deck: 'main.party'}];
    const deck = PolishEngineHooks.deckView(engine, 'main.party');
    assert.equal(deck.cards.find(card => card.id === 'polish_union_agenda').title, title);
  }
});
