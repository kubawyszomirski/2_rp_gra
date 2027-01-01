'use strict';

// Z — 2.07 (the Socialist International in chapter III; the user's decisions of 21–26 XII 2026): the relations of PPS with the International are
// hidden, from 50 with the answer of 1928 (M1B); the congress of Vienna in VII 1931 with three answers (M2); the yearly card „Międzynarodówka”
// with the dues, two contacts with the socialists of other countries and nothing (M3 with the user's notes); and what else changes the
// relations (M4A).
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


function weakCamp(lang) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
function ourCabinet(lang) {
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
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
const T = (y, m) => PolishRules.timeOf(y, m);
const lsi = S => S.actors.lsi.relation;
const centrum = S => S.actors.pps.factions.centrum.dissent;
const lewica = S => S.actors.pps.factions.lewica.dissent;
// The offer of this year, fixed by the test.
const offer = (c, a) => { const X = PolishSecurity.lsiState(c.S); X.card.offer = {cycle: X.card.cycle, ids: [a], t: c.Q.time}; };

test('2.07 (M1B) the relations with the International are hidden: 50 at the start of chapter III, +5 after fascism in 1928, −10 after defending the cabinet', () => {
  const c = weakCamp('en');
  assert.equal(c.S.chapter_two.events.lsi.choice, 'fascism');
  delete c.S.actors.lsi;
  assert.equal(PolishSecurity.lsiState(c.S).relation, 55);
  assert.equal(c.S.actors.relations.lsi, undefined, 'not on the list of relations');
  for (const [choice, start] of [['dictatorship', 50], ['defend', 40]]) {
    delete c.S.actors.lsi;
    c.S.chapter_two.events.lsi.choice = choice;
    assert.equal(PolishSecurity.lsiState(c.S).relation, start, choice);
  }
  delete c.S.actors.lsi;
  delete c.S.chapter_two.events.lsi;
  assert.equal(PolishSecurity.lsiState(c.S).relation, 50);
  assert.equal(PolishSecurity.lsiChange(c.Q, 80, 'test'), 100, 'at most 100');
  assert.equal(PolishSecurity.lsiChange(c.Q, -150, 'test'), 0, 'at least 0');
});

test('2.07 (M2) the congress of Vienna comes once in VII–IX 1931 while the camp governs, with three answers', () => {
  const c = weakCamp('en');
  delete c.S.actors.lsi;
  PolishSecurity.lsiState(c.S);
  c.Q.time = T(1931, 6);
  assert.equal(PolishSecurity.viennaDue(c.Q), false, 'not before July');
  c.Q.time = T(1931, 10);
  assert.equal(PolishSecurity.viennaDue(c.Q), false, 'not after September');
  c.Q.time = T(1931, 7);
  assert.equal(PolishSecurity.viennaDue(c.Q), true);
  c.engine.goToScene('polish_event_lsi_vienna');
  assert.deepEqual(ids(c.engine), ['@dictatorship', '@fascism', '@silent']);
  assert.match(page(c.engine), /In July 1931 the Labour and Socialist International meets at its congress in Vienna\. .*locked up the deputies of the opposition in Brest/);
  c.S.actors.relations.pilsudski = 30;
  c.S.actors.pps.factions.lewica.dissent = 20;
  const before = lsi(c.S), pils = c.S.actors.relations.pilsudski, left = lewica(c.S);
  choose(c.engine, '@fascism');
  assert.equal(lsi(c.S), before + 10);
  assert.equal(c.S.actors.relations.pilsudski, pils - 5);
  assert.equal(lewica(c.S), left - 3);
  assert.match(page(c.engine), /The delegates of PPS call the rule of the camp fascism/);
  assert.equal(PolishSecurity.viennaDue(c.Q), false, 'once');
  for (const [choice, delta] of [['dictatorship', 5], ['silent', -3]]) {
    c.S.actors.lsi.vienna = null;
    const x = lsi(c.S), p = c.S.actors.relations.pilsudski;
    PolishSecurity.viennaChoose(c.Q, choice);
    assert.equal(lsi(c.S), x + delta, choice);
    assert.equal(c.S.actors.relations.pilsudski, p, choice + ' leaves the camp alone');
  }
  const o = ourCabinet('en');
  o.Q.time = T(1931, 7);
  assert.equal(PolishSecurity.viennaDue(o.Q), false, 'only while the camp governs');
});

test('2.07 (M2) the congress of Vienna in Polish', () => {
  const c = weakCamp('pl');
  c.S.actors.lsi.vienna = null;
  c.Q.time = T(1931, 7);
  c.engine.goToScene('polish_event_lsi_vienna');
  assert.match(page(c.engine), /W lipcu 1931 roku Socjalistyczna Międzynarodówka Robotnicza obraduje na kongresie w Wiedniu\./);
  assert.deepEqual(['@dictatorship', '@fascism', '@silent'].map(id => flat(choice(c.engine, id).title)),
    ['Nazywamy rządy sanacji dyktaturą', 'Nazywamy je faszyzmem', 'Unikamy odpowiedzi']);
  for (const id of ['@dictatorship', '@fascism', '@silent']) assert.match(flat(choice(c.engine, id).subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@silent');
  assert.match(page(c.engine), /Delegaci PPS unikają odpowiedzi\./);
});

test('2.07 (M3) the card „Międzynarodówka”: the dues cost a resource and the month, +8, and the card comes back a year later with one other contact', () => {
  const c = weakCamp('en');
  c.Q.time = T(1931, 2);
  assert.equal(PolishSecurity.lsiCardAvailable(c.Q), true);
  const first = PolishSecurity.lsiOffer(c.Q);
  assert.equal(first.length, 1, 'one contact a card');
  assert.deepEqual(PolishSecurity.lsiOffer(c.Q), first, 'the same offer while the card waits');
  for (const id of first) assert.ok(['austria_learn', 'britain', 'czech'].indexOf(id) >= 0, id + ' is possible in 1931');
  const before = lsi(c.S), cash = c.S.party_orgs.cash;
  PolishSecurity.lsiCardChoose(c.Q, 'dues');
  assert.equal(lsi(c.S), before + 8);
  assert.equal(c.S.party_orgs.cash, cash - 1);
  assert.equal(c.Q.month_actions, 1, 'the decision of the month');
  nextMonth(c.Q);
  assert.equal(PolishSecurity.lsiCardAvailable(c.Q), false, 'rests a year');
  c.Q.time = T(1932, 2);
  assert.equal(PolishSecurity.lsiCardAvailable(c.Q), true);
  offer(c, 'britain');
  c.S.unions.industry.reach = 50;
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  assert.equal(c.S.unions.industry.reach, 53);
  assert.deepEqual(c.S.actors.lsi.contacts.map(x => x.id), ['britain']);
  c.Q.time = T(1933, 3);
  nextMonth(c.Q);
  for (let i = 0; i < 5; i++) {
    c.S.actors.lsi.card.offer = null;
    c.S.actors.lsi.card.cycle += 1;
    assert.ok(PolishSecurity.lsiOffer(c.Q).indexOf('britain') < 0, 'a contact is never repeated');
  }
});

test('2.07 (M3) „Nie zajmujemy się tym teraz” costs nothing and no decision, the Centre is pleased (−2), and the card rests a year', () => {
  const c = weakCamp('en');
  c.Q.time = T(1931, 2);
  const before = lsi(c.S), cash = c.S.party_orgs.cash, ctr = centrum(c.S);
  PolishSecurity.lsiCardChoose(c.Q, 'none');
  assert.equal(lsi(c.S), before);
  assert.equal(c.S.party_orgs.cash, cash);
  assert.equal(c.Q.month_actions || 0, 0);
  assert.equal(centrum(c.S), Math.max(0, ctr - 2));
  assert.equal(c.S.actors.lsi.card.rest_until, c.Q.time + 12);
  c.S.party_orgs.cash = 0;
  c.Q.time = T(1932, 2);
  assert.match(PolishSecurity.lsiCardStatus(c.Q, 'dues').reason, /Needs 1 resources/);
  assert.equal(PolishSecurity.lsiCardStatus(c.Q, 'none').available, true);
});

test('2.07 (M3) the contacts: Austria, Scandinavia, Belgium, and each brings the International a little closer (+3)', () => {
  const c = weakCamp('en');
  c.Q.time = T(1934, 1);
  offer(c, 'austria_learn');
  const force = PolishParty.militiaForce(c.S).force, before = lsi(c.S), psl = c.S.actors.relations.psl_wyzwolenie;
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  assert.ok(Math.abs(PolishParty.militiaForce(c.S).force - force * 1.1) < 1e-9, 'the Milicja fights a tenth better');
  assert.equal(lsi(c.S), before + 3);
  nextMonth(c.Q);
  c.S.actors.lsi.card.rest_until = 0;
  c.S.actors.lsi.card.offer = null;
  offer(c, 'nordic');
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  assert.equal(c.S.actors.relations.psl_wyzwolenie, Math.min(100, psl + 5));
  nextMonth(c.Q);
  c.S.actors.lsi.card.rest_until = 0;
  offer(c, 'belgium');
  const cred = c.S.actors.pps.credibility;
  c.S.actors.pps.factions.centrum.dissent = 20;
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  assert.equal(c.S.actors.pps.credibility, Math.min(100, cred + 3));
  assert.equal(centrum(c.S), 18);
  // The dates: Belgium from I 1934, Scandinavia from 1933, the lesson of the Austrians until I 1934.
  c.S.actors.lsi.contacts = [];
  c.S.actors.lsi.card.cycle += 1;
  c.Q.time = T(1932, 6);
  for (let i = 0; i < 8; i++) {
    c.S.actors.lsi.card.offer = null;
    c.S.actors.lsi.card.cycle += 1;
    const early = PolishSecurity.lsiOffer(c.Q);
    assert.ok(early.indexOf('nordic') < 0 && early.indexOf('belgium') < 0 && early.indexOf('germany') < 0);
  }
});

test('2.07 (M3, the user’s note) the Austrian refugees only from II 1934 and only while PPS sits in the cabinet: +50 to the Milicja, the right +2', () => {
  const c = weakCamp('en');
  c.Q.time = T(1934, 3);
  for (let i = 0; i < 6; i++) {
    c.S.actors.lsi.card.offer = null;
    c.S.actors.lsi.card.cycle += 1;
    const ids = PolishSecurity.lsiOffer(c.Q);
    assert.ok(ids.indexOf('austria_refugees') < 0 && ids.indexOf('austria_learn') < 0, 'not in opposition, and the lesson is over');
  }
  const o = ourCabinet('en');
  o.Q.time = T(1934, 3);
  offer(o, 'austria_refugees');
  const strength = o.S.militia.strength, agitation = PolishPolitics.rightState(o.S).mobilisation;
  PolishSecurity.lsiCardChoose(o.Q, 'c1');
  assert.equal(o.S.militia.strength, strength + 50);
  assert.equal(PolishPolitics.rightState(o.S).mobilisation, Math.min(100, agitation + 2), 'the right protests');
});

test('2.07 (M3) the shelter in Czechoslovakia: the emigration after the Brest verdict costs no credibility', () => {
  const c = weakCamp('en');
  c.Q.time = T(1933, 2);
  offer(c, 'czech');
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  c.Q.time = T(1933, 10);
  nextMonth(c.Q); c.Q.time = T(1933, 10);
  assert.equal(PolishSecurity.brestTrialDue(c.Q), true);
  c.engine.goToScene('polish_event_brest_trial');
  assert.match(flat(choice(c.engine, '@emigration').subtitle), /The Czechoslovak socialists take our people in/);
  const cred = c.S.actors.pps.credibility;
  choose(c.engine, '@emigration');
  assert.equal(c.S.actors.pps.credibility, cred);
  assert.match(page(c.engine), /Our leaders leave for Czechoslovakia/);
  const d = weakCamp('en');
  d.Q.time = T(1933, 10);
  d.engine.goToScene('polish_event_brest_trial');
  assert.match(flat(choice(d.engine, '@emigration').subtitle), /our credibility falls \(−2\)/);
  const cred2 = d.S.actors.pps.credibility;
  choose(d.engine, '@emigration');
  assert.equal(d.S.actors.pps.credibility, cred2 - 2, 'without the shelter as before');
  d.Q.time = T(1933, 11);
  d.S.actors.lsi.card.offer = null;
  d.S.actors.lsi.card.cycle += 1;
  assert.ok(PolishSecurity.lsiOffer(d.Q).indexOf('czech') < 0, 'not after the verdict');
});

test('2.07 (M3) the German socialists in exile: fewer people leave a broken Milicja or the party after a lost revolution', () => {
  const c = weakCamp('en');
  assert.equal(PolishSecurity.softerKeep(c.S, 2 / 3), 2 / 3);
  c.Q.time = T(1933, 6);
  offer(c, 'germany');
  PolishSecurity.lsiCardChoose(c.Q, 'c1');
  assert.ok(Math.abs(PolishSecurity.softerKeep(c.S, 2 / 3) - 0.75) < 1e-9, 'a quarter leaves instead of a third');
  assert.ok(Math.abs(PolishSecurity.softerKeep(c.S, 0.3) - 0.475) < 1e-9);
});

test('2.07 (M4A) the condemnation of the Soviet model (+5 once), the money from Moscow in the press (−5) and the revolution with the communists (−20)', () => {
  const c = weakCamp('en');
  c.S.actors.lsi.ussr_bonus = false;
  const x = lsi(c.S);
  PolishSecurity.lsiSettle(c.Q, c.Q.time);
  assert.equal(lsi(c.S), x, 'no condemnation');
  c.S.actors.pps.strategy.ussr_stance = 'critical';
  PolishSecurity.lsiSettle(c.Q, c.Q.time);
  PolishSecurity.lsiSettle(c.Q, c.Q.time);
  assert.equal(lsi(c.S), x + 5, 'once');
  // The press finds out about the money.
  c.S.actors.pps.strategy.ussr_stance = 'none';
  c.S.chapter_three.moscow = {accepted: [{n: 1, t: c.Q.time - 3}], refused: [], pending: null, training: null,
    leaks: [{source: 'offer1', t: c.Q.time - 3, level: 'small', leaked: true, due_at: c.Q.time, answer: null, key: 'press:offer1'}]};
  c.S.politics.due = c.S.politics.due || {};
  c.S.politics.due.polish_event_moscow_press = 'press:offer1';
  assert.equal(PolishSecurity.moscowPressDue(c.Q), true);
  const y = lsi(c.S);
  PolishSecurity.moscowPressChoose(c.Q, 'deny');
  assert.equal(lsi(c.S), y - 5);
  assert.equal(PolishSecurity.LSI.revolution, -20);
  assert.equal(PolishSecurity.LSI.kpp_units, -10);
});

test('2.07 the card „Międzynarodówka” in Polish: the titles and the „Koszt” lines', () => {
  const c = weakCamp('pl');
  c.Q.time = T(1934, 1);
  offer(c, 'nordic');
  c.engine.goToScene('polish_party_international');
  assert.match(page(c.engine), /Socjalistyczna Międzynarodówka Robotnicza łączy partie socjalistyczne Europy\./);
  assert.deepEqual(ids(c.engine), ['@dues', '@c1', '@none', '@easy_discard'].filter(id => ids(c.engine).indexOf(id) >= 0));
  assert.deepEqual(['@dues', '@c1', '@none'].map(id => flat(choice(c.engine, id).title)),
    ['Płacimy składki i wysyłamy delegatów', 'Uczymy się od skandynawskich socjaldemokratów porozumienia z partiami chłopskimi', 'Nie zajmujemy się tym teraz']);
  assert.match(flat(choice(c.engine, '@dues').subtitle), /^Koszt: 1 jednostka środków i decyzja miesiąca\. /);
  assert.match(flat(choice(c.engine, '@c1').subtitle), /^Koszt: 1 jednostka środków i decyzja miesiąca\. W 1933 roku socjaldemokraci w Danii i Szwecji/);
  assert.match(flat(choice(c.engine, '@none').subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@c1');
  assert.match(page(c.engine), /Proponujemy ludowcom wspólny program przeciw kryzysowi na wzór skandynawski/);
});

test('2.07 the new wording of the Belgian and Czechoslovak contacts', () => {
  const c = weakCamp('pl');
  c.Q.time = T(1933, 2);
  offer(c, 'czech');
  c.engine.goToScene('polish_party_international');
  assert.equal(flat(choice(c.engine, '@c1').title), 'Uzgadniamy z socjalistami czechosłowackimi wzajemną pomoc w wypadku prześladowań politycznych');
  choose(c.engine, '@c1');
  assert.match(page(c.engine), /w razie prześladowań pomożemy sobie nawzajem/);
  c.Q.time = T(1934, 3);
  nextMonth(c.Q);
  offer(c, 'belgium');
  c.engine.goToScene('polish_party_international');
  assert.equal(flat(choice(c.engine, '@c1').title), 'Belgijscy socjaliści doradzają w formułowaniu planu przeciw kryzysowi');
});

test('2.07 (the user’s note) the International debates the united front in XI 1934: for, against or abstain', () => {
  const c = weakCamp('en');
  c.Q.time = T(1934, 10);
  assert.equal(PolishSecurity.frontDue(c.Q), false, 'not before November 1934');
  c.Q.time = T(1934, 11);
  assert.equal(PolishSecurity.frontDue(c.Q), true);
  c.engine.goToScene('polish_event_lsi_front');
  assert.deepEqual(ids(c.engine), ['@for', '@against', '@abstain']);
  assert.match(page(c.engine), /In November 1934 the bodies of the Labour and Socialist International debate the united front/);
  c.S.actors.relations.kpp = 40;
  c.S.actors.pps.factions.lewica.dissent = 20;
  c.S.actors.pps.factions.centrum.dissent = 20;
  const x = lsi(c.S);
  choose(c.engine, '@for');
  assert.equal(c.S.actors.relations.kpp, 45);
  assert.equal(lewica(c.S), 17);
  assert.equal(centrum(c.S), 23);
  assert.equal(lsi(c.S), x, 'the vote itself does not change the relations with the International');
  assert.match(page(c.engine), /each party will decide for itself on a common front with the communists/);
  assert.equal(PolishSecurity.frontDue(c.Q), false, 'once');
  for (const [choice, kpp, left, ctr] of [['against', 40, 23, 17], ['abstain', 45, 20, 20]]) {
    c.S.actors.lsi.front = null;
    c.S.actors.relations.kpp = 45;
    c.S.actors.pps.factions.lewica.dissent = 20;
    c.S.actors.pps.factions.centrum.dissent = 20;
    PolishSecurity.frontChoose(c.Q, choice);
    assert.deepEqual([c.S.actors.relations.kpp, lewica(c.S), centrum(c.S)], [kpp, left, ctr], choice);
  }
  c.Q.time = T(1935, 2);
  c.S.actors.lsi.front = null;
  assert.equal(PolishSecurity.frontDue(c.Q), false, 'not after January 1935');
});

test('2.07 (the user’s note) from XI 1934 the dealings with the communists no longer change the relations with the International', () => {
  const c = weakCamp('en');
  c.Q.time = T(1934, 10);
  const x = lsi(c.S);
  PolishSecurity.lsiCommunist(c.Q, PolishSecurity.LSI.revolution, 'test');
  assert.equal(lsi(c.S), x - 20, 'before the debate');
  c.Q.time = T(1934, 11);
  PolishSecurity.lsiCommunist(c.Q, PolishSecurity.LSI.revolution, 'test');
  PolishSecurity.lsiCommunist(c.Q, PolishSecurity.LSI.moscow_press, 'test');
  assert.equal(lsi(c.S), x - 20, 'after it, also without the card');
  assert.equal(PolishSecurity.lsiChange(c.Q, 3, 'contact'), x - 17, 'the other changes still count');
});

test('2.07 the debate on the united front in Polish', () => {
  const c = weakCamp('pl');
  c.Q.time = T(1934, 11);
  c.engine.goToScene('polish_event_lsi_front');
  assert.match(page(c.engine), /W listopadzie 1934 roku władze Socjalistycznej Międzynarodówki Robotniczej debatują o jednolitym froncie z komunistami\./);
  assert.deepEqual(['@for', '@against', '@abstain'].map(id => flat(choice(c.engine, id).title)), ['Jesteśmy za', 'Sprzeciwiamy się', 'Wstrzymujemy się od głosu']);
  for (const id of ['@for', '@against', '@abstain']) assert.match(flat(choice(c.engine, id).subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@abstain');
  assert.match(page(c.engine), /Delegaci PPS wstrzymują się od głosu\. .*Od teraz nasza współpraca z komunistami nie psuje stosunków z socjalistami Europy\./);
});
