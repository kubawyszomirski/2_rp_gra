'use strict';

// Z — 2.09 (the user's decisions L1A, L2A, L3A with the note, L4 and F1A–F6A of 26 XII 2026): the peasant parties unite into the Stronnictwo
// Ludowe from III 1931 in the first month in which neither of them backs a cabinet; it has one club, one list, one relation with PPS and enters
// a cabinet only as a whole. A weak PPS in opposition that went to the last election with „Wyzwolenie” and has relations of 75 or more with it
// may instead take „Wyzwolenie” into PPS, which gives PPS the faction „Chłopi”; when the peasants leave, PSL „Wyzwolenie” comes back.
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
const T = (y, m) => PolishRules.timeOf(y, m);
const club = (S, id) => S.parliament.clubs.filter(c => c.id === id).reduce((n, c) => n + c.seats, 0);
const share = (S, party) => PolishElectorate.aggregate(S, () => true, party);
const start = (lang = 'en') => {
  const engine = january1931(lang), Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = Q.time;
  return {engine, Q, S};
};
const state = engine => quietly(() => engine.goToScene('polish_opening_state'));

test('2.09: the peasant parties unite by themselves from III 1931, not while one of them backs a cabinet; one relation with PPS', () => {
  const {Q, S} = start('pl');
  PolishGovernment.changeRelation(Q, 'psl_wyzwolenie', 60 - S.actors.relations.psl_wyzwolenie, 'fixture');
  assert.equal(PolishSecurity.pplpReady(Q), false, 'relations below 75: no offer to „Wyzwolenie”');
  // Not before March 1931.
  PolishSecurity.peasantsSettle(Q, T(1931, 1));
  assert.equal(S.chapter_three.peasants, undefined);
  // Not while PSL Piast backs the cabinet.
  S.cabinet.supporter_ids.push('psl_piast');
  PolishSecurity.peasantsSettle(Q, T(1931, 2));
  assert.equal(S.chapter_three.peasants, undefined);
  S.cabinet.supporter_ids.pop();
  assert.equal(PolishSecurity.peasantsCardDue(Q), false);
  const R = S.actors.relations, w = club(S, 'psl_wyzwolenie'), p = club(S, 'psl_piast');
  const expected = Math.round(100 * (R.psl_wyzwolenie * w + R.psl_piast * p) / (w + p)) / 100;
  PolishSecurity.peasantsSettle(Q, T(1931, 2));
  assert.deepEqual(S.chapter_three.peasants, {status: 'sl', t: T(1931, 3)});
  assert.equal(PolishSecurity.slFormed(S), true);
  assert.equal(R.psl_wyzwolenie, expected);
  assert.equal(R.psl_piast, expected);
  assert.ok(S.chapter_three.notices.some(n => n.t === T(1931, 3) && /łączą się w jedną partię, Stronnictwo Ludowe/.test(n.text[1])));
  // One relation: a change with one is a change with both, and one decision that names both counts once.
  Q.time = T(1931, 3);
  PolishGovernment.changeRelation(Q, 'psl_piast', 4, 'test:a');
  assert.equal(R.psl_wyzwolenie, R.psl_piast);
  assert.equal(R.psl_piast, expected + 4);
  PolishGovernment.changeRelation(Q, 'psl_wyzwolenie', 6, 'test:a');
  assert.equal(R.psl_piast, expected + 6, 'the larger of the two changes of one cause');
  PolishGovernment.changeRelation(Q, 'psl_wyzwolenie', -3, 'test:b');
  assert.equal(R.psl_piast, expected + 3);
  // An old write to both mirrors counts once too.
  Q.psl_wyzwolenie_relation += 2;
  Q.psl_piast_relation += 2;
  PolishGovernment.syncRelations(Q);
  assert.equal(R.psl_piast, expected + 5);
  assert.equal(R.psl_wyzwolenie, R.psl_piast);
  // The month after: nothing more happens.
  PolishSecurity.peasantsSettle(Q, T(1931, 3));
  assert.equal(S.chapter_three.peasants.t, T(1931, 3));
});

test('2.09: the Stronnictwo Ludowe goes into a cabinet and on a list only as a whole, and is one club and one list on the State tab', () => {
  const {engine, Q, S} = start('pl');
  const G = PolishGovernment;
  assert.match(G.configurationStatus(Q, 'sl_left').reason, /Dopiero gdy ludowcy się zjednoczą/);
  S.chapter_three.peasants = {status: 'sl', t: Q.time};
  G.peasantsUnite(Q, 70);
  for (const id of ['left_minority', 'left_labour', 'centre', 'skrzynski_broad', 'united_left']) {
    assert.match(G.configurationStatus(Q, id).reason, /Stronnictwo Ludowe wchodzi do rządu tylko w całości/, id);
  }
  assert.doesNotMatch(G.configurationStatus(Q, 'sl_left').reason || '', /Dopiero gdy|w całości/);
  assert.ok(G.PPS_CONFIGURATIONS.indexOf('sl_left') >= 0);
  // The lists: one peasant party on a joint list is not possible, the joint list with the whole party is.
  assert.equal(G.LIST_OPTIONS.sl_left.members.join(), 'pps,psl_wyzwolenie,psl_piast');
  const alliances = PolishSecurity.peasantsAlliances(S, 'sejm_test', []);
  assert.deepEqual(alliances, [{id: 'sl_sejm_test', name: 'The People’s Party', name_pl: 'Stronnictwo Ludowe', members: ['psl_wyzwolenie', 'psl_piast'], merged: true}]);
  assert.deepEqual(PolishSecurity.peasantsAlliances(S, 'sejm_test', [{id: 'x', members: ['pps', 'psl_wyzwolenie', 'psl_piast']}]), [], 'already on our list');
  const votes = {pps: 20, psl_wyzwolenie: 10, psl_piast: 8, bbwr: 50, zln: 12};
  const out = PolishInstitutions.allocateSeats({parties: Object.keys(votes), votes, total: 444, alliances, party_names: Q.party_names});
  const sl = out.lists.find(l => l.id === 'sl_sejm_test');
  assert.equal(sl.merged, true);
  assert.equal(sl.name_pl, 'Stronnictwo Ludowe');
  // The State tab: one club and one poll of the Stronnictwo Ludowe.
  state(engine);
  assert.equal(Q.pl_sl, 1);
  assert.equal(Q.pl_hide_wyz, 1);
  assert.equal(Q.pl_hide_piast, 1);
  assert.equal(Q.pl_sl_seats, club(S, 'psl_wyzwolenie') + club(S, 'psl_piast'));
  const row = Q.sejm_club_rows.find(r => r.id === 'sl');
  assert.equal(row.name, 'Stronnictwo Ludowe');
  assert.equal(row.seats, Q.pl_sl_seats);
  assert.ok(!Q.sejm_club_rows.some(r => r.id === 'psl_wyzwolenie' || r.id === 'psl_piast'));
});

test('2.09: a weak PPS close to „Wyzwolenie” can take it into the party: its MPs form the faction „Chłopi”, two thirds of its voters come over, some workers go to the KPP', () => {
  const {engine, Q, S} = start('pl');
  Q.time = T(1931, 3);
  assert.equal(PolishSecurity.peasantsCardDue(Q), true, 'PPS has 23 MPs, is in opposition, went with „Wyzwolenie” in 1930 and has relations of 79');
  const before = {pps: share(S, 'pps'), wyz: share(S, 'psl_wyzwolenie'), piast: share(S, 'psl_piast'), kpp: share(S, 'kpp')};
  quietly(() => engine.goToScene('polish_event_peasant_unity'));
  assert.match(page(engine), /W marcu 1931 r\. PSL „Piast”, PSL „Wyzwolenie” i Stronnictwo Chłopskie/);
  assert.deepEqual(ids(engine), ['@sl', '@join']);
  quietly(() => choose(engine, '@join'));
  assert.match(page(engine), /„Wyzwolenie” przyjmuje propozycję i wchodzi do PPS, która zachowuje swoją nazwę\. Do naszego klubu przechodzi 33 posłów/);
  assert.equal(S.chapter_three.peasants.status, 'pplp');
  assert.equal(PolishSecurity.wyzwolenieJoined(S), true);
  assert.equal(club(S, 'pps'), 56);
  assert.equal(club(S, 'psl_wyzwolenie'), 0);
  const f = S.actors.pps.factions.chlopi;
  // Z — 2.09 (the user's decision of 27 XII 2026): the share of the MPs of „Wyzwolenie” in our club (59), at most 40.
  assert.ok(Math.abs(f.strength - 40) < 1e-9, 'the share of the MPs of „Wyzwolenie” in our club, at most 40');
  assert.equal(f.dissent, 10);
  assert.equal(S.parliament.clubs.find(c => c.id === 'pps').faction_seats.chlopi, 33);
  // A reaction of another faction keeps the peasants in the sum of the strengths (a bug found in the measurement of 2.09).
  PolishGovernment.factionReaction(Q, 'centrum', {dissent: 1}, {id: 'test', kind: 'test', reverse: null});
  assert.ok(Math.abs(f.strength - 40) < 1e-9);
  const ids2 = ['centrum', 'lewica', 'pilsudczycy', 'zwiazkowcy', 'chlopi'].filter(id => S.actors.pps.factions[id]);
  assert.ok(Math.abs(ids2.reduce((n, id) => n + S.actors.pps.factions[id].strength, 0) - 100) < 1e-6);
  // The voters: two thirds to PPS and the rest to „Piast”; 15% of our workers to the KPP.
  assert.equal(share(S, 'psl_wyzwolenie'), 0);
  assert.ok(share(S, 'pps') > before.pps + 0.5 * before.wyz, 'PPS gains most of the voters of „Wyzwolenie”');
  assert.ok(share(S, 'psl_piast') > before.piast);
  assert.ok(share(S, 'kpp') > before.kpp);
  // The State tab shows our 56 MPs and no line of „Wyzwolenie”.
  state(engine);
  assert.equal(Q.pps_seats, 56);
  assert.equal(Q.psl_wyzwolenie_seats, 0);
  assert.equal(Q.pl_hide_wyz, 1);
  assert.equal(Q.pl_hide_piast, 0);
  assert.equal(Q.chlopi_present, 1);
  // Cabinets and lists with „Wyzwolenie” are gone while it is part of PPS.
  assert.match(PolishGovernment.configurationStatus(Q, 'left_minority').reason, /PSL „Wyzwolenie” jest teraz częścią PPS/);
  // The month of the faction: the worker-peasant line grows; bad relations with „Piast” (42 → below 60) give no calm.
  const dissent = f.dissent;
  PolishSecurity.peasantsMonth(Q, Q.time);
  const log = S.actors.pps.profile.log.filter(e => e.cause === 'peasants_faction');
  assert.equal(log.length, 1);
  assert.equal(log[0].id, 'worker_peasant');
  assert.ok(Math.abs(f.dissent - dissent) <= 2, 'at most a small monthly change');
  // No Stronnictwo Ludowe: „Piast” goes on alone.
  PolishSecurity.peasantsSettle(Q, T(1931, 4));
  assert.equal(S.chapter_three.peasants.status, 'pplp');
  assert.equal(PolishSecurity.slFormed(S), false);
});

test('2.09: when the peasants leave PPS they restore PSL „Wyzwolenie” with their MPs and the voters it brought; relations worsen', () => {
  const {engine, Q, S} = start('pl');
  Q.time = T(1931, 3);
  quietly(() => engine.goToScene('polish_event_peasant_unity'));
  quietly(() => choose(engine, '@join'));
  const joined = {pps: share(S, 'pps'), rel: S.actors.relations.psl_wyzwolenie};
  const out = PolishParty.factionSplit(Q, 'chlopi', 'split', 'case-test');
  assert.equal(out.peasants_left, true);
  assert.equal(club(S, 'psl_wyzwolenie'), 33);
  assert.equal(club(S, 'pps'), 23);
  assert.equal(S.actors.pps.factions.chlopi.spent, true);
  assert.equal(Q.chlopi_present, 0);
  assert.ok(share(S, 'psl_wyzwolenie') > 0);
  assert.ok(share(S, 'pps') < joined.pps);
  assert.equal(S.actors.relations.psl_wyzwolenie, joined.rel - 15);
  assert.equal(S.chapter_three.peasants.restored_at, Q.time);
  assert.equal(PolishSecurity.wyzwolenieJoined(S), false);
  assert.match(PolishParty.splitText(Q, 'chlopi', out), /Chłopi odchodzą z PPS i odtwarzają PSL „Wyzwolenie”/);
  state(engine);
  assert.equal(Q.pps_seats, 23);
  assert.equal(Q.psl_wyzwolenie_seats, 33);
  assert.equal(Q.pl_hide_wyz, 0);
  assert.equal(PolishParty.factionSplit(Q, 'chlopi', 'split', 'case-test-2'), null, 'once');
});

test('2.09: the constitution of 1934 names the Stronnictwo Ludowe once', () => {
  const {Q, S} = start('en');
  S.chapter_three.peasants = {status: 'sl', t: Q.time};
  PolishGovernment.peasantsUnite(Q, 60);
  for (const id of ['npr', 'pschd', 'jewish_rep', 'other_minorities_rep']) S.actors.relations[id] = 60;
  Q.time = T(1934, 1);
  PolishSecurity.constitutionView(Q);
  assert.match(Q.pl_c3k_intro, /If we stay in the hall, the People’s Party, the NPR, the Christian democrats, the Jewish deputies and the deputies of the other minorities will stay with us/);
});

// A strike of ours in December 1933 (as in rules-208), after „Wyzwolenie” joined PPS in March 1931.
function joinedStrike() {
  const {engine, Q, S} = start('pl');
  Q.time = T(1931, 3);
  quietly(() => engine.goToScene('polish_event_peasant_unity'));
  quietly(() => choose(engine, '@join'));
  Q.time = T(1933, 12);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  PolishGovernment.writeRelationMirrors(Q);
  S.militia.stage = 2;
  S.militia.strength = 600;
  S.militia.banned = false;
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.strikes.records['strike-209'] = {id: 'strike-209', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0,
    awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-209';
  PolishSecurity.revolutionSettle(Q, Q.time);
  S.turn.pending = null; Q.month_actions = 0; Q.time += 1;
  return {engine, Q, S};
}

test('2.09 (F6A): after „Wyzwolenie” joined PPS the countryside fights with us; the war cards speak of our peasants, and the Soviet model angers them', () => {
  const {Q, S} = joinedStrike();
  assert.equal(PolishSecurity.revolutionOfferDue(Q), true);
  S.actors.relations.psl_wyzwolenie = 10;
  PolishSecurity.revolutionOfferView(Q);
  assert.match(Q.pl_rv_alone_line, /Chłopi z naszej partii przyprowadzają na naszą stronę wieś\./, 'always, whatever the relations');
  S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(Q, 'alone');
  const W = S.chapter_three.revolution;
  assert.equal(W.ludowcy, true);
  assert.equal(W.ludowcy_kind, 'ours');
  PolishSecurity.revolutionSettle(Q, Q.time);
  S.turn.pending = null; Q.month_actions = 0; Q.time += 1;
  assert.equal(PolishSecurity.warCardDue(Q, 'vision'), true);
  PolishSecurity.warCardView(Q, 'vision');
  assert.match(Q.pl_wc_soviet_line, /niezadowolenie chłopów z PPS wzrasta \(\+5\)/);
  assert.match(Q.pl_wc_soviet_line, /Niezadowolenie chłopów z PPS wzrasta \(\+8\)\.$/);
  assert.doesNotMatch(Q.pl_wc_soviet_line, /Wyzwolenie/);
  const f = S.actors.pps.factions.chlopi, before = f.dissent, rel = S.actors.relations.psl_wyzwolenie;
  PolishSecurity.warCardChoose(Q, 'vision', 'soviet');
  assert.equal(f.dissent, before + 13);
  assert.equal(S.actors.relations.psl_wyzwolenie, rel, 'no relation with a party that is part of PPS');
});

// A reformist PPS in opposition in January 1932, with no strike for a year and no anti-capital initiative for 5 years.
function pactReady(lang = 'en') {
  const c = start(lang), {Q, S} = c;
  Q.time = T(1932, 1);
  // The start of chapter III keeps the taxes on wealth of 1924–1926 that PPS answered for; here they are not ours.
  for (const policy of S.economy.policies) delete policy.pps;
  PolishRules.profileState(S).adopted.push({id: 'reformism', t: Q.time - 12});
  S.economy.business_state = 'quiet';
  S.actors.pps.strategy.main_opponent = 'nationalist_right';
  S.chapter_three.peasants = {status: 'sl', t: T(1931, 3)};
  return c;
}

test('2.09 (P1A, P5A, P6A): the Lewiatan offers the pact in the whole chapter III to a reformist PPS in opposition with no strike for a year and no anti-capital initiative of ours for 5 years', () => {
  const {Q, S} = pactReady();
  assert.equal(PolishSecurity.pactDue(Q), true);
  // Z — 2.09, the user's note of 27 XII 2026: in the whole chapter, not only in 1932–1933.
  Q.time = T(1931, 2);
  assert.equal(PolishSecurity.pactDue(Q), true, 'early in 1931');
  Q.time = T(1935, 4);
  assert.equal(PolishSecurity.pactDue(Q), true, 'in 1935');
  Q.time = T(1932, 1);
  // P6A: the mood of the industrialists alone does not matter, only what PPS does.
  S.economy.business_state = 'active';
  assert.equal(PolishSecurity.pactDue(Q), true, 'the industrialists may be restless for other reasons');
  S.actors.pps.strategy.main_opponent = 'capital_land';
  assert.equal(PolishSecurity.pactDue(Q), false, 'capital is our main opponent');
  S.actors.pps.strategy.main_opponent = 'nationalist_right';
  S.chapter_three.plan = {id: 'planned', t: T(1931, 4), steps: []};
  assert.equal(PolishSecurity.pactDue(Q), false, 'our crisis plan is the planned economy');
  S.chapter_three.plan = {id: 'work', t: T(1931, 4), steps: []};
  assert.equal(PolishSecurity.pactDue(Q), true, 'another crisis plan');
  // P5A: a tax on wealth counts only when PPS stands behind it, and only in the last 5 years.
  S.economy.policies.push({kind: 'wealth_tax', status: 'active', sponsor: 'cabinet', starts_at: Q.time - 2, ends_at: Q.time + 4});
  assert.equal(PolishSecurity.pactDue(Q), true, 'a wealth tax of another cabinet');
  S.economy.policies[S.economy.policies.length - 1].pps = true;
  assert.equal(PolishSecurity.pactDue(Q), false, 'a wealth tax of a cabinet with our ministers');
  S.economy.policies[S.economy.policies.length - 1].starts_at = Q.time - 60;
  assert.equal(PolishSecurity.pactDue(Q), true, 'more than 5 years ago');
  S.economy.policies.pop();
  // P6A: our anti-capital bills in the Sejm, whatever the vote, and our anti-capital decisions in a cabinet.
  const laws = S.parliament.laws;
  for (const bill of [{kind: 'initiative', sponsor: 'pps', initiative: {id: 'progressive_tax'}, variant: 'full', status: 'rejected'},
    {kind: 'initiative', sponsor: 'cabinet', initiative: {id: 'land_reform'}, variant: 'expropriation', status: 'enacted'},
    {kind: 'public_control', sponsor: 'pps', status: 'rejected'}]) {
    laws.push(Object.assign({id: 'law-test', submitted_t: Q.time - 30}, bill));
    assert.equal(PolishSecurity.pactDue(Q), false, 'our bill ' + bill.kind + ' ' + (bill.initiative ? bill.initiative.id : ''));
    laws.pop();
  }
  laws.push({id: 'law-test', kind: 'initiative', sponsor: 'pps', initiative: {id: 'land_reform'}, variant: 'compensated', submitted_t: Q.time - 30});
  assert.equal(PolishSecurity.pactDue(Q), true, 'a land reform with compensation');
  laws.pop();
  S.projects['prj-test'] = {id: 'prj-test', type: 'mining_socialisation', variant: 'socialise_mining', sponsor: 'pps', created_at: Q.time - 10};
  assert.equal(PolishSecurity.pactDue(Q), false, 'our socialisation of coal mining');
  S.projects['prj-test'].sponsor = 'cabinet';
  assert.equal(PolishSecurity.pactDue(Q), true, 'a project of another cabinet');
  delete S.projects['prj-test'];
  S.strikes.records['strike-x'] = {id: 'strike-x', started_at: Q.time - 6, status: 'ended', strategy: 'small', branches: ['rail']};
  assert.equal(PolishSecurity.pactDue(Q), false, 'a strike half a year ago');
  S.strikes.records['strike-x'].started_at = Q.time - 13;
  assert.equal(PolishSecurity.pactDue(Q), true, 'a strike more than a year ago');
  PolishRules.profileState(S).adopted = PolishRules.profileState(S).adopted.filter(a => a.id !== 'reformism');
  assert.equal(PolishSecurity.pactDue(Q), false, 'without reformism');
});

test('2.09 (P2, P3B, P4A): the pact pays a resource every half year (2.44) and takes workers to the KPP; a political strike breaks it', () => {
  const {engine, Q, S} = pactReady('pl');
  const R = S.actors.relations, f = S.actors.pps.factions;
  const before = {zln: R.zln, sl: R.psl_piast, lewica: f.lewica.dissent, cash: S.party_orgs.cash, kpp: share(S, 'kpp')};
  quietly(() => engine.goToScene('polish_event_industrial_pact'));
  assert.match(page(engine), /Lewiatan, związek wielkich przemysłowców, chce spokoju w zakładach\. Proponuje PPS porozumienie/);
  assert.deepEqual(ids(engine), ['@sign', '@refuse']);
  const sign = (engine.getCurrentChoices() || []).find(c => local(c.id) === '@sign');
  assert.match(flat(sign.subtitle), /^Koszt: 0 jednostek środków\. Co pół roku partia dostaje 1 jednostkę środków, a narodowcy i Stronnictwo Ludowe są nam bliżsi \(\+5\)\./);
  quietly(() => choose(engine, '@sign'));
  assert.match(page(engine), /PPS zawiera pakt z Lewiatanem/);
  assert.equal(R.zln, Math.min(100, before.zln + 5));
  assert.equal(R.psl_piast, Math.min(100, before.sl + 5));
  assert.equal(R.psl_wyzwolenie, R.psl_piast, 'one relation with the Stronnictwo Ludowe');
  assert.equal(f.lewica.dissent, Math.min(99, before.lewica + 5));
  assert.equal(PolishSecurity.pactDue(Q), false, 'once');
  const t0 = Q.time;
  for (let t = t0; t < t0 + 5; t++) PolishSecurity.pactSettle(Q, t);
  assert.equal(S.party_orgs.cash, before.cash, 'nothing before half a year');
  assert.ok(share(S, 'kpp') > before.kpp, 'some workers go to the KPP every month');
  PolishSecurity.pactSettle(Q, t0 + 5);
  assert.equal(S.party_orgs.cash, before.cash + 1);
  assert.ok(S.chapter_three.notices.some(n => n.t === t0 + 6 && /Lewiatan przekazuje partii 1 jednostkę środków/.test(n.text[1])));
  // A political strike breaks the pact.
  S.strikes.records['strike-y'] = {id: 'strike-y', started_at: t0 + 7, status: 'active', strategy: 'political', branches: ['industry']};
  PolishSecurity.pactSettle(Q, t0 + 7);
  assert.equal(S.chapter_three.pact.status, 'broken');
  assert.ok(S.chapter_three.notices.some(n => n.t === t0 + 8 && /Lewiatan zrywa pakt z PPS, bo ogłosiliśmy strajk polityczny/.test(n.text[1])));
  const cash = S.party_orgs.cash;
  for (let t = t0 + 8; t < t0 + 14; t++) PolishSecurity.pactSettle(Q, t);
  assert.equal(S.party_orgs.cash, cash, 'no more money');
});

test('2.09 (the user\'s decision of 27 XII 2026): an anti-capital initiative of ours breaks the pact, and the cards of such initiatives say so while it lasts', () => {
  const {Q, S} = pactReady('pl');
  PolishSecurity.pactChoose(Q, 'sign');
  const t0 = Q.time;
  // The card of the progressive tax and the card of the Treasury warn while the pact lasts.
  PolishProjects.billCardView(Q, 'progressive_tax');
  assert.match(Q.pl_bill_file_line, / Lewiatan zerwie z nami pakt\.$/);
  PolishProjects.billCardView(Q, 'secular_school');
  assert.doesNotMatch(Q.pl_bill_file_line, /Lewiatan/);
  PolishProjects.cardView(Q, 'finance_package');
  assert.match(Q.pl_gc_budget, / Podatek od bogatych zerwie pakt z Lewiatanem\.$/);
  PolishProjects.cardView(Q, 'labor_rights');
  assert.doesNotMatch(Q.pl_gc_budget, /Lewiatan/);
  // Our bill of the progressive tax, even rejected, breaks the pact the next month.
  S.parliament.laws.push({id: 'law-test', kind: 'initiative', sponsor: 'pps', initiative: {id: 'progressive_tax'}, variant: 'full', status: 'rejected', submitted_t: t0 + 2});
  PolishSecurity.pactSettle(Q, t0 + 2);
  assert.equal(S.chapter_three.pact.status, 'broken');
  assert.equal(S.chapter_three.pact.breach, 'anti_capital_bill');
  assert.ok(S.chapter_three.notices.some(n => n.t === t0 + 3 && /Lewiatan zrywa pakt z PPS, bo wnieśliśmy do Sejmu ustawę wymierzoną w wielkich właścicieli/.test(n.text[1])));
  PolishProjects.billCardView(Q, 'progressive_tax');
  assert.doesNotMatch(Q.pl_bill_file_line, /Lewiatan/, 'no warning once the pact is broken');
});

test('2.09 (P4A): backing the taking over of factories breaks the pact; refusing it pleases the Left and brings workers back from the KPP', () => {
  const a = pactReady('en');
  PolishSecurity.pactChoose(a.Q, 'sign');
  a.S.chapter_three.plan = {id: 'work', t: a.Q.time - 3, steps: [{n: 1, card: 'economic_democracy', t: a.Q.time + 2, scale: 1}]};
  PolishSecurity.pactSettle(a.Q, a.Q.time + 2);
  assert.equal(a.S.chapter_three.pact.breach, 'takeover');
  const b = pactReady('en');
  const lewica = b.S.actors.pps.factions.lewica, kpp = share(b.S, 'kpp');
  lewica.dissent = 10;
  PolishSecurity.pactChoose(b.Q, 'refuse');
  assert.equal(lewica.dissent, 7);
  assert.ok(share(b.S, 'kpp') < kpp);
  assert.equal(b.S.chapter_three.pact.status, 'refused');
  assert.match(b.Q.pl_c3i_result, /^PPS refuses the pact/);
  // Z — 2.09, the user's note of 27 XII 2026: after a refusal the card comes back once, at least a year later.
  const t0 = b.Q.time;
  b.Q.time = t0 + 11;
  assert.equal(PolishSecurity.pactDue(b.Q), false, 'not within a year');
  b.Q.time = t0 + 12;
  assert.equal(PolishSecurity.pactDue(b.Q), true, 'once more after a year');
  PolishSecurity.pactView(b.Q);
  assert.match(b.Q.pl_c3i_intro, /^The Lewiatan comes back with the offer we refused\. /);
  PolishSecurity.pactChoose(b.Q, 'refuse');
  assert.equal(b.S.chapter_three.pact.offers, 2);
  b.Q.time = t0 + 40;
  assert.equal(PolishSecurity.pactDue(b.Q), false, 'never a third time');
});

test('2.09 (S1A, S2, S3B, S4A): civil marriage and divorce, once in X–XII 1931 under any government but with our Ministry of Justice; the same effects for every line', () => {
  const {engine, Q, S} = start('pl');
  Q.time = T(1931, 9);
  assert.equal(PolishSecurity.marriageDue(Q), false, 'not before October 1931');
  Q.time = T(1932, 1);
  assert.equal(PolishSecurity.marriageDue(Q), false, 'not after December 1931');
  Q.time = T(1931, 11);
  assert.equal(PolishSecurity.marriageDue(Q), true);
  const portfolios = S.cabinet.portfolios, status = S.cabinet.status;
  S.cabinet.portfolios = Object.assign({}, portfolios, {justice: 'pps'});
  S.cabinet.status = 'active';
  assert.equal(PolishSecurity.marriageDue(Q), false, 'our minister of justice carries the project on his card');
  S.cabinet.portfolios = portfolios; S.cabinet.status = status;
  const R = S.actors.relations, f = S.actors.pps.factions;
  R.church = 30; R.pschd = 40; f.lewica.dissent = 10; f.centrum.dissent = 10;
  quietly(() => engine.goToScene('polish_event_marriage_law'));
  assert.match(page(engine), /Komisja Kodyfikacyjna uchwaliła w 1929 r\./);
  assert.deepEqual(ids(engine), ['@full', '@civil', '@silent']);
  const line = id => flat((engine.getCurrentChoices() || []).find(c => local(c.id) === id).subtitle);
  assert.equal(line('@full'), 'Koszt: 0 jednostek środków. Stajemy za jednym prawem dla wszystkich, także za rozwodami: niezadowolenie Lewicy PPS spada (−3), ale stosunki z Kościołem (−5) i chadecją (−5) się pogarszają.');
  assert.equal(line('@civil'), 'Koszt: 0 jednostek środków. Bronimy wolnego wyboru formy ślubu, ale nie rozwodów: niezadowolenie Centrum PPS spada (−2), a stosunki z Kościołem (−2) i chadecją (−1) się pogarszają.');
  assert.match(line('@silent'), /^Koszt: 0 jednostek środków\. Kościół i chadecja nie mają nam czego zarzucić.*niezadowolenie Lewicy PPS wzrasta \(\+3\)\.$/);
  quietly(() => choose(engine, '@full'));
  assert.equal(R.church, 25);
  assert.equal(R.pschd, 35);
  assert.equal(f.lewica.dissent, 7);
  assert.match(page(engine), /PPS popiera całą reformę/);
  assert.equal(PolishSecurity.marriageDue(Q), false, 'once');
});
