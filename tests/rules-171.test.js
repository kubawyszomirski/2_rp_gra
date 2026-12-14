'use strict';

// Z — 1.71 (the user's decisions of 10 XII 2026 on the eighth set of screenshots): the card „Piłsudski i wojsko” from VII 1923, the
// position of the party and not a law (1A); no sentence on the next change of a line (2); the result of every card of the line in one
// sentence of what PPS declares (3A); the card of the contact with the KPP at most twice in a chapter and the card „Współpraca z KPP”
// while the contact lasts (4A); the fall of a cabinet in two plain sentences (5A); no sentence on a missing candidate for a cabinet of
// experts (6); „Podsumowanie” and „Zostajemy w opozycji” in opposition (7); the dispute without „i patrzą na PPS” (8), the branches
// in lines (9A) and the title „Spór o płace w przemyśle i na kolei” (10B).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const JULY_1923 = 19;
const at = (Q, t) => { Q.time = t; Q.year = PolishRules.yearOf(t); Q.month = PolishRules.monthOf(t); };

test('1.71 (1A): „Piłsudski i wojsko” przychodzi od lipca 1923 i mówi, że to tylko stanowisko partii, a nie ustawa', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  assert.equal(PolishParty.stanceAvailable(Q, 'pils_influence'), false, 'not while Piłsudski holds his posts');
  at(Q, JULY_1923 - 1);
  assert.equal(PolishParty.stanceAvailable(Q, 'pils_influence'), false, 'not in June 1923');
  at(Q, JULY_1923);
  assert.equal(PolishParty.stanceAvailable(Q, 'pils_influence'), true, 'from July 1923');
  engine.goToScene('polish_party_pils_influence');
  const page = flat(engine.ui.paragraphs);
  assert.equal(page, 'Piłsudski i wojsko\n' +
    'Od lipca 1923 roku Piłsudski nie pełni żadnej funkcji w wojsku. Trwa spór o to, kto ma dowodzić armią: Piłsudski chce stanąć na jej czele ' +
    'bez podporządkowania ministrowi odpowiedzialnemu przed Sejmem, a jego przeciwnicy chcą, by wojsko podlegało ministrowi.\n' +
    'To tylko stanowisko naszej partii, a nie ustawa: samo niczego w wojsku nie zmienia, ale decyduje o tym, co możemy zaproponować ' +
    'Piłsudskiemu i jak partia zachowa się, jeśli dojdzie do zamachu.\n' +
    'Obecna linia: Piłsudski w wojsku, ale pod ministrem odpowiedzialnym przed Sejmem.\n');
  assert.deepEqual(choices(engine).map(c => c.title), ['Oddajmy wojsko Piłsudskiemu', 'Piłsudski w wojsku, ale pod ministrem odpowiedzialnym przed Sejmem',
    'Wojsko podlega rządowi i Sejmowi, bez osobnej władzy dla Piłsudskiego', 'Odłóż na rękę']);
  assert.match(choices(engine)[2].subtitle, /Dopóki trwa ta linia, nie zaproponujemy Piłsudskiemu niezależnego inspektoratu\./);
  dendry.choose(engine, 'polish_party_pils_influence.oppose_military_interference');
  assert.equal(Q.pl_party_result, 'PPS ogłasza, że wojsko ma podlegać rządowi i Sejmowi, bez osobnej władzy dla Piłsudskiego. ' +
    'Niezadowolenie piłsudczyków wzrasta (+3). Stosunki z Piłsudskim się pogarszają (−4).');
  // In chapter II the card stays as before: on the path C it may come, whatever the month.
  const Q2 = dendry.startGame(1922, 'pl').state.qualities;
  Q2.S.chapter.number = 2; Q2.S.chapter_two = {path: 'C'};
  assert.equal(PolishParty.stanceAvailable(Q2, 'pils_influence'), true);
}));

test('1.71 (1A): gdy Piłsudski wrócił do wojska na mocy porozumienia, karta mówi to zamiast zdania o lipcu 1923', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  at(Q, JULY_1923 + 6);
  S.agreements.fixture = {id: 'fixture', status: 'active', variant: 'military_function', execution_started_at: JULY_1923 + 2};
  S.actors.pilsudski.agreement_id = 'fixture';
  PolishParty.stanceView(Q, 'pils_influence');
  assert.equal(Q.pl_pils_army_now, 'Na mocy porozumienia z rządem Piłsudski wrócił do wojska, ale spór o to, kto ma dowodzić armią, trwa dalej.');
  S.agreements.fixture.execution_started_at = null;
  PolishParty.stanceView(Q, 'pils_influence');
  assert.equal(Q.pl_pils_army_now, 'Od lipca 1923 roku Piłsudski nie pełni żadnej funkcji w wojsku.', 'an agreement not yet carried out');
}));

test('1.71 (2, 3A): karty linii nie mówią o następnej zmianie, a wynik każdej opcji to jedno zdanie „PPS ogłasza, że…” albo „PPS potwierdza, że…”', () => pl(() => {
  const game = read('out/html/game_pl.json');
  assert.doesNotMatch(game, /Zmiana linii nie zabiera miesiąca/);
  assert.doesNotMatch(read('out/game.json'), /A new declaration changes no law in force/);
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  at(Q, JULY_1923);
  const results = [];
  for (const card of PolishParty.STANCE_ORDER) {
    const field = PolishParty.STANCES[card].field;
    for (const value of Object.keys(PolishParty.STANCES[card].values)) {
      delete S.cooldowns['party.' + card];
      Q.month_actions = 0;
      if (!PolishParty.stanceStatus(Q, card, value).available) continue;
      const kept = S.actors.pps.strategy[field] === value;
      PolishParty.stanceChoose(Q, card, value);
      results.push(card + '.' + value);
      assert.match(Q.pl_party_result, kept ? /^PPS potwierdza, że [^.]+\.$/ : /^PPS ogłasza, że [^.]+\.( |$)/, card + '.' + value + ': ' + Q.pl_party_result);
      assert.doesNotMatch(Q.pl_party_result, /Bez natychmiastowej reakcji|nic więcej się nie zmienia/);
    }
  }
  assert.ok(results.length >= 25, 'nearly every value of the eight cards: ' + results.length);
  assert.ok(results.includes('electoral_base.workers_peasants'));
}));

test('1.71 (2, 3A): przykłady wyników — kogo reprezentujemy i potwierdzenie obecnej linii', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities;
  PolishParty.stanceChoose(Q, 'electoral_base', 'workers_peasants');
  assert.match(Q.pl_party_result, /^PPS ogłasza, że jest partią robotników i chłopów\./);
  const R = dendry.startGame(1922, 'pl').state.qualities;
  PolishParty.stanceChoose(R, 'electoral_base', 'workers');
  assert.equal(R.pl_party_result, 'PPS potwierdza, że jest przede wszystkim partią robotników.');
}));

test('1.71 (4A): „Kontakt z KPP” przychodzi najwyżej dwa razy w rozdziale; po drugiej odmowie wraca dopiero w następnym rozdziale', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_kpp_contact');
  // Z — 1.89 (decision 4A): without „a decyzja miesiąca zostaje wolna”, and the card comes back after two years.
  assert.equal(choices(engine)[1].subtitle.trim(), 'Koszt: 0 jednostek środków. Nic się nie zmienia. Karta wróci za dwa lata.');
  dendry.choose(engine, 'polish_party_kpp_contact.decline');
  assert.equal(PolishGovernment.kppContactStatus(Q).available, true);
  engine.goToScene('polish_party_kpp_contact');
  assert.equal(choices(engine)[1].subtitle.trim(), 'Koszt: 0 jednostek środków. Nic się nie zmienia. W tym rozdziale karta już nie wróci.');
  dendry.choose(engine, 'polish_party_kpp_contact.decline');
  assert.match(flat(engine.ui.paragraphs), /Kierownictwo na razie nie odpowiada komunistom\. W tym rozdziale sprawa już nie wróci\./);
  assert.deepEqual(PolishGovernment.kppContactStatus(Q), {available: false, reason: 'W tym rozdziale dwa razy odmówiliśmy już kontaktu.'});
  S.chapter.number = 2;
  assert.equal(PolishGovernment.kppContactStatus(Q).available, true, 'a new chapter');
}));

test('1.71 (4A): „Współpraca z KPP” przychodzi pół roku po nawiązaniu kontaktu: wspólny wiec, kontakt tylko w sprawie strajków albo zerwanie', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.actors.relations.kpp = 20;
  PolishGovernment.kppContact(Q);
  const free = () => { if (S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; } Q.month_actions = 0; };
  free();
  assert.equal(PolishParty.kppCooperationAvailable(Q), false, 'not at once');
  // The month stays (a later month of this game would route the election first): the contact is dated earlier instead.
  S.actors.kpp_channel.opened_at = Q.time - 5;
  assert.equal(PolishParty.kppCooperationAvailable(Q), false);
  S.actors.kpp_channel.opened_at = Q.time - 6;
  assert.equal(PolishParty.kppCooperationAvailable(Q), true, 'six months after the contact');
  const opened = S.actors.kpp_channel.opened_at;
  S.party_orgs.cash = 5;
  dendry.playCard(engine, 'polish_party_kpp_cooperation');
  // Z — 1.89 (decision 3B): the contact covers the strikes and the votes in the Sejm.
  assert.equal(flat(engine.ui.paragraphs), 'Współpraca z KPP\nOd ' + PolishRules.monthYear(opened, 'gen') + ' utrzymujemy kontakt z KPP w sprawie strajków i głosowań w Sejmie. ' +
    'Teraz komuniści proponują wspólną akcję przeciw drożyźnie i bezrobociu: Lewica partii tego chce, a Centrum jest przeciw wszelkim wspólnym wiecom z komunistami.\n');
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.title), ['Zorganizujmy wspólny wiec przeciw drożyźnie i bezrobociu', 'Utrzymajmy kontakt tylko w sprawie strajków i Sejmu',
    'Zerwijmy kontakt z KPP', 'Odłóż na rękę']);
  for (const c of list.slice(0, 3)) assert.match(c.subtitle, /^Koszt: /);
  const kpp = S.actors.relations.kpp, centrum = S.actors.pps.factions.centrum.dissent;
  dendry.choose(engine, 'polish_party_kpp_cooperation.joint');
  assert.equal(Q.pl_party_result, 'PPS i KPP organizują wspólny wiec przeciw drożyźnie i bezrobociu. Robotnicy i komuniści zbliżają się do nas, ' +
    'a Lewica partii jest zadowolona, ale Centrum protestuje, a prawica się burzy.');
  assert.deepEqual([S.party_orgs.cash, Q.month_actions, S.actors.relations.kpp, S.actors.pps.factions.centrum.dissent], [4, 1, kpp + 5, centrum + 4]);
  assert.equal(PolishRules.cardRest(Q, 'polish_party_kpp_cooperation'), 24, 'the card comes back in two years (1.89)');
  // The contact on strikes only: nothing changes, the month stays free.
  free();
  dendry.playCard(engine, 'polish_party_kpp_cooperation');
  dendry.choose(engine, 'polish_party_kpp_cooperation.strikes_only');
  assert.deepEqual([Q.pl_party_result, Q.month_actions || 0, S.actors.kpp_channel.contact_open], ['Kontakt z KPP zostaje, ale tylko w sprawie strajków i głosowań w Sejmie.', 0, true]);
  // The break: the contact closes for the chapter.
  dendry.playCard(engine, 'polish_party_kpp_cooperation');
  const lewica = S.actors.pps.factions.lewica.dissent, kpp2 = S.actors.relations.kpp;
  dendry.choose(engine, 'polish_party_kpp_cooperation.break');
  assert.match(Q.pl_party_result, /^PPS zrywa kontakt z KPP\. Centrum partii przyjmuje to z ulgą, a Lewica jest niezadowolona\./);
  assert.deepEqual([S.actors.kpp_channel.contact_open, S.actors.relations.kpp, S.actors.pps.factions.lewica.dissent, Q.month_actions || 0],
    [false, kpp2 - 5, lewica + 3, 0]);
  assert.equal(PolishParty.kppCooperationAvailable(Q), false);
  assert.deepEqual(PolishGovernment.kppContactStatus(Q), {available: false, reason: 'W tym rozdziale zerwaliśmy już kontakt z KPP.'});
}));

test('1.71 (5A, 6): upadły rząd w dwóch prostych zdaniach, bez zdania o braku kandydata na premiera rządu fachowców', () => pl(() => {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  PolishGovernment.openCrisis(Q, 'cabinet_fall', S.cabinet.id);
  S.cabinet.status = 'caretaker';
  engine.goToScene('post_event');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation');
  assert.equal(Q.pl_form_intro_why, 'Rząd Antoniego Ponikowskiego upadł. Do czasu powołania nowego rządu pełni obowiązki jako rząd tymczasowy.');
  assert.doesNotMatch(flat(engine.ui.paragraphs), /nie ma w tym okresie kandydata|Gabinet, na którego czele stał/);
  assert.doesNotMatch(read('source/rules/polish_government.js'), /nie ma w tym okresie kandydata na premiera rządu fachowców/);
}));

test('1.71 (7): w opozycji strona to „Podsumowanie”, a przycisk to „Zostajemy w opozycji”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  dendry.choose(engine, 'sejm_election.calculate');
  PolishGovernment.beginPostElectionFormation(Q);
  engine.goToScene('polish_cabinet_formation');
  dendry.choose(engine, 'polish_cabinet_formation.variants');
  // Z — 1.89 (decision 18A): in opposition nothing is set on the summary, so the choice goes at once; the page and its button
  // „Zostajemy w opozycji” stay for the case when something is set there.
  dendry.choose(engine, 'polish_cabinet_formation.var_opposition');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  assert.match(read('source/i18n/pl/scenes/polish_cabinet_formation.scene.json'), /Zostajemy w opozycji \?\]\[\? if pl_form_is_opposition = 0 : Złóż ofertę/);
  assert.match(flat(engine.ui.paragraphs).replace(/\n+/g, '\n'), /^Wynik\nPPS zostaje w opozycji\./);
}));

test('1.71 (8, 9A, 10B): spór o płace — tytuł z miejscownikiem, bez „i patrzą na PPS”, a każda branża w osobnej linii', () => pl(() => {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 30; S.unions[id].readiness = 70; S.unions[id].trust = 50; }
  S.economy.real_wage = 75;
  for (const t of [1, 2, 3]) PolishUnions.watchWages(Q, t);
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_union_agenda');
  assert.equal(Q.pl_dsp_title, 'Spór o płace w przemyśle i na kolei');
  // Z — 1.89 (the user's note of 13 XII 2026): the cause in one plain sentence and each branch in a plain sentence (tests/rules-189.test.js).
  assert.match(Q.pl_dsp_text, /^Ceny rosną szybciej niż zarobki, więc robotnicy w przemyśle i na kolei żądają podwyżek\./);
  assert.equal(Q.pl_dsp_numbers, 'Przemysł: organizacja słaba, gotowość do walki duża, zaufanie do PPS średnie.<br>' +
    'Kolej: organizacja słaba, gotowość do walki duża, zaufanie do PPS średnie.');
  assert.doesNotMatch(read('source/rules/polish_unions.js'), /i patrzą na PPS/);
}));
