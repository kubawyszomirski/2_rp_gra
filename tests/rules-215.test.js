'use strict';

// Z — 2.15 (the user's answers of 27 XII 2026 on the plan of stage 8, part 2): the alliances of the opposition in chapter IV.
// „Opozycja wobec OZN” (O1A with the user's words; 3A: too radical means the characteristic Radicalism; 4A: then only the ludowcy propose the
// demonstration; 5A: joining it ends our support for the sanacja from outside), the union of NPR and the Christian Democrats into the
// Stronnictwo Pracy in X 1937 (S1A) with the Democratic Clubs on the month page, „Z kim idziemy?” under the sanacja and „Wspólna obrona
// konstytucji” only under the right that governs in an authoritarian way, with softer conditions (K1A, K2A and the answers 1 and 2), and the
// effects of an alliance: the peasant strike (Z1A), the boycott of 1938, the joint list, the Rząd Obrony Narodowej (R1A) and the end of the bloc.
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
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const titles = engine => (engine.getCurrentChoices() || []).map(c => flat(c.title));
const subs = engine => (engine.getCurrentChoices() || []).map(c => flat(c.subtitle));
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
let saved = null;
const opened = (lang = 'en') => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER4_START;
  }
  const engine = dendry.restoreState(saved, lang), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  return {engine, Q, S: Q.S};
};
// The month after the card „Obóz Zjednoczenia Narodowego” of II 1937, the sanacja governing and PPS in opposition.
const afterOzn = (lang = 'pl') => {
  const o = opened(lang);
  o.S.chapter_four.cards = Object.assign({}, o.S.chapter_four.cards, {ozn: {t: T(1937, 2), member: false, outcome: null, chance: null, seats: 0}});
  o.Q.time = T(1937, 3);
  o.S.party_orgs.cash = 6;
  return o;
};
const radical = S => { PolishRules.profileRead(S).adopted.push({id: 'radicalism', since: 0}); };
// The National Government of the right after a victorious coup (an authoritarian right).
const nationalGovernment = S => Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd'], supporter_ids: [], sanacja: false, pps_mode: 'opposition',
  status: 'active', imposed: 'national_coup'});
const allCost = engine => assert.ok(subs(engine).every(s => /^Koszt: /.test(s)), subs(engine).join(' | '));
const noTrace = text => assert.doesNotMatch(text, /Nie teraz|\bobóz sanacyjn|undefined|NaN/);
const people = S => ['psl_piast', 'psl_wyzwolenie'];
const setPeople = (S, v) => { for (const id of people(S)) S.actors.relations[id] = v; };
// An alliance made on the card of IV 1937 under the sanacja.
function allied(choice, lang = 'pl') {
  const o = afterOzn(lang), {engine, Q} = o;
  engine.goToScene('polish_event_c4_protest');
  choose(engine, '@join');
  Q.time = T(1937, 4);
  engine.goToScene('polish_event_c4_allies');
  choose(engine, '@' + choice);
  return o;
}

test('2.15 „Opozycja wobec OZN”: the month after the OZN card, with the user’s words and two options', () => {
  const {engine, Q, S} = afterOzn();
  Q.time = T(1937, 2);
  assert.equal(PolishSecurity.protestDue(Q), false, 'not in the month of the OZN card');
  Q.time = T(1937, 3);
  assert.equal(PolishSecurity.protestDue(Q), true);
  engine.goToScene('polish_event_c4_protest');
  const text = page(engine);
  assert.match(text, /^Opozycja wobec OZN\nOgłoszono deklarację Obozu Zjednoczenia Narodowego, która stawia w centrum obronność kraju i armię oraz podkreśla związek narodu polskiego z Kościołem katolickim\. /);
  assert.match(text, /oraz politycy NPR i chadecji związani z centrowym opozycyjnym stronnictwem Frontu Morges proponują nam wspólną manifestację przeciw OZN\.\n$/);
  assert.deepEqual(titles(engine), ['Zgadzamy się', 'Nie przystępujemy do manifestacji']);
  allCost(engine);
  assert.match(subs(engine)[0], /^Koszt: 1 jednostka środków\. Ludowcy \(\+5\) oraz NPR i chadecja \(\+5\) są nam bliżsi, a stosunki z sanacją się pogarszają \(−5\)\. Niezadowolenie Centrum PPS spada \(−2\)/);
  assert.equal(subs(engine)[1], 'Koszt: 0 jednostek środków. Stosunki z sanacją się poprawiają (+3), a niezadowolenie Lewicy PPS wzrasta (+3).');
  noTrace(text + subs(engine).join(' '));
  const before = Object.assign({}, S.actors.relations), cash = S.party_orgs.cash, centre = S.actors.pps.factions.centrum.dissent;
  choose(engine, '@join');
  assert.equal(S.party_orgs.cash, cash - 1);
  assert.equal(S.actors.relations.npr, Math.min(100, before.npr + 5));
  assert.equal(S.actors.relations.pschd, Math.min(100, before.pschd + 5));
  assert.equal(S.actors.relations.bbwr, Math.max(0, before.bbwr - 5));
  assert.ok(S.actors.pps.factions.centrum.dissent <= Math.max(0, centre));
  assert.equal(S.chapter_four.cards.protest.morges, true);
  assert.match(page(engine), /PPS, ludowcy i politycy związani z Frontem Morges wychodzą razem na ulice przeciw OZN\./);
  assert.equal(PolishSecurity.protestDue(Q), false, 'once');
});

test('2.15 „Opozycja wobec OZN”: not while PPS has ministers, nor without the sanacja; staying out pleases the sanacja and angers the Left', () => {
  let o = afterOzn();
  o.S.cabinet.pps_mode = 'member';
  assert.equal(PolishSecurity.protestDue(o.Q), false, 'PPS in the cabinet');
  o = afterOzn();
  delete o.S.chapter_four.cards.ozn;
  assert.equal(PolishSecurity.protestDue(o.Q), false, 'without the OZN card');
  o = afterOzn();
  const {engine, S} = o, bbwr = S.actors.relations.bbwr, left = S.actors.pps.factions.lewica.dissent;
  engine.goToScene('polish_event_c4_protest');
  choose(engine, '@stay');
  assert.equal(S.actors.relations.bbwr, bbwr + 3);
  assert.equal(S.actors.pps.factions.lewica.dissent, left + 3);
  assert.equal(S.chapter_four.cards.protest.morges, false);
});

test('2.15 „Opozycja wobec OZN” with a radical PPS backing the sanacja from outside: only the ludowcy, and the support ends (4A, 5A)', () => {
  const {engine, S} = afterOzn();
  radical(S);
  Object.assign(S.cabinet, {pps_mode: 'external_support', supporter_ids: ['pps']});
  engine.goToScene('polish_event_c4_protest');
  assert.match(page(engine), /proponuje nam wspólną manifestację przeciw OZN, ale politycy NPR i chadecji związani z centrowym opozycyjnym stronnictwem Frontu Morges nie chcą występować razem z tak radykalną partią jak PPS\./);
  assert.match(subs(engine)[0], /^Koszt: 1 jednostka środków\. Przestajemy popierać rząd sanacji\. Ludowcy są nam bliżsi \(\+5\), a stosunki z sanacją się pogarszają \(−5\)\./);
  const npr = S.actors.relations.npr;
  choose(engine, '@join');
  assert.equal(S.actors.relations.npr, npr, 'the centre takes no part');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.equal(S.chapter_four.cards.protest.morges, false);
  assert.match(page(engine), /PPS przestaje popierać rząd sanacji\. PPS i ludowcy wychodzą razem na ulice przeciw OZN\./);
});

test('2.15 „Z kim idziemy?”: after the demonstration, in IV–VI 1937, with the user’s description and three options', () => {
  const {engine, Q, S} = afterOzn();
  assert.equal(PolishSecurity.alliesDue(Q), false, 'not before IV 1937');
  engine.goToScene('polish_event_c4_protest');
  choose(engine, '@join');
  Q.time = T(1937, 4);
  assert.equal(PolishSecurity.alliesDue(Q), true);
  engine.goToScene('polish_event_c4_allies');
  assert.equal(page(engine), 'Z kim idziemy?\nPo powstaniu OZN stronnictwa opozycji szukają sojuszników. Ludowcy proponują nam sojusz robotników i chłopów, a politycy ' +
    'związani z Frontem Morges chcą szerszego bloku wszystkich stronnictw demokratycznych.\n');
  assert.deepEqual(titles(engine), ['Zawieramy sojusz z ludowcami', 'Tworzymy szeroki blok demokratyczny z ludowcami i Frontem Morges', 'Idziemy własną drogą']);
  allCost(engine);
  assert.match(subs(engine)[1], /ludowcy \(\+5\) oraz NPR i chadecja \(\+10\) są nam bliżsi, a rząd jest nam bardziej wrogi \(−5\)\. Niezadowolenie Centrum PPS spada \(−4\), a Lewicy wzrasta \(\+3\)\.$/);
  assert.equal(subs(engine)[2], 'Koszt: 0 jednostek środków. Zachowujemy wolną rękę w strajkach i wyborach, a stosunki z rządem się poprawiają (+2).');
  noTrace(page(engine) + subs(engine).join(' '));
  choose(engine, '@bloc');
  assert.deepEqual(S.chapter_four.alliance.centre, ['npr', 'pschd']);
  assert.equal(PolishSecurity.allianceKind(S), 'bloc');
  assert.equal(PolishSecurity.alliesDue(Q), false, 'once');
  Q.time = T(1937, 7);
  const o = afterOzn();
  o.Q.time = T(1937, 7);
  assert.equal(PolishSecurity.alliesDue(o.Q), false, 'not after VI 1937');
});

test('2.15 „Z kim idziemy?”: the conditions of the alliances (K1A) and the softer ones under an authoritarian right (K2A)', () => {
  const o = afterOzn(), {Q, S} = o;
  Q.time = T(1937, 4);
  S.chapter_four.cards.protest = {choice: 'stay', t: T(1937, 3), morges: false};
  setPeople(S, 39);
  assert.match(PolishSecurity.alliesStatus(Q, 'peasants').reason, /Wymaga stosunków co najmniej 40 z ludowcami/);
  setPeople(S, 45);
  S.actors.relations.npr = S.actors.relations.pschd = 29;
  assert.equal(PolishSecurity.alliesStatus(Q, 'peasants').available, true);
  assert.match(PolishSecurity.alliesStatus(Q, 'bloc').reason, /Wymaga stosunków co najmniej 30 z NPR albo z chadecją/);
  S.chapter_four.cards.protest = {choice: 'join', t: T(1937, 3), morges: true};
  assert.equal(PolishSecurity.alliesStatus(Q, 'bloc').available, true, 'the joint demonstration is enough');
  S.chapter_four.cards.protest = {choice: 'stay', t: T(1937, 3), morges: false};
  // The pact of non-aggression greys only the bloc, the front both alliances.
  S.chapter_four.cards.front = {choice: 'pact', t: T(1935, 9)};
  S.actors.relations.npr = 40;
  assert.match(PolishSecurity.alliesStatus(Q, 'bloc').reason, /pakt o nieagresji z KPP/);
  assert.equal(PolishSecurity.alliesStatus(Q, 'peasants').available, true);
  S.actors.communist_cooperation.active_agreement = {id: 'front_test', front: true};
  assert.match(PolishSecurity.alliesStatus(Q, 'peasants').reason, /front z komunistami/);
  assert.match(PolishSecurity.alliesStatus(Q, 'bloc').reason, /front z komunistami/);
  S.actors.communist_cooperation.active_agreement = null;
  delete S.chapter_four.cards.front;
  radical(S);
  assert.match(PolishSecurity.alliesStatus(Q, 'bloc').reason, /Politycy Frontu Morges uważają PPS za zbyt radykalną/);
  // An ordinary right gets no card; an authoritarian right gets its own, with the thresholds 30 and 20.
  const r = opened('pl');
  r.Q.time = T(1937, 4);
  Object.assign(r.S.cabinet, {party: 'zln', partner_ids: ['zln', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active'});
  assert.equal(PolishSecurity.alliesRegime(r.S), null, 'a right without authoritarian measures');
  r.S.chapter_three.right_precedents = [{id: 'summary_courts', t: T(1933, 1), democracy: -2}];
  assert.equal(PolishSecurity.alliesRegime(r.S), 'right');
  assert.match(PolishSecurity.alliesStatus(r.Q, 'peasants').reason, /Ludowcy zasiadają w rządzie albo go popierają/);
  nationalGovernment(r.S);
  setPeople(r.S, 31);
  r.S.actors.relations.npr = 21;
  assert.equal(PolishSecurity.alliesStatus(r.Q, 'peasants').available, true);
  assert.equal(PolishSecurity.alliesStatus(r.Q, 'bloc').available, true);
  r.S.actors.relations.npr = 19;
  assert.match(PolishSecurity.alliesStatus(r.Q, 'bloc').reason, /Wymaga stosunków co najmniej 20 z NPR albo z chadecją/);
});

test('2.15 „Wspólna obrona konstytucji”: the card of the authoritarian right and its bloc without the parties of the cabinet', () => {
  const {engine, Q, S} = opened('pl');
  Q.time = T(1937, 4);
  nationalGovernment(S);
  setPeople(S, 50);
  S.actors.relations.npr = 40;
  assert.equal(PolishSecurity.alliesDue(Q), true);
  engine.goToScene('polish_event_c4_defence');
  assert.equal(page(engine), 'Wspólna obrona konstytucji\nRząd coraz mocniej ogranicza prawa opozycji i mniejszości narodowych. Ludowcy proponują nam sojusz ' +
    'robotników i chłopów, a stronnictwa centrum chcą szerokiego bloku w obronie konstytucji.\n');
  assert.deepEqual(titles(engine), ['Zawieramy sojusz z ludowcami', 'Tworzymy blok obrony konstytucji z ludowcami i centrum', 'Idziemy własną drogą']);
  allCost(engine);
  assert.doesNotMatch(subs(engine)[0], /piłsudczyków/, 'no Piłsudczycy against an alliance not aimed at the sanacja');
  choose(engine, '@bloc');
  assert.deepEqual(S.chapter_four.alliance.centre, ['npr'], 'the Christian Democrats sit in the National Government');
  assert.match(page(engine), /PPS, ludowcy i NPR tworzą blok obrony konstytucji\./);
});

test('2.15 an alliance ends the support of PPS for the sanacja from outside, and the options say so', () => {
  const {engine, Q, S} = afterOzn();
  Q.time = T(1937, 4);
  S.chapter_four.cards.protest = {choice: 'stay', t: T(1937, 3), morges: false};
  Object.assign(S.cabinet, {pps_mode: 'external_support', supporter_ids: ['pps'], president_pact: 'outside'});
  engine.goToScene('polish_event_c4_allies');
  assert.match(subs(engine)[0], /^Koszt: 0 jednostek środków\. Przestajemy popierać rząd sanacji\. /);
  assert.match(subs(engine)[1], /^Koszt: 0 jednostek środków\. Przestajemy popierać rząd sanacji\. /);
  assert.doesNotMatch(subs(engine)[2], /Przestajemy/);
  choose(engine, '@peasants');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.equal(S.cabinet.president_pact, null);
  assert.match(page(engine), /PPS przestaje popierać rząd sanacji\. PPS i ludowcy zawierają sojusz robotników i chłopów\./);
});

test('2.15 the Stronnictwo Pracy in X 1937: one relation, one club and one list, with the Democratic Club on the month page (S1A)', () => {
  const {Q, S} = allied('bloc');
  Q.time = T(1937, 9);
  PolishSecurity.allianceMonth(Q, T(1937, 10));
  assert.equal(PolishSecurity.labourFormed(S), true);
  assert.equal(PolishGovernment.spUnited(S), true);
  assert.equal(S.actors.relations.npr, S.actors.relations.pschd);
  const notices = S.chapter_three.notices.slice(-1)[0].text[1];
  assert.equal(notices, 'NPR, chadecja i hallerczycy łączą się w Stronnictwo Pracy. W Warszawie powstaje pierwszy Klub Demokratyczny. Klub przystępuje do bloku demokratycznego.');
  Q.time = T(1937, 10);
  const value = S.actors.relations.npr;
  PolishGovernment.changeRelation(Q, 'pschd', 4, 'test:sp');
  assert.equal(S.actors.relations.npr, value + 4);
  assert.equal(S.actors.relations.pschd, value + 4);
  assert.deepEqual(PolishGovernment.spSplit(S, ['pps', 'npr']), true);
  assert.equal(PolishGovernment.plainParties(['pps', 'npr', 'pschd']), 'PPS i Stronnictwo Pracy');
  const lists = PolishSecurity.labourAlliances(S, 'e1', []);
  assert.deepEqual(lists.map(l => [l.name_pl, l.members, l.merged]), [['Stronnictwo Pracy', ['npr', 'pschd'], true]]);
  // The Stronnictwo Demokratyczne in IV 1939.
  PolishSecurity.allianceMonth(Q, T(1939, 4));
  assert.equal(S.chapter_three.notices.slice(-1)[0].text[1], 'Kluby Demokratyczne tworzą Stronnictwo Demokratyczne.');
});

test('2.15 no union while NPR or the Christian Democrats back the cabinet, and no Democratic Club without the sanacja', () => {
  const {Q, S} = opened('pl');
  nationalGovernment(S);
  const n = (S.chapter_three.notices || []).length;
  assert.equal(PolishSecurity.allianceMonth(Q, T(1937, 10)), null);
  assert.equal(PolishSecurity.labourFormed(S), false);
  assert.equal((S.chapter_three.notices || []).length, n, 'the month page says nothing');
});

test('2.15 the peasant strike of 1937: an alliance makes the strike cheaper, and staying aside ends it (Z1A)', () => {
  const {engine, Q, S} = allied('peasants');
  setPeople(S, 45);
  Q.time = T(1937, 8);
  assert.equal(PolishSecurity.peasants4Due(Q), true);
  engine.goToScene('polish_event_c4_peasants');
  assert.match(subs(engine)[0], /^Koszt: 1 jednostka środków\. Jako sojusznicy ludowców płacimy mniej, a strajk ma większe szanse\. /);
  assert.match(subs(engine)[1], /^Koszt: 0 jednostek środków\. Sojusz z ludowcami się kończy, bo zostawiliśmy ich samych \(−10\)/);
  const b = allied('bloc');
  setPeople(b.S, 45);
  b.Q.time = T(1937, 8);
  b.engine.goToScene('polish_event_c4_peasants');
  assert.match(subs(b.engine)[1], /^Koszt: 0 jednostek środków\. Blok demokratyczny się rozpada, bo zostawiliśmy ludowców samych \(−10\)/);
  const before = S.actors.relations.psl_piast;
  choose(engine, '@aside');
  assert.equal(S.actors.relations.psl_piast, before - 10);
  assert.equal(PolishSecurity.allianceKind(S), null);
  assert.equal(S.chapter_four.alliance.ended.cause, 'peasant_strike');
});

test('2.15 the boycott of 1938 together with our allies lowers the turnout by 2 or 4 more points', () => {
  const base = opened('pl');
  const alone = PolishSecurity.law38Turnout(base.S, 'boycott');
  const p = allied('peasants'), b = allied('bloc');
  assert.equal(Math.round(1000 * (alone - PolishSecurity.law38Turnout(p.S, 'boycott'))), 20);
  assert.equal(Math.round(1000 * (alone - PolishSecurity.law38Turnout(b.S, 'boycott'))), 40);
  assert.equal(PolishSecurity.law38Turnout(b.S, 'run'), PolishSecurity.law38Turnout(base.S, 'run'), 'standing changes nothing');
});

test('2.15 under any other electoral law PPS and its allies stand on one joint list, formed by itself', () => {
  const {S} = allied('bloc'), parties = ['kpp', 'pps', 'npr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'zln', 'minorities_bloc', 'other', 'bbwr'];
  S.parliament.next_election = {id: 'e1938', law: null};
  const alliances = [];
  const list = PolishSecurity.allianceList(S, 'e1938', alliances, parties);
  assert.deepEqual([list.name_pl, list.members.slice().sort()], ['Blok demokratyczny', ['npr', 'pps', 'pschd', 'psl_piast', 'psl_wyzwolenie']]);
  assert.equal(alliances.length, 1);
  assert.deepEqual(PolishSecurity.peasantsAlliances(S, 'e1938', alliances), [], 'no separate lists of the allies');
  // Under the law of the sanacja the lists are closed.
  S.parliament.next_election = {id: 'e1938', law: 'sanacja'};
  assert.equal(PolishSecurity.allianceList(S, 'e1938', [], parties), null);
  const p = allied('peasants');
  p.S.parliament.next_election = {id: 'e1938', law: null};
  const own = [{id: 'x', name: 'X', members: ['pps', 'npr']}];
  PolishSecurity.allianceList(p.S, 'e1938', own, parties);
  assert.deepEqual(own[0].members, ['pps', 'npr', 'psl_piast', 'psl_wyzwolenie']);
  assert.match(own[0].name_pl, /^PPS i (Stronnictwo Ludowe|ludowcy|PSL „Piast”)$/);
});

test('2.15 the Rząd Obrony Narodowej with the democratic bloc: invited with relations that are not hostile, the allies enter with us (R1A)', () => {
  const {engine, Q, S} = allied('bloc');
  Q.time = T(1939, 3);
  S.actors.relations.bbwr = 25;
  assert.equal(PolishSecurity.rodInvited(S), true);
  engine.goToScene('polish_event_c4_rod');
  assert.match(subs(engine)[0], /Razem z nami wchodzą ludowcy, którzy obejmują ministerstwo rolnictwa, i (NPR i chadecja, które dostają|Stronnictwo Pracy, które dostaje) jeden z resortów fachowców\.$/);
  choose(engine, '@appeal');
  assert.equal(S.cabinet.pps_mode, 'member');
  assert.ok(['psl_piast', 'psl_wyzwolenie'].indexOf(S.cabinet.portfolios.agriculture) >= 0);
  assert.ok(Object.values(S.cabinet.portfolios).some(v => v === 'npr' || v === 'pschd'));
  assert.ok(['interior', 'reichswehr', 'foreign'].every(k => S.cabinet.portfolios[k] === 'expert'), 'the sanacja keeps the Interior, Military and Foreign Affairs');
  assert.ok(['npr', 'pschd'].indexOf(S.cabinet.portfolios.finance) >= 0, 'the first free portfolio of the offer');
  assert.equal(PolishSecurity.rodPickStatus(Q, 'agriculture').available, false);
  choose(engine, '@pf_education');
  assert.match(page(engine), /Razem z nami do rządu wchodzą /);
  // Without the bloc the sanacja still needs good relations or a low turnout.
  const o = allied('peasants');
  o.Q.time = T(1939, 3);
  o.S.actors.relations.bbwr = 25;
  assert.equal(PolishSecurity.rodInvited(o.S), false);
});

test('2.16 the Rząd Obrony Narodowej with the democratic bloc: the sanacja invites us down to a relation of 12 („Obniż próg”, then 5 and 10 were too low)', () => {
  const b = allied('bloc');
  b.Q.time = T(1939, 3);
  b.S.actors.relations.bbwr = 14;
  assert.equal(PolishSecurity.rodInvited(b.S), true, 'a bloc after the solidarity strike without the demonstration and the front');
  b.S.actors.relations.bbwr = 11;
  assert.equal(PolishSecurity.rodInvited(b.S), false);
  const p = allied('peasants');
  p.Q.time = T(1939, 3);
  p.S.actors.relations.bbwr = 15;
  assert.equal(PolishSecurity.rodInvited(p.S), false, 'the alliance with the ludowcy alone keeps the old conditions');
  // Under the right the bloc keeps the general floor of 20.
  const r = opened('pl');
  r.Q.time = T(1939, 3);
  nationalGovernment(r.S);
  r.S.chapter_four.alliance = {kind: 'bloc', t: T(1937, 4), regime: 'right', people: ['psl_piast', 'psl_wyzwolenie'], centre: ['npr'], ended: null};
  r.S.actors.relations.zln = 15;
  assert.equal(PolishSecurity.rodInvited(r.S), false);
  r.S.actors.relations.zln = 20;
  assert.equal(PolishSecurity.rodInvited(r.S), true);
});

test('2.15 a front with the communists or a czyn rewolucyjny breaks the bloc (6)', () => {
  let o = allied('bloc');
  o.S.actors.communist_cooperation.active_agreement = {id: 'front_test', front: true};
  PolishSecurity.allianceMonth(o.Q, T(1937, 6));
  assert.equal(PolishSecurity.allianceKind(o.S), null);
  assert.equal(o.S.chapter_three.notices.slice(-1)[0].text[1], 'Blok demokratyczny się rozpada: ludowcy i stronnictwa centrum nie chcą iść razem z partią, która porozumiała się z komunistami.');
  o = allied('bloc');
  o.S.chapter_three.revolution = {status: 'war', t: T(1937, 6), started_at: T(1937, 6)};
  PolishSecurity.allianceMonth(o.Q, T(1937, 7));
  assert.equal(o.S.chapter_four.alliance.ended.cause, 'czyn');
  // The alliance with the ludowcy alone is not broken by the front.
  o = allied('peasants');
  o.S.actors.communist_cooperation.active_agreement = {id: 'front_test', front: true};
  PolishSecurity.allianceMonth(o.Q, T(1937, 6));
  assert.equal(PolishSecurity.allianceKind(o.S), 'peasants');
});

test('2.15 the State tab shows the Stronnictwo Pracy as one club', () => {
  const {engine, Q, S} = allied('bloc');
  PolishSecurity.allianceMonth(Q, T(1937, 10));
  engine.goToScene('polish_opening_state');
  assert.equal(Q.pl_sp, 1);
  assert.equal(Q.pl_sp_seats, Q.npr_seats + Q.pschd_seats);
  const rows = Q.sejm_club_rows.map(r => r.id);
  assert.ok(rows.indexOf('npr') < 0 && rows.indexOf('pschd') < 0);
  if (Q.pl_sp_seats > 0) assert.ok(rows.indexOf('sp') >= 0);
});
