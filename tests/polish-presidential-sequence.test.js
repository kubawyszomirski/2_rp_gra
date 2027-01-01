const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// The December 1922 offices (technical reference 7.3, 7.5; cards 7.8 and 7.9; implementation plan,
// stage 2): the Marshal first, then the President, counted from the clubs' votes with the approved
// test profile office_profiles_1922_v1. The fixture parliaments use explicit vote shares so the
// tests do not depend on the default, not yet calibrated, 1922 result.
const { choose, clone } = dendry;
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const sum = object => Object.values(object).reduce((total, value) => total + value, 0);
// Close to the 1922 shares: the historical winners follow from it (Rataj, Narutowicz, Wojciechowski).
const HISTORICAL_LIKE = { zln: 22, pschd: 10, psl_piast: 13, psl_wyzwolenie: 11, pps: 10, npr: 5, minorities_bloc: 16, kpp: 1.5, other: 11.5 };
// Z — 0.76 (decision 7A of 8 X 2026): with Baudouin de Courtenay as a symbolic candidate Narutowicz wins in the historical
// Sejm, so the branch without him needs a strong PSL Piast: Piast and NPR outvote PSL Wyzwolenie, PPS and the minorities.
const PIAST_AHEAD = { kpp: 2, pps: 8, npr: 8, psl_wyzwolenie: 6, psl_piast: 30, pschd: 8, zln: 22, minorities_bloc: 8, other: 8 };

function choice(engine, id) {
  return engine.getCurrentChoices().find(item => item.id === id);
}
function content(engine) {
  return JSON.stringify(engine.ui.paragraphs);
}
function update(engine) {
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
}
function condition(engine, id, field = 'viewIf') {
  return engine._runPredicate(engine.game.scenes[id][field], true);
}
function shares(Q, values) {
  for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = values[party] || 0;
  // Stage 5: the cells own the preferences, so the fixture rows are turned into cells again (5.1–5.2).
  if (Q.S && Q.S.society && Q.S.society.cells && Object.values(values).some(v => v > 0)) { PolishElectorate.seedCells(Q); PolishElectorate.writeClassMirrors(Q); }
}

function completeNovemberElection(engine, values = HISTORICAL_LIKE) {
  const Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  if (values) shares(Q, values);
  update(engine);
  engine.goToScene('sejm_election');
  choose(engine, 'sejm_election.calculate');
  dendry.formCabinet(engine, { mode: 'opposition' });
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(Q.sejm_pending.phase, 'complete');
  return clone(Q.sejm_parliament);
}

function advanceToDecember(engine, expectedScene = 'polish_speaker_election.choice') {
  const Q = engine.state.qualities;
  engine.state.currentHands.main = [{ id: 'campaigning', title: 'Campaigning' }];
  engine.playCard('campaigning');
  choose(engine, 'campaigning.workers');
  choose(engine, 'root');
  assert.equal(Q.month, 12);
  assert.equal(engine.state.sceneId, expectedScene);
}

function electSpeaker(engine, option = 'rataj') {
  choose(engine, `polish_speaker_election.${option}`);
  assert.equal(engine.state.sceneId, 'polish_speaker_election.result');
  choose(engine, 'polish_speaker_election.finish');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_nomination');
}

// Stage 7c: after the vacancy the answer of PPS to the assassination (B4) comes from the event queue (17.6), then the
// National Assembly meets again.
function answerAssassination(engine, answer = 'restraint') {
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'polish_event_assassination_response');
  choose(engine, `polish_event_assassination_response.${answer}`);
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.second_nomination');
}
// The historical branch: Narutowicz is elected, assassinated, and Wojciechowski succeeds him.
function finishHistoricalBranch(engine, first = 'decline_daszynski') {
  choose(engine, `polish_presidential_sequence.${first}`);
  dendry.lastVote(engine);
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_final');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  answerAssassination(engine);
  choose(engine, 'polish_presidential_sequence.do_not_run_daszynski_second');
  dendry.lastVote(engine);
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.second_final');
}

function december(options = {}) {
  const engine = dendry.startGame();
  const parliament = completeNovemberElection(engine, options.values === undefined ? HISTORICAL_LIKE : options.values);
  advanceToDecember(engine);
  return { engine, Q: engine.state.qualities, parliament };
}

test('new game has a semantic Polish constitutional office without activating legacy presidency', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  assert.equal(Q.polish_presidential_system, 1);
  assert.equal(Q.polish_presidential_sequence_completed, 0);
  assert.equal(Q.polish_presidency.current.office_id, 'naczelnik_panstwa');
  assert.equal(Q.polish_presidency.current.holder_id, 'jozef_pilsudski');
  assert.equal(Q.polish_presidency.constitution.election_body, 'national_assembly');
  assert.equal(Q.polish_presidency.constitution.term_years, 7);
  assert.equal(Q.polish_presidency.constitution.government_acts_require_countersignature, true);
  assert.equal(Q.polish_presidency.constitution.legislative_veto, false);
  assert.equal(Q.polish_presidency.constitution.independent_decrees, false);
  assert.equal(Q.president, '');
  assert.equal(Q.presidential_powers, 0);
  assert.equal(Q.polish_presidential_due, false);
  assert.equal(Q.S.parliament.speaker, null);
  assert.equal(Q.S.senate.status, 'not_constituted');
});

test('December begins with the Marshal, then the President, before ordinary events and without an extra month', () => {
  const { engine, Q, parliament } = december();
  assert.deepEqual([Q.time, Q.month_actions, Q.n_elections], [12, 0, 1]);
  assert.equal(Q.polish_presidential_due, false, 'the Marshal comes first (7.5)');
  electSpeaker(engine);
  assert.equal(Q.S.parliament.speaker.person_id, 'maciej_rataj');
  assert.equal(Q.polish_presidential_phase, 'first_nomination');
  assert.deepEqual(Q.sejm_parliament, parliament);
  assert.equal(choice(engine, 'polish_presidential_sequence.confirm_daszynski').canChoose, true);
  assert.equal(choice(engine, 'polish_presidential_sequence.decline_daszynski').canChoose, true);
  assert.deepEqual([Q.time, Q.month_actions], [12, 0]);
});

test('presidential date gate requires government formation and the Marshal vote, and stays recoverable', () => {
  const incomplete = dendry.startGame();
  const IQ = incomplete.state.qualities;
  IQ.year = 1922; IQ.month = 12; IQ.time = 12;
  IQ.sejm_first_election_completed = 1;
  IQ.sejm_pending = { phase: 'results' };
  update(incomplete);
  assert.equal(IQ.polish_presidential_due, false);

  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  completeNovemberElection(engine);
  update(engine);
  assert.equal(Q.polish_presidential_due, false, 'not due in November');
  Q.year = 1922; Q.month = 12; Q.time = 12;
  update(engine);
  assert.equal(Q.polish_speaker_due, 1, 'the Marshal is due in December');
  assert.equal(Q.polish_presidential_due, false, 'the President waits for the Marshal vote');
  engine.goToScene('polish_speaker_election');
  choose(engine, 'polish_speaker_election.rataj');
  choose(engine, 'polish_speaker_election.finish');
  update(engine);
  assert.equal(Q.polish_presidential_due, true, 'due in December after the Marshal vote');
  Q.year = 1923; Q.month = 1; Q.time = 13;
  update(engine);
  assert.equal(Q.polish_presidential_due, true, 'overdue saves still recover the mandatory sequence');
});

test('National Assembly has 444 Sejm MPs and the 111 senators recorded with the election', () => {
  const { engine, Q, parliament } = december();
  // The Senate was recorded with the November result, not in December.
  assert.equal(Q.S.senate.status, 'constituted');
  assert.equal(Q.S.senate.method, 'sejm_proxy_v1');
  assert.equal(Q.S.senate.result_id, Q.sejm_results[0].senate_result_id);
  electSpeaker(engine);
  const assembly = Q.polish_presidency.assembly;
  assert.equal(assembly.kind, 'gameplay_proportional_senate_snapshot');
  assert.equal(assembly.sejm_total, 444);
  assert.equal(assembly.senate_total, 111);
  assert.equal(assembly.total_members, 555);
  assert.equal(sum(assembly.sejm_seats), 444);
  assert.equal(sum(assembly.senate_seats), 111);
  assert.equal(sum(assembly.party_seats), 555);
  assert.deepEqual(assembly.sejm_seats, parliament.party_seats);
  assert.deepEqual(assembly.senate_seats, Q.S.senate.club_seats);
  assert.deepEqual(Q.sejm_parliament, parliament);
  for (const value of Object.values(assembly.senate_seats)) assert.equal(Number.isSafeInteger(value), true);
});

test('counted ballots, supporters and office transitions are recorded once; cabinet and legacy fields stay', () => {
  const { engine, Q } = december();
  const government = {
    chancellor: Q.chancellor,
    party: Q.chancellor_party,
    portfolios: Object.fromEntries(Object.keys(Q.polish_portfolios)
      .map(key => [key, [Q[`${key}_minister`], Q[`${key}_minister_party`]]])),
  };
  electSpeaker(engine);
  finishHistoricalBranch(engine);
  assert.equal(Q.polish_presidential_sequence_completed, 1);
  assert.equal(Q.polish_presidential_phase, 'complete');
  assert.equal(Q.polish_presidency.elections.length, 2);
  const [first, second] = Q.polish_presidency.elections;
  assert.equal(first.method, 'presidential_final_result_v1');
  assert.equal(first.status, 'elected');
  assert.deepEqual(first.final_ballot.map(row => [row.candidate_id, row.votes]), [
    ['gabriel_narutowicz', 305], ['maurycy_zamoyski', 214],
  ]);
  assert.equal(first.final_ballot.reduce((n, row) => n + row.votes, 0) + first.blank_ballots, 555);
  // The minority bloc votes as its two representations (5.5, stage 3).
  assert.deepEqual(first.final_ballot[0].supporters, ['jewish_rep', 'npr', 'other_minorities_rep', 'pps', 'psl_piast', 'psl_wyzwolenie']);
  assert.deepEqual(first.final_ballot[1].supporters, ['pschd', 'zln']);
  assert.equal(first.tie_break, null);
  assert.deepEqual(second.final_ballot.map(row => [row.candidate_id, row.votes]), [
    ['stanislaw_wojciechowski', 305], ['kazimierz_morawski', 214],
  ]);
  assert.equal(Q.polish_presidency.current.holder_id, 'stanislaw_wojciechowski');
  assert.equal(Q.polish_presidency.current.office_id, 'prezydent_rp');
  assert.deepEqual(Q.polish_presidency.transitions.map(item => item.id),
    ['narutowicz_oath', 'pilsudski_transfer', 'narutowicz_assassinated', 'rataj_acting', 'wojciechowski_oath']);
  // C9: the Marshal actually elected substitutes for the vacant presidency.
  const acting = Q.polish_presidency.transitions.find(item => item.kind === 'acting_presidency');
  assert.equal(acting.holder_id, 'maciej_rataj');
  assert.equal(Q.S.ballots.filter(ballot => ballot.chamber === 'national_assembly').length, 2);
  assert.equal(Q.president, '');
  assert.equal(Q.presidential_powers, 0);
  assert.equal(Q.chancellor, government.chancellor);
  assert.equal(Q.chancellor_party, government.party);
  for (const [key, value] of Object.entries(government.portfolios)) {
    assert.deepEqual([Q[`${key}_minister`], Q[`${key}_minister_party`]], value);
  }
  assert.deepEqual([Q.year, Q.month, Q.time, Q.month_actions], [1922, 12, 12, 0]);
});

// Z — 0.76 (decision 7A of 8 X 2026; H: PRESIDENT-1922-ROUNDS): Baudouin de Courtenay is a symbolic candidate who withdraws
// after the first round, as the minorities left him in 1922 (103, then 10 votes); Narutowicz then wins with or without Daszyński.
test('Kandydat symboliczny 0.76: Baudouin withdraws after the first round; Narutowicz wins with and without the Daszyński nomination', () => {
  for (const nominate of [false, true]) {
    const { engine, Q } = december();
    electSpeaker(engine);
    choose(engine, nominate ? 'polish_presidential_sequence.confirm_daszynski' : 'polish_presidential_sequence.decline_daszynski');
    dendry.lastVote(engine);
    const first = Q.polish_presidency.elections[0];
    assert.equal(first.winner_id, 'gabriel_narutowicz', `Daszyński nominated: ${nominate}`);
    assert.deepEqual(first.rounds[0].withdrawn, ['jan_baudouin_de_courtenay'], 'he withdraws instead of the weakest');
    assert.ok(!Object.prototype.hasOwnProperty.call(first.rounds[1].votes, 'jan_baudouin_de_courtenay'));
    if (nominate) assert.ok(Object.prototype.hasOwnProperty.call(first.rounds[1].votes, 'ignacy_daszynski'), 'Daszyński stays one more round');
  }
});

test('the threat branch follows only the election of Narutowicz', () => {
  // With a strong PSL Piast (PIAST_AHEAD), Narutowicz is eliminated and another President is elected.
  const { engine, Q } = december({ values: PIAST_AHEAD });
  electSpeaker(engine);
  choose(engine, 'polish_presidential_sequence.confirm_daszynski');
  dendry.lastVote(engine);
  const first = Q.polish_presidency.elections[0];
  assert.notEqual(first.winner_id, 'gabriel_narutowicz');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  assert.equal(choice(engine, 'polish_presidential_sequence.assassination'), undefined);
  choose(engine, 'polish_presidential_sequence.first_done');
  assert.equal(Q.polish_presidential_sequence_completed, 1);
  assert.equal(Q.polish_presidency.elections.length, 1);
  assert.ok(!Q.polish_presidency.transitions.some(item => item.kind === 'assassination'));
  assert.equal(Q.polish_presidency.current.holder_id, first.winner_id);
});

test('the Marshal stance changes only its approved relation, once; the nomination and a restrained answer change nothing', () => {
  const { engine, Q } = december();
  const keys = ['resources', 'workers_pps', 'old_middle_pps', 'new_middle_pps', 'rural_pps',
    'centrum_strength', 'centrum_dissent', 'lewica_strength', 'lewica_dissent',
    'pilsudczycy_strength', 'pilsudczycy_dissent', 'psl_wyzwolenie_relation',
    'psl_piast_relation', 'minorities_bloc_relation', 'pps_militia_strength', 'pps_militia_militancy'];
  const before = Object.fromEntries(keys.map(key => [key, Q[key]]));
  const advisers = [Q.daszynski_advisor, Q.n_advisors];
  choose(engine, 'polish_speaker_election.smiarowski');
  engine.goToScene('polish_speaker_election');
  choose(engine, 'polish_speaker_election.finish');
  const afterSpeaker = { ...before, psl_wyzwolenie_relation: before.psl_wyzwolenie_relation + 4 };
  assert.deepEqual(Object.fromEntries(keys.map(key => [key, Q[key]])), afterSpeaker);
  choose(engine, 'polish_presidential_sequence.confirm_daszynski');
  // Z — 1.67: blank ballots in the last vote change nothing; a vote for a finalist would improve the relations with his party.
  dendry.lastVote(engine, 'blank');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  answerAssassination(engine, 'restraint');
  assert.deepEqual(Object.fromEntries(keys.map(key => [key, Q[key]])), afterSpeaker, 'restraint without a broken promise costs nothing');
  assert.deepEqual([Q.daszynski_advisor, Q.n_advisors], advisers);
  assert.equal(Q.polish_presidency.pps_decisions.find(d => d.id === 'narutowicz_assassination_response').decision, 'restraint');
});

test('a prior Centrum departure blocks Daszyński as Marshal and President, regardless of adviser status', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  completeNovemberElection(engine);
  Q.daszynski_left_adviser_pool = 1;
  Q.daszynski_advisor = 1;
  advanceToDecember(engine);
  const speakerOption = choice(engine, 'polish_speaker_election.daszynski');
  assert.equal(speakerOption.canChoose, false);
  electSpeaker(engine);
  assert.equal(choice(engine, 'polish_presidential_sequence.confirm_daszynski').canChoose, false);
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  dendry.lastVote(engine);
  assert.equal(Q.polish_presidency.elections[0].pps_candidate, '');
  assert.equal(Q.polish_presidency.pps_decisions[0].decision, 'no_pps_candidate_after_daszynski_departure');
  // Z — 1.42: the portraits follow the seats of the Committee every month; a member who left the party is not shown.
  assert.equal(Q.daszynski_advisor, 0, 'the portraits follow the Committee, not the presidential route');
});

test('the second Daszyński candidacy is available after the answer to the assassination', () => {
  const { engine } = december();
  electSpeaker(engine);
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  answerAssassination(engine);
  assert.equal(choice(engine, 'polish_presidential_sequence.run_daszynski_second').canChoose, true);
  assert.equal(choice(engine, 'polish_presidential_sequence.do_not_run_daszynski_second').canChoose, true);
});

// Z — 0.57 (item 9 of the play notes of 5 X 2026): with Daszyński on 20 December the decisive ballot can have three
// candidates, because a majority in the first round ends the election; the screen names the round and explains it.
test('Głosowanie rozstrzygające (Z — 0.57): three candidates on 20 December are explained by a majority in the first round', () => {
  const { engine, Q } = december();
  electSpeaker(engine);
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  answerAssassination(engine);
  choose(engine, 'polish_presidential_sequence.run_daszynski_second');
  dendry.lastVote(engine);
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.second_final');
  const run = Q.polish_presidency.elections.find(e => e.id === 'president_1922_12_20');
  const page = JSON.stringify(engine.ui.paragraphs).replace(/","/g, '');
  assert.ok(page.includes('Decisive ballot (round ' + run.rounds.length + '): '), 'the round of the decisive ballot');
  assert.equal(run.final_ballot.length, 2, 'in this Assembly Daszyński drops out and Wojciechowski wins a final of two');
  assert.doesNotMatch(page, /more than half of the valid ballots/);
  // Fixture: the result of the playtest of 5 X 2026, a majority of the three in the first round (285 of 555).
  run.rounds = run.rounds.slice(0, 1);
  run.final_ballot = [{ candidate_id: 'stanislaw_wojciechowski', candidate_name: 'Stanisław Wojciechowski', votes: 285 },
    { candidate_id: 'kazimierz_morawski', candidate_name: 'Kazimierz Morawski', votes: 214 },
    { candidate_id: 'ignacy_daszynski', candidate_name: 'Ignacy Daszyński', votes: 56 }];
  run.blank_ballots = 0;
  engine._runActions(engine.game.scenes.polish_presidential_sequence.onArrival); // the display fields of the recorded runs
  engine.goToScene('polish_presidential_sequence.second_final');
  const outright = JSON.stringify(engine.ui.paragraphs).replace(/","/g, '');
  assert.ok(outright.includes('Decisive ballot (round 1): Stanisław Wojciechowski — 285 votes; Kazimierz Morawski — 214 votes; Ignacy Daszyński — 56 votes'));
  assert.match(outright, /The winner had more than half of the valid votes in this round, so no further round was needed\./);
  assert.equal(Q.pl_pres_first_outright, 0, 'the first election of 9 December went to a final of two');
});

test('save/restore in the middle resumes once and cannot duplicate immutable history', () => {
  const { engine } = december();
  electSpeaker(engine);
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  const restored = dendry.saveAndRestore(engine);
  choose(restored, 'polish_presidential_sequence.assassination');
  answerAssassination(restored);
  choose(restored, 'polish_presidential_sequence.do_not_run_daszynski_second');
  dendry.lastVote(restored);
  const Q = restored.state.qualities;
  const history = clone(Q.polish_presidency);
  const ballots = clone(Q.S.ballots);
  restored.goToScene('polish_presidential_sequence');
  assert.deepEqual(Q.polish_presidency, history);
  assert.deepEqual(Q.S.ballots, ballots);
  assert.equal(Q.polish_presidency.elections.length, 2);
  assert.equal(Q.polish_presidency.pps_decisions.length, 3);
});

test('Status and Library use the same authoritative president and the recorded final ballots', () => {
  const { engine } = december();
  electSpeaker(engine);
  finishHistoricalBranch(engine);
  engine.goToScene('status');
  // Z — 1.61 (decision 6): the government is shown on the State tab.
  engine.goToScene('status.government');
  assert.match(content(engine), /Stanisław Wojciechowski/);
  assert.match(content(engine), /Marshal of the Sejm:["\]}, ]+Maciej Rataj/);
  assert.match(content(engine), /111 senators/);
  engine.goToScene('backSpecialScene');
  engine.goToScene('library.goals');
  assert.match(content(engine), /National Assembly/);
  engine.goToScene('library');
  // Z — 2.48: the history of the office with its dates, and the President of this game in the present government; the ballots stay in the record.
  choose(engine, 'library.government');
  const page = content(engine);
  for (const expected of ['9 December 1922: the National Assembly elects Gabriel Narutowicz as President', 'on 20 December Stanisław Wojciechowski becomes President',
    'In the game this election may go differently', 'Head of state: ","Stanisław Wojciechowski']) {
    assert.ok(page.includes(expected), expected);
  }
});

test('German direct election and Hindenburg succession are guarded only under the Polish system', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  Q.year = 1932; Q.month = 4; Q.presidential_election_seen = 0;
  assert.equal(condition(engine, 'presidential_election_1932'), false);
  Q.year = 1934; Q.month = 7; Q.president = 'Hindenburg';
  assert.equal(condition(engine, 'death_of_hindenburg_president'), false);
  Q.president = '';
  assert.equal(condition(engine, 'death_of_hindenburg_normal'), false);
  Q.polish_presidential_system = 0;
  Q.year = 1932; Q.month = 4; Q.presidential_election_seen = 0;
  assert.equal(condition(engine, 'presidential_election_1932'), true);
  Q.year = 1934; Q.month = 7; Q.president = 'Hindenburg';
  assert.equal(condition(engine, 'death_of_hindenburg_president'), true);
});

test('an eligible faction event is deferred until the mandatory December sequences finish', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  completeNovemberElection(engine);
  // Stage 5: E3 needs dissent of 60 and a concrete demand (decision 3A): Lewica objects to the present direction.
  PolishGovernment.factionReaction(Q, 'lewica', {dissent: 45}, {id: 'fixture:lewica', kind: 'stance',
    reverse: {kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism'}});
  PolishParty.writeMirrors(Q);
  advanceToDecember(engine);
  assert.ok(!Q.S.faction_cases.list.some(c => c.status === 'split' || c.status === 'accepted'));
  electSpeaker(engine);
  finishHistoricalBranch(engine);
  choose(engine, 'polish_presidential_sequence.finish');
  // The event queue routes straight to the due faction case, the card E3 (technical reference 4.5, 10.2).
  assert.equal(engine.state.sceneId, 'polish_event_faction_split');
  assert.equal(Q.polish_presidential_sequence_completed, 1);
  choose(engine, 'polish_event_faction_split.accept');
  assert.equal(Q.S.actors.pps.strategy.direction, 'class_independence');
});

// Z — 1.67 (decision 3 of 5 XII 2026): the first page stays; when two candidates remain PPS chooses in the last vote between them or casts
// blank ballots. The page names the finalists without their votes; a vote for the candidate of the right improves the relations with the
// National Democrats (+2) and outrages the Centre and the Left of PPS (+6 each).
test('Ostatnie głosowanie 1.67: dwaj finaliści bez liczby głosów, trzy opcje z linią kosztu; głos na kandydata prawicy i jego skutki', () => {
  const engine = dendry.startGame(1922, 'pl');
  try {
    const Q = engine.state.qualities, S = Q.S;
    completeNovemberElection(engine);
    advanceToDecember(engine);
    electSpeaker(engine);
    // Z — 1.85: the last vote comes only when the candidate of PPS drops out — here Wojciechowski, backed from the start.
    choose(engine, 'polish_presidential_sequence.back_wojciechowski_first');
    assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_last_vote');
    const lv = Q.polish_presidential_pending.first_last_vote;
    assert.deepEqual(lv.finalists.map(c => c.id), ['gabriel_narutowicz', 'maurycy_zamoyski']);
    const page = content(engine);
    assert.ok(page.includes('Ostatnie głosowanie — 9 grudnia 1922'));
    assert.ok(page.includes('Po wcześniejszych turach zostało dwóch kandydatów: Gabriel Narutowicz, kandydat PSL „Wyzwolenie”, i Maurycy Zamoyski, kandydat prawicy.'));
    assert.doesNotMatch(Q.pl_pres_last_intro, /\d/, 'no votes on the page');
    const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : typeof x === 'object' ? plain(x.content) : String(x));
    const list = engine.getCurrentChoices().map(c => [c.id.split('.').pop(), plain(c.title), plain(c.subtitle)]);
    assert.deepEqual(list.map(c => c[0]), ['first_pick_a', 'first_pick_b', 'first_blank']);
    assert.deepEqual(list.map(c => c[1]), ['Głosujemy na Gabriela Narutowicza', 'Głosujemy na Maurycego Zamoyskiego', 'Oddajemy głosy puste']);
    assert.ok(list.every(c => c[2].startsWith('Koszt: 0 jednostek środków.')), 'a Koszt line on every option');
    assert.equal(list[1][2], 'Koszt: 0 jednostek środków. Stosunki z endecją się poprawiają (+2), ale Centrum i Lewica PPS są oburzone (+6 każda).');
    const before = [S.actors.relations.zln, S.actors.pps.factions.centrum.dissent, S.actors.pps.factions.lewica.dissent];
    dendry.lastVote(engine, 'b');
    assert.deepEqual([S.actors.relations.zln, S.actors.pps.factions.centrum.dissent, S.actors.pps.factions.lewica.dissent],
      [before[0] + 2, before[1] + 6, before[2] + 6]);
    const run = Q.polish_presidency.elections[0];
    assert.equal(run.pps_last_vote, 'maurycy_zamoyski');
    const ppsRow = run.final_ballot.find(row => row.supporters.indexOf('pps') >= 0);
    assert.equal(ppsRow.candidate_id, 'maurycy_zamoyski', 'PPS votes as it chose in the last vote');
  } finally {
    PolishRules.setLanguage('en');
  }
});
