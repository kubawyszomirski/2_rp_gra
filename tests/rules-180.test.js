'use strict';

// Z — 1.80 (the user's decisions and notes of 12 XII 2026): the follow-ups of the matters. A road of a bill card, or a law it passed, brings an
// urgent card some months later: the farm labourers outside the benefit (D3: the card of the benefit returns only when their union is clearly
// stronger), the levy that comes in only in part, the cement and brick cartel, the Sejm electing the general inspector (D1: Piłsudski elected
// works as the agreement with him), the Lwów rally, the pastoral letter after our campaign against the clergy, the KPP on our silence (only an
// acknowledgement), the factory disaster (D2: the ministry of labour only when the cabinet has no majority without us), the second try of a
// rejected labour law, and the elections of shop stewards every two years. A card lies two months and, unanswered, takes its weakest answer.
const assert = require('node:assert/strict');
const { test } = require('node:test');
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
// The settlement of month t, then the card in month t + 1.
const scan = (Q, t) => { Q.time = t; P().followScan(Q, t); Q.time = t + 1; };
const lew = S => S.actors.pps.factions.lewica.dissent;
const followups = S => S.chapter.initiatives.followups;

test('Następstwa 1.80: the farm labourers come a year after the compromise with Piast, and the card of the benefit returns only at +10 of their union (D3)', () => {
  const { Q, S } = start();
  try {
    record(S, 'unemployment', [{ t: 15, kind: 'enacted', deal: 'c0', variant: 'limited' }]);
    scan(Q, 15);
    const base = followups(S).seen.farm;
    scan(Q, 25);
    assert.equal(P().followupAvailable(Q, 'farm_labourers'), false, 'not before a year');
    scan(Q, 26);
    assert.equal(P().followupAvailable(Q, 'farm_labourers'), true);
    P().followupView(Q, 'farm_labourers');
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_c_show, Q.pl_fu_later_show], [1, 1, 1, 1]);
    assert.match(Q.pl_fu_a_line, /^Koszt: 0 jednostek środków\. .*Karta „Ochrona bezrobotnych” wróci z pełną ustawą.*PSL „Piast” \(−5\)/);
    const piast = S.actors.relations.psl_piast;
    const text = P().followupChoose(Q, 'farm_labourers', 'a');
    assert.match(text, /^Popieramy wniosek, ale upada/);
    assert.equal(S.actors.relations.psl_piast, piast - 5);
    const unemployment = S.chapter.initiatives.records.unemployment;
    S.unions.farm_labour.reach = base + 9;
    scan(Q, 27);
    assert.equal(unemployment.return_at, null, 'the union is not yet clearly stronger');
    S.unions.farm_labour.reach = base + 10;
    scan(Q, 28);
    assert.equal(unemployment.return_at, 29, 'the card of the benefit comes back');
    assert.equal(P().followupAvailable(Q, 'farm_labourers'), false, 'once');
    assert.deepEqual(PolishRules.validateState(S), []);
  } finally { done(); }
});

test('Następstwa 1.80: an unanswered card takes its weakest answer after two months; the levy accepts the match monopoly for a loan', () => {
  const { Q, S } = start();
  try {
    record(S, 'progressive_tax', [{ t: 15, kind: 'enacted', deal: 'c0', variant: 'levy' }]);
    scan(Q, 26);
    assert.equal(P().followupAvailable(Q, 'levy'), true);
    scan(Q, 27);
    assert.equal(P().followupAvailable(Q, 'levy'), true, 'it lies two months');
    scan(Q, 28);
    assert.equal(P().followupAvailable(Q, 'levy'), false);
    const f = followups(S).list[0];
    assert.deepEqual([f.status, f.answer], ['lapsed', 'c'], 'we let it go');
    const other = start();
    record(other.S, 'progressive_tax', [{ t: 15, kind: 'enacted', deal: 'c0', variant: 'levy' }]);
    scan(other.Q, 26);
    const budget = other.S.economy.budget, lewica = lew(other.S);
    assert.match(P().followupChoose(other.Q, 'levy', 'b'), /Budżet państwa zyskuje \(\+2\), ceny rosną przez 3 miesiące.*sprzeciw Lewicy PPS rośnie \(\+5\), a przemysłowcy są zadowoleni \(−3\)/);
    assert.equal(other.S.economy.budget, budget + 2);
    assert.ok(lew(other.S) > lewica);
    assert.ok(other.S.economy.shocks.some(s => s.channel === 'price' && s.value === 1 && s.ends_at - s.starts_at === 3));
  } finally { done(); }
});

test('Następstwa 1.80: the cartel comes half a year after the works with orders for industry; our own brickworks cost 1 resource', () => {
  const { Q, S } = start();
  try {
    record(S, 'public_works', [{ t: 20, kind: 'enacted', deal: 'c1', variant: 'employment' }]);
    scan(Q, 25);
    assert.equal(P().followupAvailable(Q, 'cartel'), true);
    P().followupView(Q, 'cartel');
    assert.equal(Q.pl_fu_c_show, 0, 'two options');
    assert.match(Q.pl_fu_b_line, /^Koszt: 1 jednostka środków\./);
    S.party_orgs.cash = 0.5;
    assert.equal(P().followupStatus(Q, 'cartel', 'b').available, false);
    S.party_orgs.cash = 2;
    P().followupChoose(Q, 'cartel', 'b');
    assert.equal(S.party_orgs.cash, 1);
  } finally { done(); }
});

test('Następstwa 1.80: Piłsudski elected inspector by the Sejm works as the agreement with him and its reviews always extend it (D1)', () => {
  const { Q, S } = start();
  try {
    record(S, 'army_oversight', [{ t: 26, kind: 'enacted', deal: 'c1', variant: 'limited_reform' }]);
    scan(Q, 27);
    assert.equal(P().followupAvailable(Q, 'inspector'), false, 'three months after the law');
    scan(Q, 28);
    assert.equal(P().followupAvailable(Q, 'inspector'), true);
    const pils = S.actors.relations.pilsudski;
    P().followupChoose(Q, 'inspector', 'a');
    const a = PolishSecurity.pilsAgreement(S);
    assert.deepEqual([a.status, a.variant, a.executor], ['active', 'inspectorate', 'sejm']);
    assert.equal(S.actors.relations.pilsudski, Math.min(100, pils + 10));
    assert.equal(PolishSecurity.credibleStandDown(S, Q.time + 1), true, 'the coup preparations stop');
    const review = a.review_at;
    Q.time = review - 1;
    assert.equal(PolishSecurity.reviewAgreements(Q, review - 1), 'extended');
    assert.equal(a.review_at, review + 6);
    assert.deepEqual(PolishRules.validateState(S), []);
  } finally { done(); }
});

test('Następstwa 1.80: the general of the right angers Piłsudski and the army', () => {
  const { Q, S } = start();
  try {
    record(S, 'army_oversight', [{ t: 26, kind: 'enacted', deal: 'c1', variant: 'limited_reform' }]);
    scan(Q, 29);
    const pils = S.actors.relations.pilsudski, pressure = S.coup.pressure;
    assert.match(P().followupChoose(Q, 'inspector', 'b'), /Stosunki z Piłsudskim \(−15\) się pogarszają.*wojsko się burzy/);
    assert.equal(S.actors.relations.pilsudski, pils - 15);
    assert.equal(S.coup.pressure, pressure + 10);
    assert.equal(PolishSecurity.pilsAgreement(S), null);
  } finally { done(); }
});

test('Następstwa 1.80: the Lwów rally comes after the demand of a university, and the Milicja costs half a resource', () => {
  const { Q, S } = start();
  try {
    record(S, 'autonomy', [{ t: 29, kind: 'filed', deal: null }, { t: 30, kind: 'compromise', key: 'c1', variant: 'university' }, { t: 30, kind: 'rejected' }]);
    scan(Q, 30);
    assert.equal(P().followupAvailable(Q, 'lwow_rally'), true, 'also when the bill fails');
    P().followupView(Q, 'lwow_rally');
    assert.match(Q.pl_fu_a_line, /^Koszt: 0,5 jednostki środków\..*na ulicach dochodzi do bójek/);
    S.militia.banned = true;
    assert.equal(P().followupStatus(Q, 'lwow_rally', 'a').reason, 'Wymaga Milicji, która nie jest zakazana.');
    S.militia.banned = false;
    S.party_orgs.cash = 1;
    P().followupChoose(Q, 'lwow_rally', 'a');
    assert.equal(S.party_orgs.cash, 0.5);
  } finally { done(); }
});

test('Następstwa 1.80: our campaign against the clergy brings the pastoral letter next month at any relation with the Church', () => {
  const { Q, S } = start();
  try {
    assert.equal(S.actors.relations.church, 30);
    record(S, 'secular_school', [{ t: 30, kind: 'outside', key: 'o1' }]);
    scan(Q, 30);
    assert.equal(PolishPolitics.letterAvailable(Q), true);
    PolishPolitics.letterChoose(Q, 'silent');
    scan(Q, 31);
    assert.equal(PolishPolitics.letterAvailable(Q), false, 'one letter for one campaign');
  } finally { done(); }
});

test('Następstwa 1.80: the third matter not taken up in a chapter brings the KPP card with only an acknowledgement, once', () => {
  const { Q, S } = start();
  try {
    record(S, 'tenants', [{ t: 10, kind: 'skipped' }]);
    record(S, 'old_age', [{ t: 12, kind: 'skipped' }]);
    scan(Q, 20);
    assert.equal(P().followupAvailable(Q, 'passivity'), false);
    S.chapter.initiatives.records.old_age.history.push({ t: 20, kind: 'skipped' });
    scan(Q, 21);
    assert.equal(P().followupAvailable(Q, 'passivity'), true);
    P().followupView(Q, 'passivity');
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_c_show, Q.pl_fu_later_show], [1, 0, 0, 0]);
    assert.equal(Q.pl_fu_a_title, 'Przyjmujemy do wiadomości');
    const kpp = PolishElectorate.aggregate(S, c => c.class_id === 'workers', 'kpp'), lewica = lew(S);
    P().followupChoose(Q, 'passivity', 'a');
    assert.ok(PolishElectorate.aggregate(S, c => c.class_id === 'workers', 'kpp') > kpp);
    assert.equal(lew(S), lewica + 5);
    S.chapter.initiatives.records.tenants.history.push({ t: 22, kind: 'skipped' });
    scan(Q, 23);
    assert.equal(P().followupAvailable(Q, 'passivity'), false, 'once a chapter');
  } finally { done(); }
});

test('Następstwa 1.80: the factory disaster offers the ministry of labour only when the cabinet has no majority without us (D2)', () => {
  const { Q, S } = start();
  try {
    record(S, 'labor_inspection', [{ t: 22, kind: 'outside', key: 'o0' }]);
    scan(Q, 30);
    assert.equal(P().followupAvailable(Q, 'factory_disaster'), true);
    const supporters = S.cabinet.supporter_ids.slice();
    S.cabinet.supporter_ids = S.parliament.clubs.map(c => c.id).filter(id => id !== 'pps');
    assert.equal(PolishGovernment.majorityWithoutPPS(S), true);
    P().followupView(Q, 'factory_disaster');
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_later_show], [1, 0, 0], 'only the acknowledgement');
    S.cabinet.supporter_ids = supporters;
    assert.equal(PolishGovernment.majorityWithoutPPS(S), false);
    P().followupView(Q, 'factory_disaster');
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_later_show], [1, 1, 1]);
    assert.match(P().followupChoose(Q, 'factory_disaster', 'b'), /^Rząd ustępuje: minister pracy odchodzi/);
    assert.equal(S.cabinet.portfolios.labor, 'pps');
    assert.equal(S.cabinet.pps_mode, 'member');
    assert.ok(S.cabinet.partner_ids.indexOf('pps') >= 0);
    assert.deepEqual(PolishRules.validateState(S), []);
  } finally { done(); }
});

test('Następstwa 1.80: no disaster card when the inspection law is in force or Labour is ours', () => {
  const { Q, S } = start();
  try {
    record(S, 'labor_inspection', [{ t: 22, kind: 'outside', key: 'o0' }]);
    S.cabinet.portfolios.labor = 'pps';
    scan(Q, 30);
    assert.equal(P().followupAvailable(Q, 'factory_disaster'), false);
    assert.equal(followups(S).done.factory_disaster, 'lapsed');
  } finally { done(); }
});

test('Następstwa 1.80: a rejected labour law gets a second try when our unions grew; restraining them pleases capital and the government', () => {
  const { Q, S } = start();
  try {
    record(S, 'unemployment', [{ t: 20, kind: 'rejected' }]);
    scan(Q, 20);
    S.unions.industry.reach += 6;
    scan(Q, 24);
    assert.equal(P().followupAvailable(Q, 'second_chance'), false, 'six months after the rejection');
    scan(Q, 25);
    assert.equal(P().followupAvailable(Q, 'second_chance'), true);
    P().followupView(Q, 'second_chance');
    assert.match(Q.pl_fu_b_line, /przemysłowcy są zadowoleni \(−5\)/);
    assert.match(Q.pl_fu_b_line, /\(\+5\) się poprawiają/);
    S.party_orgs.cash = 2;
    assert.match(P().followupChoose(Q, 'second_chance', 'a'), /Rząd ustępuje, a Sejm uchwala ustawę w mniejszej wersji: ograniczony zasiłek\./);
    assert.equal(S.party_orgs.cash, 1);
    assert.ok(S.parliament.laws.some(l => l.agreed && l.status === 'enacted' && l.variant === 'limited'));
  } finally { done(); }
});

test('Następstwa 1.80: the elections of shop stewards come every two years once the unions have stewards, with two decisions and no campaign', () => {
  const { Q, S } = start();
  try {
    record(S, 'labor_inspection', [{ t: 24, kind: 'outside', key: 'o1' }]);
    scan(Q, 28);
    assert.equal(P().followupAvailable(Q, 'stewards'), false);
    scan(Q, 29);
    assert.equal(P().followupAvailable(Q, 'stewards'), true);
    P().followupView(Q, 'stewards');
    assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_c_show, Q.pl_fu_later_show], [1, 1, 0, 1]);
    assert.equal(Q.pl_fu_a_title, 'Wykluczamy komunistów z list związkowych');
    assert.equal(Q.pl_fu_b_title, 'Dzielimy mandaty proporcjonalnie z komunistami i NPR');
    assert.equal(P().FOLLOW.steward_cost, undefined, 'no campaign of our own');
    const kpp = S.actors.relations.kpp;
    assert.match(P().followupChoose(Q, 'stewards', 'a'), /Stosunki z komunistami \(−10\) się pogarszają, nasze związki tracą członków \(−2\)/);
    assert.equal(S.actors.relations.kpp, Math.max(0, kpp - 10));
    scan(Q, 52);
    assert.equal(P().followupAvailable(Q, 'stewards'), false);
    scan(Q, 53);
    assert.equal(P().followupAvailable(Q, 'stewards'), true, 'two years later');
    scan(Q, 54);
    scan(Q, 55);
    const f = followups(S).list.filter(x => x.kind === 'stewards').slice(-1)[0];
    assert.deepEqual([f.status, f.answer], ['lapsed', 'b'], 'unanswered, the seats are shared');
  } finally { done(); }
});

test('Następstwa 1.80: chapter II keeps what came and voids a card left open', () => {
  const { Q, S } = start();
  try {
    record(S, 'public_works', [{ t: 20, kind: 'enacted', deal: 'c1', variant: 'employment' }]);
    record(S, 'progressive_tax', [{ t: 10, kind: 'enacted', deal: 'c0', variant: 'levy' }]);
    scan(Q, 25);
    P().followupChoose(Q, 'cartel', 'a');
    const next = P().chapterInitiatives(S.chapter);
    assert.equal(next.followups.list.filter(f => f.kind === 'levy')[0].status, 'void');
    assert.ok(next.followups.done.cartel);
  } finally { done(); }
});
