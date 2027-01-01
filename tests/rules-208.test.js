'use strict';

// Z — 2.08 (stage 7 of chapter III, „Czyn rewolucyjny”; the user's decisions of 21–26 XII 2026): the card „Robotnicy chcą chwycić za broń”
// comes in the month after any strike of ours, while it lasts or after the police broke it up, under any government but ours (N1B, N2B, D1A),
// with the option to rise with the communists, alone or with the ludowcy, or to let the strike stay a strike (R1A, R2A, D2A); a czyn against a
// cabinet that rests on the Sejm costs democracy and the International (D3A); on the path without the communists the war has its own cards
// (P3A, P4A, W2A, W3A), the volunteers from Europe come on both paths (M5, P2), and a win with a people's republic or with parliamentary
// democracy leaves the chapter going on with an election within 90 days (U4A, U5A, U6A, P5A, P6A); a defeat breaks the ludowcy too (P7A).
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
// A strike of ours started in this month (December 1933), still going on, without the police.
function ready(c, {psl = 50, broken = false} = {}) {
  const {Q, S} = c;
  Q.time = T(1933, 12);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  PolishGovernment.syncRelations(Q);
  S.actors.relations.psl_wyzwolenie = psl;
  PolishGovernment.writeRelationMirrors(Q);
  S.militia.stage = 2;
  S.militia.strength = 600;
  S.militia.banned = false;
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.strikes.records['strike-208'] = {id: 'strike-208', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: broken ? {since: Q.time, decided: false} : null, response_phase: 1, response_answered: 0,
    awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-208';
  return c;
}
const settle = c => { PolishSecurity.revolutionSettle(c.Q, c.Q.time); nextMonth(c.Q); };
const offerDue = c => { settle(c); return PolishSecurity.revolutionOfferDue(c.Q); };
const war = S => S.chapter_three.revolution;
const lsi = S => PolishSecurity.lsiRelation ? PolishSecurity.lsiRelation(S) : S.actors.lsi.relation;
// The czyn without the communists has broken out and was not crushed.
function freeWar(lang, opts = {}) {
  const c = ready(weakCamp(lang), opts);
  assert.equal(offerDue(c), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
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
const due = (Q, ids) => ids.filter(id => PolishSecurity.warCardDue(Q, id));
const CARDS = ['vision', 'kpp_join', 'volunteers', 'ask_moscow', 'factories', 'terror', 'amnesty', 'hunger', 'moscow'];

test('2.08 (N1B, D1A) the card comes after any strike of ours called in the month that ends, not after an agreement or an older strike', () => {
  assert.equal(offerDue(ready(weakCamp('en'))), true, 'a strike that goes on');
  assert.equal(offerDue(ready(weakCamp('en'), {broken: true})), true, 'a strike broken up by the police');
  const agreed = ready(weakCamp('en'));
  Object.assign(agreed.S.strikes.records['strike-208'], {status: 'ended', outcome: 'agreement', ended_at: agreed.Q.time});
  assert.equal(offerDue(agreed), false, 'not after an agreement');
  const older = ready(weakCamp('en'));
  older.S.strikes.records['strike-208'].started_at = older.Q.time - 1;
  assert.equal(offerDue(older), false, 'only in the month after the strike starts');
  const early = ready(weakCamp('en'));
  early.Q.time = T(1933, 11);
  early.S.strikes.records['strike-208'].started_at = early.Q.time;
  assert.equal(offerDue(early), false, 'not before 1934');
});

test('2.08 (N2B, N3A) under any government but ours, with a strong Milicja and union, and with radicalism or militarism', () => {
  const rightGov = ready(weakCamp('en'));
  rightGov.S.cabinet.sanacja = false;
  rightGov.S.cabinet.party = 'zln';
  assert.equal(offerDue(rightGov), true, 'the right');
  const other = ready(weakCamp('en'));
  other.S.cabinet.sanacja = false;
  other.S.cabinet.party = 'npr';
  other.S.cabinet.partner_ids = [];
  assert.equal(offerDue(other), true, 'another government');
  const militarism = ready(weakCamp('en'));
  const profile = PolishRules.profileState(militarism.S);
  profile.adopted = profile.adopted.filter(a => a.id !== 'radicalism').concat([{id: 'militarism', t: militarism.Q.time - 12}]);
  profile.seeds.militarism = 20;
  assert.equal(offerDue(militarism), true, 'militarism instead of radicalism');
  const none = ready(weakCamp('en'));
  PolishRules.profileState(none.S).adopted = PolishRules.profileState(none.S).adopted.filter(a => a.id !== 'radicalism' && a.id !== 'militarism');
  assert.equal(offerDue(none), false, 'neither');
  assert.equal(offerDue(ready(ourCabinet('en', false))), false, 'not against our own cabinet');
});

test('2.08 (R1A, 7A) the option with the communists is greyed with its reason; the ludowcy join from a relation of 60', () => {
  const c = ready(weakCamp('pl'));
  c.S.actors.relations.kpp = 65;
  assert.equal(offerDue(c), true);
  c.engine.goToScene('polish_event_revolution');
  assert.equal(choice(c.engine, '@kpp').canChoose, false);
  assert.equal(flat(choice(c.engine, '@kpp').subtitle), 'Komuniści nam nie ufają: pójdą z nami dopiero wtedy, gdy nasze stosunki z KPP będą bardzo dobre.');
  assert.doesNotMatch(page(c.engine), /Komuniści wzywają/);
  assert.match(flat(choice(c.engine, '@alone').subtitle), /Walczymy sami, bez komunistów i ludowców\./);
  assert.equal(flat(choice(c.engine, '@stay').subtitle), 'Koszt: 0 jednostek środków. Niezadowolenie Lewicy PPS wzrasta (+5).');
  const d = ready(weakCamp('en'));
  d.S.actors.pps.strategy.ussr_stance = 'critical';
  assert.equal(offerDue(d), true);
  assert.match(PolishSecurity.revolutionOfferStatus(d.Q, 'kpp').reason, /condemns the Soviet model/);
  assert.equal(PolishSecurity.ludowcyJoin(ready(weakCamp('en'), {psl: 60}).S), true);
  assert.equal(PolishSecurity.ludowcyJoin(ready(weakCamp('en'), {psl: 59}).S), false);
});

test('2.08 (R3, 5B) the czyn without the communists: crushed one time in three alone and less with the ludowcy; the Centre leaves; the International does not mind', () => {
  const c = ready(weakCamp('en'));
  assert.equal(offerDue(c), true);
  const before = lsi(c.S);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  const W = war(c.S);
  assert.equal(W.kpp_path, false);
  assert.equal(W.ludowcy, false);
  assert.equal(W.crush_chance.toFixed(4), (1 / 3).toFixed(4));
  assert.equal(W.influence, 0);
  assert.ok(c.S.faction_cases.splinters.centrum, 'the Centre has split');
  assert.equal(lsi(c.S), before, 'no change of the relations with the International against the sanacja');
  assert.match(c.Q.pl_rv_result, /the Tymczasowy Rząd Ludowy of PPS takes power/);
  const d = ready(weakCamp('en'), {psl: 70});
  offerDue(d);
  d.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(d.Q, 'alone');
  assert.equal(war(d.S).ludowcy, true);
  assert.equal(war(d.S).crush_chance.toFixed(4), (0.28).toFixed(4));
  PolishTopbar.overviewView(d.Q);
  assert.equal(d.Q.pl_top_pm, 'Tymczasowy Rząd Ludowy');
  assert.match(d.Q.pl_top_cabinet || '', /PPS and the ludowcy, at war with the government/);
});

test('2.08 (D3A) a czyn against a cabinet that rests on the Sejm: democracy −5 and the International −10', () => {
  const c = ready(weakCamp('en'));
  c.S.cabinet.sanacja = false;
  c.S.cabinet.party = 'npr';
  c.S.cabinet.partner_ids = [];
  assert.equal(offerDue(c), true);
  PolishSecurity.revolutionOfferView(c.Q);
  assert.match(c.Q.pl_rv_intro, /a revolt against democracy/);
  assert.match(c.Q.pl_rv_alone_line, /Democracy weakens \(−5\)/);
  const democracy = c.S.politics.democracy, before = lsi(c.S);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  assert.equal(c.S.politics.democracy, democracy - 5);
  assert.equal(lsi(c.S), before - 10);
  assert.equal(war(c.S).democratic, true);
  assert.equal(war(c.S).target, 'other');
});

test('2.08 (P3A, P4A) the cards of the war without the communists, month by month; the vision has three answers', () => {
  const c = freeWar('pl');
  const {Q, S} = c;
  assert.deepEqual(due(Q, CARDS), ['vision']);
  c.engine.goToScene('polish_event_war_vision');
  assert.match(page(c.engine), /^Jaka Polska po zwycięstwie\nTymczasowy Rząd Ludowy musi powiedzieć, o jaką Polskę walczy\./);
  assert.deepEqual(ids(c.engine), ['@soviet', '@people', '@democracy']);
  assert.deepEqual(['@soviet', '@people', '@democracy'].map(id => flat(choice(c.engine, id).title)),
    ['Na wzór Związku Sowieckiego', 'Republika ludowa z konstytuantą', 'Przywracamy zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego']);
  for (const id of ['@soviet', '@people', '@democracy']) assert.match(flat(choice(c.engine, id).subtitle), /^Koszt: 0 jednostek środków\. /);
  assert.equal(flat(choice(c.engine, '@people').subtitle), 'Koszt: 0 jednostek środków. Chłopi i żołnierze ze wsi chętniej nas popierają, więc nasz front rośnie w siłę, a nasze stosunki z PSL „Wyzwolenie” się poprawiają (+5).');
  const kpp = S.actors.relations.kpp, lewica = S.actors.pps.factions.lewica.dissent, before = lsi(S);
  choose(c.engine, '@democracy');
  assert.equal(war(S).mods, 0.03);
  assert.equal(lsi(S), before + 5);
  assert.equal(S.actors.pps.factions.lewica.dissent, lewica + 3);
  assert.equal(S.actors.relations.kpp, kpp);
  fightMonths(c, [0.99]);
  assert.deepEqual(due(Q, CARDS), ['kpp_join', 'volunteers']);
  PolishSecurity.warCardChoose(Q, 'kpp_join', 'refuse');
  PolishSecurity.warCardChoose(Q, 'volunteers', 'refuse');
  fightMonths(c, [0.99]);
  assert.deepEqual(due(Q, CARDS), ['ask_moscow', 'factories']);
  PolishSecurity.warCardChoose(Q, 'ask_moscow', 'alone');
  PolishSecurity.warCardChoose(Q, 'factories', 'control');
  fightMonths(c, [0.99]);
  assert.deepEqual(due(Q, CARDS), ['terror', 'amnesty']);
  PolishSecurity.warCardChoose(Q, 'terror', 'courts');
  PolishSecurity.warCardChoose(Q, 'amnesty', 'silence');
  fightMonths(c, [0.99]);
  assert.deepEqual(due(Q, CARDS), ['hunger']);
  assert.equal(PolishSecurity.warCardStatus(Q, 'hunger', 'moscow').available, false);
  assert.match(PolishSecurity.warCardStatus(Q, 'hunger', 'moscow').reason, /Moskwa nam nie pomaga/);
});

test('2.08 (W2A) the communists join the fight: the front stronger, the KPP +5, PSL −5, a say for the KPP, the International −10, and fewer peasants with the ludowcy', () => {
  const c = freeWar('en', {psl: 70});
  const {Q, S} = c;
  PolishSecurity.warCardChoose(Q, 'vision', 'people');
  fightMonths(c, [0.99]);
  const kpp = S.actors.relations.kpp, psl = S.actors.relations.psl_wyzwolenie, before = lsi(S), mods = war(S).mods;
  PolishSecurity.warCardView(Q, 'kpp_join');
  assert.match(Q.pl_wc_accept_line, /^Cost: 0 resources\. .*some peasants leave the front\.$/);
  PolishSecurity.warCardChoose(Q, 'kpp_join', 'accept');
  assert.equal(war(S).kpp_joined, true);
  assert.equal(war(S).influence, 1);
  assert.equal(S.actors.relations.kpp, kpp + 5);
  assert.equal(S.actors.relations.psl_wyzwolenie, psl - 5);
  assert.equal(lsi(S), before - 10);
  assert.equal(war(S).mods.toFixed(4), (mods + 0.04 - 0.02).toFixed(4));
  PolishTopbar.overviewView(Q);
  assert.match(Q.pl_top_cabinet || '', /^PPS, the ludowcy and the KPP, at war/);
  const d = freeWar('en');
  fightMonths(d, [0.99]);
  const k = d.S.actors.relations.kpp;
  PolishSecurity.warCardChoose(d.Q, 'kpp_join', 'refuse');
  assert.equal(d.S.actors.relations.kpp, k - 5);
  assert.equal(war(d.S).kpp_joined, false);
});

test('2.08 (W3A) Moscow helps on its condition, the squads of the KPP; not after condemning the Soviet model; then food from Moscow', () => {
  const c = freeWar('en');
  const {Q, S} = c;
  fightMonths(c, [0.99, 0.99]);
  PolishSecurity.warCardView(Q, 'ask_moscow');
  assert.match(Q.pl_wc_intro, /it sets a condition: the squads of the KPP must join the Gwardia Ludowa/);
  const kpp = S.actors.relations.kpp, mods = war(S).mods;
  PolishSecurity.warCardChoose(Q, 'ask_moscow', 'ask');
  assert.equal(war(S).help, true);
  assert.equal(war(S).kpp_joined, true);
  assert.equal(war(S).influence, 2, 'the squads and the help');
  assert.equal(S.actors.relations.kpp, kpp + 5);
  assert.equal(war(S).mods.toFixed(4), (mods + 0.04).toFixed(4));
  fightMonths(c, [0.99, 0.99]);
  assert.equal(PolishSecurity.warCardStatus(Q, 'hunger', 'moscow').available, true);
  const d = freeWar('en');
  d.S.actors.pps.strategy.ussr_stance = 'critical';
  fightMonths(d, [0.99, 0.99]);
  assert.equal(PolishSecurity.warCardStatus(d.Q, 'ask_moscow', 'ask').available, false);
  const psl = d.S.actors.relations.psl_wyzwolenie;
  PolishSecurity.warCardChoose(d.Q, 'ask_moscow', 'alone');
  assert.equal(d.S.actors.relations.psl_wyzwolenie, psl + 3);
  assert.equal(war(d.S).help, false);
});

test('2.08 (M5, P2) the volunteers from Europe: their number follows the International; with Moscow they weaken the communists', () => {
  const sizes = [[59, 'small', 0.01], [60, 'large', 0.02], [84, 'large', 0.02], [85, 'very_large', 0.03]];
  for (const [relation, size, g] of sizes) {
    const c = freeWar('en');
    fightMonths(c, [0.99]);
    PolishSecurity.lsiState(c.S).relation = relation;
    assert.equal(PolishSecurity.volunteersSize(c.S), size, String(relation));
    const mods = war(c.S).mods;
    PolishSecurity.warCardChoose(c.Q, 'volunteers', 'accept');
    assert.equal(war(c.S).mods.toFixed(4), (mods + g).toFixed(4), size);
    assert.deepEqual(war(c.S).volunteers, {size: size, accepted: true});
  }
  const kppWar = ready(weakCamp('en'));
  kppWar.S.chapter_three.moscow = {accepted: [{n: 1, t: kppWar.Q.time - 20, cash: 2}], refused: [], pending: null, leaks: [], training: null};
  offerDue(kppWar);
  kppWar.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(kppWar.Q, 'kpp');
  settle(kppWar);
  fightMonths(kppWar, [0.99]);
  assert.equal(PolishSecurity.warCardDue(kppWar.Q, 'volunteers'), true, 'on the path with the communists too');
  const influence = war(kppWar.S).influence, mods = war(kppWar.S).mods;
  PolishSecurity.lsiState(kppWar.S).relation = 70;
  PolishSecurity.warCardChoose(kppWar.Q, 'volunteers', 'accept');
  assert.equal(war(kppWar.S).influence, influence - 0.5);
  assert.equal(war(kppWar.S).mods.toFixed(4), (mods + 0.02 - 0.01).toFixed(4));
  const r = freeWar('en');
  fightMonths(r, [0.99]);
  const before = lsi(r.S);
  PolishSecurity.warCardChoose(r.Q, 'volunteers', 'refuse');
  assert.equal(lsi(r.S), before - 3);
});

// Three months of advantage from the first: a win at the end of the third month.
const winWar = (c, vision) => {
  if (vision) PolishSecurity.warCardChoose(c.Q, 'vision', vision);
  fightMonths(c, [0.0, 0.0, 0.0]);
  assert.equal(war(c.S).outcome, 'win');
};

test('2.08 (U4A, U5A, U6A) a win with a people\'s republic: the Tymczasowy Rząd Ludowy without a President, an election within 90 days, Piłsudski in Sulejówek, and the chapter goes on', () => {
  const c = freeWar('pl');
  const {Q, S} = c;
  winWar(c, 'people');
  const W = war(S);
  assert.equal(W.continues, 'people');
  assert.equal(PolishSecurity.civilWarEndDue(Q), true);
  c.engine.goToScene('polish_event_civil_war_end');
  assert.match(page(c.engine), /Tymczasowy Rząd Ludowy obejmuje władzę w całej Polsce\. Kieruje nim PPS\. Polska ma być republiką ludową, a jej ustrój uchwali zgromadzenie ustawodawcze\./);
  assert.match(page(c.engine), /Józef Piłsudski odchodzi do Sulejówka\. Do wyborów do zgromadzenia ustawodawczego, wyznaczonych na \d+ \S+ 193\d, Polską rządzi Tymczasowy Rząd Ludowy, na którego czele stoi Kazimierz Czapiński; prezydenta nie ma\./);
  PolishSecurity.civilWarEndClose(Q);
  assert.equal(S.chapter.status, 'active', 'the chapter goes on');
  assert.equal(S.cabinet.party, 'pps');
  assert.equal(S.cabinet.trl, true);
  assert.equal(S.cabinet.pm_name, 'Kazimierz Czapiński');
  assert.equal(Q.polish_presidency.current.status, 'trl');
  assert.ok(W.election.time - Q.time <= 3, 'within 90 days');
  assert.equal(S.parliament.next_election.id, W.election.id);
  assert.equal(PolishSecurity.chapterThreeDeathVersion(S), 'isolation');
  assert.equal(PolishSecurity.warActive(S), false);
  PolishTopbar.overviewView(Q);
  assert.equal(Q.pl_top_pm, 'Tymczasowy Rząd Ludowy');
  assert.match(Q.pl_top_cabinet, /^na czele: Kazimierz Czapiński; wybory do konstytuanty /);
  c.engine.goToScene('polish_opening_state');
  assert.equal(Q.head_of_state_display, 'Brak prezydenta — władzę sprawuje Tymczasowy Rząd Ludowy');
  // Until the election the Sejm does not bring this government down.
  PolishGovernment.cabinetFalls(Q, 'dismissal');
  assert.equal(S.cabinet.status, 'active');
  assert.equal(PolishGovernment.revolutionCabinet(S), true);
  // U6A: the chapter waits for the election, even after its usual end.
  Q.time = Math.max(Q.time, T(1935, 5));
  W.election.time = Q.time + 1;
  assert.equal(PolishInstitutions.endChapterIfDue(Q), null, 'waits for the election');
  assert.equal(PolishSecurity.chapterThreeEndText(S, {}), 'Po zwycięstwie czynu rewolucyjnego Polską rządzi Tymczasowy Rząd Ludowy.');
  // After the election the Sejm forms a cabinet as usual.
  S.cabinet.status = 'caretaker';
  c.engine.goToScene('polish_opening_state');
  assert.equal(Q.head_of_state_display, 'Brak prezydenta — o ustroju Polski zdecyduje zgromadzenie ustawodawcze');
  assert.equal(PolishSecurity.chapterThreeEndText(S, {}), 'Po zwycięstwie czynu rewolucyjnego Polska wybrała zgromadzenie ustawodawcze.');
});

test('2.08 (P6A) „Co z ludźmi sanacji?”: a trial halves the voters of the sanacja, an amnesty strengthens democracy', () => {
  const c = freeWar('pl');
  const {Q, S} = c;
  winWar(c, 'people');
  PolishSecurity.civilWarEndClose(Q);
  assert.equal(PolishSecurity.sanacjaPeopleDue(Q), true);
  c.engine.goToScene('polish_event_sanacja_people');
  assert.match(page(c.engine), /^Co z ludźmi sanacji\?\nPo zwycięstwie czynu rewolucyjnego w naszych rękach są ministrowie, generałowie i urzędnicy sanacji\. Robotnicy żądają, żeby odpowiedzieli za Brześć, a inni uważają, że nowa Polska nie powinna zaczynać od zemsty\./);
  assert.deepEqual(['@trial', '@amnesty'].map(id => flat(choice(c.engine, id).title)), ['Sądzimy ich za Brześć', 'Ogłaszamy amnestię']);
  for (const id of ['@trial', '@amnesty']) assert.match(flat(choice(c.engine, id).subtitle), /^Koszt: 0 jednostek środków\. /);
  assert.doesNotMatch(page(c.engine), /obóz/);
  const bbwr = Q.bbwr_support, lewica = S.actors.pps.factions.lewica.dissent;
  choose(c.engine, '@trial');
  assert.ok(Q.bbwr_support < bbwr * 0.55 && Q.bbwr_support > bbwr * 0.45, 'half of the voters: ' + bbwr + ' → ' + Q.bbwr_support);
  assert.equal(S.actors.pps.factions.lewica.dissent, Math.max(0, lewica - 3));
  assert.equal(PolishSecurity.sanacjaPeopleDue(Q), false, 'once');
  const d = freeWar('en');
  d.S.chapter_three.bereza = {opened_at: d.Q.time - 10};
  winWar(d, 'democracy');
  PolishSecurity.civilWarEndClose(d.Q);
  PolishSecurity.sanacjaPeopleView(d.Q);
  assert.equal(d.Q.pl_sp_trial_title, 'We try them for Brest and Bereza');
  const democracy = d.S.politics.democracy;
  PolishSecurity.sanacjaPeopleChoose(d.Q, 'amnesty');
  assert.equal(d.S.politics.democracy, democracy + 3);
});

test('2.08 (P5A) a win with parliamentary democracy: a cabinet of PPS with the ludowcy, its premier acting as President, democracy +5', () => {
  const c = freeWar('en', {psl: 70});
  const {Q, S} = c;
  PolishSecurity.warCardChoose(Q, 'vision', 'democracy');
  const democracy = S.politics.democracy;
  winWar(c);
  assert.equal(war(S).continues, 'democracy');
  assert.match(war(S).end_text, /^After months of fighting the government’s army falls apart, and the government leaves the country\./);
  assert.match(war(S).end_text, /The President resigns\. A cabinet of PPS and the ludowcy is formed under Kazimierz Czapiński, who also acts as President until the end of the chapter\. The election to the Sejm is called for \d+ \w+ 193\d\. Democracy grows \(\+5\)\./);
  assert.equal(S.politics.democracy, democracy + 5);
  assert.equal(S.cabinet.party, 'pps');
  assert.deepEqual(S.cabinet.partner_ids, ['psl_wyzwolenie']);
  assert.equal(Q.polish_presidency.current.status, 'premier_acting');
  PolishSecurity.civilWarEndClose(Q);
  assert.equal(S.chapter.status, 'active');
  assert.equal(PolishSecurity.warDisplay(Q), null, 'the bar shows the cabinet itself');
  c.engine.goToScene('polish_opening_state');
  assert.equal(Q.head_of_state_display, 'Kazimierz Czapiński — acting President (Prime Minister)');
});

// Z — 2.20 (1A): a win following the Soviet model goes on in Soviet Poland, and a win without a vision gives a people's republic.
test('2.08 (U4A, 2.20) a win following the Soviet model goes on in Soviet Poland; without a vision the chapter goes on too', () => {
  const c = freeWar('en');
  winWar(c, 'soviet');
  assert.equal(war(c.S).continues, 'soviet');
  PolishSecurity.civilWarEndClose(c.Q);
  assert.equal(c.S.chapter.status, 'active');
  assert.equal(c.S.cabinet.soviet, true);
  assert.equal(PolishSecurity.chapterThreeRegime(c.S), 'soviet');
  assert.match(war(c.S).end_text, /Poland is to follow the model of the Soviet Union\./);
  const d = freeWar('en');
  winWar(d);
  assert.equal(war(d.S).continues, 'people', 'without a vision');
  PolishSecurity.civilWarEndClose(d.Q);
  assert.equal(d.S.chapter.status, 'active');
  assert.equal(d.S.cabinet.soviet, undefined);
});

test('2.08 (P7A, D3A) a defeat with the ludowcy breaks PSL Wyzwolenie too; no card about the sanacja after a win over another cabinet', () => {
  const c = freeWar('en', {psl: 70});
  const psl = c.Q.psl_wyzwolenie_support;
  fightMonths(c, [0.2, 0.2, 0.2]);
  assert.equal(war(c.S).outcome, 'defeat');
  assert.ok(c.Q.psl_wyzwolenie_support < psl * 0.7 && c.Q.psl_wyzwolenie_support > psl * 0.6, psl + ' → ' + c.Q.psl_wyzwolenie_support);
  assert.match(war(c.S).end_text, /The leaders of PSL Wyzwolenie who fought beside us go to prison too, and their party loses a third of its voters\./);
  const d = ready(weakCamp('en'));
  d.S.cabinet.sanacja = false;
  d.S.cabinet.party = 'npr';
  d.S.cabinet.partner_ids = [];
  offerDue(d);
  d.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(d.Q, 'alone');
  settle(d);
  winWar(d, 'people');
  PolishSecurity.civilWarEndClose(d.Q);
  assert.equal(d.S.chapter.status, 'active');
  assert.equal(PolishSecurity.sanacjaPeopleDue(d.Q), false);
  assert.equal(d.S.chapter_three.pilsudski_retired, undefined);
});
