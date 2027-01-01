'use strict';

// Z — 2.21 (the user's notes of 28 XII 2026 on the cards of Soviet Poland): the card of the arrests and the card of the collectivisation come
// in the people's republic too, in the month of the win while the Tymczasowy Rząd Ludowy governs, and later while PPS leads the government (D4A): the radicals in our ranks demand the arrests when the communists did not
// rise with us, a refusal raises the discontent of the Left or worsens the relations with the KPP, nobody counts the refusals and there is no
// purge; after the collectivisation the peasants strike, and giving the land back is no refusal.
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
  S.strikes.records['strike-220'] = {id: 'strike-220', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [],
    steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-220';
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
// Strong unions and a strong Milicja in our hands; unemployment below or above 15%.
function strength(S, {unions = true, militia = true, unemployment = 20} = {}) {
  S.unions.rail.reach = unions ? 75 : 40;
  S.unions.rail.readiness = unions ? 60 : 20;
  S.unions.industry.reach = 40;
  S.unions.industry.readiness = 20;
  Object.assign(S.militia, {stage: 2, strength: militia ? 900 : 100, banned: false});
  S.economy.unemployment = unemployment;
}

const people = S => PolishSecurity.peopleRec(S);

test('2.21 (D4A) in the people\'s republic without the communists both cards come in the month of the win, the land first; a refusal raises the discontent of the Left, and nobody counts it', () => {
  const c = soviet('pl', {path: 'alone', lead: false, vision: 'people'});
  const {Q, S} = c;
  assert.equal(war(S).continues, 'people');
  assert.equal(sov(S), null);
  assert.equal(people(S).next_at, people(S).since, 'the Tymczasowy Rząd Ludowy decides before the constituent assembly');
  assert.equal(PolishSecurity.moscowDue(Q, 'councils'), false, 'no republic of councils');
  assert.equal(PolishSecurity.moscowDue(Q, 'enemies'), false, 'the land first');
  assert.equal(PolishSecurity.moscowDue(Q, 'kolkhozes'), true);
  c.engine.goToScene('polish_event_moscow_kolkhozes');
  assert.match(page(c.engine), /^Kolektywizacja wsi\nJak ma wyglądać polska wieś po rewolucji\? Czy dominować mają gospodarstwa rolne zarządzane odgórnie przez państwo na wzór sowieckich kołchozów, czy ziemia ma pozostać własnością prywatną\?/);
  assert.deepEqual(ids(c.engine), ['@yield', '@refuse']);
  assert.deepEqual(['@yield', '@refuse'].map(id => flat(option(c.engine, id).title)), ['Ziemia zostaje uspołeczniona', 'Ziemia zostaje w rękach chłopów']);
  assert.equal(flat(option(c.engine, '@refuse').subtitle), 'Koszt: 0 jednostek środków. Niezadowolenie Lewicy PPS wzrasta (+5).');
  choose(c.engine, '@yield');
  assert.match(page(c.engine), /Ziemia zostaje uspołeczniona i trafia do gospodarstw państwowych\./);
  assert.equal(PolishSecurity.moscowDue(Q, 'enemies'), true, 'the second card in the same month');
  c.engine.goToScene('polish_event_moscow_enemies');
  assert.match(page(c.engine), /^Wrogowie ludu\nRadykałowie w naszych szeregach żądają aresztowania przywódców dawnych partii, od endecji po ludowców, jako wrogów ludu\./);
  const dissent = S.actors.pps.factions.lewica.dissent;
  choose(c.engine, '@refuse');
  assert.match(page(c.engine), /Radykałowie w partii przyjmują naszą odmowę chłodno\./);
  assert.ok(S.actors.pps.factions.lewica.dissent > dissent);
  assert.equal(people(S).purge_due, undefined, 'no purge in the people\'s republic');
  assert.equal(PolishSecurity.purgeDue(Q), false);
  Q.time += 6;
  assert.equal(PolishSecurity.moscowCurrent(S, Q.time), null, 'two cards only');
  // While PPS still leads the government the peasants strike against the collectivisation.
  Q.time = T(1937, 8);
  assert.equal(PolishSecurity.sovPeasantsDue(Q), true);
  c.engine.goToScene('polish_event_soviet_peasants');
  assert.match(page(c.engine), /^Wielki strajk chłopski\nChłopi strajkują przeciw kolektywizacji: nie wożą żywności do miast i blokują drogi\. W miastach zaczyna brakować chleba, a radykałowie w naszych szeregach żądają twardej ręki\./);
  assert.equal(flat(option(c.engine, '@land').subtitle), 'Koszt: 0 jednostek środków. Stosunki z ludowcami się poprawiają (+10), a chłopi bardziej nam ufają (+3).');
  const refusals = people(S).refusals;
  choose(c.engine, '@land');
  assert.match(page(c.engine), /Rząd kończy z kolektywizacją i oddaje ziemię chłopom\./);
  assert.equal(people(S).refusals, refusals, 'not a refusal');
  assert.equal(PolishSecurity.sovPeasantsDue(Q), false, 'once');
});

test('2.21 (D4A) in the people\'s republic with the communists they demand the arrests and a refusal worsens the relations with the KPP; no card while another party leads the government', () => {
  const c = soviet('pl', {path: 'kpp', lead: false, vision: 'people'});
  const {Q, S} = c;
  assert.equal(war(S).continues, 'people');
  PolishSecurity.moscowChoose(Q, 'kolkhozes', 'refuse');
  S.cabinet.party = 'psl_piast';
  assert.equal(PolishSecurity.moscowDue(Q, 'enemies'), false, 'only while PPS leads the government');
  S.cabinet.party = 'pps';
  assert.equal(PolishSecurity.moscowDue(Q, 'enemies'), true);
  c.engine.goToScene('polish_event_moscow_enemies');
  assert.match(page(c.engine), /^Wrogowie ludu\nKomuniści żądają aresztowania przywódców dawnych partii/);
  assert.equal(flat(option(c.engine, '@refuse').subtitle), 'Koszt: 0 jednostek środków. Stosunki z KPP się pogarszają (−10).');
  const kpp = S.actors.relations.kpp;
  choose(c.engine, '@refuse');
  assert.equal(S.actors.relations.kpp, kpp - 10);
  const d = soviet('en', {path: 'alone', lead: false, vision: 'democracy'});
  assert.equal(war(d.S).continues, 'democracy');
  assert.equal(people(d.S), null, 'no demands after a return to parliamentary democracy');
});
