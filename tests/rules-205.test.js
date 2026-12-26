'use strict';

// Z — 2.05 (stage 6 of chapter III, „Pieniądze z Moskwy”; the user's decisions of 20 XII 2026): the committees of the unemployed once more in
// the winter of 1931/32 (1A); from I 1932, with the contact open, the KPP at 40 and no condemnation of the Soviet model, three offers of money
// from Moscow (2A, 3B, 14A); a risk that the press finds out, small, medium or large, and the press card two to four months later, with the
// police always covering the traces in the cabinet and the accusation of lies always costing a little credibility (5, 6a A); and the card
// „Szkolenie Milicji w ZSRR” (15A).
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
const moscowReady = c => {
  c.S.actors.kpp_channel.contact_open = true;
  c.S.actors.relations.kpp = 45;
  c.Q.time = PolishRules.timeOf(1932, 1) - 1;
};
const centrum = S => S.actors.pps.factions.centrum.dissent;
const offerDue = c => { PolishSecurity.moscowSettle(c.Q, c.Q.time); nextMonth(c.Q); return PolishSecurity.moscowOfferDue(c.Q); };

test('2.05 (1A) the committees of the unemployed come once more in chapter III, in the winter of 1931/32, recorded apart from chapter I', () => {
  const {Q, S} = weakCamp('en');
  S.actors.communist_cooperation.unemployed_committees = {t: 40, choice: 'refuse'};
  Q.time = PolishRules.timeOf(1931, 11); Q.month = 11;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'not before XII 1931');
  Q.time += 1; Q.month = 12;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), true);
  const kpp = S.actors.relations.kpp;
  PolishParty.unemployedCommitteesChoose(Q, 'join');
  assert.equal(S.actors.relations.kpp, kpp + 5);
  assert.equal(S.actors.communist_cooperation.unemployed_committees_c3.choice, 'join');
  assert.equal(S.actors.communist_cooperation.unemployed_committees.choice, 'refuse', 'the card of chapter I is kept');
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'once in the chapter');
  const b = weakCamp('en');
  b.Q.time = PolishRules.timeOf(1932, 4); b.Q.month = 4;
  assert.equal(PolishParty.unemployedCommitteesDue(b.Q), false, 'not after III 1932');
});

test('2.05 (2A, 14A) the offers from I 1932 with the contact open and the KPP at 40, never while PPS condemns the Soviet model', () => {
  const c = weakCamp('en');
  moscowReady(c);
  c.Q.time -= 1;
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time + 1), null, 'not in XII 1931');
  c.Q.time += 1;
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time + 1).n, 1);
  c.S.actors.relations.kpp = 39;
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time + 1), null, 'the KPP below 40');
  c.S.actors.relations.kpp = 45;
  c.S.actors.kpp_channel.contact_open = false;
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time + 1), null, 'no contact');
  c.S.actors.kpp_channel.contact_open = true;
  c.S.actors.pps.strategy.ussr_stance = 'critical';
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time + 1), null, 'PPS condemns the Soviet model');
  c.S.actors.pps.strategy.ussr_stance = 'independent';
  assert.equal(offerDue(c), true, 'the card in I 1932');
});

test('2.05 (3B) three offers half a year apart: 2, 3 and 5 resources, the KPP +5 each, the Centre protests, the third brings 100 fighters', () => {
  const c = weakCamp('en');
  moscowReady(c);
  const leaks = ['offer1', 'offer2', 'offer3'];
  leaks.forEach(k => { c.S.rng.rolls['moscow_leak:' + k] = 0.99; });
  assert.equal(offerDue(c), true);
  let cash = c.S.party_orgs.cash, kpp = c.S.actors.relations.kpp, dissent = centrum(c.S);
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  assert.equal(c.S.party_orgs.cash, cash + 2);
  assert.equal(c.S.actors.relations.kpp, kpp + 5);
  assert.ok(centrum(c.S) > dissent, 'the Centre protests');
  for (let i = 0; i < 5; i++) assert.equal(offerDue(c), false, 'half a year between the offers');
  assert.equal(offerDue(c), true, 'the second offer six months later');
  cash = c.S.party_orgs.cash;
  const credibility = c.S.actors.pps.credibility;
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  assert.equal(c.S.party_orgs.cash, cash + 3);
  assert.equal(c.S.actors.pps.credibility, credibility - 2);
  c.Q.time += 5;
  assert.equal(offerDue(c), true, 'the third offer');
  cash = c.S.party_orgs.cash;
  const fighters = c.S.militia.strength;
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  assert.equal(c.S.party_orgs.cash, cash + 5);
  assert.equal(c.S.militia.strength, fighters + 100);
  c.Q.time += 12;
  assert.equal(PolishSecurity.moscowNext(c.S, c.Q.time), null, 'no fourth offer');
});

test('2.05 a refused offer comes back after a year; the Centre is pleased and the KPP is offended', () => {
  const c = weakCamp('en');
  moscowReady(c);
  c.S.actors.pps.factions.centrum.dissent = 20;
  assert.equal(offerDue(c), true);
  const kpp = c.S.actors.relations.kpp;
  PolishSecurity.moscowOfferChoose(c.Q, 'refuse');
  assert.equal(c.S.actors.relations.kpp, kpp - 3);
  assert.equal(centrum(c.S), 18);
  for (let i = 0; i < 11; i++) assert.equal(offerDue(c), false);
  assert.equal(offerDue(c), true, 'a year later');
});

test('2.05 (5) the risk that the press finds out: the payments so far, a Milicja expanded in the last half year, the rule of the right or a strong camp', () => {
  const c = weakCamp('en');
  moscowReady(c);
  const t = c.Q.time + 1;
  assert.equal(PolishSecurity.moscowRiskLevel(PolishSecurity.moscowRiskPoints(c.S, t)), 'small');
  c.S.history.actions.push({action_id: 'militia.expand', time: t - 3});
  assert.equal(PolishSecurity.moscowRiskPoints(c.S, t), 1);
  assert.equal(PolishSecurity.moscowRiskLevel(1), 'medium');
  c.S.parliament.clubs.find(x => x.id === 'bbwr').seats = 260;
  assert.equal(PolishSecurity.moscowRiskPoints(c.S, t), 2, 'a strong camp');
  assert.equal(PolishSecurity.moscowRiskPoints(c.S, t + 6), 1, 'the expansion is older than half a year');
  assert.equal(PolishSecurity.moscowRiskLevel(3), 'large');
});

test('2.05 (6a A) a payment the press finds out: the card comes two to four months later; in the cabinet the police cover the traces', () => {
  const c = ourCabinet('en');
  moscowReady(c);
  c.S.rng.rolls['moscow_leak:offer1'] = 0.05;
  c.S.rng.rolls['moscow_leak_delay:offer1'] = 0.0;
  assert.equal(offerDue(c), true);
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  const leak = c.S.chapter_three.moscow.leaks[0];
  assert.equal(leak.leaked, true);
  assert.equal(leak.due_at, c.Q.time + 2);
  PolishSecurity.moscowSettle(c.Q, c.Q.time); nextMonth(c.Q);
  assert.equal(PolishSecurity.moscowPressDue(c.Q), false, 'not yet');
  PolishSecurity.moscowSettle(c.Q, c.Q.time); nextMonth(c.Q);
  assert.equal(PolishSecurity.moscowPressDue(c.Q), true);
  c.engine.goToScene('polish_event_moscow_press');
  assert.deepEqual(ids(c.engine), ['@police', '@deny']);
  const credibility = c.S.actors.pps.credibility;
  choose(c.engine, '@police');
  assert.equal(c.S.actors.pps.credibility, credibility, 'the police always cover the traces');
  assert.match(page(c.engine), /The police quietly secure the documents/);
  assert.equal(PolishSecurity.moscowPressDue(c.Q), false);
});

test('2.05 (6) outside the cabinet the press card has one answer, which always costs a little credibility (−3); a small risk rarely leaks', () => {
  const c = weakCamp('pl');
  moscowReady(c);
  c.S.rng.rolls['moscow_leak:offer1'] = 0.09;
  c.S.rng.rolls['moscow_leak_delay:offer1'] = 0.99;
  assert.equal(offerDue(c), true);
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  const leak = c.S.chapter_three.moscow.leaks[0];
  assert.equal(leak.level, 'small');
  assert.equal(leak.leaked, true, '0.09 below 1 in 10');
  assert.equal(leak.due_at, c.Q.time + 4);
  c.Q.time += 3;
  PolishSecurity.moscowSettle(c.Q, c.Q.time); nextMonth(c.Q);
  assert.equal(PolishSecurity.moscowPressDue(c.Q), true);
  c.engine.goToScene('polish_event_moscow_press');
  assert.match(page(c.engine), /Prasa pisze, że PPS ma pieniądze z niejasnych źródeł/);
  assert.deepEqual(ids(c.engine), ['@deny'], 'one answer outside the cabinet');
  assert.equal(flat(choice(c.engine, '@deny').title), 'Zarzucamy kłamstwa reakcyjnej prasie');
  assert.match(flat(choice(c.engine, '@deny').subtitle), /^Koszt: 0 jednostek środków\. Nie wszyscy nam wierzą, a nasza wiarygodność nieco spada \(−3\)\.$/);
  const credibility = c.S.actors.pps.credibility;
  choose(c.engine, '@deny');
  assert.equal(c.S.actors.pps.credibility, credibility - 3);
  const d = weakCamp('en');
  moscowReady(d);
  d.S.rng.rolls['moscow_leak:offer1'] = 0.11;
  offerDue(d);
  PolishSecurity.moscowOfferChoose(d.Q, 'accept');
  assert.equal(d.S.chapter_three.moscow.leaks[0].leaked, false);
});

test('2.05 the card of the offer in Polish: the user\'s introduction, „Koszt: 0” and the risk without a reason', () => {
  const c = weakCamp('pl');
  moscowReady(c);
  offerDue(c);
  c.engine.goToScene('polish_event_moscow_money');
  assert.match(page(c.engine), /^Pieniądze z Moskwy\nDostajemy cynk z KPP, że Moskwa jest chętna przekazać nam potajemnie pokaźne sumy pieniędzy w zamian za współpracę z komunistami na wiecach oraz w mediach partyjnych\. W czasach kryzysu partii brakuje pieniędzy\./);
  assert.deepEqual(['@accept', '@refuse'].map(id => flat(choice(c.engine, id).title)), ['Zgadzamy się', 'Odmawiamy']);
  assert.equal(flat(choice(c.engine, '@accept').subtitle), 'Koszt: 0 jednostek środków. Dostajemy 2 jednostki i organizujemy wspólne wiece przeciwko bezrobociu; nasze stosunki z KPP się poprawiają (+5), a Centrum PPS protestuje (+4). Ryzyko, że prasa się o tym dowie, jest małe.');
  assert.match(flat(choice(c.engine, '@refuse').subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@accept');
  assert.match(page(c.engine), /Pieniądze z Moskwy potajemnie trafiają do kasy partii/);
});

test('2.05 (15A) the training in the USSR: after the money, while we have a Milicja; the Milicja fights half as well again; „Nie wysyłamy” rests a year', () => {
  const c = weakCamp('en');
  moscowReady(c);
  assert.equal(PolishSecurity.trainingAvailable(c.Q), false, 'no money from Moscow yet');
  c.S.rng.rolls['moscow_leak:offer1'] = 0.99;
  offerDue(c);
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  nextMonth(c.Q);
  assert.equal(PolishSecurity.trainingAvailable(c.Q), true);
  PolishSecurity.trainingChoose(c.Q, 'stay');
  assert.equal(PolishSecurity.trainingAvailable(c.Q), false);
  c.Q.time += 12;
  assert.equal(PolishSecurity.trainingAvailable(c.Q), true, 'a year later');
  const before = PolishParty.militiaForce(c.S, {}).force;
  c.S.rng.rolls['moscow_leak:training'] = 0.99;
  const risk = PolishSecurity.moscowRiskPoints(c.S, c.Q.time);
  PolishSecurity.trainingChoose(c.Q, 'send');
  assert.ok(Math.abs(PolishParty.militiaForce(c.S, {}).force - before * 1.5) < 1e-9, 'the Milicja fights half as well again');
  assert.equal(PolishSecurity.moscowRiskPoints(c.S, c.Q.time), risk + 1, 'the training raises the risk');
  assert.equal(c.S.chapter_three.moscow.leaks.length, 2, 'the training may leak too');
  assert.equal(PolishSecurity.trainingAvailable(c.Q), false, 'once in the chapter');
});

test('2.05 the card of the training in Polish: the titles and the „Koszt” lines', () => {
  const c = weakCamp('pl');
  moscowReady(c);
  c.S.rng.rolls['moscow_leak:offer1'] = 0.99;
  offerDue(c);
  PolishSecurity.moscowOfferChoose(c.Q, 'accept');
  nextMonth(c.Q);
  c.engine.goToScene('polish_party_militia_training');
  assert.match(page(c.engine), /Skoro wzięliśmy pieniądze z Moskwy, komuniści proponują też wyszkolenie grupy ludzi z naszej Milicji/);
  assert.deepEqual(['@send', '@stay'].map(id => flat(choice(c.engine, id).title)), ['Wysyłamy ludzi na szkolenie', 'Nie wysyłamy']);
  assert.match(flat(choice(c.engine, '@send').subtitle), /^Koszt: 0 jednostek środków\. Płaci Moskwa\. .*Ryzyko, że prasa się o tym dowie, jest średnie\.$/);
  assert.match(flat(choice(c.engine, '@stay').subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@send');
  assert.match(page(c.engine), /Grupa ludzi z naszej Milicji wyjeżdża potajemnie do Związku Radzieckiego/);
});
