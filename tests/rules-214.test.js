'use strict';

// Z — 2.14 (the user's answers of 27 XII 2026 on the plan of stage 8, part 1): the dispute in the sanacja after the death of Piłsudski.
// „Następcy Marszałka” (one option), „Obóz prezydencki szuka kontaktu z PPS” (W1A: relations at least cool, the military ahead, at least 12%
// in the polls), „Prezydent proponuje współpracę” (W2A: the cabinet, support from outside for an amnesty and an end to the persecution, or
// nothing), „Obóz Zjednoczenia Narodowego” (one option; O1A, O2A: with PPS in the cabinet the President's people break with the military and
// found the club „Zjednoczenie Pracy i Demokracji”, or come to terms with them and PPS leaves), „Wojskowi szykują zamach” and the coup of the
// military (Z1A, Z2A), and „Piłsudczycy po śmierci Marszałka” (P1A).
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
const saved = {};
const load = (file, name) => {
  if (!saved[file]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[file] = box.window[name];
  }
  return saved[file];
};
const opened = (lang = 'en') => {
  const engine = dendry.restoreState(load('chapter4_start.js', 'PL_CHAPTER4_START'), lang), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  return {engine, Q, S: Q.S};
};
const at = (lang, y, m) => {
  const o = opened(lang);
  o.Q.time = T(y, m);
  o.S.party_orgs.cash = 6;
  return o;
};
// Z — 2.43: PPS loses some voters every month, so the state built for the tests has a weaker PPS; the fixture gives it `share` of the votes, from
// the sanacja.
function strengthen(Q, share) {
  for (let i = 0; i < 40 && PolishElectorate.votes(Q.S).pps < share; i += 1) {
    for (const cell of Q.S.society.cells) PolishElectorate.transfer(cell, 'bbwr', 'pps', cell.propensity.bbwr * 0.03);
  }
  PolishElectorate.recomputeSupport(Q);
}
// PPS has more than low support (at least 12% in the polls).
const stronger = Q => strengthen(Q, 0.13);
// VIII 1936 with the military ahead after the circular, cool relations with the sanacja and PPS stronger in the polls.
function contactReady(lang) {
  const o = at(lang, 1936, 8);
  o.S.chapter_four.edge = 60;
  o.S.actors.relations.bbwr = 30;
  stronger(o.Q);
  return o;
}
// PPS in the cabinet of the President's people (the card „Prezydent proponuje współpracę”, Treasury), then February 1937.
function members(lang) {
  const o = contactReady(lang), {engine, Q} = o;
  engine.goToScene('polish_event_c4_contact');
  choose(engine, '@talks');
  Q.time = T(1936, 9);
  engine.goToScene('polish_event_c4_offer');
  choose(engine, '@join');
  choose(engine, '@pf_finance');
  Q.time = T(1937, 2);
  return o;
}
// After the card „Obóz Zjednoczenia Narodowego” with the roll of the split.
function split(lang, roll) {
  const o = members(lang), {engine, Q, S} = o;
  S.rng.rolls['chapter_four:ozn:split'] = roll;
  engine.goToScene('polish_event_c4_ozn');
  choose(engine, '@note');
  return o;
}
// The coup of the military with the turnout rolls of both sides.
function turnout(S, pils, legal) {
  S.rng.rolls['army_coup:1:pils:turnout'] = pils;
  S.rng.rolls['army_coup:1:legal:turnout'] = legal;
}
// A cabinet of PPS without Military Affairs.
function ours(lang, y, m) {
  const o = at(lang, y, m), S = o.S;
  Object.assign(S.cabinet, {party: 'pps', partner_ids: ['pps', 'npr', 'psl_wyzwolenie'], supporter_ids: [], sanacja: false, pps_mode: 'member', status: 'active',
    pm: null, pm_name: 'Mieczysław Niedziałkowski'});
  Object.assign(S.cabinet.portfolios, {labor: 'pps', interior: 'pps', economic: 'pps', education: 'pps', agriculture: 'psl_wyzwolenie',
    finance: 'expert', justice: 'expert', reichswehr: 'expert', foreign: 'expert'});
  S.chapter_four.cards = S.chapter_four.cards || {};
  return o;
}
const noTrace = text => assert.doesNotMatch(text, /Nie teraz|\bobóz sanacyjn|undefined|NaN/);
const allCost = engine => assert.ok(subs(engine).every(s => /^Koszt: /.test(s)), subs(engine).join(' | '));

test('2.14 „Następcy Marszałka”: once in X–XII 1935 under the sanacja, with one option and the user’s text', () => {
  const {engine, Q, S} = at('pl', 1935, 9);
  assert.equal(PolishSecurity.successorsDue(Q), false, 'not before X 1935');
  Q.time = T(1935, 10);
  assert.equal(PolishSecurity.successorsDue(Q), true);
  engine.goToScene('polish_event_c4_successors');
  const text = page(engine);
  assert.equal(text, 'Następcy Marszałka\nPo śmierci Piłsudskiego spór o przewodnictwo w obozie władzy pozostaje otwarty. Z rządu odchodzi najwierniejszy ' +
    'człowiek Marszałka, Walery Sławek, a o władzę walczą prezydent oraz wojskowi skupieni wokół generalnego inspektora sił zbrojnych.\n');
  assert.deepEqual(titles(engine), ['Czekamy na rozwój wypadków']);
  allCost(engine);
  choose(engine, '@wait');
  assert.equal(PolishSecurity.successorsDue(Q), false, 'once');
  assert.equal(S.chapter_four.edge, PolishSecurity.EDGE.start);
  {
    const {Q: q, S: s} = ours('en', 1935, 10);
    assert.equal(PolishSecurity.successorsDue(q), false, 'only while the sanacja governs');
    assert.ok(s);
  }
});

test('2.14 the circular of VII 1936 and the baton of XI 1936 strengthen the military while the sanacja governs', () => {
  const {Q, S} = at('pl', 1936, 6);
  S.chapter_four.edge = 50;
  assert.equal(PolishSecurity.splitMonth(Q, T(1936, 7)), 'circular');
  assert.equal(PolishSecurity.edgeOf(S), 60);
  assert.equal(PolishSecurity.splitMonth(Q, T(1936, 11)), 'baton');
  assert.equal(PolishSecurity.edgeOf(S), 70);
  assert.equal(PolishSecurity.splitMonth(Q, T(1936, 11)), null, 'once');
  const texts = S.chapter_three.notices.map(n => n.text[1]);
  assert.ok(texts.indexOf('Okólnik premiera nakazuje traktować generalnego inspektora sił zbrojnych, generała Edwarda Rydza-Śmigłego, jako drugą osobę w państwie po prezydencie.') >= 0);
  assert.ok(texts.indexOf('Prezydent mianuje generała Edwarda Rydza-Śmigłego marszałkiem Polski.') >= 0);
  const o = ours('en', 1936, 6);
  assert.equal(PolishSecurity.splitMonth(o.Q, T(1936, 7)), null, 'not under our cabinet');
});

test('2.14 „Obóz prezydencki szuka kontaktu z PPS”: relations at least cool, the military ahead and more than low support (W1A)', () => {
  {
    const {Q, S} = contactReady('en');
    assert.equal(PolishSecurity.contactDue(Q), true);
    S.chapter_four.edge = 59;
    assert.equal(PolishSecurity.contactDue(Q), false, 'the military must be ahead');
    S.chapter_four.edge = 60;
    S.actors.relations.bbwr = 19;
    assert.equal(PolishSecurity.contactDue(Q), false, 'relations at least cool');
  }
  {
    const {Q, S} = at('en', 1936, 8);
    S.chapter_four.edge = 60;
    S.actors.relations.bbwr = 30;
    assert.ok(PolishElectorate.votes(S).pps < 0.12);
    assert.equal(PolishSecurity.contactDue(Q), false, 'not with low support');
  }
  const {engine, Q, S} = contactReady('pl');
  engine.goToScene('polish_event_c4_contact');
  const text = page(engine);
  assert.match(text, /^Obóz prezydencki szuka kontaktu z PPS\nLudzie prezydenta chcą wiedzieć, czy PPS i nasze związki poparłyby go w sporze z wojskowymi\./);
  assert.deepEqual(titles(engine), ['Podejmujemy rozmowy', 'Nie mieszamy się w spór w sanacji']);
  allCost(engine);
  noTrace(text + subs(engine).join(' '));
  const lewica = S.actors.pps.factions.lewica.dissent;
  choose(engine, '@aside');
  assert.ok(S.actors.pps.factions.lewica.dissent <= lewica);
  assert.equal(PolishSecurity.edgeOf(S), 65);
  Q.time = T(1936, 9);
  assert.equal(PolishSecurity.offerDue(Q), false, 'no offer without talks');
});

test('2.14 „Prezydent proponuje współpracę”: the cabinet with Labour and one more portfolio (W2A)', () => {
  const {engine, Q, S} = contactReady('pl');
  engine.goToScene('polish_event_c4_contact');
  choose(engine, '@talks');
  assert.equal(PolishSecurity.offerDue(Q), false, 'the month after the talks');
  Q.time = T(1936, 9);
  assert.equal(PolishSecurity.offerDue(Q), true);
  engine.goToScene('polish_event_c4_offer');
  assert.equal(page(engine), 'Prezydent proponuje współpracę\nLudzie prezydenta proponują PPS współuczestnictwo w rządzeniu w zamian za poparcie w sporze przeciw generałom.\n');
  assert.deepEqual(titles(engine), ['Wchodzimy do rządu',
    'Popieramy prezydenta z zewnątrz w zamian za amnestię dla naszych więźniów politycznych i ograniczenie prześladowań', 'Nie mieszamy się']);
  allCost(engine);
  choose(engine, '@join');
  assert.equal(page(engine), 'Resorty PPS\nMinisterstwo pracy jest nasze. Który resort bierzemy jeszcze?\n');
  assert.deepEqual(titles(engine), ['Skarb', 'Przemysł i Handel', 'Sprawiedliwość', 'Rolnictwo', 'Oświata']);
  allCost(engine);
  choose(engine, '@pf_education');
  assert.match(page(engine), /PPS wchodzi do rządu razem z ludźmi prezydenta\. Nasze resorty to Praca i Opieka Społeczna oraz Oświata\./);
  assert.equal(S.cabinet.pps_mode, 'member');
  assert.equal(S.cabinet.president_pact, 'member');
  assert.equal(S.cabinet.portfolios.labor, 'pps');
  assert.equal(S.cabinet.portfolios.education, 'pps');
  assert.ok(S.cabinet.sanacja, 'still a cabinet of the sanacja');
  assert.equal(PolishSecurity.edgeOf(S), 40, 'the military lose much of their edge (−20)');
});

test('2.14 „Prezydent proponuje współpracę”: support from outside frees our prisoners and keeps the police off our strikes (W2A)', () => {
  const {engine, Q, S} = contactReady('en');
  engine.goToScene('polish_event_c4_contact');
  choose(engine, '@talks');
  Q.time = T(1936, 9);
  assert.equal(PolishUnions.cabinetProfile(S), 'repress', 'the sanacja breaks our strikes');
  engine.goToScene('polish_event_c4_offer');
  choose(engine, '@outside');
  assert.equal(S.cabinet.pps_mode, 'external_support');
  assert.equal(S.cabinet.president_pact, 'outside');
  assert.equal(PolishSecurity.presidentShield(S), true);
  assert.equal(PolishUnions.cabinetProfile(S), 'protect');
  assert.equal(PolishSecurity.edgeOf(S), 50);
  {
    const o = contactReady('en');
    o.engine.goToScene('polish_event_c4_contact');
    choose(o.engine, '@talks');
    o.Q.time = T(1936, 9);
    o.engine.goToScene('polish_event_c4_offer');
    choose(o.engine, '@stay');
    assert.equal(o.S.cabinet.pps_mode, 'opposition');
    assert.equal(PolishSecurity.edgeOf(o.S), 65);
  }
});

test('2.14 „Obóz Zjednoczenia Narodowego”: one option; the card gives the name, and the notice only when it could not come', () => {
  const {engine, Q, S} = at('pl', 1937, 2);
  assert.equal(PolishSecurity.oznDue(Q), true);
  engine.goToScene('polish_event_c4_ozn');
  const text = page(engine);
  assert.match(text, /^Obóz Zjednoczenia Narodowego\nWojskowi skupieni wokół generała Rydza-Śmigłego zakładają Obóz Zjednoczenia Narodowego\. Jego deklaracja stawia w centrum obronność kraju i armię/);
  assert.doesNotMatch(text, /konkurencyjne/, 'only with PPS in the cabinet of the President');
  assert.deepEqual(titles(engine), ['Przyjmujemy to do wiadomości']);
  allCost(engine);
  choose(engine, '@note');
  assert.match(page(engine), /Odtąd sanacja występuje jako OZN\./);
  assert.equal(Q.pl_camp_name, 'OZN');
  assert.equal(PolishSecurity.oznDue(Q), false);
});

test('2.14 OZN with PPS in the cabinet: the President’s people break with the military and found the club „Zjednoczenie Pracy i Demokracji” (O1A, O2A)', () => {
  const {engine, Q, S} = members('pl');
  engine.goToScene('polish_event_c4_ozn');
  assert.match(page(engine), /OZN to przedsięwzięcie konkurencyjne wobec obozu prezydenckiego, z którym współrządzimy\. Teraz okaże się, czy ludzie prezydenta zerwą z wojskowymi, czy się z nimi porozumieją\./);
  const chance = PolishSecurity.oznChance(Q);
  assert.ok(chance >= 0.1 && chance <= 0.8);
  const before = S.parliament.clubs.find(c => c.id === 'bbwr').seats, bbwr = S.actors.relations.bbwr;
  S.rng.rolls['chapter_four:ozn:split'] = 0;
  choose(engine, '@note');
  const seats = S.chapter_four.cards.ozn.seats;
  assert.equal(S.chapter_four.cards.ozn.outcome, 'split');
  assert.ok(seats > 0);
  assert.equal(S.parliament.clubs.find(c => c.id === 'bbwr').seats, before - seats);
  assert.equal(S.parliament.clubs.find(c => c.id === 'zpd').seats, seats);
  assert.match(page(engine), new RegExp('Ludzie prezydenta zrywają z wojskowymi\\. Z klubu sanacji odchodzi ' + seats + ' posłów, którzy zakładają klub Zjednoczenie Pracy i Demokracji\\. ' +
    'Klub rządzi razem z nami, a w wyborach wystawi z PPS wspólną listę przeciw OZN\\. OZN jest nam teraz bardziej wrogi \\(−10\\)\\.'));
  assert.equal(S.actors.relations.zpd, Math.min(100, bbwr + 15));
  assert.ok(S.cabinet.partner_ids.indexOf('zpd') >= 0 && S.cabinet.partner_ids.indexOf('pps') >= 0);
  assert.equal(PolishSecurity.presidentCamp(S), true);
  assert.equal(Q.party_names.zpd, 'Zjednoczenie Pracy i Demokracji');
  // The State tab shows the relation with the new club.
  engine.goToScene('polish_opening_state');
  assert.equal(Q.pl_zpd, 1);
  assert.equal(Q.zpd_relation, Math.round(S.actors.relations.zpd));
});

test('2.14 OZN with PPS in the cabinet: the President and the Marshal come to terms, and PPS leaves the cabinet', () => {
  const {engine, Q, S} = split('pl', 0.99);
  assert.equal(S.chapter_four.cards.ozn.outcome, 'reconciled');
  assert.match(page(engine), /^Obóz Zjednoczenia Narodowego\nPrezydent i marszałek się porozumieli\. Ludzie prezydenta wchodzą do OZN, a nasi ministrowie muszą odejść z rządu\./);
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.ok(Object.keys(S.cabinet.portfolios).every(k => S.cabinet.portfolios[k] !== 'pps'));
  assert.ok(!S.parliament.clubs.some(c => c.id === 'zpd'));
  assert.equal(PolishSecurity.presidentCamp(S), false);
});

test('2.14 a strike of ours or a front with the communists after we entered the cabinet makes the split impossible', () => {
  const {Q, S} = members('en');
  assert.ok(PolishSecurity.oznChance(Q) > 0);
  const before = PolishSecurity.oznChance(Q);
  S.strikes.records['zz-test'] = {id: 'zz-test', kind: 'own', status: 'active', started_at: Q.time, pps_support: true};
  assert.equal(PolishSecurity.oznChance(Q), 0);
  S.strikes.records['zz-test'].pps_support = false;
  assert.equal(PolishSecurity.oznChance(Q), before, 'a strike PPS did not back does not count');
});

test('2.14 the election of 1938 after the split: real votes, and the club of the President’s people on a joint list with PPS', () => {
  const {Q, S} = split('en', 0);
  const share = S.chapter_four.president_split.share;
  const votes = {bbwr: 40, pps: 20, zln: 20}, parties = ['bbwr', 'pps', 'zln'];
  const moved = PolishSecurity.presidentVotes(Q, votes, parties);
  assert.ok(Math.abs(moved - 40 * share) < 1e-9);
  assert.ok(Math.abs(votes.zpd - 40 * share) < 1e-9);
  assert.ok(parties.indexOf('zpd') >= 0);
  const alliances = [];
  const list = PolishSecurity.presidentAlliance(S, 'test', alliances, parties);
  assert.deepEqual(list.members, ['pps', 'zpd']);
  assert.equal(list.name_pl, 'PPS i Zjednoczenie Pracy i Demokracji');
  const withLeft = [{id: 'left', members: ['pps', 'psl_wyzwolenie']}];
  PolishSecurity.presidentAlliance(S, 'test', withLeft, parties);
  assert.deepEqual(withLeft[0].members, ['pps', 'psl_wyzwolenie', 'zpd'], 'an existing list of PPS takes the club in');
  // The dissolution of 1938 says that the votes decide.
  Q.time = T(1938, 8);
  S.parliament.next_election = null;
  assert.equal(PolishSecurity.c4Elections(Q, T(1938, 9)) !== null, true);
  assert.equal(S.parliament.next_election.law, null, 'not the electoral law of the sanacja');
  const last = S.chapter_three.notices[S.chapter_three.notices.length - 1].text[1];
  assert.equal(last, 'Prezydent rozwiązuje Sejm, w którym większość ma OZN; nowy Sejm zostanie wybrany 6 listopada 1938 roku. Rząd zmienia ordynację: kandydatów znów zgłaszają partie, a o mandatach zdecydują głosy wyborców.');
});

test('2.14 „Wojskowi szykują zamach” three months after the split, and the coup the month after: the President’s cabinet holds', () => {
  const {engine, Q, S} = split('pl', 0);
  Q.time = T(1937, 4);
  assert.equal(PolishSecurity.armyWarningDue(Q), false, 'three months after the split');
  Q.time = T(1937, 5);
  assert.equal(PolishSecurity.armyWarningDue(Q), true);
  engine.goToScene('polish_event_c4_army_warning');
  assert.match(page(engine), /^Wojskowi szykują zamach\nWojskowi pod wodzą (generała|marszałka) Rydza-Śmigłego szykują zamach\. Uważają, że prezydent, który sprzymierzył się z socjalistami, zdradził dziedzictwo Piłsudskiego/);
  assert.deepEqual(titles(engine), ['Przygotowujemy się na najgorsze']);
  allCost(engine);
  choose(engine, '@ready');
  assert.equal(PolishSecurity.armyCoupDue(Q), false, 'the month after');
  Q.time = T(1937, 6);
  assert.equal(PolishSecurity.armyCoupDue(Q), true);
  turnout(S, 0.2, 0.9);
  engine.goToScene('polish_event_c4_army_coup');
  // The user's note on the report of 2.14: against a cabinet with PPS our organisations defend it at once.
  assert.match(page(engine), /PPS jest w rządzie, więc go broni: wzywa kolejarzy do strajku, a Milicję do walki\. Milicja ma do dyspozycji \d+ os/);
  assert.deepEqual(ids(engine), ['@auto']);
  assert.deepEqual(titles(engine), ['Dalej.']);
  choose(engine, '@auto');
  assert.equal(S.chapter_four.army_coup.commitment, 'both');
  const text = page(engine);
  assert.match(text, /^Zamach wojskowych: rozstrzygnięcie\nZamach wojskowych upada\.\n/);
  assert.match(text, /Oddziały wierne prezydentowi rozbiły zamachowców, a (generał|marszałek) Rydz-Śmigły traci stanowisko generalnego inspektora sił zbrojnych\. Nasz minister obejmuje resort spraw wewnętrznych\./);
  noTrace(text);
  assert.equal(S.cabinet.portfolios.interior, 'pps');
  assert.equal(PolishSecurity.edgeOf(S), 0);
  choose(engine, '@close');
  assert.equal(PolishSecurity.armyCoupDue(Q), false);
  assert.equal(PolishSecurity.presidentCamp(S), true);
});

test('2.14 the coup of the military wins: the military cabinet governs to the end of the chapter, and the club returns to the sanacja', () => {
  const {engine, Q, S} = split('en', 0);
  Q.time = T(1937, 5);
  engine.goToScene('polish_event_c4_army_warning');
  choose(engine, '@ready');
  Q.time = T(1937, 6);
  turnout(S, 0.9, 0.1);
  const bbwr = S.parliament.clubs.find(c => c.id === 'bbwr').seats, zpd = S.parliament.clubs.find(c => c.id === 'zpd').seats;
  S.militia.banned = true;
  engine.goToScene('polish_event_c4_army_coup');
  assert.match(page(engine), /PPS sits in the cabinet, so it defends it: it calls the railway workers to strike\. The Milicja has no free people\./);
  choose(engine, '@auto');
  assert.equal(S.chapter_four.army_coup.commitment, 'rail', 'without free people of the Milicja only the railway workers');
  assert.match(page(engine), /The military take power\./);
  assert.equal(S.cabinet.imposed, 'army_coup');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.equal(S.cabinet.sanacja, true);
  assert.equal(S.parliament.clubs.find(c => c.id === 'bbwr').seats, bbwr + zpd);
  assert.ok(!S.parliament.clubs.some(c => c.id === 'zpd'));
  assert.equal(S.cabinet_crisis || null, null);
  // The military cabinet survives the months to the end of the chapter: no premier of the sanacja replaces it.
  const id = S.cabinet.id;
  for (let t = T(1936, 5); t <= T(1937, 12); t++) assert.equal(PolishSecurity.campPremier(Q, t), null);
  assert.equal(S.cabinet.id, id);
  assert.equal(S.cabinet.pm, 'army_coup');
  assert.equal(S.cabinet.imposed, 'army_coup');
});

test('2.14 the relation of the army with PPS: a hidden scale from 40, raised by armaments and lowered by the communists, the Milicja, the revolution, political strikes and the control of the army', () => {
  const {Q, S} = ours('en', 1937, 5);
  const rel = () => PolishSecurity.armyRelation(S);
  assert.equal(rel(), 40);
  assert.equal(PolishSecurity.armyChance(S), 0.02, '0.002 for each point below 50');
  S.chapter_four.cards.cop = {choice: 'private', t: 0};
  assert.equal(rel(), 45, 'the Central Industrial District of our cabinet');
  S.chapter_four.cards.rod = {choice: 'all', t: 0, ours: true};
  assert.equal(rel(), 50, 'the Government of National Defence');
  assert.equal(PolishSecurity.armyChance(S), 0, 'no coup at 50 or more');
  S.cabinet.partner_ids = S.cabinet.partner_ids.concat(['kpp']);
  assert.equal(rel(), 40, 'the KPP in the cabinet (−10)');
  S.chapter_four.cards.strikes = {choice: 'wide', t: 0};
  S.chapter_four.cards.peasants = {choice: 'strike', t: 0};
  assert.equal(rel(), 30, 'the political strikes (−5 each)');
  Object.assign(S.militia, {banned: false, armed: true, strength: 600});
  assert.equal(rel(), 20, 'an armed Milicja (−10)');
  assert.equal(PolishSecurity.armyChance(S), 0.06, '0.002 for each point below 50');
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {interior: 'kpp'});
  assert.equal(rel(), 10, 'the police in the hands of the KPP (−10)');
  assert.equal(PolishSecurity.armyChance(S), 0.08, 'at most 0.08 a month');
  {
    const o = ours('en', 1937, 5);
    o.S.chapter_four.cards.builds = {choice: 'support', t: 0};
    assert.equal(PolishSecurity.armyRelation(o.S), 45, 'backing the great building works of the sanacja');
    o.S.history.reasons.push({t: 0, kind: 'army_control'});
    assert.equal(PolishSecurity.armyRelation(o.S), 35, 'the control of the army irritates the officers (−10)');
    o.S.chapter_four.army_coup = {case: 'ours'};
    const shares = PolishSecurity.armyShares(o.S, {case: 'ours'});
    assert.ok(Math.abs(shares.rebels - (0.34 + 0.002 * 15) * 0.85) < 1e-6, 'but fewer officers go with the plotters: ' + shares.rebels);
  }
});

test('2.14 the coup against any cabinet with PPS ministers comes with a chance of the month; the rebels have 34% and more with a worse relation (B)', () => {
  {
    const {engine, Q, S} = ours('pl', 1937, 4);
    S.rng.rolls['chapter_four:army_coup:t' + T(1937, 4)] = 0;
    assert.equal(PolishSecurity.armyWarningDue(Q), false, 'from V 1937');
    Q.time = T(1937, 5);
    S.rng.rolls['chapter_four:army_coup:t' + Q.time] = 0.03;
    assert.equal(PolishSecurity.armyCoupCase(Q), null, 'the roll of the month is above the chance of 0.02');
    Q.time = T(1937, 6);
    S.rng.rolls['chapter_four:army_coup:t' + Q.time] = 0.01;
    assert.equal(PolishSecurity.armyCoupCase(Q), 'ours');
    engine.goToScene('polish_event_c4_army_warning');
    assert.match(page(engine), /Uważają, że gdy Polsce grozi wojna, socjaliści nie mogą zasiadać w rządzie/);
    choose(engine, '@ready');
    Q.time = T(1937, 7);
    turnout(S, 0.2, 0.9);
    engine.goToScene('polish_event_c4_army_coup');
    assert.match(page(engine), /Wojskowi żądają ustąpienia naszego rządu, a rząd odmawia\./);
    choose(engine, '@auto');
    assert.equal(S.chapter_four.army_coup.shares.rebels, 0.36, '34% and 0.002 for each point below 50');
    assert.match(page(engine), /Oddziały wierne rządowi rozbiły zamachowców, a generalny inspektor sił zbrojnych traci stanowisko\. Nasz minister obejmuje resort spraw wojskowych\./);
    assert.equal(S.cabinet.portfolios.reichswehr, 'pps');
  }
  {
    const {Q, S} = ours('en', 1937, 5);
    S.cabinet.party = 'psl_wyzwolenie';
    S.cabinet.portfolios.reichswehr = 'pps';
    S.rng.rolls['chapter_four:army_coup:t' + Q.time] = 0;
    assert.equal(PolishSecurity.armyCoupCase(Q), 'ours', 'also under another premier and with our minister of Military Affairs');
    S.cabinet.pps_mode = 'external_support';
    assert.equal(PolishSecurity.armyCoupCase(Q), null, 'not when PPS only backs the cabinet from outside');
  }
  {
    const {Q, S} = ours('en', 1937, 5);
    S.chapter_four.cards.cop = {choice: 'public', t: 0};
    S.chapter_four.cards.builds = {choice: 'support', t: 0};
    S.rng.rolls['chapter_four:army_coup:t' + Q.time] = 0;
    assert.equal(PolishSecurity.armyCoupCase(Q), null, 'no coup with a relation of 50');
  }
});

test('2.14 the President’s camp defended from outside: PPS chooses to defend him or stand aside', () => {
  const {engine, Q, S} = split('en', 0);
  // PPS left the cabinet of the President before the coup, while his people stay in it.
  Object.assign(S.cabinet, {pps_mode: 'opposition', partner_ids: ['zpd']});
  for (const key of Object.keys(S.cabinet.portfolios)) if (S.cabinet.portfolios[key] === 'pps') S.cabinet.portfolios[key] = 'expert';
  Q.time = T(1937, 5);
  engine.goToScene('polish_event_c4_army_warning');
  choose(engine, '@ready');
  Q.time = T(1937, 6);
  turnout(S, 0.2, 0.9);
  engine.goToScene('polish_event_c4_army_coup');
  assert.deepEqual(ids(engine), ['@stance']);
  choose(engine, '@stance');
  assert.deepEqual(titles(engine), ['We defend the President', 'We stand aside']);
  const zpd = S.actors.relations.zpd;
  choose(engine, '@aside');
  assert.match(page(engine), /the President’s people turn from us \(−5\)/);
  assert.equal(S.actors.relations.zpd, Math.max(0, zpd - 5));
});

test('2.14 „Piłsudczycy po śmierci Marszałka” under the sanacja: they leave or we keep them (P1A)', () => {
  {
    const {engine, Q, S} = at('pl', 1935, 7);
    assert.equal(PolishSecurity.heirsDue(Q), false, 'the faction already left in this campaign');
    const f = S.actors.pps.factions.pilsudczycy;
    f.spent = false;
    f.strength = 8;
    assert.equal(PolishSecurity.heirsDue(Q), true);
    engine.goToScene('polish_event_c4_heirs');
    assert.match(page(engine), /^Piłsudczycy po śmierci Marszałka\nPo śmierci Marszałka piłsudczycy, którzy zostali w PPS, chcą przejść do sanacji\./);
    assert.deepEqual(titles(engine), ['Pozwalamy im odejść', 'Zatrzymujemy ich']);
    allCost(engine);
    choose(engine, '@leave');
    assert.match(page(engine), /^Piłsudczycy po śmierci Marszałka\nPiłsudczycy odchodzą z PPS/);
    assert.equal(f.spent, true);
    assert.equal(PolishSecurity.heirsDue(Q), false);
  }
  {
    const {engine, Q, S} = at('en', 1935, 7);
    const f = S.actors.pps.factions.pilsudczycy;
    f.spent = false;
    f.strength = 8;
    engine.goToScene('polish_event_c4_heirs');
    choose(engine, '@keep');
    assert.equal(f.spent, false);
    assert.equal(S.chapter_four.cards.heirs.choice, 'keep');
  }
});

test('2.14 „Piłsudczycy po śmierci Marszałka” when he died out of power and we were close to him: his people come to PPS (P1A)', () => {
  const {engine, Q, S} = at('pl', 1935, 7);
  const f = S.actors.pps.factions.pilsudczycy;
  f.spent = false;
  f.strength = 8;
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active'});
  S.chapter_four.pils_outside = true;
  S.chapter_four.pils_relation = 59;
  assert.equal(PolishSecurity.heirsDue(Q), false, 'only with good relations (60)');
  S.chapter_four.pils_relation = 60;
  assert.equal(PolishSecurity.heirsDue(Q), true);
  engine.goToScene('polish_event_c4_heirs');
  assert.match(page(engine), /^Piłsudczycy po śmierci Marszałka\nPiłsudski zmarł, nie sprawując władzy, a jego zwolennicy spoza PPS szukają dla siebie miejsca w polityce\./);
  assert.deepEqual(titles(engine), ['Przyjmujemy jego ludzi i hasła', 'Żegnamy Marszałka i idziemy swoją drogą']);
  allCost(engine);
  const poll = PolishElectorate.votes(S).pps, strength = f.strength;
  choose(engine, '@accept');
  assert.ok(PolishElectorate.votes(S).pps > poll);
  assert.ok(f.strength > strength);
});

test('2.14 chapter IV enters with the relation with Piłsudski at his death', () => {
  const {S} = opened('en');
  assert.equal(S.chapter_four.pils_relation, 0);
  assert.equal(S.chapter_four.pils_outside, false, 'he died as the leader of the sanacja');
});
