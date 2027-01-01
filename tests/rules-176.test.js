'use strict';

// Z — 1.76 (the user's notes and decision 5A of 10 XII 2026): the amendment of 1926 says what its three changes mean (1); the reappointed
// cabinet is an open breach of the Constitution (2); a plainer card of our organisations and the camp (3); the card of unity speaks of one
// faction at a time (4); the card „Stosunek do rządów Piłsudskiego” has three options, and joining a cabinet of the camp means choosing two
// of six portfolios, also on the card of the cabinet at the start of chapter II (5A); the hemicycle of the top bar shows the clubs of the
// Sejm, and the results of an election show each party of a joint list under it (6).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const norm = text => text.replace(/\s+/g, ' ').trim();
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: norm(flat(c.title)), subtitle: norm(flat(c.subtitle)), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => {
  const i = (engine.getCurrentChoices() || []).findIndex(c => c.id === id);
  assert.ok(i >= 0, 'no choice ' + id + ' among ' + choices(engine).map(c => c.id).join(', '));
  engine.choose(i);
};
const page = engine => norm(flat(engine.ui.paragraphs));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
function snapshot() {
  const sandbox = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sandbox);
  return sandbox.window.PL_CHAPTER2_START;
}

test('1.76 (1–3): nowela mówi, co znaczą jej trzy zmiany; ten sam rząd to jawne naruszenie konstytucji; prostszy opis organizacji', () => pl(() => {
  const engine = dendry.restoreState(snapshot(), 'pl');
  engine.goToScene('polish_event_sanacja_amendment');
  // Z — 1.85 (the user's note of 13 XII 2026): only the dissolution of the chambers on the card, and two options.
  assert.match(page(engine), /Rząd wniósł nowelę konstytucji, która daje prezydentowi nowe uprawnienia\. Na wniosek rządu mógłby rozwiązać Sejm i Senat, czyli skrócić ich kadencję i zarządzić nowe wybory w ciągu 90 dni; dotąd potrzebował do tego zgody trzech piątych Senatu\. Większość Sejmu jest za, więc nowela przejdzie także bez naszych głosów; PPS musi zdecydować, jak głosuje\./);
  assert.doesNotMatch(page(engine), /rozporządzenia z mocą ustawy|budżet rządu/);
  assert.deepEqual(choices(engine).map(c => c.title), ['Głosuj za nowelą', 'Głosuj przeciw noweli']);
  assert.equal(find(engine, 'polish_event_sanacja_amendment.whole').subtitle, 'Koszt: 0 jednostek środków. Nasze stosunki z Piłsudskim się poprawiają (+3), a niezadowolenie piłsudczyków spada (−3), ale niezadowolenie Centrum (+4) i Lewicy PPS (+5) wzrasta.');
  assert.equal(find(engine, 'polish_event_sanacja_amendment.reject').subtitle, 'Koszt: 0 jednostek środków. Nasze stosunki z Piłsudskim się pogarszają (−4), a niezadowolenie piłsudczyków wzrasta (+6), ale niezadowolenie Centrum (−2) i Lewicy PPS (−3) spada.');
  engine.goToScene('polish_event_sanacja_confidence');
  assert.match(page(engine), /Konstytucja każe rządowi ustąpić na żądanie Sejmu, a powoływanie tych samych ministrów to jej jawne naruszenie\./);
  assert.doesNotMatch(page(engine), /marcowa|obchodzi/);
  engine.goToScene('polish_party_sanacja_orgs');
  assert.match(page(engine), /Sanacja zakłada własne organizacje robotnicze i proponuje naszym związkom wspólne działanie\. Związki, które współpracują, mogą liczyć na życzliwość urzędów i łatwiej zdobywają członków, ale część naszych działaczy nie chce mieć z sanacją nic wspólnego\./);
}));

test('1.76 (4): karta „Jedność i kierownictwo” mówi o jednej frakcji naraz; „Nie reaguj” dotyczy tylko jej', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S, f = S.actors.pps.factions;
  f.centrum.dissent = 50;
  f.lewica.dissent = 40;
  f.pilsudczycy.dissent = 10;
  const focus = PolishParty.unityFocus(Q);
  assert.ok(focus === 'centrum' || focus === 'lewica');
  engine.goToScene('polish_party_unity');
  const text = page(engine), other = focus === 'centrum' ? 'lewica' : 'centrum';
  const among = {centrum: 'W Centrum PPS', lewica: 'W Lewicy PPS'};
  assert.match(text, new RegExp(among[focus]));
  assert.doesNotMatch(text, new RegExp(among[other]), 'one faction on the card');
  const ids = choices(engine).map(c => c.id).filter(id => !/silent|easy_discard/.test(id));
  assert.ok(ids.length > 0 && ids.every(id => id.endsWith('_' + focus)), ids.join(', '));
  const before = {centrum: f.centrum.dissent, lewica: f.lewica.dissent, pilsudczycy: f.pilsudczycy.dissent};
  PolishParty.unityChoose(Q, 'silent');
  assert.equal(f[focus].dissent, before[focus] + 5);
  assert.equal(f[other].dissent, before[other] - 3, 'the other faction stands behind the leadership');
  assert.equal(f.pilsudczycy.dissent, before.pilsudczycy - 3);
}));

// The start of chapter II on the path S, with a victory of Piłsudski owed to PPS, so that he needs our votes.
function chapterTwo() {
  const engine = dendry.restoreState(snapshot(), 'pl'), Q = engine.state.qualities, S = Q.S;
  S.coup.attempt.resolution.stance = 'pils';
  S.coup.pps_contribution = 'decisive';
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 6 && engine.state.sceneId !== 'polish_chapter_two_government'; n++) engine.choose(0);
  assert.equal(engine.state.sceneId, 'polish_chapter_two_government');
  return engine;
}

test('1.76 (5A): wejście do rządu Bartla to wybór dwóch z sześciu resortów, każdy z własną stroną; nasze resorty przynoszą karty ministerstw', () => pl(() => {
  const engine = chapterTwo(), Q = engine.state.qualities, S = Q.S;
  assert.match(page(engine), /Piłsudski potrzebuje naszych głosów i proponuje PPS dwa resorty w rządzie\./);
  assert.match(find(engine, 'polish_chapter_two_government.enter').subtitle, /PPS wybiera dwa resorty/);
  choose(engine, 'polish_chapter_two_government.enter');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_portfolios');
  assert.match(page(engine), /Sanacja zatrzymuje dla siebie ministerstwa Spraw Wojskowych, Spraw Wewnętrznych i Spraw Zagranicznych\. Z pozostałych sześciu PPS obejmuje dwa/);
  assert.deepEqual(choices(engine).map(c => c.title), ['Praca i Opieka Społeczna', 'Skarb', 'Przemysł i Handel', 'Sprawiedliwość', 'Rolnictwo', 'Oświata']);
  assert.equal(find(engine, 'polish_chapter_two_portfolios.agriculture').subtitle, 'Koszt: 0 jednostek środków. Decydujemy o reformie rolnej i unowocześnieniu rolnictwa.');
  assert.deepEqual([S.cabinet.pps_mode, S.cabinet.portfolios.labor], ['member', 'expert'], 'no portfolio is given before the choice');
  choose(engine, 'polish_chapter_two_portfolios.labor');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_portfolios');
  assert.match(page(engine), /Nasz pierwszy resort to Praca i Opieka Społeczna\. Który resort bierzemy jako drugi\?/);
  assert.deepEqual(find(engine, 'polish_chapter_two_portfolios.labor').ok, false);
  assert.equal(find(engine, 'polish_chapter_two_portfolios.labor').subtitle, 'Ten resort już jest nasz.');
  choose(engine, 'polish_chapter_two_portfolios.agriculture');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_portfolios.done');
  assert.match(page(engine), /PPS weszła do rządu sanacji\. Nasze resorty to Praca i Opieka Społeczna oraz Rolnictwo\./);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_chapter_two_portfolios.to_chapter']);
  const own = Object.keys(S.cabinet.portfolios).filter(key => S.cabinet.portfolios[key] === 'pps').sort();
  assert.deepEqual(own, ['agriculture', 'labor']);
  choose(engine, 'polish_chapter_two_portfolios.to_chapter');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_president', 'the election of the President follows');
  for (let n = 0; n < 8 && engine.state.sceneId !== 'main'; n++) engine.choose(0);
  assert.deepEqual([engine.state.sceneId, S.chapter.number, S.chapter.status], ['main', 2, 'active']);
  // Once chapter II runs, our portfolios bring their ministry cards, and the others do not.
  assert.equal(PolishProjects.cardAvailable(Q, 'labor_rights'), true);
  assert.equal(PolishProjects.cardAvailable(Q, 'agriculture_development'), true);
  assert.equal(PolishProjects.cardAvailable(Q, 'education_program'), false);
  assert.deepEqual(PolishRules.validateState(S), []);
}));

test('1.76 (5A): karta „Stosunek do rządów Piłsudskiego” — zostać w rządzie, wyjść i popierać z zewnątrz albo opozycja; wejście z karty to też wybór resortów', () => pl(() => {
  const engine = chapterTwo(), Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_chapter_two_government.enter');
  choose(engine, 'polish_chapter_two_portfolios.finance');
  choose(engine, 'polish_chapter_two_portfolios.education');
  choose(engine, 'polish_chapter_two_portfolios.to_chapter');
  for (let n = 0; n < 8 && engine.state.sceneId !== 'main'; n++) engine.choose(0);
  assert.equal(engine.state.sceneId, 'main');
  const card = () => {
    S.cooldowns.sanacja_stance = 0;
    Q.month_actions = 0;
    if (S.turn) S.turn.pending = null;
    engine.goToScene('polish_party_sanacja_stance');
  };
  card();
  assert.match(page(engine), /a PPS w nim zasiada i kieruje resortami: Skarb oraz Oświata;/);
  assert.match(page(engine), /W partii jedni chcą współpracować z rządem, a inni widzą w sanacji zagrożenie dla demokracji\./);
  assert.deepEqual(choices(engine).filter(c => !/easy_discard/.test(c.id)).map(c => c.title),
    ['Zostań w rządzie', 'Wyjdź z rządu i popieraj go z zewnątrz', 'Przejdź do opozycji']);
  const relation = S.actors.relations.pilsudski;
  choose(engine, 'polish_party_sanacja_stance.support');
  assert.equal(engine.state.sceneId, 'polish_party_sanacja_stance.result');
  assert.match(page(engine), /Nasi ministrowie odchodzą z rządu, a PPS popiera go z zewnątrz\./);
  assert.equal(S.cabinet.pps_mode, 'external_support');
  assert.ok(Object.values(S.cabinet.portfolios).every(owner => owner !== 'pps'), 'our ministers have left');
  assert.equal(S.actors.relations.pilsudski, Math.max(0, relation - 2));
  // Six months later: from outside the card offers to join the cabinet again, and joining means choosing the portfolios.
  card();
  assert.deepEqual(choices(engine).filter(c => !/easy_discard/.test(c.id)).map(c => c.title),
    ['Wejdź do rządu', 'Popieraj rząd dalej z zewnątrz', 'Przejdź do opozycji']);
  choose(engine, 'polish_party_sanacja_stance.enter');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_portfolios');
  assert.equal(PolishSecurity.sanacjaStanceAvailable(Q), false, 'no card while the portfolios are being chosen');
  choose(engine, 'polish_chapter_two_portfolios.justice');
  choose(engine, 'polish_chapter_two_portfolios.economic');
  assert.match(page(engine), /Nasze resorty to Sprawiedliwość oraz Przemysł i Handel\./);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_chapter_two_portfolios.to_hand']);
  choose(engine, 'polish_chapter_two_portfolios.to_hand');
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual(PolishRules.validateState(S), []);
}));

test('1.76 (6): półkole Sejmu pokazuje kluby, a wyniki wspólnej listy pokazują każdą jej partię', () => quiet(() => {
  const engine = dendry.startGame(), Q = engine.state.qualities;
  Q.year = 1922; Q.month = 10; Q.time = 10;
  PolishGovernment.changeRelation(Q, 'psl_wyzwolenie', 90 - Q.S.actors.relations.psl_wyzwolenie, 'fixture');
  PolishGovernment.changeRelation(Q, 'npr', 90 - Q.S.actors.relations.npr, 'fixture');
  const offer = PolishGovernment.proposeList(Q, 'left_peasant');
  assert.equal(offer.accepted, true, 'PSL Wyzwolenie accepts a joint list');
  Q.S.turn.pending = null; Q.month_actions = 0; Q.time = 11; Q.month = 11;
  engine.goToScene('post_event');
  choose(engine, 'sejm_election.calculate');
  const joint = Q.sejm_display_rows.find(row => row.members.length > 1);
  assert.ok(joint && joint.members.indexOf('pps') >= 0 && joint.members.indexOf('psl_wyzwolenie') >= 0, 'a joint list of PPS and PSL Wyzwolenie');
  assert.deepEqual(joint.parts.map(p => p.id), joint.members);
  assert.equal(joint.parts.reduce((n, p) => n + p.seats, 0), joint.seats);
  const club = id => Q.sejm_club_rows.find(row => row.id === id);
  assert.equal(club('pps').seats, Q.S.parliament.clubs.filter(c => c.id === 'pps').reduce((n, c) => n + c.seats, 0));
  assert.equal(club('pps').seats, joint.parts.find(p => p.id === 'pps').seats, 'PPS on its own in the hemicycle');
  assert.ok(club('psl_wyzwolenie').seats > 0);
  assert.equal(Q.sejm_club_rows.reduce((n, row) => n + row.seats, 0), Q.sejm_total_seats);
  assert.deepEqual(Q.sejm_club_rows.map(row => row.id).slice(0, 3), ['kpp', 'pps', 'npr'].filter(id => club(id)).slice(0, 3), 'the order of the parties, left to right');
}));
