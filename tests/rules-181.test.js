'use strict';

// Z — 1.81 (the user's decisions D1–D5 of 12 XII 2026): the follow-ups after years. A crisis is an unemployment of 7.5% or more (D1). The
// benefit fund in a crisis, the commissioners in the sickness funds, the town council dissolved, the cooperative in a crisis, the ban on
// evictions in winter (D2: it may come before 1931), the weapons of the Milicja, „Piekło kobiet”, and our plan of works returning with an offer
// of Labour (D5); the pacification with our Ukrainian partners (follow-up 14); an armed Milicja of 400 counts in a coup (D3).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');

const start = () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  return { engine, Q, S: Q.S };
};
const done = () => PolishRules.setLanguage('en');
const P = () => PolishProjects;
const record = (S, id, history) => {
  S.chapter.initiatives = S.chapter.initiatives || { pending: null, records: {} };
  S.chapter.initiatives.records[id] = { level: null, until: null, filings: 0, plus_used: false, history: history };
  return S.chapter.initiatives.records[id];
};
const scan = (Q, t) => { Q.time = t; P().followScan(Q, t); Q.time = t + 1; };
const followups = S => S.chapter.initiatives.followups;
// Z — 2.45: one follow-up comes a month, and the match monopoly of 1925 would come before the matter of the test.
const noMatches = S => { P().followState(S).done.match_monopoly = 1; };
const last = (S, kind) => followups(S).list.filter(f => f.kind === kind).slice(-1)[0];
// Chapter II under the camp of Piłsudski, started at month 50 (a gameplay setting of the test).
const camp = S => { S.chapter.number = 2; S.chapter_two = S.chapter_two || {}; S.chapter_two.started_at = 50; S.cabinet.sanacja = true; };
const inForce = (S, type, variant) => { S.projects['test-' + type] = { id: 'test-' + type, type: type, status: 'operating', authorized: true, variant: variant }; };

test('Następstwa 1.81: the benefit fund comes in a crisis two years after the law, and again only after two more years (D1)', () => {
  const { Q, S } = start();
  try {
    record(S, 'unemployment', [{ t: 10, kind: 'enacted', deal: 'c1', variant: 'limited' }]);
    noMatches(S);
    P().followState(S).last.stewards = 90; // nor the elections of the stewards of the union funds
    inForce(S, 'worker_protection', 'limited');
    S.economy.unemployment = 7.4;
    scan(Q, 40);
    assert.equal(P().followupAvailable(Q, 'fund_crisis'), false, 'no crisis below 7.5%');
    S.economy.unemployment = 7.5;
    scan(Q, 41);
    assert.equal(P().followupAvailable(Q, 'fund_crisis'), true);
    P().followupView(Q, 'fund_crisis');
    assert.match(Q.pl_fu_intro, /^Bezrobocie rośnie, a kasy związkowe wypłacają więcej zasiłków/);
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_c_show], [1, 1, 1]);
    const budget = S.economy.budget;
    assert.match(P().followupChoose(Q, 'fund_crisis', 'a'), /^Żądamy, by skarb pokrył deficyt\. Stosunki z PSL „Piast” \(−3\) się pogarszają, a budżet państwa traci \(−2\)\.$/);
    assert.equal(S.economy.budget, budget - 2);
    scan(Q, 63);
    assert.equal(P().followupAvailable(Q, 'fund_crisis'), false, 'two years between the cards');
    scan(Q, 65);
    assert.equal(P().followupAvailable(Q, 'fund_crisis'), true);
    scan(Q, 67);
    assert.equal(P().followupAvailable(Q, 'fund_crisis'), true, 'Z — 2.45: unanswered, it waits');
    const late = start();
    record(late.S, 'unemployment', [{ t: 30, kind: 'enacted', deal: 'c0', variant: 'limited' }]);
    inForce(late.S, 'worker_protection', 'limited');
    late.S.economy.unemployment = 8;
    scan(late.Q, 41);
    assert.equal(P().followupAvailable(late.Q, 'fund_crisis'), false, 'not before two years');
    assert.deepEqual(PolishRules.validateState(S), []);
  } finally { done(); }
});

test('Następstwa 1.81: the commissioners in the sickness funds after a year of the camp (D4 A); it waits while the camp governs', () => {
  const { Q, S } = start();
  try {
    record(S, 'old_age', [{ t: 10, kind: 'outside', key: 'o1' }]);
    scan(Q, 40);
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), false, 'not in chapter I');
    camp(S);
    scan(Q, 60);
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), false, 'not before a year of the camp');
    scan(Q, 61);
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), true);
    P().followupView(Q, 'sickness_funds');
    assert.deepEqual([Q.pl_fu_a_title, Q.pl_fu_b_title], ['Bronimy zarządów w Sejmie i w prasie', 'Nasi ludzie zostają jako doradcy komisarzy']);
    assert.match(Q.pl_fu_b_line, /^Koszt: 0 jednostek środków\. Zachowujemy wpływ na przychodnie.*niezadowolenie Lewicy PPS wzrasta \(\+4\)/);
    scan(Q, 63);
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), true);
    S.cabinet.sanacja = false;
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), false);
    scan(Q, 64);
    assert.deepEqual([last(S, 'sickness_funds').status, last(S, 'sickness_funds').answer], ['lapsed', null], 'the camp no longer governs');
    S.cabinet.sanacja = true;
    scan(Q, 80);
    assert.equal(P().followupAvailable(Q, 'sickness_funds'), false, 'once');
  } finally { done(); }
});

test('Następstwa 1.81: a town council of ours is dissolved in a crisis under the camp; a protest costs one resource', () => {
  const { Q, S } = start();
  try {
    record(S, 'public_works', [{ t: 10, kind: 'outside', key: 'o1' }]);
    camp(S);
    S.economy.unemployment = 7;
    scan(Q, 60);
    assert.equal(P().followupAvailable(Q, 'town_council'), false, 'no crisis');
    S.economy.unemployment = 8;
    scan(Q, 61);
    assert.equal(P().followupAvailable(Q, 'town_council'), true);
    P().followupView(Q, 'town_council');
    assert.match(Q.pl_fu_intro, /rozwiązuje radę i magistrat miasta.*zadłużonego robotami publicznymi\.$/);
    S.party_orgs.cash = 0.5;
    assert.equal(P().followupStatus(Q, 'town_council', 'a').available, false);
    S.party_orgs.cash = 3;
    assert.match(P().followupChoose(Q, 'town_council', 'a'), /^Protestujemy na wiecu i w „Robotniku”\./);
    assert.equal(S.party_orgs.cash, 2);
  } finally { done(); }
});

test('Następstwa 1.81: the cooperative in a crisis; the estate with bathrooms is called anti-worker', () => {
  const { Q, S } = start();
  try {
    record(S, 'workers_housing', [{ t: 10, kind: 'outside', key: 'o1' }]);
    S.economy.unemployment = 8;
    scan(Q, 32);
    assert.equal(P().followupAvailable(Q, 'coop_crisis'), false, 'two years after the founding');
    scan(Q, 33);
    assert.equal(P().followupAvailable(Q, 'coop_crisis'), true);
    P().followupView(Q, 'coop_crisis');
    assert.match(Q.pl_fu_intro, /komuniści nazywają spółdzielnię antyrobotniczą\.$/);
    assert.match(Q.pl_fu_a_line, /^Koszt: 1 jednostka środków\. Rodziny zostaną w mieszkaniach/);
    scan(Q, 35);
    assert.deepEqual([last(S, 'coop_crisis').status, P().followupAvailable(Q, 'coop_crisis')], ['open', true], 'it waits');
  } finally { done(); }
});

test('Następstwa 1.81: evictions in winter come in October or November of a crisis; the short bill goes to a vote of the Sejm (D2 A)', () => {
  const { Q, S } = start();
  try {
    record(S, 'tenants', [{ t: 10, kind: 'outside', key: 'o0' }]);
    noMatches(S);
    S.economy.unemployment = 8;
    scan(Q, PolishRules.timeOf(1925, 9) - 1);
    assert.equal(P().followupAvailable(Q, 'winter_evictions'), false, 'not in September');
    scan(Q, PolishRules.timeOf(1925, 10) - 1);
    assert.equal(P().followupAvailable(Q, 'winter_evictions'), true);
    P().followupView(Q, 'winter_evictions');
    assert.match(Q.pl_fu_a_line, /^Koszt: 0 jednostek środków\. Według rachuby klubów Sejm ją (uchwali|odrzuci)\. Od listopada do marca .* Jeśli przejdzie: zaufanie robotników do PPS rośnie/);
    const forecast = /uchwali/.test(Q.pl_fu_a_line);
    const laws = S.parliament.laws.length;
    const text = P().followupChoose(Q, 'winter_evictions', 'a');
    const bill = S.parliament.laws[laws];
    assert.equal(bill.kind, 'followup');
    assert.equal(bill.status, forecast ? 'enacted' : 'rejected', 'the vote follows the count of the clubs');
    assert.match(text, forecast ? /Sejm uchwala ustawę: zimą nikogo nie wolno eksmitować/ : /Sejm odrzuca projekt/);
    const other = start();
    record(other.S, 'tenants', [{ t: 10, kind: 'outside', key: 'o0' }]);
    noMatches(other.S);
    other.S.economy.unemployment = 8;
    scan(other.Q, PolishRules.timeOf(1925, 11) - 1);
    assert.equal(P().followupAvailable(other.Q, 'winter_evictions'), true, 'also in November');
    scan(other.Q, PolishRules.timeOf(1926, 1));
    assert.equal(P().followupAvailable(other.Q, 'winter_evictions'), true, 'it waits through the winter');
    scan(other.Q, PolishRules.timeOf(1926, 2));
    const f = last(other.S, 'winter_evictions');
    assert.deepEqual([f.status, f.answer], ['lapsed', null], 'in March the matter closes without effects');
  } finally { done(); }
});

test('Następstwa 1.81: the weapons of the Milicja; an armed Milicja of 400 counts in a coup until it hands them over (D3 A)', () => {
  const { Q, S } = start();
  try {
    const Sec = PolishSecurity;
    S.militia.stage = 1;
    S.militia.strength = 400;
    S.militia.militancy = 0.40;
    assert.equal(Sec.militiaStrong(S), false, 'an unarmed Milicja does not count');
    S.militia.armed = true;
    assert.equal(Sec.militiaStrong(S), true, 'an armed Milicja of 400 counts');
    S.militia.strength = 399;
    assert.equal(Sec.militiaStrong(S), false);
    S.militia.strength = 400;
    camp(S);
    scan(Q, 54);
    assert.equal(P().followupAvailable(Q, 'militia_arms'), false, 'half a year into the rule of the camp');
    scan(Q, 55);
    assert.equal(P().followupAvailable(Q, 'militia_arms'), true);
    P().followupChoose(Q, 'militia_arms', 'a');
    assert.equal(S.militia.armed, false);
    assert.equal(S.militia.militancy, 0.25, 'one level of training less');
    assert.equal(Sec.militiaStrong(S), false);
    const other = start();
    other.S.militia.armed = true;
    camp(other.S);
    scan(other.Q, 55);
    const text = P().followupChoose(other.Q, 'militia_arms', 'b');
    if (/Policja znajduje broń/.test(text)) assert.equal(other.S.militia.banned, true);
    else assert.match(text, /Policja niczego nie znajduje/);
  } finally { done(); }
});

test('Następstwa 1.81: „Piekło kobiet” from 1930 when we spoke on the termination of pregnancy', () => {
  const { Q, S } = start();
  try {
    record(S, 'abortion', [{ t: 10, kind: 'outside', key: 'o1' }]);
    scan(Q, PolishRules.timeOf(1929, 12) - 1);
    assert.equal(P().followupAvailable(Q, 'women_hell'), false);
    scan(Q, PolishRules.timeOf(1930, 1) - 1);
    assert.equal(P().followupAvailable(Q, 'women_hell'), true);
    P().followupView(Q, 'women_hell');
    assert.match(Q.pl_fu_intro, /^Pisarz Tadeusz Boy-Żeleński wydaje „Piekło kobiet”/);
    const church = S.actors.relations.church;
    P().followupChoose(Q, 'women_hell', 'a');
    assert.equal(S.actors.relations.church, church - 5);
  } finally { done(); }
});

test('Następstwa 1.81: our plan of works returns with an offer of Labour from a new premier who needs us (D5 A)', () => {
  const { Q, S } = start();
  try {
    record(S, 'public_works', [{ t: 10, kind: 'filed' }]);
    noMatches(S);
    S.economy.unemployment = 8;
    S.cabinet.formed_at = 30;
    assert.equal(PolishGovernment.majorityWithoutPPS(S), false);
    scan(Q, 40);
    assert.equal(P().followupAvailable(Q, 'works_offer'), false, 'not a new premier');
    S.cabinet.formed_at = 36;
    scan(Q, 41);
    assert.equal(P().followupAvailable(Q, 'works_offer'), true);
    P().followupView(Q, 'works_offer');
    assert.match(Q.pl_fu_a_line, /Rząd i jego kluby uchwalą z nami mniejszą wersję naszych robót\./);
    const text = P().followupChoose(Q, 'works_offer', 'a');
    assert.match(text, /^Resort Pracy i Opieki Społecznej obejmuje minister z PPS\. Rząd i jego kluby uchwalają z nami roboty: jedna jednostka zatrudnienia\./);
    assert.equal(S.cabinet.portfolios.labor, 'pps');
    assert.equal(S.cabinet.pps_mode, 'member');
    assert.ok(P().lawCardRecord(S, 'public_works').history.some(h => h.kind === 'enacted' && h.via === 'works_offer'));
    const other = start();
    record(other.S, 'public_works', [{ t: 10, kind: 'outside', key: 'o0' }]);
    noMatches(other.S);
    other.S.economy.unemployment = 8;
    other.S.cabinet.formed_at = 38;
    scan(other.Q, 41);
    P().followupChoose(other.Q, 'works_offer', 'b');
    assert.ok(other.S.cabinet.supporter_ids.indexOf('pps') >= 0);
    assert.equal(other.S.cabinet.pps_mode, 'external_support');
    const third = start();
    record(third.S, 'public_works', [{ t: 10, kind: 'filed' }]);
    noMatches(third.S);
    third.S.economy.unemployment = 8;
    third.S.cabinet.formed_at = 38;
    scan(third.Q, 41);
    scan(third.Q, 43);
    assert.equal(last(third.S, 'works_offer').status, 'open');
    third.S.cabinet.portfolios.labor = 'pps';
    scan(third.Q, 44);
    assert.deepEqual([last(third.S, 'works_offer').status, last(third.S, 'works_offer').answer], ['lapsed', null], 'Labour is ours: nothing to offer');
    assert.deepEqual(PolishRules.validateState(other.S), []);
  } finally { done(); }
});

// The pacification with our Ukrainian partners (follow-up 14): from the saved start of chapter II on the path S.
function chapterTwo() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sandbox);
  const engine = dendry.restoreState(sandbox.window.PL_CHAPTER2_START);
  engine.goToScene('polish_chapter_two');
  const log = console.log;
  console.log = () => {};
  try {
    for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) {
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id, ok: c.canChoose !== false })).filter(c => c.ok);
      engine.choose((open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0]).i);
    }
  } finally { console.log = log; }
  return engine;
}

test('Następstwa 1.81: with an agreement with the Ukrainian parties, silence over the pacification costs more and breaks the agreement', () => {
  const engine = chapterTwo();
  const Q = engine.state.qualities, S = Q.S;
  try {
    assert.equal(S.chapter_two.path, 'S');
    Q.time = PolishRules.timeOf(1930, 10);
    Q.sejm_results = (Q.sejm_results || []).concat([{ year: 1928, month: 3, party_votes: {} }]);
    assert.equal(PolishSecurity.pacificationDue(Q), true);
    PolishSecurity.pacificationView(Q);
    assert.equal(Q.pl_c2_pc_partners, '', 'no partners, no sentence');
    record(S, 'autonomy', [{ t: 20, kind: 'outside', key: 'o0' }]);
    PolishSecurity.pacificationView(Q);
    assert.match(Q.pl_c2_pc_partners, /^ Our partners in the Ukrainian parties wait for the word of PPS/);
    PolishSecurity.legalPacificationView(Q);
    assert.deepEqual([Q.pl_c2_lpc_condemn_n, Q.pl_c2_lpc_silent_n, Q.pl_c2_lpc_stop_n, Q.pl_c2_lpc_allow_n], ['+9', '−10', '+11', '−13']);
    S.actors.relations.other_minorities_rep = 50;
    PolishSecurity.pacificationChoose(Q, 'silent');
    assert.equal(S.actors.relations.other_minorities_rep, 40, 'five more than the usual −5');
    assert.match(Q.pl_c2_pc_result, /Our agreement with the Ukrainian parties breaks\.$/);
    assert.equal(P().ukrainianAgreement(S), false);
    PolishSecurity.legalPacificationView(Q);
    assert.deepEqual([Q.pl_c2_lpc_condemn_n, Q.pl_c2_lpc_silent_n], ['+6', '−5'], 'after the break the usual numbers');
  } finally { done(); }
});
