const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, mock, beforeEach, afterEach } = require('node:test');
const { convertJSONToGame, DendryEngine, NullUserInterface } = require('dendrynexus/lib/engine');
// The page loads the rules module before core.js and installs the engine hooks; the engine tests
// load the same built copies.
globalThis.PolishRules = require(path.join(__dirname, '..', 'out', 'html', 'polish_rules.js'));
globalThis.PolishInstitutions = require(path.join(__dirname, '..', 'out', 'html', 'polish_institutions.js'));
globalThis.PolishEconomy = require(path.join(__dirname, '..', 'out', 'html', 'polish_economy.js'));
globalThis.PolishGovernment = require(path.join(__dirname, '..', 'out', 'html', 'polish_government.js'));
globalThis.PolishElectorate = require(path.join(__dirname, '..', 'out', 'html', 'polish_electorate.js'));
globalThis.PolishProjects = require(path.join(__dirname, '..', 'out', 'html', 'polish_projects.js'));
globalThis.PolishParty = require(path.join(__dirname, '..', 'out', 'html', 'polish_party.js'));
globalThis.PolishUnions = require(path.join(__dirname, '..', 'out', 'html', 'polish_unions.js'));
globalThis.PolishPolitics = require(path.join(__dirname, '..', 'out', 'html', 'polish_politics.js'));
globalThis.PolishSecurity = require(path.join(__dirname, '..', 'out', 'html', 'polish_security.js'));
globalThis.PolishForeign = require(path.join(__dirname, '..', 'out', 'html', 'polish_foreign.js'));
require(path.join(__dirname, '..', 'out', 'html', 'polish_engine_hooks.js')).install(DendryEngine.prototype, globalThis.PolishRules);

// Use the actual compiled Dendry engine, including calls, conditions, event
// selection and navigation. The existing suite separately tests individual effects.
const gameJSON = fs.readFileSync(path.join(__dirname, '..', 'out', 'game.json'), 'utf8');
const diagnostics = [];
mock.method(console, 'log', (...args) => {
  if (String(args[0]).startsWith('Error')) diagnostics.push(args.map(String).join(' '));
});
beforeEach(() => { diagnostics.length = 0; });
afterEach(() => { assert.deepEqual(diagnostics, [], 'Dendry must not silently swallow script/condition errors'); });

const seats = {
  kpp: 2, pps: 35, npr: 22, psl_wyzwolenie: 25, psl_piast: 99,
  pschd: 27, zln: 83, minorities_bloc: 17, other: 134,
};
// Nine portfolios (technical reference 8.5, 20.1.1): public works are part of Labour.
const portfolioKeys = ['labor', 'interior', 'finance', 'economic', 'justice',
  'foreign', 'agriculture', 'reichswehr', 'education'];
const { formCabinet } = require('./helpers/dendry');

function createEngine() {
  let game;
  convertJSONToGame(gameJSON, (error, result) => {
    if (error) throw error;
    game = result;
  });
  const ui = new NullUserInterface();
  ui.paragraphs = [];
  ui.newPage = () => { ui.paragraphs = []; };
  ui.displayContent = (content) => { ui.paragraphs.push(...content); };
  const engine = new DendryEngine(ui, game);
  // Inherited scenes use window.dendryUI.dendryEngine and the page's d3 charts. Outside the
  // browser this stand-in points at the running engine and leaves the charts out.
  globalThis.window = { dendryUI: { dendryEngine: engine } };
  globalThis.d3 = undefined;
  engine.beginGame([1922]);
  return engine;
}

function choose(engine, id) {
  const choices = engine.getCurrentChoices();
  const index = choices.findIndex((choice) => choice.id === id);
  assert.ok(index >= 0, `${id} missing in ${engine.state.sceneId}: ${choices.map((c) => c.id)}`);
  assert.equal(choices[index].canChoose, true, `${id} must be eligible`);
  engine.choose(index);
}

// Z — 1.66 (decision 2): Piłsudski's speech of the opening month came first as the event B2. Z — 1.69 (decision 4A of 9 XII 2026): the
// speech waits until September 1922, so the game opens on the page of the month.
function passOpeningEvent(engine) {
  assert.notEqual(engine.state.sceneId, 'polish_event_pils_criticism', 'no speech in the opening month');
}

function startGame() {
  const engine = createEngine();
  choose(engine, 'root.start');
  choose(engine, 'root.1928_main');
  passOpeningEvent(engine);
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}

// Z — 1.63: the toleration of Ponikowski exists only in games saved before the July opening; such a game starts from the save of
// January 1922 made by version 1.62 (tests/helpers/dendry.js, startJanuaryGame).
function startJanuaryGame() {
  const engine = createEngine();
  engine.setState(JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'january1922_en.json'), 'utf8')));
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}

function content(engine) {
  return JSON.stringify(engine.ui.paragraphs);
}

function condition(engine, id, field = 'viewIf') {
  return engine._runPredicate(engine.game.scenes[id][field], true);
}

function parliamentaryShares(Q) {
  return Object.fromEntries(Q.parties.map((party) => [party, Q[`${party}_r`]]));
}

function playEligibleFixture(engine, id) {
  // Pick a deterministic card from the real eligible deck, then use ordinary
  // play/choice navigation. Random draw order is not the mechanic under test.
  assert.ok(engine._compileChoices(engine.game.scenes['main.party'])
    .some((choice) => choice.id === id && choice.canChoose));
  engine.state.currentHands.main = [{ id, title: id }];
  engine.playCard(id);
}

test('fresh opening initializes exactly 444 MPs independently from polling', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  assert.deepEqual(Q.opening_sejm_seats, seats);
  assert.equal(Object.values(Q.opening_sejm_seats).reduce((sum, n) => sum + n), 444);
  assert.equal(Q.sejm_total_seats, 444);
  assert.equal(Q.opening_sejm_active, 1);
  for (const [party, count] of Object.entries(seats)) {
    assert.equal(Q[`${party}_r`], 100 * count / 444);
    assert.equal(Q[`old_${party}_r`], Q[`${party}_r`]);
  }
  assert.ok(Math.abs(Object.values(parliamentaryShares(Q)).reduce((sum, n) => sum + n) - 100) < 1e-9);
  assert.equal(Q.spd_r, Q.pps_r);
  assert.notEqual(Q.pps_r, Q.pps_normalized * 100);
  assert.deepEqual(Q.election_records, []);
});

test('opening offices, the cabinet of Nowak and all nine portfolios grant no executive powers', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  // Z — 1.63 (decisions 1A, 2A): the game opens in July 1922 with the cabinet of Nowak and PPS outside it, with no agreement.
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.S.cabinet.pps_mode, 'opposition');
  assert.deepEqual(Q.S.agreements, {});
  assert.equal(Q.head_of_state_office, 'naczelnik_panstwa');
  assert.equal(Q.head_of_state_name, 'Józef Piłsudski');
  assert.equal(Q.president, '');
  assert.equal(Q.chancellor, 'Julian Nowak');
  assert.equal(Q.chancellor_party, 'expert_cabinet');
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.polish_opening_government_active, 0);
  for (const key of ['spd_in_government', 'pps_in_government', 'spd_caretaker',
    'spd_toleration', 'minorities_toleration', 'z_in_government', 'dvp_in_government', 'dnvp_in_government']) {
    assert.equal(Q[key], 0, key);
  }
  assert.deepEqual(Object.keys(Q.polish_portfolios), portfolioKeys);
  for (const key of portfolioKeys) {
    assert.equal(Q[`${key}_minister`], '');
    assert.equal(Q[`${key}_minister_party`], 'expert');
  }
  assert.equal(Q.public_works_minister_party, '', 'no tenth portfolio');
  for (const id of ['fiscal_policy', 'police', 'military_policy', 'judiciary',
    'foreign_policy', 'agricultural_policy', 'labor_affairs', 'shuffle_cabinet',
    'education_science', 'constitutional_reform', 'dealing_with_toleration', 'cabinet']) {
    assert.equal(condition(engine, id), false, id);
  }
  assert.equal(Q.pilsudczycy_strength, 35);
  assert.equal(Q.pilsudczycy_dissent, 5);
  assert.equal(Q.n_advisors, 3);
  assert.equal(Q.pps_militia_strength, 200);
  assert.equal(Q.pps_militia_militancy, 0.1);
  // Retain force compatibility; it no longer authorizes opening police commands.
  assert.equal(Q.spd_prussia, 1);
});

test('opening, status and read-only cabinet agree without changing time or membership', () => {
  const engine = createEngine();
  choose(engine, 'root.start');
  const opening = content(engine);
  // Z — 1.66 (decision 1A): the page no longer tells the dispute of the summer, so Korfanty is not named.
  for (const name of ['Józef Piłsudski', 'Naczelnik Państwa', 'Julian Nowak', 'March Constitution', '5 November 1922']) {
    assert.ok(opening.includes(name), name);
  }
  assert.doesNotMatch(opening, /Ponikowski|January/);
  assert.doesNotMatch(opening, /Hindenburg|Marx|Kautsky/);
  choose(engine, 'root.1928_main');
  passOpeningEvent(engine);
  engine.goToScene('status');
  assert.doesNotMatch(content(engine), /Ponikowski|Hindenburg|Chancellor:/);
  engine.goToScene('status.politics');
  // Z — 0.65: the sidebar gives only the number of MPs. Z — 0.69: so does the parliament legend of the Library.
  assert.match(content(engine), /"35 MPs"/);
  assert.doesNotMatch(content(engine), /% of seats/);
  engine.goToScene('backSpecialScene');
  engine.goToScene('library');
  choose(engine, 'library.government');
  const cabinet = content(engine);
  // Z — 2.48: the nine ministries in the language of the game.
  for (const label of ['Labour and Social Welfare', 'Internal Affairs', 'Treasury', 'Industry and Trade', 'Justice', 'Foreign Affairs', 'Agriculture and State Domains',
    'Military Affairs', 'Religious Affairs and Public Education']) {
    assert.ok(cabinet.includes(label), label);
  }
  // Z — 1.63: every portfolio of the cabinet of Nowak is held by a non-party expert.
  assert.ok((cabinet.match(/non-party expert/g) || []).length >= 9);
  assert.doesNotMatch(cabinet, /Ponikowski/);
  assert.match(cabinet, /\. PPS: ","Opposition"/, 'PPS outside the cabinet');
  assert.equal(engine.state.qualities.time, 7);
  assert.equal(engine.state.qualities.spd_in_government, 0);
  choose(engine, 'library');
  choose(engine, 'library.figures');
  const figures = content(engine);
  assert.match(figures, /"35 MPs"/);
  assert.doesNotMatch(figures, /% of seats|Percentages are rounded|Seats %/);
  engine.goToScene('backSpecialScene');
  assert.equal(engine.state.sceneId, 'main');
});

test('campaign choice, consequences, event processing and August preserve government and seats', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  engine.goToScene('library');
  choose(engine, 'library.demographics');
  engine.goToScene('backSpecialScene');
  const before = parliamentaryShares(Q);
  const initialSupport = Q.workers_pps;
  const initialPoll = Q.pps_normalized;
  // Stage 5: the Media card replaces the inherited campaigning card (card catalogue 5.3). Z — 0.77: the Campaign card.
  playEligibleFixture(engine, 'polish_party_campaign');
  choose(engine, 'polish_party_campaign.work_wages');
  assert.ok(Q.workers_pps > initialSupport);
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual([Q.year, Q.month, Q.time], [1922, 8, 8]);
  assert.equal(Q.month_actions, 0);
  assert.ok(Q.pps_normalized > initialPoll);
  assert.deepEqual(parliamentaryShares(Q), before);
  assert.equal(Q.opening_sejm_active, 1);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.chancellor, 'Julian Nowak');
  assert.equal(Q.n_elections, 0);
  engine.goToScene('status');
  // Z — 1.61 (decision 6): the government is shown on the State tab.
  engine.goToScene('status.government');
  assert.match(content(engine), /Julian Nowak/);
  engine.goToScene('status.politics');
  assert.match(content(engine), /444 MPs/);
});

test('authority guards cover rally choices, training, direct police route and held cards', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  Q.prussian_police_loyalty = 1;
  Q.prussian_police_training = 1;
  Q.judicial_reform = 4;
  Q.investigate_far_right = 3;
  Q.nazi_urgency = 4;
  Q.presidential_election_seen = 0;
  for (const id of ['prussian_affairs', 'rally.police_protect', 'rally.both_protect',
    'streetfighting.prussian_police_training']) {
    assert.equal(condition(engine, id), false, id);
  }
  assert.equal(condition(engine, 'deport_hitler', 'chooseIf'), false);
  engine.state.currentHands.main = [{ id: 'prussian_affairs', title: 'Old card' }];
  engine.displayChoices();
  assert.deepEqual(engine.state.currentHands.main, []);
  engine.goToScene('rally.sa_disrupt');
  assert.deepEqual(engine.getCurrentChoices().map((c) => c.id), ['rally.rb_protect', 'rally.cancel']);
  assert.equal(condition(engine, 'rally.rb_protect'), true);
  // No force values or militia effects are replaced by access guards.
  const strength = Q.pps_militia_strength;
  Q.sa_strength = 0;
  choose(engine, 'rally.rb_protect');
  assert.equal(Q.pps_militia_strength, strength);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
});

test('PPS outside the opening cabinet keeps the portraits of the Committee and playable militia development', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  // Z — 1.42 (decision K2A): the portraits of the Committee stay; the Committee has no actions.
  assert.equal(condition(engine, 'daszynski'), true);
  assert.equal(Q.spd_in_government, 0);
  assert.equal(Q.pps_external_toleration, 0);
  const month = Q.month;
  // Stage 5: the Polish card Milicja PPS (card catalogue 5.2) replaces the inherited self-defence card.
  // Z — 1.90 (decision 3A): its options are on the card „Organizacje PPS”.
  playEligibleFixture(engine, 'polish_party_organizations');
  // Z — 1.89 (decision 12A): one expansion brings the 150 members of a recruitment and one level of training.
  choose(engine, 'polish_party_militia.expand');
  assert.equal(Q.pps_militia_strength, 350, 'Z — 0.89: a recruitment brings 150 members');
  assert.ok(Math.abs(Q.pps_militia_militancy - 0.25) < 1e-9, 'and one level of training (1.89)');
  choose(engine, 'root');
  assert.equal(Q.month, month + 1);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.interior_minister_party, 'expert');
});

test('Government Affairs remains inaccessible at its relative-month unlock without a dead end', () => {
  // Z — 1.63: the text of the toleration of Ponikowski belongs to the games saved before the July opening.
  const engine = startJanuaryGame();
  const Q = engine.state.qualities;
  for (const month of [5, 6, 7]) {
    Q.month = month;
    Q.time = month;
    engine.goToScene('main');
    // Z — 0.60: the deck is always shown and closed by its choose-if.
    assert.equal(condition(engine, 'main.govt', 'chooseIf'), false);
    assert.equal(engine.getCurrentChoices().find((c) => c.id === 'main.govt').canChoose, false);
    assert.ok(engine.getCurrentChoices().some((c) => c.id === 'main.party'));
    assert.ok(!engine._compileChoices(engine.game.scenes['main.govt']).some((c) =>
      c.canChoose && engine.game.scenes[c.id].isCard));
    if (month >= 6) assert.match(content(engine), /Government Affairs deck is closed/);
  }
});

test('November election is scheduled without creating a Senate or president', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  for (const month of [10, 11, 12]) {
    Q.month = month;
    Q.time = month;
    engine.goToScene('status');
    assert.equal(condition(engine, 'election_1928'), false);
    engine.goToScene('library.goals');
    assert.match(content(engine), /The first election is in November 1922/);
    assert.doesNotMatch(content(engine), /Development notice/, 'stage 8: no development notices in the Polish game');
    assert.equal(Q.head_of_state_office, 'naczelnik_panstwa');
    assert.equal(Q.president, '');
    assert.deepEqual([Q.next_election_year, Q.next_election_month, Q.next_election_time], [1922, 11, 11]);
    assert.equal(Q.sejm_election_due, month >= 11);
  }
  Q.year = 1928;
  Q.month = 4;
  assert.equal(condition(engine, 'election_1928'), false);
  Q.month = 5;
  assert.equal(condition(engine, 'election_1928'), false, 'legacy entry is not a second election event');
  assert.equal(engine.isGameOver(), false);
});

test('legacy entry redirects to exact-seat election without its old monthly charge', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  Q.year = 1922;
  Q.month = 11;
  Q.time = 11;
  engine.goToScene('polish_opening_state');
  engine.goToScene('election_1928');
  choose(engine, 'sejm_election.calculate');
  assert.equal(engine.state.sceneId, 'sejm_election.government');
  // Z — 0.69: the result lines give votes, MPs and the change of MPs, without the share of seats.
  assert.match(Q.pps_election_display, /^\d+\.\d\d% votes; \d+ MPs? \(MP change [^;)]+\)/);
  for (const party of Q.parties) {
    assert.doesNotMatch(String(Q[party + '_election_display'] || ''), /of seats|seat-share/, party);
  }
  // Z — 0.73: a short results card — one sentence, the hemicycle and the table (drawn on the page), the joint lists.
  const card = content(engine).replace(/","/g, '');
  assert.match(card, /The most votes went to ChZJN \(ZLN \+ PSChD\)\./);
  assert.match(card, /sejm_result_chart/);
  assert.match(card, /sejm_result_table/);
  assert.doesNotMatch(card, /Each line separates|1919|Largest named parliamentary/);
  assert.equal(Q.sejm_seat_changes.pps, Q.pps_seats - 35, 'the table shows the change from the 35 opening MPs');
  assert.equal(Q.opening_sejm_active, 0);
  // The previous cabinet governs as caretaker until the head of state appoints a new one (8.8).
  assert.equal(Q.polish_opening_government_active, 0);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.S.cabinet.status, 'caretaker');
  assert.equal(Q.head_of_state_name, 'Józef Piłsudski');
  assert.equal(Q.public_works_minister_party, '');
  formCabinet(engine, { mode: 'opposition' });
  choose(engine, 'root');
  assert.notEqual(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.next_election_year, 1928);
  assert.equal(Q.month, 11);
  assert.equal(Q.time, 11);
  assert.equal(Q.n_elections, 1);
  engine.goToScene('status');
  assert.doesNotMatch(content(engine), /External toleration of Ponikowski/);
  engine.goToScene('status.politics');
  assert.match(content(engine), /444 MPs/);
});

test('legacy writes to government fields cannot replace the cabinet record: the mirrors are rewritten', () => {
  // Stage 3 (technical reference 8.4, 8.5): the cabinet in Q.S is the only authority for the
  // government; inherited fields that scenes read are mirrors, rewritten from it.
  const engine = startGame();
  const Q = engine.state.qualities;
  const cabinet = JSON.parse(JSON.stringify(Q.S.cabinet));
  Q.chancellor = 'Replacement fixture';
  Q.chancellor_party = 'PPS';
  Q.spd_in_government = 1;
  Q.pps_in_government = 1;
  Q.finance_minister_party = 'SPD';
  engine.goToScene('status');
  assert.deepEqual(Q.S.cabinet, cabinet);
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.chancellor, 'Julian Nowak');
  assert.equal(Q.spd_in_government, 0);
  assert.equal(Q.pps_in_government, 0);
  assert.equal(Q.finance_minister_party, 'expert');
  assert.equal(Q.opening_sejm_active, 1);
  assert.doesNotMatch(content(engine), /Replacement fixture/);
});

test('unsupported legacy share writes cannot replace the authoritative opening parliament', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  Q.pps_r += 1;
  Q.other_r -= 1;
  engine.goToScene('status');
  assert.equal(Q.opening_sejm_active, 1);
  assert.equal(Q.pps_r, 100 * seats.pps / 444);
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.pps_external_toleration, 0);
});

test('same-version save/restore preserves the opening and remains playable', () => {
  const engine = startGame();
  const saved = JSON.parse(JSON.stringify(engine.getExportableState()));
  const restored = createEngine();
  restored.setState(saved);
  assert.deepEqual(restored.state.qualities.opening_sejm_seats, seats);
  assert.equal(restored.state.qualities.polish_cabinet_id, 'nowak_1922');
  restored.goToScene('status');
  assert.match(content(restored), /Józef Piłsudski/);
  restored.goToScene('backSpecialScene');
  playEligibleFixture(restored, 'polish_party_campaign');
  choose(restored, 'polish_party_campaign.work_wages');
  choose(restored, 'root');
  assert.equal(restored.state.qualities.month, 8);
});

test('Polish external toleration never enables legacy toleration choices at crisis thresholds', () => {
  // Z — 1.63: the toleration of Ponikowski exists in the games saved before the July opening.
  const engine = startJanuaryGame();
  const Q = engine.state.qualities;
  Q.year = 1931;
  Q.month = 12;
  Q.unemployed = 30;
  Q.welfare = -1;
  for (const id of ['emergency_cuts.vote_yes', 'emergency_cuts.vote_no',
    'hunger_chancellor.maintain_toleration', 'hunger_chancellor.break_toleration',
    'dealing_with_toleration']) {
    assert.equal(condition(engine, id), false, id);
  }
  assert.equal(condition(engine, 'emergency_cuts'), false);
  assert.equal(condition(engine, 'papen_chancellor'), false);
  assert.equal(Q.pps_external_toleration, 1);
  assert.equal(Q.spd_toleration, 0);
  assert.equal(Q.chancellor, 'Antoni Ponikowski');
});

test('an inherited cabinet event keeps its other effects, but its cabinet assignments are rewritten', () => {
  const engine = startGame();
  const Q = engine.state.qualities;
  // Fixture representing a later legacy government, not a route the opening
  // invents. Exercise the existing event itself, including its effects.
  Q.year = 1932;
  Q.sejm_first_election_completed = 1; // fixture is explicitly beyond the first election
  Q.month = 5;
  Q.time = 125;
  Q.chancellor = 'Brüning';
  Q.president = 'Hindenburg';
  Q.grand_coalition = 40;
  Q.next_election_time = 140;
  Q.judicial_reform = 3;
  assert.equal(condition(engine, 'papen_chancellor'), true);
  engine.goToScene('papen_chancellor');
  engine.goToScene('status');
  // The cabinet record decides (8.4): the German event cannot appoint a chancellor or ministers.
  assert.equal(Q.polish_cabinet_id, 'nowak_1922');
  assert.equal(Q.pps_external_toleration, 0);
  assert.equal(Q.chancellor, 'Julian Nowak');
  assert.equal(Q.president, 'Hindenburg');
  assert.equal(Q.finance_minister_party, 'expert');
  assert.equal(Q.judicial_reform, 1);
  // The inherited event still writes a German election date, but the Polish legal record keeps the
  // date (technical reference 7.4).
  assert.equal(Q.next_election_time, PolishInstitutions.nextElection(Q.S).time);
  assert.equal(Q.education_minister_party, 'expert');
  assert.equal(Q.opening_sejm_active, 1);
  // Z — 1.61 (decision 6): the government is shown on the State tab.
  engine.goToScene('status.government');
  assert.match(content(engine), /Julian Nowak \(non-party conservative\) — /);
  assert.doesNotMatch(content(engine), /Papen|temporary government framework/);
  // The legacy German president no longer describes the Polish head of state (leak 5 of 20.2).
  assert.doesNotMatch(content(engine), /Hindenburg/);
  assert.match(content(engine), /Head of state:["\]}, ]+Józef Piłsudski — Naczelnik Państwa/);
});
