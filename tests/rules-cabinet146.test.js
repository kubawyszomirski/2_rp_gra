'use strict';

// Z — 1.46 (decisions R1A, R2 "between A and B" and R3A of 28 XI 2026): in chapter I PPS enters a cabinet only in the broad cabinet of
// Skrzyński (XI 1925 – V 1926) or, rarely and against history, in a centre-left cabinet with PSL Wyzwolenie, PSL Piast and NPR in a
// crisis of 1923–1925 with friendly relations (65) with all three; other cabinets PPS supports or tolerates. From April 1926 a cabinet
// with PPS plans cuts of the budget: PPS stays and puts its name to them, fights for 2 resources (the card comes back in a quarter)
// or leaves the cabinet.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const status = (Q, id) => PolishGovernment.chapterOneMemberStatus(Q, id);
function game(year, month) {
  const Q = dendry.startGame().state.qualities;
  Q.time = PolishRules.timeOf(year, month); Q.year = year; Q.month = month;
  return Q;
}

test('Rząd w rozdziale I 1.46 (R1A): a cabinet with PPS only with Skrzyński or a friendly centre-left; cabinets of experts stay open', () => {
  const Q = game(1923, 6);
  for (const id of ['left_minority', 'left_labour', 'pps_majority', 'broad_centre', 'national_unity']) {
    assert.match(status(Q, id).reason, /only in the broad cabinet of Skrzyński/, id);
  }
  assert.equal(status(Q, 'expert').available, true, 'PPS can support a cabinet of experts');
  assert.equal(status(Q, 'skrzynski_broad').available, true, 'the window of Skrzyński decides by his candidacy');
  assert.equal(PolishGovernment.configurationStatus(Q, 'left_minority', {}).available, false);
  Q.S.chapter.number = 2;
  assert.equal(status(Q, 'left_minority').available, true, 'a later chapter lifts the rule');
});

test('Rząd w rozdziale I 1.46 (R2): the centre-left needs friendly relations with PSL Wyzwolenie, PSL Piast and NPR, in 1923–1925', () => {
  const Q = game(1923, 6);
  for (const [id, value] of Object.entries({ psl_wyzwolenie: 70, psl_piast: 60, npr: 70 })) Q.S.actors.relations[id] = value;
  PolishRules.setLanguage('pl');
  try {
    assert.equal(status(Q, 'centre_left').reason, 'Do centrolewicy potrzebne są przyjazne stosunki z PSL „Piast”.');
  } finally {
    PolishRules.setLanguage('en');
  }
  Q.S.actors.relations.psl_piast = 65;
  assert.equal(status(Q, 'centre_left').available, true);
  const early = game(1922, 11);
  for (const id of ['psl_wyzwolenie', 'psl_piast', 'npr']) early.S.actors.relations[id] = 80;
  assert.match(status(early, 'centre_left').reason, /only in the broad cabinet of Skrzyński/, 'not after the election of 1922');
});

test('Rząd w rozdziale I 1.46: a fixture opens the rule, the bots keep it', () => {
  const engine = dendry.startGame();
  assert.equal(engine.state.qualities.S.chapter.cabinet_rule, undefined, 'a new game keeps the rule of chapter I');
});

function cabinetWithPps(year, month) {
  const Q = game(year, month);
  Object.assign(Q.S.cabinet, { pm: 'skrzynski', pm_name: 'Aleksander Skrzyński', party: null, partner_ids: ['pps', 'psl_piast', 'npr', 'pschd', 'zln'],
    supporter_ids: [], pps_mode: 'member', status: 'active', portfolios: Object.assign({}, Q.S.cabinet.portfolios, { labor: 'pps', finance: 'zln' }) });
  Q.S.party_orgs.cash = 5;
  return Q;
}

test('Cięcia budżetowe 1.46 (R3A): from April 1926 a cabinet with PPS plans cuts; staying puts our name to them and costs voters and the Left', () => {
  const before = cabinetWithPps(1926, 3);
  assert.equal(PolishProjects.cutsActive(before), false, 'not before April 1926');
  const Q = cabinetWithPps(1926, 4);
  assert.equal(PolishProjects.cutsActive(Q), true);
  assert.deepEqual(PolishRules.urgentCardIds().includes('polish_gov_budget_cuts'), true);
  PolishProjects.cutsView(Q);
  assert.equal(Q.pl_cuts_intro, 'The cabinet plans cuts of the budget and expects PPS to back them. We can put our name to them, fight to persuade our partners, or leave the cabinet.');
  const lewica = Q.S.actors.pps.factions.lewica.dissent, pool = Q.S.economy.budget;
  assert.match(PolishProjects.cutsChoose(Q, 'stay'), /^PPS stays and puts its name to the cuts/);
  assert.ok(Q.S.actors.pps.factions.lewica.dissent > lewica, 'the Left is displeased');
  assert.ok(Q.S.economy.budget > pool, 'the budget gains');
  assert.equal(PolishProjects.cutsActive(Q), false, 'once');
});

test('Cięcia budżetowe 1.46 (R3A): fighting costs 2 resources and brings the card back in a quarter; leaving takes PPS out of the cabinet', () => {
  const Q = cabinetWithPps(1926, 4);
  const zln = Q.S.actors.relations.zln;
  assert.match(PolishProjects.cutsChoose(Q, 'fight'), /the cabinet will come back to them in a quarter/);
  assert.deepEqual([Q.S.party_orgs.cash, Q.S.actors.relations.zln, PolishProjects.cutsActive(Q)], [3, zln - 2, false], 'the party of the Treasury is displeased');
  Q.time += 3;
  assert.equal(PolishProjects.cutsActive(Q), true, 'the same card in a quarter');
  Q.S.party_orgs.cash = 1;
  assert.deepEqual([PolishProjects.cutsStatus(Q, 'fight').available, PolishProjects.cutsStatus(Q, 'fight').reason], [false, 'Needs 2 resources.']);
  assert.match(PolishProjects.cutsChoose(Q, 'leave'), /^PPS leaves the cabinet over the cuts/);
  assert.equal(PolishGovernment.ppsStance(Q.S) === 'member', false);
  assert.equal(PolishProjects.cutsActive(Q), false);
});
