'use strict';

// Z — 2.06 (stage 6 of chapter III, „Rewolucja z komunistami”; the user's decisions of 20 XII 2026): in chapter III the police of the camp and
// of the right break up our strikes (1A); from I 1934, once in the chapter, the communists propose a revolution when PPS, outside the cabinet,
// is close to the KPP, has a strong Milicja, a strong union and a working radicalism and does not condemn the Soviet model (7A, 13B); the Centre
// leaves at once (5B); the revolution may be crushed in its first days (W2A), otherwise a civil war of three to nine months follows (F1A), with
// talks (F2A), its events (W1), the Gwardia Ludowa, closed decks and the outcome: victory, truce or defeat (6B, 7A, 10, W4A, W5A).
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
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const right = S => PolishPolitics.rightState(S);
const trust = S => S.security.police.lawful_compliance;

// The camp governs without a majority of its own (200 of 444 seats).
function weakCamp(lang) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
// PPS leads the cabinet of the left (as in rules-202).
function ourCabinet(lang, interior = true) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  Q.psl_wyzwolenie_relation = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_labour', mode: 'member', candidate: 'niedzialkowski'});
  });
  S.cabinet.portfolios.interior = interior ? 'pps' : 'psl_wyzwolenie';
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
const T = (y, m) => PolishRules.timeOf(y, m);
// Everything the card needs, in December 1933, with a strike of ours broken up by the police in that month.
function revReady(c, {strike = true} = {}) {
  const {Q, S} = c;
  Q.time = T(1933, 12);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  S.militia.stage = 2;
  S.militia.strength = 600;
  S.militia.banned = false;
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  if (strike) {
    S.strikes.records['strike-206'] = {id: 'strike-206', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
      started_at: Q.time, offer: null, repression: {since: Q.time, decided: false}, response_phase: 1, response_answered: 0, awaiting_rejection: null,
      parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: []};
    S.unions.rail.strike = 'strike-206';
  }
  return c;
}
const settle = c => { PolishSecurity.revolutionSettle(c.Q, c.Q.time); nextMonth(c.Q); };
const offerDue = c => { settle(c); return PolishSecurity.revolutionOfferDue(c.Q); };
const war = S => S.chapter_three.revolution;
// The revolution has broken out and was not crushed; the front then moves with the rolls given for its months.
function atWar(lang, {help = false} = {}) {
  const c = revReady(weakCamp(lang));
  if (help) c.S.chapter_three.moscow = {accepted: [{n: 1, t: c.Q.time - 20, cash: 2}], refused: [], pending: null, leaks: [], training: null};
  assert.equal(offerDue(c), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, 'kpp');
  assert.equal(war(c.S).status, 'war');
  settle(c);
  return c;
}
const fightMonths = (c, rolls) => {
  for (const u of rolls) {
    c.S.rng.rolls['civil_war:' + (war(c.S).month + 1)] = u;
    settle(c);
  }
};

test('2.06 (1A) in chapter III the police of the camp and of the right break up our strikes, but not while PPS sits in the cabinet', () => {
  const c = weakCamp('en');
  assert.equal(PolishUnions.stateResponse(c.S).police, 'repress');
  c.S.cabinet.sanacja = false;
  c.S.cabinet.party = 'zln';
  assert.equal(PolishUnions.stateResponse(c.S).police, 'repress', 'the right');
  const d = ourCabinet('en', false);
  assert.equal(PolishUnions.cabinetProfile(d.S), 'settle');
});

// Z — 2.08 (N1B, N3A, D1A): the card comes after any strike of ours called in the month; the relations with the KPP and the Soviet model only
// decide whether the option with the communists is open (rules-208).
test('2.06/2.08 (7A, 13B, N3A) the card from I 1934 after a strike of ours, only with every condition', () => {
  assert.equal(offerDue(revReady(weakCamp('en'))), true);
  const early = revReady(weakCamp('en'));
  early.Q.time = T(1933, 11);
  assert.equal(offerDue(early), false, 'before 1934');
  assert.equal(offerDue(revReady(weakCamp('en'), {strike: false})), false, 'no strike');
  const cases = {
    militia: c => { c.S.militia.strength = 300; },
    unions: c => { c.S.unions.rail.readiness = 30; c.S.unions.industry.readiness = 30; },
    radicalism: c => { PolishRules.profileState(c.S).adopted = PolishRules.profileState(c.S).adopted.filter(a => a.id !== 'radicalism'); },
  };
  for (const id of Object.keys(cases)) {
    const c = revReady(weakCamp('en'));
    cases[id](c);
    assert.equal(offerDue(c), false, id);
  }
  // A strong union of industry instead of the railways.
  const industry = revReady(weakCamp('en'));
  industry.S.unions.rail.readiness = 30;
  industry.S.unions.industry.readiness = 45;
  assert.equal(offerDue(industry), true, 'industry instead of the railways');
  // In the cabinet the police do not break up our strikes, and PPS does not rise against its own government.
  const ours = revReady(ourCabinet('en', false));
  assert.equal(offerDue(ours), false);
});

test('2.08 the card in Polish: three options with „Koszt: 0”; the strike stays a strike: KPP −10, the Left +5, and the card returns with the next strike (D2A)', () => {
  const c = revReady(weakCamp('pl'));
  assert.equal(offerDue(c), true);
  c.engine.goToScene('polish_event_revolution');
  assert.match(page(c.engine), /^Robotnicy chcą chwycić za broń\nPolicja rozbiła nasz strajk, a robotnicy są wzburzeni\. Wielu z nich uważa, że podwyżka płac nie wystarczy i że czas obalić rząd sanacji; Milicja jest gotowa do walki\. Komuniści wzywają do czynu rewolucyjnego i chcą walczyć razem z nami\./);
  assert.deepEqual(['@kpp', '@alone', '@stay'].map(id => flat(choice(c.engine, id).title)),
    ['Wzniecamy czyn rewolucyjny razem z komunistami', 'Wzniecamy czyn rewolucyjny', 'Strajk zostaje strajkiem']);
  assert.equal(flat(choice(c.engine, '@kpp').subtitle), 'Teraz albo nigdy, niech żyje Polska Ludowa! Koszt: 0 jednostek środków. Razem z KPP tworzymy Tymczasowy Rząd Ludowy. Centrum PPS się na to nie godzi, a jego część odchodzi z partii. Jeśli przegramy, Milicja zostanie rozbita, nasi przywódcy trafią do więzienia, a z partii odejdzie wielu członków.');
  assert.match(flat(choice(c.engine, '@alone').subtitle), /^Teraz albo nigdy, niech żyje Polska Ludowa! Koszt: 0 jednostek środków\. Ludowcy z PSL „Wyzwolenie” stają po naszej stronie\. Centrum PPS/);
  assert.equal(flat(choice(c.engine, '@stay').subtitle), 'Koszt: 0 jednostek środków. Nasze stosunki z KPP się pogarszają (−10), a niezadowolenie Lewicy PPS wzrasta (+5).');
  const kpp = c.S.actors.relations.kpp, lewica = c.S.actors.pps.factions.lewica.dissent;
  choose(c.engine, '@stay');
  assert.match(page(c.engine), /Nie chwytamy za broń i strajk zostaje strajkiem\. KPP oskarża nas o zdradę robotników \(−10\)/);
  assert.equal(c.S.actors.relations.kpp, kpp - 10);
  assert.equal(c.S.actors.pps.factions.lewica.dissent, lewica + 5);
  assert.equal(c.S.strikes.records['strike-206'].status, 'active', 'the strike goes on');
  c.S.actors.relations.kpp = 80;
  assert.equal(offerDue(c), false, 'once a strike');
  // D2A: the next strike of ours brings the card again.
  c.S.strikes.records['strike-207'] = Object.assign({}, c.S.strikes.records['strike-206'], {id: 'strike-207', started_at: c.Q.time});
  assert.equal(offerDue(c), true, 'again with the next strike');
});

test('2.06 (5B, W2A, 6B) the Centre leaves at once; a revolution crushed in its first days breaks PPS until the end of the chapter', () => {
  const c = revReady(weakCamp('en'));
  assert.equal(offerDue(c), true);
  const S = c.S, members = S.party_orgs.apparatus.member_index, democracy = S.politics.democracy;
  const rail = S.unions.rail.reach, lewica = S.actors.pps.factions.lewica.strength;
  S.rng.rolls['revolution:crush'] = 0.30;
  PolishSecurity.revolutionChoose(c.Q, 'kpp');
  assert.equal(war(S).crush_chance.toFixed(4), (1 / 3).toFixed(4), 'one in three without Moscow');
  assert.equal(war(S).outcome, 'defeat');
  assert.ok(S.faction_cases.splinters.centrum, 'the Centre has split');
  assert.equal(S.strikes.records['strike-206'].status, 'ended');
  assert.equal(S.militia.strength, 0);
  assert.equal(S.militia.banned, true);
  assert.ok(S.party_orgs.apparatus.member_index <= members * 2 / 3 + 1e-6, 'a third of the members leave');
  assert.equal(S.history.reasons.find(r => r.kind === 'revolution_defeat').members_kept, 2 / 3);
  assert.equal(S.unions.rail.reach, rail - 20);
  assert.equal(S.politics.democracy, democracy - 10);
  assert.ok(S.actors.pps.factions.lewica.strength < lewica, 'the Left loses strength');
  assert.ok(S.party_orgs.press.restrictions.some(r => r.id === 'revolution:jailed' && r.status === 'active'));
  assert.match(c.Q.pl_rv_result, /Part of the Centre of PPS leaves PPS|leaves PPS and founds/);
  // Z — 2.17 (3A): after a czyn crushed in its first days the leaders go to prison for half a year.
  assert.match(c.Q.pl_rv_result, /send the leaders of the czyn to prison for half a year, unless an amnesty frees them sooner/);
  assert.equal(war(S).jailed_until, c.Q.time + 6);
  assert.equal(PolishSecurity.leadersJailed(S), true);
  assert.equal(PolishGovernment.configurationStatus(c.Q, 'left_labour').available, false, 'no cabinet while our leaders are in prison');
  assert.equal(PolishSecurity.warActive(S), false, 'no war after the first days');
  assert.equal(PolishInstitutions.endChapterIfDue(c.Q), null, 'the chapter goes on');
  const d = revReady(weakCamp('en'));
  d.S.chapter_three.moscow = {accepted: [{n: 1, t: d.Q.time - 20, cash: 2}], refused: [], pending: null, leaks: [], training: null};
  offerDue(d);
  d.S.rng.rolls['revolution:crush'] = 0.20;
  PolishSecurity.revolutionChoose(d.Q, 'kpp');
  assert.equal(war(d.S).status, 'war', 'with Moscow one in six');
});

test('2.06 (W1, R A) during the war: the Gwardia Ludowa, the Tymczasowy Rząd Ludowy on the bar, four Party cards, closed decks, only war events', () => {
  const c = atWar('pl');
  const {Q, S} = c;
  PolishParty.writeMirrors(Q);
  assert.equal(Q.pps_militia_name, 'Gwardia Ludowa');
  assert.equal(PolishRules.militiaWords('Milicja PPS ochrania wiec, a Milicją dowodzą nasi ludzie.', S), 'Gwardia Ludowa ochrania wiec, a Gwardią Ludową dowodzą nasi ludzie.');
  PolishTopbar.overviewView(Q);
  assert.equal(Q.pl_top_pm, 'Tymczasowy Rząd Ludowy');
  assert.equal(Q.pl_top_pps_stamp, 'w Rządzie Ludowym');
  assert.equal(Q.pl_top_pps_detail, 'Toczy się wyrównana walka');
  for (const id of ['polish_party_dues', 'polish_party_unity', 'polish_party_union_investments', 'polish_party_militia_training']) {
    assert.equal(PolishRules.cardBlocked(Q, id), false, id);
  }
  for (const id of ['polish_party_militia', 'polish_party_campaign', 'inter_party_relationships']) assert.equal(PolishRules.cardBlocked(Q, id), true, id);
  assert.equal(PolishSecurity.warMirrors(Q), 1);
  assert.equal(PolishRules.nextEvent(Q, ['polish_event_moscow_money', 'polish_event_war_vision', 'polish_event_civil_war']), 'polish_event_civil_war');
  assert.deepEqual(S.events.pending, ['polish_event_war_vision'], 'the other events wait');
  c.engine.goToScene('main');
  assert.equal(Q.pl_war_active, 1);
  assert.match(Q.pl_deck_govt_why, /wojnę domową/);
  assert.equal(PolishGovernment.configurationStatus(Q, 'left_labour').available, false);
});

test('2.06 (F1A) the monthly card: two options with „Koszt”; two months of advantage from the third month win, and the chapter ends at once', () => {
  const c = atWar('pl');
  const {Q, S} = c;
  c.engine.goToScene('polish_event_civil_war');
  assert.match(page(c.engine), /^Wojna domowa\n1\. miesiąc wojny\. Toczy się wyrównana walka\. /);
  assert.deepEqual(['@fight', '@talks'].map(id => flat(choice(c.engine, id).title)), ['Kontynuujemy walkę', 'Proponujemy pertraktacje pokojowe']);
  assert.match(flat(choice(c.engine, '@fight').subtitle), /^Koszt: 0 jednostek środków\. /);
  assert.match(flat(choice(c.engine, '@talks').subtitle), /^Koszt: 0 jednostek środków\. Rząd zgodzi się mniej więcej w połowie przypadków\./);
  choose(c.engine, '@fight');
  // Advantage in the first month and every month after it: the war is won at the end of the third month.
  fightMonths(c, [0.0, 0.0]);
  assert.equal(war(S).status, 'war', 'not before the third month');
  fightMonths(c, [0.0]);
  assert.equal(war(S).outcome, 'win');
  assert.equal(war(S).month, 3);
  assert.equal(PolishInstitutions.endChapterIfDue(Q), null, 'the chapter waits for the page of the outcome');
  assert.equal(PolishSecurity.civilWarEndDue(Q), true);
  c.engine.goToScene('polish_event_civil_war_end');
  assert.match(page(c.engine), /^Rewolucja zwycięża\nPo miesiącach walk wojsko rządu się rozpada/);
  assert.match(page(c.engine), /Kieruje nim PPS, a komuniści są w nim mniejszym partnerem\./);
  // Z — 2.20 (1A): with the communists beside us and no vision the win goes on in Soviet Poland, with PPS at the head of the government.
  assert.equal(S.chapter.status, 'active');
  assert.equal(war(S).continues, 'soviet');
  assert.equal(S.cabinet.soviet, true);
  assert.equal(S.cabinet.party, 'pps');
  assert.match(page(c.engine), /Polską rządzi Tymczasowy Rząd Ludowy, na którego czele stoi Kazimierz Czapiński\./);
});

test('2.06 (F1A, 6B) two months of collapse from the third month lose the war; nine months of a balanced fight end in a truce (10)', () => {
  const c = atWar('en');
  fightMonths(c, [0.99, 0.34, 0.34]);
  assert.deepEqual(war(c.S).history.map(h => h.front), ['even', 'collapse', 'collapse']);
  assert.equal(war(c.S).outcome, 'defeat');
  assert.match(war(c.S).end_text, /^The government’s army breaks the Gwardia Ludowa/);
  assert.equal(c.S.militia.banned, true);
  assert.equal(c.S.militia.people_army, false);
  const d = atWar('en');
  const strength = d.S.militia.strength;
  fightMonths(d, [0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99]);
  assert.equal(war(d.S).status, 'war', 'eight months');
  fightMonths(d, [0.99]);
  assert.equal(war(d.S).outcome, 'truce');
  assert.equal(war(d.S).month, 9);
  assert.equal(d.S.militia.strength, Math.round(strength / 2));
  assert.equal(d.S.parliament.next_election.kind, 'dissolution');
  assert.match(war(d.S).end_text, /^After nine months neither side can win\. Both sides lay down their arms\./);
});

test('2.06 (F2A) the talks: accepted with the upper hand, half the time in a balanced fight (a refusal weakens the spirit), never with the front collapsed', () => {
  const c = atWar('en');
  fightMonths(c, [0.0]);
  assert.equal(war(c.S).front, 'advantage');
  c.S.rng.rolls['civil_war:talks:2'] = 0.99;
  PolishSecurity.civilWarChoose(c.Q, 'talks');
  assert.equal(war(c.S).outcome, 'truce');
  assert.equal(war(c.S).closed, true);
  assert.equal(c.S.chapter.status, 'active', 'before May 1935 the chapter goes on');
  const d = atWar('en');
  d.S.rng.rolls['civil_war:talks:1'] = 0.6;
  const g = PolishSecurity.warChance(d.S);
  PolishSecurity.civilWarChoose(d.Q, 'talks');
  assert.equal(war(d.S).status, 'war');
  assert.match(d.Q.pl_cw_result, /refuses to talk with rebels/);
  assert.ok(Math.abs(PolishSecurity.warChance(d.S) - (g - 0.05)) < 1e-9);
  const e = atWar('en');
  fightMonths(e, [0.34]);
  assert.equal(war(e.S).front, 'collapse');
  assert.equal(PolishSecurity.civilWarStatus(e.Q, 'talks').available, false);
  assert.match(PolishSecurity.civilWarStatus(e.Q, 'talks').reason, /will not talk to us/);
});

test('2.06 (W1) the events of the war: one or two a month, each once, with „Koszt” lines; Moscow takes the command; food from Moscow', () => {
  const c = atWar('pl');
  const {Q, S} = c;
  assert.equal(PolishSecurity.warCardDue(Q, 'vision'), true);
  c.engine.goToScene('polish_event_war_vision');
  assert.match(page(c.engine), /^Jaka Polska po zwycięstwie\nTymczasowy Rząd Ludowy musi powiedzieć, jaka będzie Polska po zwycięstwie\./);
  assert.deepEqual(['@councils', '@people'].map(id => flat(choice(c.engine, id).title)), ['Republika rad', 'Republika ludowa z konstytuantą']);
  assert.match(flat(choice(c.engine, '@councils').subtitle), /^Koszt: 0 jednostek środków\. KPP jest zadowolona \(\+5\)/);
  choose(c.engine, '@councils');
  assert.equal(war(S).influence, 1);
  assert.equal(PolishSecurity.warCardDue(Q, 'vision'), false);
  fightMonths(c, [0.99]);
  assert.deepEqual(['vision', 'factories', 'terror', 'moscow', 'amnesty', 'hunger'].filter(id => PolishSecurity.warCardDue(Q, id)), ['factories', 'terror']);
  PolishSecurity.warCardChoose(Q, 'terror', 'courts');
  PolishSecurity.warCardChoose(Q, 'factories', 'control');
  fightMonths(c, [0.99]);
  assert.deepEqual(['moscow', 'amnesty', 'hunger'].filter(id => PolishSecurity.warCardDue(Q, id)), ['moscow', 'amnesty']);
  PolishSecurity.warCardView(Q, 'moscow');
  assert.match(Q.pl_wc_intro, /Gwardią Ludową dowodzili ludzie KPP/);
  PolishSecurity.warCardChoose(Q, 'moscow', 'accept');
  assert.equal(war(S).help, true, 'the help of Moscow from now on');
  assert.equal(war(S).influence, 3);
  fightMonths(c, [0.99]);
  assert.equal(PolishSecurity.warCardDue(Q, 'hunger'), true);
  PolishSecurity.warCardView(Q, 'hunger');
  assert.match(Q.pl_wc_rations_line, /^Koszt: 1 jednostka środków\. /);
  assert.equal(PolishSecurity.warCardStatus(Q, 'hunger', 'moscow').available, true);
  const d = atWar('pl');
  fightMonths(d, [0.99, 0.99]);
  PolishSecurity.warCardChoose(d.Q, 'moscow', 'refuse');
  fightMonths(d, [0.99]);
  assert.equal(PolishSecurity.warCardStatus(d.Q, 'hunger', 'moscow').available, false);
  assert.match(PolishSecurity.warCardStatus(d.Q, 'hunger', 'moscow').reason, /Po odrzuceniu warunków Moskwy/);
});

test('2.06 (W4A) the death of Piłsudski during the war is news; the chapter ends with the outcome, and the report names both', () => {
  const c = atWar('en');
  c.Q.time = T(1935, 4);
  war(c.S).started_at = T(1935, 3);
  fightMonths(c, [0.99]);          // April: the first month, even, and the news of May is written
  assert.equal(c.Q.time, T(1935, 5));
  assert.match(PolishSecurity.countryNotice(c.Q), /Józef Piłsudski died on 12 May 1935\. The civil war goes on\./);
  assert.equal(PolishInstitutions.endChapterIfDue(c.Q), null, 'the chapter waits');
  fightMonths(c, [0.34, 0.34]);    // May and June: collapse, collapse
  assert.equal(war(c.S).outcome, 'defeat');
  PolishSecurity.civilWarEndClose(c.Q);
  assert.equal(c.S.chapter.status, 'ended');
  assert.equal(c.S.chapter.reason, 'pilsudski_death');
  assert.match(PolishSecurity.chapterThreeEndText(c.S, c.S.chapter.report.state), /ended in the defeat of the revolution\.$/);
});
