'use strict';

// Z — 2.03 (stage 5 of chapter III, „Rządy prawicy”; the user's decisions of 20 XII 2026): the Senate counted with the bonus of the largest list
// from chapter III (8A); once in a chapter it returns a law of our initiative passed by the Sejm against which it has a majority, and the Sejm
// overrules it by 11/20 of those voting (art. 35); an abolished Senate is not elected again; and Witos abroad after the final verdict of the
// Brest trial until the camp no longer governs (9).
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
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => c.id === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id && c.canChoose !== false);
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
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const history = (Q, id) => PolishProjects.lawCardRecord(Q.S, id).history.map(h => h.kind);

// PPS in opposition to the camp in a test Sejm where the bill on tenants has a majority without the camp.
function tenantsBill(lang) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  const r = PolishProjects.lawCardRecord(S, 'tenants');
  r.window_from = Q.time;
  r.window_until = Q.time + 3;
  return {engine, Q, S};
}
const rollKey = Q => 'initiative:tenants:t' + PolishProjects.initiativeState(Q.S).pending.filed_at + ':full';

test('2.03 the Senate of chapter III: the largest list gains, as in 1922 and 1930', () => {
  const S = january1931('en').state.qualities.S;
  assert.equal(S.senate.method, 'largest_list_bonus_v1');
  assert.equal(S.senate.club_seats.bbwr, 78, 'the camp has 249 of 444 seats in the Sejm and 78 of 111 in the Senate');
  assert.equal(Object.values(S.senate.club_seats).reduce((a, b) => a + b, 0), 111);
  assert.equal(S.senate.club_seats.kpp, 0);
  // The Sejm of 1922 (ChZJN 163 of 444; historically 48 of 111 senators).
  const parties = ['zln', 'minorities_bloc', 'psl_piast', 'psl_wyzwolenie', 'pps', 'npr', 'kpp', 'other'];
  const s1922 = PolishInstitutions.senateWeighted({zln: 163, minorities_bloc: 66, psl_piast: 70, psl_wyzwolenie: 49, pps: 41, npr: 18, kpp: 2, other: 35}, parties);
  assert.equal(s1922.zln, 50);
  assert.equal(s1922.pps, 8);
});

test('2.03 the Senate returns our law with amendments; the card says it beforehand, and the Sejm rejects the amendments by 11/20', () => {
  const {engine, Q, S} = tenantsBill('en');
  PolishProjects.billCardView(Q, 'tenants');
  assert.match(Q.pl_bill_file_line, /If the Sejm passes it, the Senate, where .+ has the most seats, will return it with amendments, and the Sejm can overrule it only by 11\/20 of those voting, which this law does not have today\./);
  PolishProjects.billFile(Q, 'tenants', 'file');
  nextMonth(Q);
  const view = PolishProjects.initiativeVoteView(Q);
  assert.equal(view.majority, true);
  assert.match(view.line, /the Senate, where .+ has the most seats, will return it with amendments/);
  S.rng.rolls[rollKey(Q)] = 0.01;
  const text = PolishProjects.initiativeResolve(Q, 'vote');
  assert.match(text, /^The Sejm passes our bill: .+ The Senate, where .+ has the most seats, amends the law: it wants „rises suspended for nine months”\. Next month the Sejm decides whether to reject the amendments\.$/);
  assert.equal(S.chapter.senate_review.status, 'pending');
  assert.equal(S.chapter.senate_review.kind, 'amend');
  assert.equal(S.parliament.laws.filter(l => l.initiative && l.initiative.id === 'tenants').length, 0, 'the law waits');
  assert.equal(PolishProjects.senateDue(Q), false, 'the card comes next month');
  // One law at a time.
  assert.equal(PolishProjects.senateReturn(Q, {id: 'tenants', variants: [{key: 'rent_freeze'}]}, 0, view), null, 'a law is already waiting');
  nextMonth(Q);
  assert.equal(PolishProjects.senateDue(Q), true);
  engine.goToScene('polish_event_senate_return');
  assert.match(page(engine), /has returned our law „Protection of tenants” with amendments: it wants „rises suspended for nine months”\. The Sejm accepts the amendments by a simple majority or rejects them by 11\/20 of those voting\./);
  assert.deepEqual(ids(engine), ['polish_event_senate_return.override', 'polish_event_senate_return.accept']);
  assert.match(flat(choice(engine, 'polish_event_senate_return.override').subtitle), /^Cost: 0 resources\. If the Sejm voted today, the law in our version would .+; the Sejm needs 11\/20 of those voting\. If the vote fails, the law takes effect in the version of the Senate\.$/);
  assert.match(flat(choice(engine, 'polish_event_senate_return.accept').subtitle), /^Cost: 0 resources\. The law takes effect at once in the version of the Senate, without the risk of a defeat in the Sejm\. .+ appreciates the concession \(\+3\)\./);
  S.rng.rolls['senate:tenants:override:t' + Q.time] = 0.01;
  choose(engine, 'polish_event_senate_return.override');
  assert.match(page(engine), /The Sejm rejects the amendments of the Senate: \d+ MPs for, \d+ against, \d+ abstaining\. The law is in force from this month\./);
  const law = S.parliament.laws.filter(l => l.initiative && l.initiative.id === 'tenants')[0];
  assert.equal(law.status, 'enacted');
  assert.equal(law.variant, 'rent_freeze');
  assert.equal(law.senate, 'amendments_rejected');
  assert.deepEqual(history(Q, 'tenants').slice(-3), ['vote', 'senate_return', 'enacted']);
  assert.equal(PolishProjects.senateDue(Q), false);
});

test('2.03 without 11/20 the amendments of the Senate stay; accepting them pleases the largest club of the Senate', () => {
  let {engine, Q, S} = tenantsBill('pl');
  try {
    PolishProjects.billFile(Q, 'tenants', 'file');
    nextMonth(Q);
    S.rng.rolls[rollKey(Q)] = 0.01;
    PolishProjects.initiativeResolve(Q, 'vote');
    nextMonth(Q);
    engine.goToScene('polish_event_senate_return');
    assert.match(page(engine), /^Senat zwraca ustawę\nSenat, w którym najwięcej mandatów ma .+, zwrócił naszą ustawę „Ochrona lokatorów” z poprawkami: chce wersji „podwyżki zawieszone na dziewięć miesięcy”\./);
    assert.match(flat(choice(engine, 'polish_event_senate_return.override').subtitle), /^Koszt: 0 jednostek środków\. Gdyby Sejm głosował dziś, ustawa w naszej wersji .+; Sejm potrzebuje do tego 11\/20 głosujących\./);
    S.rng.rolls['senate:tenants:override:t' + Q.time] = 0.99;
    choose(engine, 'polish_event_senate_return.override');
    assert.match(page(engine), /Sejm nie zebrał 11\/20 głosujących, więc poprawki Senatu zostają: za \d+ posłów/);
    const law = S.parliament.laws.filter(l => l.initiative && l.initiative.id === 'tenants')[0];
    assert.equal(law.variant, 'rent_suspension');
    assert.equal(law.senate, 'amended');
    assert.equal(PolishProjects.lawCardRecord(S, 'tenants').level, 'limited');
  } finally { PolishRules.setLanguage('en'); }
  ({engine, Q, S} = tenantsBill('en'));
  PolishProjects.billFile(Q, 'tenants', 'file');
  nextMonth(Q);
  S.rng.rolls[rollKey(Q)] = 0.01;
  PolishProjects.initiativeResolve(Q, 'vote');
  nextMonth(Q);
  const largest = S.chapter.senate_review.largest, before = S.actors.relations[largest];
  engine.goToScene('polish_event_senate_return');
  choose(engine, 'polish_event_senate_return.accept');
  assert.match(page(engine), /The Sejm accepts the amendments of the Senate\. The law is in force from this month\./);
  assert.equal(S.actors.relations[largest], Math.min(100, before + 3));
  assert.equal(S.parliament.laws.filter(l => l.initiative && l.initiative.id === 'tenants')[0].variant, 'rent_suspension');
});

test('2.03 the Senate step belongs to chapter III; without a majority against in the Senate the law takes effect at once', () => {
  const {Q, S} = tenantsBill('en');
  PolishProjects.billFile(Q, 'tenants', 'file');
  nextMonth(Q);
  // A Senate of the left: no return.
  S.senate.club_seats = {bbwr: 10, zln: 5, pps: 60, psl_wyzwolenie: 20, npr: 4, psl_piast: 4, pschd: 2, minorities_bloc: 6, kpp: 0, other: 0};
  S.rng.rolls[rollKey(Q)] = 0.01;
  const text = PolishProjects.initiativeResolve(Q, 'vote');
  assert.doesNotMatch(text, /Senate/);
  assert.equal(S.parliament.laws.filter(l => l.initiative && l.initiative.id === 'tenants')[0].status, 'enacted');
  assert.equal(S.chapter.senate_review, undefined);
  // In chapter II there is no Senate step.
  const other = tenantsBill('en');
  other.S.chapter.number = 2;
  const counts = PolishProjects.initiativeCounts(other.Q, 'tenants', 0, 'pps');
  assert.equal(counts.passed, true);
});

test('2.03 an abolished Senate is not elected again', () => {
  const engine = january1931('en');
  const Q = engine.state.qualities, S = Q.S;
  PolishProjects.abolishSenate(Q, 'labour_chamber');
  assert.equal(S.senate.status, 'abolished');
  Q.sejm_pending = {id: 'test1933', year: 1933, month: 11, first: false, phase: 'pending'};
  S.parliament.next_election = Object.assign({}, S.parliament.next_election || {}, {validated: true, vote_date: '1933-11-05', id: 'test1933'});
  const out = PolishInstitutions.recordSejmElection(Q, Q.sejm_pending);
  assert.equal(out.ok, true, out.error);
  assert.equal(S.senate.status, 'abolished');
  assert.equal(out.result.senate_result_id, null);
});

test('2.03 Witos leaves the country after the final verdict of the Brest trial and comes back when the camp no longer governs', () => {
  const engine = january1931('en');
  const Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = Q.time;
  assert.equal(S.chapter_two.events.arrests.happened, true);
  Q.time = PolishRules.timeOf(1933, 9);
  assert.equal(PolishSecurity.witosSettle(Q, Q.time), null, 'not before X 1933');
  Q.time = PolishRules.timeOf(1933, 10);
  assert.deepEqual(PolishSecurity.witosSettle(Q, Q.time), {abroad_at: Q.time, back_at: null});
  assert.equal(PolishSecurity.witosAbroad(Q), true);
  assert.ok(S.chapter_three.notices.some(n => n.t === Q.time + 1 && /Wincenty Witos leaves the country/.test(n.text[0])), 'the news of the next month in chapter III');
  Q.time += 1;
  assert.match(PolishSecurity.countryNotice(Q), /Wincenty Witos leaves the country/);
  Q.time -= 1;
  // A cabinet of the centre in which PSL Piast is the largest club.
  const SEATS = {bbwr: 200, pps: 20, psl_wyzwolenie: 30, psl_piast: 100, npr: 6, pschd: 10, zln: 50, jewish_rep: 5, other_minorities_rep: 19, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  const draft = {configuration_id: 'centre', mode: 'member'};
  assert.equal(PolishGovernment.candidateStatus(Q, 'witos', draft).reason, 'Wincenty Witos is abroad after the verdict of the Brest trial.');
  // The camp still governs: he stays abroad.
  Q.time += 1;
  PolishSecurity.witosSettle(Q, Q.time);
  assert.equal(PolishSecurity.witosAbroad(Q), true);
  // A cabinet that is not of the camp: he comes back.
  Object.assign(S.cabinet, {sanacja: false, party: 'psl_piast', status: 'active'});
  Q.time += 1;
  PolishSecurity.witosSettle(Q, Q.time);
  assert.equal(PolishSecurity.witosAbroad(Q), false);
  assert.equal(S.chapter_three.witos.back_at, Q.time);
  assert.equal(PolishGovernment.candidateStatus(Q, 'witos', draft).available, true);
  // An amnesty: he never leaves.
  const other = january1931('en').state.qualities;
  other.S.chapter_three.opening_seen = other.time;
  other.S.chapter_three.amnesty = {t: other.time};
  other.time = PolishRules.timeOf(1933, 10);
  assert.equal(PolishSecurity.witosSettle(other, other.time), null);
});

// A cabinet of the right (ZLN with the Christian Democrats and Piast), PPS in opposition, in a test Sejm.
function rightCabinet(lang, {seats = null, t = null} = {}) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = seats || {bbwr: 120, pps: 60, psl_wyzwolenie: 30, psl_piast: 40, npr: 6, pschd: 30, zln: 130, jewish_rep: 5, other_minorities_rep: 19, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Stanisław Grabski'});
  S.chapter_three.opening_seen = Q.time;
  if (t) Q.time = t;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
const T = (y, m) => PolishRules.timeOf(y, m);

test('2.03 the rule of the right: Dmowski in the news of the month and on the opening page', () => {
  const {Q, S} = rightCabinet('pl', {t: T(1931, 4)});
  try {
    assert.equal(PolishSecurity.rightRuleThree(Q), true);
    PolishSecurity.rightSettle(Q, Q.time);
    assert.equal(S.chapter_three.right_since, Q.time);
    Q.time += 1;
    assert.equal(PolishSecurity.countryNotice(Q), 'Rząd tworzy prawica. Roman Dmowski nie ma żadnego urzędu, ale ministrowie słuchają jego rad.');
    PolishSecurity.chapterThreeOpeningView(Q);
    assert.equal(Q.pl_c3_government, 'Rządzi prawica, a PPS jest w opozycji. Roman Dmowski nie ma żadnego urzędu, ale ministrowie słuchają jego rad.');
  } finally { PolishRules.setLanguage('en'); }
});

test('2.03 „Wzrost antysemityzmu”: the cabinet cuts the young off, PPS defends the shops with the Bund, and the National Radical Camp follows in IV 1934', () => {
  const {engine, Q, S} = rightCabinet('en', {t: T(1932, 1)});
  S.chapter_three.right_since = T(1931, 4);
  assert.equal(PolishSecurity.youngDue(Q), true);
  engine.goToScene('polish_event_young_nationalists');
  assert.match(page(engine), /^Rising Antisemitism\nAntisemitism is growing in the country\. Behind it stand the young activists of the Camp of Great Poland, the organisation of the national democrats, and the nationalist students: they demand a boycott of the Jewish shops and a limit on the number of Jews at the universities, and their squads break the windows of the shops\. The cabinet of the right cuts itself off from them/);
  assert.deepEqual(ids(engine), ['polish_event_young_nationalists.defend', 'polish_event_young_nationalists.protest', 'polish_event_young_nationalists.silent']);
  assert.match(flat(choice(engine, 'polish_event_young_nationalists.defend').subtitle), /^Cost: 2 resources\. Our workers and the squads of the Bund stand in front of the shops\. The Jewish MPs are closer to us \(\+5\)/);
  assert.match(flat(choice(engine, 'polish_event_young_nationalists.silent').subtitle), /^Cost: 0 resources\. .*the discontent of the Left of PPS rises \(\+3\)\.$/);
  const jewish = S.actors.relations.jewish_rep;
  choose(engine, 'polish_event_young_nationalists.defend');
  assert.equal(S.party_orgs.cash, 4);
  assert.equal(S.actors.relations.jewish_rep, Math.min(100, jewish + 5));
  assert.equal(S.chapter_three.young.government, 'cut');
  assert.match(page(engine), /the boycott weakens there\. The young nationalists are left without posts; the most radical will found a camp of their own\./);
  Q.time = T(1934, 2);
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.young.onr_at, null, 'not before IV 1934');
  Q.time = T(1934, 3);
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.young.onr_at, T(1934, 4));
  Q.time = T(1934, 4);
  assert.match(PolishSecurity.countryNotice(Q), /found the National Radical Camp/);
  // An agitated right lets them in, and democracy weakens.
  const other = rightCabinet('en', {t: T(1932, 6)});
  other.S.chapter_three.right_since = T(1931, 4);
  other.S.politics.right.mobilisation = 30;
  const democracy = other.S.politics.democracy;
  PolishSecurity.youngView(other.Q);
  assert.match(other.Q.pl_c3y_intro, /gives their people posts in the ministries/);
  PolishSecurity.youngChoose(other.Q, 'silent');
  assert.equal(other.S.chapter_three.young.government, 'let_in');
  assert.equal(other.S.politics.democracy, democracy - 2);
});

test('2.03 „Poprawka narodowa”: the parties of the cabinet vote for it, the card says the outcome, and a protest brings friendly clubs against it', () => {
  const {engine, Q, S} = rightCabinet('en', {t: T(1933, 2)});
  S.chapter_three.right_since = T(1931, 4);
  assert.equal(PolishSecurity.nationalDue(Q), true);
  const plain = PolishSecurity.nationalCounts(Q, false);
  for (const club of ['zln', 'pschd', 'psl_piast']) assert.equal(plain.sejm.club_votes[club].vote, 'yes', club);
  for (const club of ['pps', 'kpp', 'jewish_rep', 'other_minorities_rep']) assert.equal(plain.sejm.club_votes[club].vote, 'no', club);
  engine.goToScene('polish_event_national_amendment');
  assert.match(page(engine), /The cabinet of the right proposes to strike out articles 109 and 110 of the constitution/);
  assert.deepEqual(ids(engine), ['polish_event_national_amendment.against', 'polish_event_national_amendment.protest']);
  assert.match(flat(choice(engine, 'polish_event_national_amendment.against').subtitle), /^Cost: 0 resources\. .* In the Sejm \d+ would vote for it and \d+ against, in the Senate \d+ for and \d+ against: the right (has|lacks) two thirds/);
  // The protest: the clubs outside the cabinet with relations of 50 or more vote against.
  S.actors.relations.bbwr = 55;
  const protest = PolishSecurity.nationalCounts(Q, true);
  assert.equal(protest.sejm.club_votes.bbwr.vote, 'no');
  assert.ok(protest.sejm.no > plain.sejm.no || plain.sejm.club_votes.bbwr.vote === 'no');
  const democracy = S.politics.democracy;
  choose(engine, 'polish_event_national_amendment.protest');
  assert.equal(S.party_orgs.cash, 4);
  const record = S.chapter_three.national_amendment;
  assert.equal(record.passed, protest.passed);
  assert.equal(S.politics.democracy, record.passed ? democracy - 3 : democracy);
  assert.match(page(engine), /^The National Amendment\nMeetings and a strike against the change go through the towns of the east and the Jewish quarters\. In the Sejm \d+ MPs voted for it/);
  // A strong right with two thirds passes it.
  const strong = rightCabinet('en', {t: T(1933, 2), seats: {bbwr: 20, pps: 60, psl_wyzwolenie: 20, psl_piast: 70, npr: 6, pschd: 60, zln: 180, jewish_rep: 5, other_minorities_rep: 19, kpp: 4, other: 0}});
  strong.S.chapter_three.right_since = T(1931, 4);
  strong.S.senate.club_seats = PolishInstitutions.senateWeighted({bbwr: 20, pps: 60, psl_wyzwolenie: 20, psl_piast: 70, npr: 6, pschd: 60, zln: 180, minorities_bloc: 24, kpp: 4, other: 0}, strong.Q.parties);
  const d0 = strong.S.politics.democracy;
  PolishSecurity.nationalChoose(strong.Q, 'against');
  assert.equal(strong.S.chapter_three.national_amendment.passed, true);
  assert.equal(strong.S.politics.democracy, d0 - 3);
  assert.match(strong.Q.pl_c3m_result, /The change passes: the minorities lose their rights, and democracy weakens \(−3\)\.$/);
});

test('2.03 the summary courts and the camp without a verdict under the right: three answers, a precedent of the right', () => {
  let {engine, Q, S} = rightCabinet('en', {t: T(1931, 9)});
  assert.equal(PolishSecurity.courtsDue(Q), true);
  engine.goToScene('polish_event_summary_courts');
  assert.match(page(engine), /A few days later the cabinet of the right brings in summary courts and orders arrests of the communists and of the Ukrainian activists\. Summary courts try without an investigation/);
  assert.deepEqual(ids(engine), ['polish_event_summary_courts.all', 'polish_event_summary_courts.law', 'polish_event_summary_courts.quiet']);
  const zln = S.actors.relations.zln;
  choose(engine, 'polish_event_summary_courts.all');
  assert.equal(S.actors.relations.zln, Math.max(0, zln - 4));
  assert.deepEqual(S.chapter_three.right_precedents.map(p => p.id), ['summary_courts']);
  assert.match(page(engine), /PPS speaks in the Sejm and in its press against the summary courts for everyone arrested, the communists too\./);
  ({engine, Q, S} = rightCabinet('pl', {t: T(1934, 6)}));
  try {
    assert.equal(PolishSecurity.berezaDue(Q), true, 'no pacification needed under the right');
    engine.goToScene('polish_event_bereza');
    assert.match(page(engine), /Rząd prawicy odpowiada obozem, w którym władze zamykają komunistów i działaczy ukraińskich bez wyroku sądu\./);
    assert.deepEqual(ids(engine), ['polish_event_bereza.all', 'polish_event_bereza.law', 'polish_event_bereza.quiet']);
    assert.equal(flat(choice(engine, 'polish_event_bereza.law').title), 'Bronimy prawa, ale nie KPP');
    choose(engine, 'polish_event_bereza.law');
    assert.deepEqual(S.chapter_three.right_precedents.map(p => p.id), ['isolation_camp']);
    assert.match(page(engine), /PPS żąda zwykłych sądów dla działaczy ukraińskich, ale nie staje w obronie komunistów\./);
  } finally { PolishRules.setLanguage('en'); }
});

test('2.03 „Prawica szykuje wybory”: our men in the commissions save part of the votes that the count takes from the left', () => {
  const {engine, Q, S} = rightCabinet('en', {t: T(1933, 8)});
  S.parliament.next_election = Object.assign({}, S.parliament.next_election, {id: 'test_1933', time: T(1933, 11)});
  assert.equal(PolishSecurity.rightElectionDue(Q), true);
  for (const id of Object.keys(S.unions)) S.unions[id].reach = 50;
  engine.goToScene('polish_event_right_election');
  assert.match(page(engine), /Without our men in the commissions the left will lose about 2 points of its votes to the national democrats\./);
  assert.deepEqual(ids(engine), ['polish_event_right_election.observers', 'polish_event_right_election.nothing']);
  assert.match(flat(choice(engine, 'polish_event_right_election.observers').subtitle), /^Cost: 2 resources\. .*The left will lose about 0\.6 points instead of 2\.$/);
  choose(engine, 'polish_event_right_election.observers');
  assert.equal(S.chapter_three.right_election.points, 0.6);
  assert.equal(PolishSecurity.rightElectionDue(Q), false);
  // At the count.
  Q.sejm_pending = {id: 'test_1933', phase: 'pending'};
  const votes = {pps: 20, kpp: 5, psl_wyzwolenie: 5, zln: 30, bbwr: 40};
  assert.equal(PolishSecurity.electionAbuse(Q, votes), 0.6);
  assert.equal(Math.round(votes.zln * 100) / 100, 30.6);
  assert.equal(Math.round(votes.pps * 100) / 100, 19.6);
  assert.equal(PolishSecurity.electionAbuse(Q, votes), 0, 'once');
});

test('2.03 our precedents come back under the right, one at a time, and a strike that holds saves us from them', () => {
  const {engine, Q, S} = rightCabinet('en', {t: T(1931, 8)});
  S.chapter_three.right_since = T(1931, 6);
  S.chapter_three.precedents = [{id: 'organisation_ban', t: T(1930, 5), democracy: -2}, {id: 'summary_courts', t: T(1930, 7), democracy: -2}];
  S.militia.banned = false;
  S.militia.strength = 300;
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.precedent_due, 'organisation_ban', 'three months after the right took power');
  assert.equal(PolishSecurity.precedentDue(Q), true);
  engine.goToScene('polish_event_right_precedent');
  assert.match(page(engine), /The cabinet of the right dissolves our Milicja by a regulation, as our cabinet dissolved an organisation of the nationalists by a regulation\./);
  assert.deepEqual(ids(engine), ['polish_event_right_precedent.protest', 'polish_event_right_precedent.strike', 'polish_event_right_precedent.submit']);
  assert.equal(flat(choice(engine, 'polish_event_right_precedent.protest').subtitle), 'Cost: 0 resources. The right answers that we did the same, so our credibility falls (−3). The Milicja will be dissolved.');
  assert.match(flat(choice(engine, 'polish_event_right_precedent.strike').subtitle), /^Cost: 2 resources\. The strike has (an even|some|a small) chance today, and the right will gather its forces against us either way\. If it holds, the cabinet gives way/);
  assert.match(flat(choice(engine, 'polish_event_right_precedent.submit').subtitle), /^Cost: 0 resources\. .*the discontent of the Left of PPS rises \(\+3\)\. The Milicja will be dissolved\.$/);
  choose(engine, 'polish_event_right_precedent.submit');
  assert.equal(S.militia.banned, true);
  assert.equal(PolishSecurity.precedentDue(Q), false);
  assert.match(page(engine), /PPS submits\. The Milicja is dissolved\./);
  // The next one comes three months later.
  Q.time += 1;
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.precedent_due, null);
  Q.time += 1;
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.precedent_due, 'summary_courts');
  S.rng.rolls['chapter_three:right_precedent:summary_courts:strike'] = 0.01;
  const reach = Object.keys(S.unions).map(id => S.unions[id].reach);
  PolishSecurity.precedentView(Q);
  PolishSecurity.precedentChoose(Q, 'strike');
  assert.equal(S.chapter_three.precedent_returns.summary_courts.won, true);
  assert.deepEqual(Object.keys(S.unions).map(id => S.unions[id].reach), reach, 'the strike held: no trials');
  assert.equal(Q.pl_c3x_result, 'The strike holds, and the cabinet of the right gives way. The unions trust us more (+3).');
  Q.time += 5;
  PolishSecurity.rightSettle(Q, Q.time);
  assert.equal(S.chapter_three.precedent_due, null, 'each precedent comes back once');
});

test('2.03 the election of the President when the camp does not govern: the same choices as in 1929, and the candidates follow the situation', () => {
  const {engine, Q, S} = rightCabinet('en', {t: T(1933, 6), seats: {bbwr: 20, pps: 120, psl_wyzwolenie: 60, psl_piast: 60, npr: 10, pschd: 40, zln: 100, jewish_rep: 10, other_minorities_rep: 20, kpp: 4, other: 0}});
  S.senate.club_seats = PolishInstitutions.senateWeighted({bbwr: 20, pps: 120, psl_wyzwolenie: 60, psl_piast: 60, npr: 10, pschd: 40, zln: 100, minorities_bloc: 30, kpp: 4, other: 0}, Q.parties);
  Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'ignacy_moscicki', holder_name: 'Ignacy Mościcki', status: 'incumbent', since: '1926-06-01'};
  assert.equal(PolishSecurity.openPresidentDue(Q), true);
  const c = PolishSecurity.openPresidentCandidates(Q);
  assert.equal(c.right.name, 'Adolf Bniński');
  assert.equal(c.centre.name, 'Maciej Rataj');
  assert.equal(c.camp, null, 'a broken camp, with 20 MPs, puts forward nobody');
  engine.goToScene('polish_event_president_open');
  assert.match(page(engine), /The seven years of President Ignacy Mościcki end.*The right puts forward Adolf Bniński, and the centre Maciej Rataj\. The candidate of PPS would be /);
  assert.deepEqual(ids(engine), ['polish_event_president_open.nominate', 'polish_event_president_open.centre']);
  assert.match(flat(choice(engine, 'polish_event_president_open.centre').title), /^Back Maciej Rataj from the start$/);
  choose(engine, 'polish_event_president_open.centre');
  assert.equal(S.chapter_three.president.choice, 'centre');
  assert.match(page(engine), /is elected President\. Last vote: /);
  assert.equal(PolishSecurity.openPresidentDue(Q), false);
  // With the camp governing, the card of 1.99 comes instead; with a right holding a third of the Assembly, Dmowski stands.
  const strong = rightCabinet('en', {t: T(1933, 6), seats: {bbwr: 60, pps: 60, psl_wyzwolenie: 30, psl_piast: 40, npr: 6, pschd: 40, zln: 180, jewish_rep: 5, other_minorities_rep: 19, kpp: 4, other: 0}});
  strong.S.senate.club_seats = PolishInstitutions.senateWeighted({bbwr: 60, pps: 60, psl_wyzwolenie: 30, psl_piast: 40, npr: 6, pschd: 40, zln: 180, minorities_bloc: 24, kpp: 4, other: 0}, strong.Q.parties);
  strong.Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'ignacy_moscicki', holder_name: 'Ignacy Mościcki', status: 'incumbent', since: '1926-06-01'};
  const sc = PolishSecurity.openPresidentCandidates(strong.Q);
  assert.equal(sc.right.name, 'Roman Dmowski');
  assert.equal(sc.camp.name, 'Ignacy Mościcki');
  assert.equal(sc.incumbent, 'camp');
});

test('2.03 the Senate returns a law only without 11/20 in the Sejm and with a majority of the whole Senate against it, at most twice in a chapter', () => {
  const {Q, S} = tenantsBill('en');
  const c = PolishProjects.initiativeCounts(Q, 'tenants', 0, 'pps', null);
  assert.ok(c.passed && c.yes * 20 < 11 * (c.yes + c.no + c.abstain), 'the test Sejm passes it without 11/20');
  assert.ok(PolishProjects.senateReturn(Q, 'tenants', 0, c));
  // With 11/20 the Senate does not try.
  const strong = Object.assign({}, c, {yes: 300, no: 100, abstain: 44});
  assert.equal(PolishProjects.senateReturn(Q, 'tenants', 0, strong), null);
  // Without a majority of the whole Senate against it, nothing happens, even when more senators vote against than for.
  S.senate.club_seats = {bbwr: 50, zln: 5, pschd: 0, pps: 20, psl_wyzwolenie: 20, psl_piast: 10, npr: 1, minorities_bloc: 5, kpp: 0, other: 0};
  assert.equal(PolishProjects.senateReturn(Q, 'tenants', 0, c), null, '55 of 111 is not a majority');
  S.senate.club_seats = {bbwr: 51, zln: 5, pschd: 0, pps: 20, psl_wyzwolenie: 19, psl_piast: 10, npr: 1, minorities_bloc: 5, kpp: 0, other: 0};
  assert.ok(PolishProjects.senateReturn(Q, 'tenants', 0, c), '56 of 111');
  // Twice in a chapter.
  S.chapter.senate_returns = 1;
  assert.ok(PolishProjects.senateReturn(Q, 'tenants', 0, c));
  S.chapter.senate_returns = 2;
  assert.equal(PolishProjects.senateReturn(Q, 'tenants', 0, c), null);
});
