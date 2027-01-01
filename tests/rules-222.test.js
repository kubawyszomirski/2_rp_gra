'use strict';

// Z — 2.22 (the user's decisions K1–K8 of 28 XII 2026 on the plan „rządy z komunistami wybranymi w wyborach”): until VIII 1935 the KPP
// enters a cabinet of PPS only at good relations, from VIII 1935 whatever the relations (K1); it sits in the cabinet with a minister or
// backs it from outside, a switch on the summary (K2C); a joint list of the Popular Front while our front with the communists lasts (K3A);
// while it lasts the ludowcy enter a cabinet of PPS without ministers of the KPP at friendly relations (K4A); the KPP is not dissolved
// while it backs our cabinet (K6A); it leaves when the relations break (K7A); the army −10 for its support from outside (K8A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const T = (y, m) => PolishRules.timeOf(y, m);
let saved = null;
const load = () => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER4_START;
  }
  return saved;
};
// Chapter IV after a fair election: a cabinet of the right in office, PPS with 120 MPs and the KPP with 64.
const SEATS = {bbwr: 60, pps: 120, psl_wyzwolenie: 60, psl_piast: 30, npr: 6, pschd: 20, zln: 60, jewish_rep: 5, other_minorities_rep: 19, kpp: 64, other: 0};
function fair(lang = 'pl', y = 1935, m = 8) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S;
  quietly(() => {
    engine.goToScene('polish_chapter_four');
    engine.choose((engine.getCurrentChoices() || []).findIndex(c => /begin$/.test(c.id)));
  });
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Rząd prawicy', configuration_id: 'chjeno_piast'});
  S.actors.relations.kpp = 30;
  for (const id of ['psl_wyzwolenie', 'psl_piast', 'npr']) S.actors.relations[id] = 70;
  PolishGovernment.writeRelationMirrors(Q);
  Q.time = T(y, m);
  Q.month_actions = 0;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
// The formation after the fall of the cabinet of the right.
function formation(Q) {
  const S = Q.S;
  S.cabinet.status = 'caretaker';
  S.cabinet.fell_at = Q.time;
  PolishGovernment.enterFormation(Q);
  return S.negotiation;
}
const draftOf = (Q, configId, kppSupport) => {
  PolishGovernment.setDraft(Q, 'configuration_id', configId);
  PolishGovernment.setDraft(Q, 'pps_mode', 'member');
  if (kppSupport) PolishGovernment.setDraft(Q, 'kpp_support', true);
  return Q.S.negotiation.draft;
};

test('2.22 (K1) until VIII 1935 the KPP enters our cabinet only at good relations; from VIII 1935 whatever the relations', () => {
  const {Q, S} = fair('pl', 1935, 7);
  assert.equal(PolishGovernment.configurationStatus(Q, 'workers_front', {}).reason, 'Nasze stosunki z KPP są zbyt chłodne.');
  // Before VIII 1935 the support from outside needs 65: the switch opens the workers' front at 65, its ministers still need 70.
  S.actors.relations.kpp = 66;
  assert.equal(PolishGovernment.configurationStatus(Q, 'workers_front', {}).available, true);
  formation(Q);
  const offer = PolishGovernment.buildCabinetOffer(Q, draftOf(Q, 'workers_front'), {});
  assert.equal(PolishGovernment.evaluateCabinetPartner(S, 'kpp', offer).accept, false, 'ministers of the KPP need 70');
  PolishGovernment.setDraft(Q, 'kpp_support', true);
  const out = PolishGovernment.buildCabinetOffer(Q, S.negotiation.draft, {});
  assert.equal(PolishGovernment.evaluateCabinetPartner(S, 'kpp', out).accept, true, 'its support from outside needs 65');
  // From VIII 1935: at a relation of 10.
  const late = fair('pl', 1935, 8);
  late.S.actors.relations.kpp = 10;
  assert.equal(PolishGovernment.configurationStatus(late.Q, 'workers_front', {}).available, true);
  formation(late.Q);
  const front = PolishGovernment.buildCabinetOffer(late.Q, draftOf(late.Q, 'workers_front'), {});
  const kpp = PolishGovernment.evaluateCabinetPartner(late.S, 'kpp', front);
  assert.equal(kpp.accept, true);
  assert.deepEqual(kpp.reasons, []);
  assert.equal(PolishGovernment.kppFrontLine(T(1935, 8)), true);
  assert.equal(PolishGovernment.kppFrontLine(T(1935, 7)), false);
});

test('2.22 (K2C) the switch of the communists on the summary: support from outside or, in the workers\' front, the KPP without ministers', () => {
  const {Q, S} = fair('pl');
  formation(Q);
  draftOf(Q, 'sl_left');
  let view = PolishGovernment.formationView(Q);
  assert.deepEqual(view.kpp_support, {shown: true, on: false, available: true, title: 'Poparcie komunistów z zewnątrz',
    line: '+64 posłów za rządem, bez ministrów z KPP. Nie podoba się to wojsku.'});
  assert.equal(PolishGovernment.summarySkipped(Q), false, 'the summary is shown for the switch');
  PolishGovernment.setDraft(Q, 'kpp_support', true);
  view = PolishGovernment.formationView(Q);
  assert.equal(view.kpp_support.on, true);
  let offer = PolishGovernment.buildCabinetOffer(Q, S.negotiation.draft, {});
  assert.deepEqual(offer.members, ['pps', 'psl_wyzwolenie', 'psl_piast']);
  assert.deepEqual(offer.supporters, ['kpp']);
  assert.match(view.votes, /za 274/);
  // The workers' front: a minister of the KPP takes Industry and Trade; with the switch PPS governs alone and the KPP backs it.
  draftOf(Q, 'workers_front');
  view = PolishGovernment.formationView(Q);
  assert.equal(view.kpp_support.title, 'Komuniści bez ministrów, z poparciem rządu z zewnątrz');
  assert.equal(view.kpp_support.line, 'KPP nie dostaje teki, ale jej 64 posłowie głosują za rządem. Wojsku przeszkadza to mniej niż ministrowie z KPP.');
  offer = PolishGovernment.buildCabinetOffer(Q, S.negotiation.draft, {});
  assert.equal(offer.portfolios.economic, 'kpp');
  assert.equal(Object.keys(offer.portfolios).filter(k => offer.portfolios[k] === 'kpp').length, 1);
  PolishGovernment.setDraft(Q, 'kpp_support', true);
  offer = PolishGovernment.buildCabinetOffer(Q, S.negotiation.draft, {});
  assert.deepEqual(offer.members, ['pps']);
  assert.deepEqual(offer.supporters, ['kpp']);
  assert.equal(offer.portfolios.economic, 'pps');
  // A new variant asks again.
  PolishGovernment.setDraft(Q, 'configuration_id', 'sl_left');
  assert.equal(S.negotiation.draft.kpp_support, undefined);
  // In chapter II the line says nothing of the army, whose relation counts only in chapter IV.
  S.chapter.number = 2;
  assert.equal(PolishGovernment.formationView(Q).kpp_support.line, '+64 posłów za rządem, bez ministrów z KPP.');
});

test('2.22 (K2C, K6A, K8A) a cabinet backed by the KPP from outside: the army −5 instead of −10 (−10 and −20 before 2.37), and the KPP is not dissolved', () => {
  const {Q, S} = fair('en');
  S.actors.relations.psl_piast = 90;
  formation(Q);
  draftOf(Q, 'sl_left', true);
  quietly(() => PolishGovernment.submitFormation(Q));
  assert.equal(S.cabinet.status, 'active');
  assert.deepEqual(S.cabinet.supporter_ids, ['kpp']);
  assert.equal(S.cabinet.kpp_entry, 30);
  assert.equal(PolishSecurity.kppBacksCabinet(S), true);
  assert.equal(PolishSecurity.kppInCabinet(S), false);
  const base = PolishSecurity.armyRelation(S);
  S.cabinet.supporter_ids = [];
  assert.equal(PolishSecurity.armyRelation(S) - base, 5);
  S.cabinet.partner_ids = S.cabinet.partner_ids.concat(['kpp']);
  assert.equal(base - PolishSecurity.armyRelation(S), 5, 'ministers of the KPP −10');
  S.cabinet.partner_ids = S.cabinet.partner_ids.filter(id => id !== 'kpp');
  S.cabinet.supporter_ids = ['kpp'];
  Q.time = T(1938, 8);
  assert.equal(PolishSecurity.kpp4Due(Q), false, 'the KPP backing our cabinet is not dissolved');
  S.cabinet.supporter_ids = [];
  assert.equal(PolishSecurity.kpp4Due(Q), true);
});

test('2.22 (K4A) while our front with the communists lasts the ludowcy enter our cabinet without ministers of the KPP at friendly relations', () => {
  const {Q, S} = fair('pl');
  S.actors.communist_cooperation.active_agreement = {agreed_at: Q.time, goal: 'front'};
  assert.equal(PolishSecurity.frontLasts(S), true);
  formation(Q);
  draftOf(Q, 'sl_left', true);
  let offer = PolishGovernment.buildCabinetOffer(Q, S.negotiation.draft, {});
  assert.equal(PolishGovernment.evaluateCabinetPartner(S, 'psl_wyzwolenie', offer).accept, true, 'at 70 with the support from outside');
  S.actors.relations.psl_wyzwolenie = 60;
  S.actors.relations.psl_piast = 60;
  const refused = PolishGovernment.evaluateCabinetPartner(S, 'psl_wyzwolenie', offer);
  assert.equal(refused.accept, false);
  assert.equal(refused.front, true);
  assert.match(PolishGovernment.formationView(Q).partners_text, /trwa nasz jednolity front z komunistami, a nasze stosunki nie są dość przyjazne/);
  // With ministers of the KPP they refuse whatever the relations.
  S.actors.relations.psl_wyzwolenie = 90;
  offer = Object.assign({}, offer, {members: offer.members.concat(['kpp']), supporters: []});
  assert.equal(PolishGovernment.evaluateCabinetPartner(S, 'psl_wyzwolenie', offer).accept, false);
  // Without the front the old gates decide.
  S.actors.communist_cooperation.active_agreement = null;
  assert.equal(PolishGovernment.evaluateCabinetPartner(S, 'psl_wyzwolenie', offer).front, false);
});

test('2.22 (K3A) the joint list of the Popular Front only while our front with the communists lasts; the KPP takes it', () => {
  const {Q, S} = fair('pl', 1936, 1);
  S.parliament.next_election = {id: 'term_end_1936-03-15', kind: 'term_end', vote_date: '1936-03-15', time: T(1936, 3), validated: true, law: null};
  assert.equal(PolishGovernment.listStatus(Q, 'popular_front').reason, 'Tylko gdy trwa nasz jednolity front z komunistami.');
  S.actors.communist_cooperation.active_agreement = {agreed_at: T(1935, 8), goal: 'front'};
  assert.equal(PolishGovernment.listStatus(Q, 'popular_front').available, true);
  S.actors.relations.kpp = 10;
  const record = PolishGovernment.proposeList(Q, 'popular_front');
  assert.equal(record.accepted, true);
  const list = S.parliament.alliances.find(a => a.option_id === 'popular_front');
  assert.deepEqual(list.members, ['pps', 'kpp']);
  assert.equal(PolishGovernment.listNameText(list.name), 'Front Ludowy (PPS i KPP)');
});

test('2.22 (K7A) the KPP leaves when the relations break: below 40, or 10 below its level when it came in; the cabinet falls without a majority', () => {
  const {Q, S} = fair('pl');
  S.actors.relations.kpp = 50;
  S.actors.relations.psl_piast = 90;
  formation(Q);
  draftOf(Q, 'sl_left', true);
  quietly(() => PolishGovernment.submitFormation(Q));
  assert.equal(S.cabinet.kpp_entry, 50);
  S.actors.relations.kpp = 40;
  assert.equal(PolishGovernment.settleKppPartner(Q, Q.time), null);
  S.actors.relations.kpp = 39;
  const left = PolishGovernment.settleKppPartner(Q, Q.time);
  assert.deepEqual(left, {member: false, fell: false});
  assert.deepEqual(S.cabinet.supporter_ids, []);
  assert.equal(S.cabinet.status, 'active');
  assert.deepEqual(S.chapter_three.notices.slice(-1)[0].text,
    ['The communists stop backing our cabinet: our relations with them have broken down. The cabinet has enough votes without them and governs on.',
      'Komuniści przestają popierać nasz rząd, bo nasze stosunki się załamały. Rząd ma dość głosów także bez nich i rządzi dalej.']);
  // A cabinet that came in at 30 loses the KPP only below 20; without its votes it falls.
  const o = fair('pl');
  formation(o.Q);
  draftOf(o.Q, 'workers_front');
  quietly(() => PolishGovernment.submitFormation(o.Q));
  assert.deepEqual(o.S.cabinet.partner_ids, ['pps', 'kpp']);
  assert.equal(o.S.cabinet.portfolios.economic, 'kpp');
  o.S.actors.relations.kpp = 20;
  assert.equal(PolishGovernment.settleKppPartner(o.Q, o.Q.time), null);
  o.S.actors.relations.kpp = 19;
  assert.deepEqual(PolishGovernment.settleKppPartner(o.Q, o.Q.time), {member: true, fell: true});
  assert.notEqual(o.S.cabinet.status, 'active');
  assert.equal(o.S.chapter_three.notices.slice(-1)[0].text[1],
    'Komuniści odwołują swoich ministrów, bo nasze stosunki się załamały. Bez ich głosów więcej posłów jest przeciw rządowi niż za nim, więc rząd upada.');
});

test('2.22 (the user\'s decision „znieś w rozdziale IV”) after an election in chapter IV a cabinet with PPS needs no 185 MPs of its own clubs', () => {
  const {Q, S} = fair('pl', 1936, 3);
  // The measured fair election of IX 1935: the left with the KPP has 169 MPs, the right with BBWR 203, the minorities 63.
  const SEATS35 = {kpp: 31, pps: 53, npr: 7, psl_wyzwolenie: 50, psl_piast: 35, pschd: 22, zln: 77, jewish_rep: 21, other_minorities_rep: 42, other: 2, bbwr: 104};
  S.parliament.clubs.forEach(c => { c.seats = SEATS35[c.id] || 0; });
  S.actors.relations.psl_piast = 90;
  const context = {reason: 'post_election'};
  assert.equal(PolishGovernment.configurationStatus(Q, 'sl_left', context).available, true);
  S.chapter.number = 3;
  assert.match(PolishGovernment.configurationStatus(Q, 'sl_left', context).reason, /musi mieć dość posłów we własnych klubach/);
  S.chapter.number = 4;
  // Without the minorities more MPs vote against than for; with both minority clubs the cabinet has a majority.
  formation(Q);
  draftOf(Q, 'sl_left', true);
  assert.match(PolishGovernment.formationView(Q).votes, /za 169<\/strong> · przeciw 203 · wstrzymuje się 72 · większość to 223\.<br>Za mało głosów: więcej przeciw niż za\./);
  PolishGovernment.setDraft(Q, 'minority_club', 'jewish_rep');
  PolishGovernment.setDraft(Q, 'minority_club', 'other_minorities_rep');
  const view = PolishGovernment.formationView(Q);
  assert.match(view.votes, /za 232/);
  assert.match(view.votes, /Rząd większościowy\./);
});

// ---- The seven cards of a cabinet of PPS with the communists (the user's answer „Wszystkie siedem”, PL-CARDS-2.22) ----
// A cabinet of the workers' front (PPS with a minister of the KPP) formed in the month given.
function withKpp(lang, y, m, kppSupport) {
  const o = fair(lang, y, m);
  formation(o.Q);
  draftOf(o.Q, kppSupport ? 'sl_left' : 'workers_front', kppSupport);
  if (kppSupport) o.S.actors.relations.psl_piast = 90;
  quietly(() => PolishGovernment.submitFormation(o.Q));
  assert.equal(o.S.cabinet.status, 'active');
  return o;
}
const at = (Q, y, m) => { Q.time = T(y, m); return PolishSecurity.kppGovNext(Q); };

test('2.22 the cards of a cabinet with the communists come one a month: the portfolios at once, the alarm a month later, then two months apart', () => {
  const {Q, S} = withKpp('en', 1935, 9);
  assert.equal(S.cabinet.kpp_since, T(1935, 9));
  assert.equal(PolishSecurity.kppGovNext(Q), 'posts');
  assert.equal(PolishSecurity.kppPostsDue(Q), true);
  assert.equal(PolishSecurity.kppAlarmDue(Q), false, 'one card a month');
  PolishSecurity.kppPostsView(Q);
  PolishSecurity.kppPostsChoose(Q, 'economic');
  assert.equal(PolishSecurity.kppGovNext(Q), null, 'nothing more this month');
  assert.equal(at(Q, 1935, 10), 'alarm');
  PolishSecurity.kppAlarmChoose(Q, 'ignore');
  assert.equal(at(Q, 1935, 11), null, 'two months between the cards');
  assert.equal(at(Q, 1935, 12), 'amnesty', 'the first demand three months after the communists came in');
  PolishSecurity.kppAmnestyChoose(Q, 'partial');
  assert.equal(at(Q, 1936, 2), 'pact');
  PolishSecurity.kppPactChoose(Q, 'sign');
  assert.equal(at(Q, 1936, 4), 'industry');
  PolishSecurity.kppIndustryChoose(Q, 'councils');
  assert.equal(at(Q, 1936, 7), null);
  assert.equal(at(Q, 1936, 8), 'spain', 'the war in Spain from VIII 1936');
  PolishSecurity.kppSpainChoose(Q, 'blind');
  assert.equal(at(Q, 1937, 7), null);
  assert.equal(at(Q, 1937, 8), 'purge', 'the arrests in the Soviet Union from VIII 1937');
  PolishSecurity.kppPurgeChoose(Q, 'leave');
  assert.equal(at(Q, 1937, 12), null, 'each card once');
  assert.equal(S.cabinet.kpp_refused, 0);
  // Without ministers of the KPP there is no card of the portfolios, and the alarm opens the series.
  const out = withKpp('en', 1935, 9, true);
  assert.deepEqual(out.S.cabinet.supporter_ids, ['kpp']);
  assert.equal(PolishSecurity.kppGovNext(out.Q), null);
  assert.equal(at(out.Q, 1935, 10), 'alarm');
  // Not under a cabinet of others, nor once the KPP is gone.
  const other = fair('en', 1936, 9);
  assert.equal(PolishSecurity.kppGovNext(other.Q), null);
});

test('2.22 „Teki dla komunistów”: the police in the hands of the KPP, the army −10 more and the portfolio of PPS given in exchange', () => {
  const {Q, S} = withKpp('pl', 1935, 9);
  assert.equal(S.cabinet.portfolios.economic, 'kpp');
  PolishSecurity.kppPostsView(Q);
  assert.equal(Q.pl_kg1_intro, 'Komuniści wchodzą do naszego rządu, a my decydujemy, które ministerstwo im oddać. Od tego zależy, jak bardzo zaniepokoją się przemysłowcy, wojsko i prawica.');
  assert.equal(Q.pl_kg1_interior_line, 'Koszt: 0 jednostek środków. Policja przechodzi w ręce komunistów. PPS oddaje to ministerstwo razem z kartami tego resortu i bierze w zamian tekę Przemysłu i Handlu. ' +
    'Stosunki z KPP się poprawiają (+10), a z endecją (−5) i chadecją (−3) pogarszają, prawica rośnie w siłę, a wojsko i policja mniej ufają rządowi.');
  assert.match(Q.pl_kg1_economic_line, /Zostają przy tece, którą dostali przy tworzeniu rządu\./);
  const army = PolishSecurity.armyRelation(S), kpp = S.actors.relations.kpp, police = S.security.police.lawful_compliance;
  PolishSecurity.kppPostsChoose(Q, 'interior');
  assert.equal(S.cabinet.portfolios.interior, 'kpp');
  assert.equal(S.cabinet.portfolios.economic, 'pps');
  assert.equal(army - PolishSecurity.armyRelation(S), 10);
  assert.equal(S.actors.relations.kpp - kpp, 10);
  assert.equal(police - S.security.police.lawful_compliance, 5);
  // A portfolio of another partner cannot be given.
  const o = withKpp('pl', 1935, 9);
  o.S.cabinet.portfolios.labor = 'psl_wyzwolenie';
  assert.match(PolishSecurity.kppPostsStatus(o.Q, 'labor').reason, /^Tę tekę ma /);
});

test('2.22 (K7A) two refused demands in a row: the KPP leaves at the next settlement; any other answer clears the count', () => {
  const {Q, S} = withKpp('pl', 1936, 1);
  PolishSecurity.kppPostsChoose(Q, 'economic');
  at(Q, 1936, 2);
  PolishSecurity.kppAlarmChoose(Q, 'ban');
  at(Q, 1936, 4);
  PolishSecurity.kppAmnestyView(Q);
  assert.match(Q.pl_kg2_refuse_line, / Po dwóch odmowach z rzędu komuniści odwołują swoich ministrów\.$/);
  PolishSecurity.kppAmnestyChoose(Q, 'refuse');
  assert.equal(S.cabinet.kpp_refused, 1);
  at(Q, 1936, 6);
  PolishSecurity.kppPactView(Q);
  assert.match(Q.pl_kg3_keep_line, / To byłaby nasza druga odmowa z rzędu, więc komuniści odwołają swoich ministrów\.$/);
  PolishSecurity.kppPactChoose(Q, 'sign');
  assert.equal(S.cabinet.kpp_refused, 0, 'a concession clears the count');
  at(Q, 1936, 8);
  PolishSecurity.kppSpainChoose(Q, 'forbid');
  at(Q, 1936, 10);
  S.economy.budget = 5;
  PolishSecurity.kppIndustryChoose(Q, 'refuse');
  assert.equal(S.cabinet.kpp_refused, 2);
  assert.match(Q.pl_kg4_result, /To nasza druga odmowa z rzędu: w przyszłym miesiącu komuniści odwołują swoich ministrów\.$/);
  S.actors.relations.kpp = 60;
  Q.time = T(1936, 11);
  assert.deepEqual(PolishGovernment.settleKppPartner(Q, Q.time), {member: true, fell: true});
  assert.equal(S.chapter_three.notices.slice(-1)[0].text[1],
    'Komuniści odwołują swoich ministrów po dwóch naszych odmowach z rzędu. Bez ich głosów więcej posłów jest przeciw rządowi niż za nim, więc rząd upada.');
});

test('2.22 „Procesy moskiewskie i nasi sojusznicy”: kept in the country, the leaders bring a third of the MPs and voters of the KPP to the Left of PPS', () => {
  const {Q, S} = withKpp('en', 1937, 4);
  PolishSecurity.kppPostsChoose(Q, 'economic');
  at(Q, 1937, 5);
  PolishSecurity.kppAlarmChoose(Q, 'ignore');
  assert.equal(at(Q, 1937, 8), 'purge');
  const kppClub = () => S.parliament.clubs.find(c => c.id === 'kpp');
  const votes = () => S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.kpp || 0), 0);
  const before = votes(), ours = PolishParty.ensureFactionSeats(Q), lewica = (ours.faction_seats || {}).lewica || 0, pps = ours.seats;
  PolishSecurity.kppPurgeChoose(Q, 'keep');
  assert.equal(kppClub().seats, 43);
  assert.equal(ours.seats - pps, 21);
  assert.equal(ours.faction_seats.lewica - lewica, 21);
  assert.ok(Math.abs(votes() / before - 2 / 3) < 1e-9);
  assert.equal(PolishSecurity.c4Card(S, 'kpp_purge').seats, 21);
  // Left alone, the leaders vanish, and one voter of the KPP in ten comes over to us.
  const o = withKpp('en', 1937, 4);
  PolishSecurity.kppPostsChoose(o.Q, 'economic');
  at(o.Q, 1937, 5);
  PolishSecurity.kppAlarmChoose(o.Q, 'ignore');
  at(o.Q, 1937, 8);
  const v0 = o.S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.kpp || 0), 0);
  PolishSecurity.kppPurgeChoose(o.Q, 'leave');
  const v1 = o.S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.kpp || 0), 0);
  assert.ok(Math.abs(v1 / v0 - 0.9) < 1e-9);
  assert.equal(o.S.parliament.clubs.find(c => c.id === 'kpp').seats, 64);
});

test('2.22 the costs of the cards: „Robotnik” needs a resource, the nationalisation and the arms for Spain need room in the budget', () => {
  const {Q, S} = withKpp('pl', 1936, 1);
  PolishSecurity.kppPostsChoose(Q, 'economic');
  at(Q, 1936, 2);
  S.party_orgs.cash = 0;
  PolishSecurity.kppAlarmView(Q);
  assert.equal(Q.pl_kg7_answer_why, 'Wymaga 1 jednostki środków.');
  assert.equal(PolishSecurity.kppAlarmStatus(Q, 'ignore').available, true);
  S.party_orgs.cash = 3;
  PolishSecurity.kppAlarmChoose(Q, 'answer');
  assert.equal(S.party_orgs.cash, 2);
  at(Q, 1936, 4);
  PolishSecurity.kppAmnestyChoose(Q, 'full');
  assert.equal(PolishSecurity.c4Card(S, 'kpp_amnesty').choice, 'full');
  at(Q, 1936, 6);
  PolishSecurity.kppPactChoose(Q, 'keep');
  at(Q, 1936, 8);
  S.economy.budget = -2.5;
  PolishSecurity.kppSpainView(Q);
  assert.match(Q.pl_kg5_open_why, /budżet/);
  assert.equal(PolishSecurity.kppSpainStatus(Q, 'blind').available, true);
  S.economy.budget = 4;
  PolishSecurity.kppSpainChoose(Q, 'open');
  assert.equal(S.economy.budget, 3);
  at(Q, 1936, 10);
  S.economy.budget = -1.5;
  assert.equal(PolishSecurity.kppIndustryStatus(Q, 'state').available, false);
  S.economy.budget = 4;
  const pressure = S.economy.business_pressure;
  PolishSecurity.kppIndustryChoose(Q, 'state');
  assert.equal(S.economy.budget, 2);
  if (typeof pressure === 'number') assert.ok(S.economy.business_pressure > pressure);
});

test('2.22 the scenes of the cards: the Polish card of the portfolios shows three ministries and its choice takes effect', () => {
  const {engine, Q, S} = withKpp('pl', 1935, 9);
  quietly(() => engine.goToScene('polish_event_c4_kpp_posts'));
  const choices = engine.getCurrentChoices();
  assert.deepEqual(choices.map(c => String(c.title)), ['Praca i Opieka Społeczna', 'Przemysł i Handel', 'Sprawy Wewnętrzne']);
  quietly(() => engine.choose(choices.findIndex(c => /labor$/.test(c.id))));
  assert.equal(S.cabinet.portfolios.labor, 'kpp');
  assert.equal(Q.pl_kg1_result, 'Komunista obejmuje Ministerstwo Pracy i Opieki Społecznej.');
});
