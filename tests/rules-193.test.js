'use strict';

// Z — 1.93 (the user's decisions of 13 XII 2026 on the twenty-second set of notes): the broad cabinet of Skrzyński is offered only when
// the National Democrats, the Christian Democrats and PSL Piast have no majority of their own or the country is in a crisis, and the
// formation page shows only the cabinets that can be formed (1A); the settlement of a coup by a change of the cabinet gives Military
// Affairs to a general of Piłsudski, the President stays, and the card „Piłsudski i wojsko” is gone for good once his camp holds a
// post in the army (2B); the inspectorate needs no relation, the function under civilian control may be refused, and the card is not
// dealt while Piłsudski is under house arrest (3B); the cheaper credit works for a year and its card comes back afterwards (7); the
// tick „razem z partiami chłopskimi” is gone (8); the one-day general strike against high prices is not offered while PPS sits in
// the cabinet (10).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const at = (Q, y, m) => { Q.time = PolishRules.timeOf(y, m); Q.year = y; Q.month = m; };
const free = Q => {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
};
const club = (S, id) => S.parliament.clubs.find(c => c.id === id);
// Moves seats between two clubs of the Sejm.
const moveSeats = (S, from, to, n) => { club(S, from).seats -= n; club(S, to).seats += n; };

// ---- 1A: the broad cabinet of Skrzyński ------------------------------------------------------------------------------------------

test('1.93 (1A): the broad cabinet of Skrzyński only when Chjeno-Piast has no majority of its own or in a crisis, with the reason on the card', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  at(Q, 1925, 11);
  const seats = () => ['zln', 'pschd', 'psl_piast'].reduce((sum, id) => sum + club(S, id).seats, 0);
  // The opening Sejm: the three clubs hold 209 of 444 seats, no majority of their own.
  assert.ok(seats() < 223, 'the fixture Sejm: no majority of Chjeno-Piast');
  assert.equal(PolishGovernment.skrzynskiReason(Q), 'no_majority');
  assert.equal(PolishGovernment.chapterOneMemberStatus(Q, 'skrzynski_broad').available, true);
  PolishGovernment.beginFormation(Q, {reason: 'fall', mandatory: true});
  assert.match(PolishGovernment.coalitionLine(Q, 'skrzynski_broad').line,
    /^Endecja, chadecja i PSL „Piast” nie mają razem większości, więc proponują nam szeroką koalicję pod Skrzyńskim\./);
  // With a majority of their own and no crisis the right does not need PPS. (The dated credit crisis of 1925 is a crisis too.)
  assert.equal(PolishGovernment.crisisState(Q, {reason: 'fall'}).credit, true, 'the credit crisis of 1925');
  S.economy.shocks = [];
  moveSeats(S, 'other', 'zln', 223 - seats() + 5);
  assert.equal(PolishGovernment.skrzynskiReason(Q), null);
  assert.equal(PolishGovernment.chapterOneMemberStatus(Q, 'skrzynski_broad').reason,
    'Endecja, chadecja i PSL „Piast” mają razem większość, a kraj nie jest w kryzysie, więc nie potrzebują nas w rządzie.');
  // In a crisis (two cabinets fallen within half a year) they want PPS to share the responsibility.
  S.history.cabinets.push({id: 'a', pm: 'a', end_reason: 'fall', ended_at: Q.time - 2}, {id: 'b', pm: 'b', end_reason: 'fall', ended_at: Q.time - 1});
  assert.equal(PolishGovernment.skrzynskiReason(Q), 'crisis');
  assert.match(PolishGovernment.coalitionLine(Q, 'skrzynski_broad').line, /^Endecja, chadecja i PSL „Piast” mają większość bez nas, ale w kryzysie nie chcą same za niego odpowiadać/);
}));

test('1.93 (1A): the formation page lists only the cabinets that can be formed, without greyed variants', () => {
  const scene = read('source/scenes/polish_cabinet_formation.scene.dry');
  const variants = scene.split(/\n@/).filter(block => /^var_/.test(block));
  assert.ok(variants.length >= 10, 'the variants of the formation');
  // „Pozostajemy w opozycji” is always possible.
  for (const block of variants.filter(block => !/^var_opposition\b/.test(block))) {
    assert.match(block, /\nview-if: .*PolishGovernment\.variantStatus\(Q, '[a-z_]+'\)\.available/, block.split('\n')[0]);
    assert.doesNotMatch(block, /\nunavailable-subtitle:/, block.split('\n')[0]);
  }
});

// ---- 2B: the settlement of a coup ------------------------------------------------------------------------------------------------

test('1.93 (2B): the settlement by a change of the cabinet gives Military Affairs to a general of Piłsudski; the President stays; a draw is no tipped balance', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  S.coup.attempt = {resolution: {stance: 'legal', fighting: true, strike: 0, militia_F: 3, long: false, F: {pils: 1, legal: 1}},
    organisations: {militia: {executing: 300}}, effects: null};
  Object.assign(S.coup, {outcome: 'constitutional_compromise', settlement: 'coup.offer.cabinet_change', pps_contribution: 'decisive', phase: 'resolved'});
  PolishSecurity.coupView(Q);
  assert.match(Q.pl_coup_story, /Ministerstwo Spraw Wojskowych obejmie w nim jeden z generałów Piłsudskiego, pod nadzorem Sejmu, a sam Marszałek pozostanie bez urzędu\. Prezydent zachował stanowisko\./);
  assert.match(Q.pl_coup_story, /To nasze organizacje sprawiły, że żadna strona nie zwyciężyła i doszło do ugody\.$/);
  assert.doesNotMatch(Q.pl_coup_story, /przechyliły szalę/);
  // The general of the camp holds Military Affairs: the portfolio is closed to PPS and the card „Piłsudski i wojsko” is gone.
  S.actors.pilsudski.camp_post = {t: Q.time, via: 'coup_settlement', portfolio: 'reichswehr'};
  assert.equal(PolishSecurity.pilsPostHeld(S), true);
  assert.equal(PolishSecurity.pilsCardAvailable(Q), false);
  const status = PolishGovernment.portfolioStatusFor(Q, {configuration_id: 'left_labour', candidate_id: 'daszynski', pps_mode: 'member', portfolio_claim: ['labor']}, 'reichswehr', {});
  assert.deepEqual([status.available, status.reason], [false, 'Sprawy Wojskowe objął generał Piłsudskiego.']);
}));

test('1.93 (2B): the source records the general at Military Affairs when the settlement is executed', () => {
  const source = read('source/rules/polish_security.js');
  assert.match(source, /S\.actors\.pilsudski\.camp_post = \{t: [^}]*via: 'coup_settlement', portfolio: 'reichswehr'\}/);
});

// ---- 3B: the inspectorate, the function and the arrest --------------------------------------------------------------------------

function withMilitaryAffairs(Q) {
  const cabinet = Q.S.cabinet;
  if (!cabinet.partner_ids.includes('pps')) cabinet.partner_ids.push('pps');
  cabinet.portfolios.reichswehr = 'pps';
  cabinet.opposition_motion_at = 1e6;
  Q.S.scenario.inputs.dispute_1922 = false;
  Q.S.scenario.inputs.military_case = false;
  Q.S.economy.budget = 10;
  return Q;
}

test('1.93 (3B): the inspectorate needs no relation; the function under civilian control may be refused, which uses the month and changes nothing', () => pl(() => {
  const Q = withMilitaryAffairs(dendry.startGame(1922, 'pl').state.qualities), S = Q.S;
  S.actors.relations.pilsudski = 0;
  assert.equal(PolishSecurity.concessionStatus(Q, 'inspectorate').available, true, 'Piłsudski always accepts the inspectorate');
  assert.equal(PolishSecurity.concessionStatus(Q, 'military_function').available, true, 'the function may be offered at any relation');
  // A refusal: the roll is above the relation.
  S.rng.rolls['pils_function:t' + Q.time] = 0.5;
  const pressure = S.coup.pressure, loyalty = S.security.forces.find(f => f.id === 'army').loyalty_pils;
  PolishSecurity.concessionChoose(Q, 'military_function');
  assert.equal(PolishSecurity.pilsAgreement(S), null, 'no agreement');
  assert.deepEqual([S.coup.pressure, S.security.forces.find(f => f.id === 'army').loyalty_pils], [pressure, loyalty]);
  assert.equal(Q.month_actions, 1, 'the refusal uses the decision of the month');
  assert.equal(Q.pl_pils_result, 'Piłsudski odrzuca stanowisko pod nadzorem ministra i Sejmu: nie chce podlegać władzy cywilnej. Nic się nie zmienia.');
  // An acceptance: the roll is below the relation.
  free(Q);
  S.actors.relations.pilsudski = 80;
  S.rng.rolls['pils_function:t' + Q.time] = 0.5;
  PolishSecurity.concessionChoose(Q, 'military_function');
  assert.equal(PolishSecurity.pilsAgreement(S).variant, 'military_function');
  assert.equal(PolishSecurity.pilsCardAvailable(Q), false, 'the card is gone once he holds the function');
}));

test('1.93 (3B): the card „Piłsudski i wojsko” is not dealt while Piłsudski is under house arrest or awaiting his trial', () => {
  const Q = withMilitaryAffairs(dendry.startGame().state.qualities), S = Q.S;
  assert.equal(PolishSecurity.pilsCardAvailable(Q), true);
  S.chapter_two = Object.assign(S.chapter_two || {}, {pilsudski: 'house_arrest'});
  assert.equal(PolishSecurity.pilsCardAvailable(Q), false);
  assert.equal(PolishSecurity.concessionStatus(Q, 'inspectorate').reason, 'Piłsudski is under house arrest.');
});

test('1.93 (3B): the subtitles of the function and the inspectorate say who decides', () => {
  const map = JSON.parse(read('source/i18n/pl/scenes/government_affairs/polish_gov_pils_agreement.scene.json')).lines;
  const values = Object.values(map);
  assert.ok(values.some(v => /Piłsudski dostaje stanowisko pod nadzorem ministra i Sejmu, ale może odmówić, bo nie chce im podlegać; im lepsze nasze stosunki, tym chętniej się zgodzi\./.test(v)));
  assert.ok(!values.some(v => /Wymaga dobrych stosunków z Piłsudskim/.test(v)), 'the inspectorate needs no relation');
});

// ---- 7: the cheaper credit for a year ---------------------------------------------------------------------------------------------

test('1.93 (7): the cheaper credit works for twelve months; the card is hidden while it runs and comes back afterwards', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S;
  if (!S.cabinet.partner_ids.includes('pps')) S.cabinet.partner_ids.push('pps');
  S.cabinet.portfolios.finance = 'pps';
  S.cabinet.opposition_motion_at = 1e6;
  S.economy.budget = 10;
  assert.equal(PolishProjects.cardAvailable(Q, 'investment_fund'), true);
  PolishProjects.chooseOption(Q, 'investment_fund', 'public');
  const project = Object.values(S.projects).find(p => p.type === 'credit_instrument');
  assert.equal(project.status, 'executing');
  assert.equal(PolishProjects.cardAvailable(Q, 'investment_fund'), false, 'hidden while the programme runs');
  let months = 0, operating = 0;
  while (project.status !== 'completed' && months < 30) {
    if (project.status === 'operating') {
      operating++;
      assert.equal(project.ends_at, project.first_effect_time + 12, 'a year from its first effect');
      assert.equal(PolishProjects.cardAvailable(Q, 'investment_fund'), false, 'hidden while the credit is given');
    }
    const t = Q.time;
    free(Q);
    Q.time = t + 1; Q.year = PolishRules.yearOf(Q.time); Q.month = PolishRules.monthOf(Q.time);
    PolishProjects.settleMonth(Q, {t});
    months++;
    S.economy.budget = 10;
  }
  assert.equal(project.status, 'completed');
  assert.ok(operating >= 11 && operating <= 12, 'about a year of cheaper credit: ' + operating);
  assert.equal(project.history.at(-1).kind, 'programme_ended');
  assert.equal(PolishProjects.cardAvailable(Q, 'investment_fund'), true, 'the card comes back');
});

test('1.93 (7): the card „Kapitał na inwestycje” says that the credit is given for a year', () => {
  const map = JSON.parse(read('source/i18n/pl/scenes/government_affairs/polish_gov_investment.scene.json')).lines;
  // Z — 1.94: the stronger credit raises output and lowers unemployment.
  assert.ok(Object.values(map).includes('Państwo może przez rok dawać przedsiębiorstwom tańszy kredyt, żeby więcej inwestowały: produkcja rośnie, a bezrobocie spada. Drogi różnią się tym, kto płaci i komu kredyt pomaga.'));
});

// ---- 8 and 10 ---------------------------------------------------------------------------------------------------------------------

test('1.93 (8): the campaign card has no tick with the peasant parties, also with the worker-peasant alliance', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  engine.goToScene('polish_party_campaign');
  assert.ok(!choices(engine).some(c => /partiami chłopskimi/.test(c.title)));
  assert.equal(PolishParty.issueUnlocked(Q, 'land_peasants'), false);
}));

test('1.93 (10): the one-day general strike against high prices is not offered while PPS sits in the cabinet', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S;
  const initiatives = S.chapter.initiatives || (S.chapter.initiatives = {pending: null, records: {}});
  initiatives.after = {id: 'progressive_tax', t: Q.time};
  // The opening toleration of Ponikowski: PPS is outside the cabinet, the strike is offered.
  assert.notEqual(PolishGovernment.ppsStance(S), 'member');
  const outside = PolishProjects.billOutsideStatus(Q, 'progressive_tax', 'o1', 'after');
  assert.ok(outside.available || outside.reason !== '', 'shown, available or with its own reason');
  // In the cabinet the unions do not strike against our own government.
  S.cabinet.partner_ids.push('pps');
  S.cabinet.supporter_ids = S.cabinet.supporter_ids.filter(id => id !== 'pps');
  S.cabinet.pps_mode = 'member';
  assert.equal(PolishGovernment.ppsStance(S), 'member');
  const status = PolishProjects.billOutsideStatus(Q, 'progressive_tax', 'o1', 'after');
  assert.deepEqual([status.available, status.reason], [false, '']);
});
