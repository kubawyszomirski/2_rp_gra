const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of the forces of the state and of the coup of stage 7 (implementation plan, stage 7; technical
// reference 16.1–16.8, 17.12.4; card catalogue 6.8, 7.5, 8.12–8.15, 9.15): the cards and standing actions are played
// through the real Dendry engine and the month is settled through post_event.
const { choose } = dendry;
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

function ids(engine) {
  return (engine.getCurrentChoices() || []).map(item => item.id);
}
function choice(engine, id) {
  return (engine.getCurrentChoices() || []).find(item => item.id === id);
}
function playFromHand(engine, cardId) {
  engine.state.currentHands.main = [{ id: cardId, title: cardId }];
  engine.playCard(cardId);
}
// A game without the dated inputs of the scenario, so that no speech interrupts the months of a test.
// Z — 1.63: `january` plays the game saved by 1.62 in January 1922, with the toleration of Ponikowski (dendry.startJanuaryGame).
function quietGame(january = false) {
  const engine = january ? dendry.startJanuaryGame() : dendry.startGame();
  const Q = engine.state.qualities;
  Q.S.scenario.inputs.dispute_1922 = false;
  Q.S.scenario.inputs.military_case = false;
  Q.S.economy.budget = 10; // Z — 1.01: a pool of 10 units
  return engine;
}
// Z — 0.57: the question of a joint list comes as an event two months before the vote; PPS goes alone.
function answerList(engine) {
  if (engine.state.sceneId !== 'polish_list_agreement') return;
  choose(engine, 'polish_list_agreement.alone');
  choose(engine, 'root');
}
// One month spent on organisational work in the party agenda (0 R); the engine stops at main.
function spendMonth(engine) {
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  choose(engine, 'polish_party_agenda.organize_unions');
  choose(engine, 'root');
  answerList(engine);
  assert.equal(engine.state.sceneId, 'main');
}

test('Rozpoznanie w agendzie (Z — 1.08, decision 7A): the agenda no longer offers the assessment of the forces; the army is described in words from its real mood', () => {
  const engine = quietGame();
  const Q = engine.state.qualities, S = Q.S;
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  assert.ok(!(engine.getCurrentChoices() || []).some(c => c.id === 'polish_party_agenda.assess_forces'), 'no assessment on the agenda');
  const army = S.security.forces[0];
  army.loyalty_pils = 0.55; army.loyalty_legal = 0.40; army.loyalty_neutral = 0.05;
  assert.match(PolishSecurity.armyWords(S), /Most officers lean towards Piłsudski/);
  army.loyalty_pils = 0.10; army.loyalty_legal = 0.85;
  assert.match(PolishSecurity.armyWords(S), /The army is loyal to the government/);
});

test('Kontrola wojska bez pustych opcji: at an open military case the Parliament card has two options, full oversight and a limited reform; closing it costs nothing (0.36); a prepared project waits in the agenda (Z — 0.57)', () => {
  const engine = quietGame();
  const Q = engine.state.qualities, S = Q.S;
  if (!S.cabinet.partner_ids.includes('pps')) S.cabinet.partner_ids.push('pps');
  S.cabinet.portfolios.reichswehr = 'pps';
  engine.goToScene('main');
  playFromHand(engine, 'polish_gov_military');
  assert.deepEqual(ids(engine).filter(id => !['easy_discard', 'cancel_advisor_action'].includes(id)),
    ['polish_gov_military.raise_spending', 'polish_gov_military.cut_spending', 'polish_gov_military.promote_officers', 'polish_gov_military.nothing'],
    'Z — 1.02: three permanent options; Z — 1.10: and doing nothing');
  choose(engine, 'easy_discard');
  // Z — 0.57 (item 12 of the play notes): the card is in the deck only when there is something to choose.
  assert.equal(PolishProjects.armyOversightAvailable(Q), false, 'no military case and no project');
  PolishPolitics.openCase(Q, { id: 'military_case', kind: 'military', subject: 'the organisation of the supreme military authorities' });
  assert.equal(PolishProjects.armyOversightAvailable(Q), true, 'a concrete military case opens the card');
  const t = Q.time;
  playFromHand(engine, 'polish_parliament_army_oversight');
  const options = ids(engine).filter(id => !['easy_discard', 'cancel_advisor_action'].includes(id));
  assert.deepEqual(options, ['polish_parliament_army_oversight.civilian_oversight', 'polish_parliament_army_oversight.limited_reform'],
    'no paid explanations of the minister and no postponement');
  assert.equal(choice(engine, 'polish_parliament_army_oversight.civilian_oversight').canChoose, true);
  assert.equal(choice(engine, 'polish_parliament_army_oversight.limited_reform').canChoose, true);
  choose(engine, 'easy_discard');
  assert.deepEqual([Q.time, Q.month_actions || 0], [t, 0], 'closing the card costs nothing');
  playFromHand(engine, 'polish_parliament_army_oversight');
  choose(engine, 'polish_parliament_army_oversight.limited_reform');
  choose(engine, 'root');
  const project = Object.values(S.projects).find(p => p.type === 'army_control');
  // Z — 0.93 (decision 4A of 24 X 2026): the law goes to the Sejm in the same decision.
  const law = S.parliament.laws.find(l => l.project_id === project.id);
  assert.deepEqual([Q.time, project.variant, project.policy_choices.via, project.duration_months, project.status],
    [t + 1, 'limited_reform', 'parliament', 1, law.status === 'rejected' ? 'prepared' : 'completed'], '1 T: the one project, the limited reform, filed at once and carried out in its month (Z — 1.01)');
  if (law.status !== 'rejected') assert.equal(PolishProjects.armyOversightAvailable(Q), false, 'a reform under way does not bring the card back');
});

// ---- The coup F through the engine (16.4–16.8, 19.1; card catalogue 9.15) ----

const HISTORICAL_LIKE = { zln: 22, pschd: 10, psl_piast: 13, psl_wyzwolenie: 11, pps: 10, npr: 5, minorities_bloc: 16, kpp: 1.5, other: 11.5 };
// Z — 1.03: the two hidden draws of the turnout (80–120%) fixed for a test: u = (turnout − 0.8) / 0.4.
// The November election and the December offices of 1922 (the historical branch), then February 1926 with a pressure
// above the gates: the settlement of that month declares the attempt and the queue brings F3 (16.8.1).
function toCoup({ democracy = null, turnout = null } = {}) {
  const engine = quietGame();
  const Q = engine.state.qualities, S = Q.S;
  S.scenario.inputs.niewiadomski_cult = false;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = HISTORICAL_LIKE[party] || 0;
  PolishElectorate.seedCells(Q); PolishElectorate.writeClassMirrors(Q);
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('sejm_election');
  choose(engine, 'sejm_election.calculate');
  dendry.formCabinet(engine, { mode: 'opposition' });
  choose(engine, 'root');
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  choose(engine, 'polish_party_agenda.organize_unions');
  choose(engine, 'root');
  choose(engine, 'polish_speaker_election.rataj');
  choose(engine, 'polish_speaker_election.finish');
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  choose(engine, 'root');
  choose(engine, 'polish_event_assassination_response.restraint');
  choose(engine, 'root');
  choose(engine, 'polish_presidential_sequence.do_not_run_daszynski_second');
  choose(engine, 'polish_presidential_sequence.finish');
  assert.equal(engine.state.sceneId, 'main');
  Q.year = 1926; Q.month = 2; Q.time = 50; S.turn.last_settled_time = 49;
  S.coup.pressure = 70;
  // Z — 1.40 (decision Z1 of 28 XI 2026): the three months of preparations began in XI 1925 and end with this settlement.
  S.coup.phase = 'political_crisis';
  S.coup.countdown = { started_at: 47, due_at: 51, trigger: 'pressure' };
  if (democracy !== null) S.politics.democracy = democracy;
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  choose(engine, 'polish_party_agenda.organize_unions');
  choose(engine, 'root');
  // Z — 1.47 (the user's decision of 28 XI 2026): the coup belongs to chapter I again; it comes right after the outbreak, and the
  // balance follows its outcome.
  assert.equal(engine.state.sceneId, 'polish_event_coup.f3', 'the coup comes in chapter I');
  assert.equal(S.chapter.status, 'active', 'the chapter ends only with the outcome');
  // Z — 1.35: the turnout of each side lies between 0.70 and 1.30.
  if (turnout) ['pils', 'legal'].forEach((side, i) => { S.rng.rolls[`coup_${S.coup.attempt_id}:${side}:turnout`] = (turnout[i] - 0.7) / 0.6; });
  return engine;
}

test('Zamach: identical forces with different last commitments of PPS — the outcome is computed only after the commitments; the German coup counter and scenes change nothing', () => {
  const run = commitment => {
    // Z — 1.35: the army leans to Piłsudski (0.51 against 0.37), so equal turnouts give him a clear victory without PPS.
    const engine = toCoup({ turnout: [1.0, 1.0] });
    const Q = engine.state.qualities, S = Q.S;
    Q.coup_progress = 10; // the inherited German counter (leak 3): read by no Polish rule
    const A = S.coup.attempt;
    assert.ok(A.capacity >= 30 && A.pressure >= 65, 'a Polish intention and capacity');
    choose(engine, 'polish_event_coup.begin');
    choose(engine, 'polish_event_coup.defend_legal');
    assert.deepEqual([S.coup.outcome, A.resolution], [null, null], 'nothing is decided before F5');
    // fixture: Akcja Socjalistyczna of 620 members (Z — 1.35: only AS with 500 members counts in the fighting)
    S.militia.strength = 620; S.militia.militancy = 1; S.militia.stage = 2;
    choose(engine, `polish_event_coup.commit_${commitment}`);
    assert.equal(engine.state.sceneId, 'polish_event_coup.f10', 'Z — 1.03: the outcome right after the organisations');
    return { S, A, engine };
  };
  const none = run('none'), militia = run('militia');
  assert.deepEqual(none.A.cfg.turnout, militia.A.cfg.turnout, 'the same draws');
  assert.deepEqual([none.S.coup.outcome, militia.S.coup.outcome], ['pils_victory', 'constitutional_compromise'], 'the Milicja tips the balance');
  assert.deepEqual([none.A.organisations.militia, militia.A.organisations.militia.executing > 0], [null, true]);
  assert.deepEqual([none.S.coup.pps_contribution, militia.S.coup.pps_contribution], ['none', 'decisive']);
  // Z — 1.75 (the user's text of 10 XII 2026): the fighting and its victims, the outcome, then one sentence on our organisations.
  assert.match(JSON.stringify(militia.engine.ui.paragraphs), /The demonstration of the followers of Piłsudski ended in several days of fighting in and around Warsaw and hundreds of victims, soldiers and civilians alike\. In the end the two sides reached a settlement\. The forces of Piłsudski had the upper hand, so they dictated the terms of the settlement\. The government steps down, .* The President keeps his office\. It was our organisations that made sure neither side won, so the two had to settle\./);
  assert.match(JSON.stringify(none.engine.ui.paragraphs), /The units loyal to the Marshal won, and the government and the President resigned\. PPS backed the government only in words, without the railway workers and the Milicja\./);
  assert.doesNotMatch(JSON.stringify(militia.engine.ui.paragraphs), /\bF\b|\brounds?\b|\bdraws?\b/i, 'no numbers of forces, rounds or draws on the page (1.75: „around Warsaw” is no round)');
  for (const r of [none, militia]) {
    assert.deepEqual([r.S.chapter.status, r.S.chapter.reason], ['ended', 'coup'], 'the chapter ends after the coup');
    assert.ok(!Object.values(r.S.coup).some(v => v === undefined));
  }
});

test('Wczytanie zamachu: a save after the stance, at the choice of the organisations, loads the same attempt; the same commitment then gives the same outcome and draws', () => {
  const engine = toCoup({ turnout: [1.0, 1.0] }); // Z — 1.03: at democracy 100 the army is too loyal for an attempt
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_event_coup.begin');
  choose(engine, 'polish_event_coup.defend_legal');
  assert.equal(engine.state.sceneId, 'polish_event_coup.f5');
  const restored = dendry.saveAndRestore(engine);
  const R = restored.state.qualities;
  assert.equal(restored.state.sceneId, 'polish_event_coup.f5');
  assert.deepEqual([R.S.coup.stance, R.S.coup.phase], ['defend_legal', 'organization_commitment']);
  choose(restored, 'polish_event_coup.commit_rail');
  choose(engine, 'polish_event_coup.commit_rail');
  assert.deepEqual([R.S.coup.outcome, R.S.coup.settlement], [S.coup.outcome, S.coup.settlement]);
  assert.deepEqual(R.S.coup.attempt.rolls, S.coup.attempt.rolls);
  assert.equal(R.S.coup.f9, null, 'no F9 any more');
});

// Z — 1.35 (decision D4A of 25 XI 2026): no prolonged conflict — below the level of a settlement the stronger side wins after weeks of
// fighting, with more losses; the report says so.
test('Brak zwycięzcy (Z — 1.35: long fighting): a close fight at democracy 30, below the level of a settlement, ends with the stronger side after weeks of fighting', () => {
  const engine = toCoup({ democracy: 30, turnout: [0.75, 1.1] });
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_event_coup.begin');
  choose(engine, 'polish_event_coup.mediate');
  choose(engine, 'polish_event_coup.commit_none');
  assert.equal(engine.state.sceneId, 'polish_event_coup.f10');
  const res = S.coup.attempt.resolution;
  assert.ok(res.ratio < 1.15 && res.ratio > 1 / 1.15, 'a close fight: ' + res.ratio);
  assert.deepEqual([S.coup.outcome, res.long, S.coup.round, S.coup.phase, S.coup.effects_complete], ['pils_victory', true, 6, 'resolved', true]);
  // Z — 1.75: weeks of fighting and over a thousand victims, then the outcome.
  assert.match(JSON.stringify(engine.ui.paragraphs), /ended in weeks of fighting in and around Warsaw and over a thousand victims, soldiers and civilians alike\. No settlement could be made: in the end the units loyal to the Marshal won/);
  assert.match(JSON.stringify(engine.ui.paragraphs), /PPS backed neither side\./);
  assert.deepEqual([S.chapter.status, S.chapter.reason, S.chapter.trigger_id], ['ended', 'coup', S.coup.attempt_id]);
  const report = S.chapter.report;
  // Z — 1.47: the coup closes chapter I again; the balance is written after the outcome, with its losses.
  assert.equal(report.state.turning_point.outcome, 'pils_victory');
  assert.ok(report.state.turning_point.effects.forces.every(f => f.id === 'army'), 'the losses of the army');
  assert.deepEqual(report.continuation_requirements, ['long_fighting: weeks of fighting, greater destruction and more victims']);
  assert.equal(report.state.last_election.sequence_after_opening, 1, 'the Sejm of 1922 stays in the report');
  choose(engine, 'polish_chapter_report');
  assert.match(JSON.stringify(engine.ui.paragraphs), /Piłsudski took power after weeks of fighting|After weeks of fighting Piłsudski took power/);
  // Stage 8: after a coup the Sejm still sits; the report names its Marshal. Z — 0.80: no "Beyond this chapter" (immersion, 4A of 20 X 2026).
  assert.deepEqual([engine.state.qualities.pl_report_speaker_label, engine.state.qualities.pl_report_speaker],
    ['Marshal of the Sejm', S.parliament.speaker ? S.parliament.speaker.name : 'Vacant']);
  assert.doesNotMatch(JSON.stringify(engine.ui.paragraphs), /Beyond this chapter|Uncertainties|Record\./);
  engine.goToScene('main');
  assert.equal(engine.state.sceneId, 'polish_chapter_report', 'no month after the end of the chapter');
});

// ---- Stage 7e: the decks, the isolation from the German systems and the whole chapter (17.10–17.11, 19.1–19.2) ----

const optionIds = (engine, sceneId) => (engine.game.scenes[sceneId].options || []).map(o => o.id.replace(/^@/, '').replace(sceneId + '.', ''));
const topScenes = engine => Object.keys(engine.game.scenes).filter(id => !id.includes('.'));
const tagged = (engine, tag) => topScenes(engine).filter(id => (engine.game.scenes[id].tags || []).includes(tag));

test('Manifest parlamentu: the pool, the agenda and the events are the 10 families of 17.10; no card of early elections or of Żyrardów; one joint answer B11+B12', () => {
  const engine = dendry.startGame();
  const FAMILIES = {
    'parliament.cabinet_formation': ['polish_cabinet_formation'],
    // Z — 0.81: the card Legislative Initiative and its vote; the bill D and the army control left the deck (their scenes stay).
    // Z — 1.09 (decision 6aA): the initiative on two cards, labour and the economy, and the state and society.
    // Z — 1.45 (U1A): each bill its own card; the two cards of the initiative left the deck (their scenes stay).
    'parliament.legislative_program': ['polish_legislative_initiative', 'polish_legislative_initiative_state', 'polish_initiative_vote', 'polish_unemployment_bill',
      ...Object.values(PolishProjects.BILL_CARDS)],
    'parliament.finance_amendment': ['polish_budget_package'],
    // Z — 0.82: the changes of the constitution are motions of the debate event; their vote is a card, the old card left the deck.
    'parliament.constitution_project': ['polish_constitution_project', 'polish_constitution_vote'],
    'parliament.army_oversight': ['polish_parliament_army_oversight'],
    'parliament.government_support': ['polish_government_support', 'polish_government_response'],
    'parliament.list_agreement': ['polish_list_agreement'],
    'parliament.speaker_election': ['polish_speaker_election'],
    'presidency.election': ['polish_presidential_sequence'],
    'parliament.strike_response': ['polish_event_strike_response'],
    // Z — 0.56–1.65: the criticism of parliament by Piłsudski (B2) was a card of the Parliament deck; Z — 1.66 an event again.
    // Z — 1.33: the Sejm committee of inquiry, opened by parliamentarism.
    'parliament.inquiry': ['polish_sejm_inquiry'],
    // Z — 1.53 (G3A): the vote of no confidence in a cabinet of the camp of Piłsudski, in chapter II on the path of Sanacja.
    'parliament.sanacja_no_confidence': ['polish_parl_sanacja_no_confidence'],
    // Z — 1.89 (the user's note of 13 XII 2026): the talks with the other parties moved from the Party deck to the Parliament deck.
    'parliament.party_talks': ['inter_party_relationships'],
    // Z — 1.99 (decision 5A of 18 XII 2026): the terms of our support for a weak camp in chapter III.
    'parliament.support_terms': ['polish_parl_support_terms'],
    // Z — 2.02 (decision 8 of 20 XII 2026): our amendment of the constitution under our rule in chapter III.
    'parliament.our_amendment': ['polish_our_amendment'],
  };
  assert.equal(Object.keys(FAMILIES).length, 15);
  const all = Object.values(FAMILIES).flat();
  for (const id of all) assert.ok(engine.game.scenes[id], id);
  assert.deepEqual(tagged(engine, 'parliament_affairs').filter(id => !all.includes(id)), [], 'every card of the Parliament deck belongs to a family');
  // Z — 1.51: the push for an early election is a card of the Party deck of chapter II on the path of Sanacja, not C8 of chapter I.
  assert.ok(!topScenes(engine).some(id => /early_election|zyrardow|dissolution/.test(id) && id !== 'polish_party_early_election'), 'no card of early elections (C8) and no Żyrardów (B15)');
  assert.deepEqual(optionIds(engine, 'polish_event_strike_response'), ['demands', 'settlement', 'order'], 'one menu for B11+B12');
  // Z — 1.58: the termination of pregnancy has a card too, from 1930 in a later chapter (not in chapter I, U3B).
  assert.deepEqual(Object.keys(PolishProjects.BILL_CARDS).sort(), PolishProjects.INITIATIVE_IDS.slice().sort(), 'twelve bills with a card of their own');
  // Z — 1.59: the bill on land reform has a third variant of the pair of radicalism and nationalism (without our ministry of agriculture).
  for (const card of Object.values(PolishProjects.BILL_CARDS)) {
    // Z — 1.78: the matter — the bill, the roads outside the Sejm, not taking it up; no limited version.
    assert.deepEqual(optionIds(engine, card).filter(id => id !== 'result'), card === 'polish_bill_land_reform' ? ['file', 'german_estates', 'c0', 'c1', 'o0', 'o1', 'o2', 'skip', 'easy_discard'] :
      ['file', 'c0', 'c1', 'o0', 'o1', 'o2', 'skip', 'easy_discard'], card);
  }
});

test('Katalog rządowy: 21 families in the pool, the agenda and the triggers; no extra menus of B10 or B20; no card for the ministry of Foreign Affairs, one for our premier (Z — 2.27); the credit crisis leads to the proper policies', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities, S = Q.S;
  const FAMILIES = {
    labor_rights: 'polish_gov_labor_rights', social_welfare: 'polish_gov_social_welfare', finance_package: 'polish_gov_finance',
    currency_stabilisation: 'polish_gov_currency', investment_fund: 'polish_gov_investment', industrial_policy: 'polish_gov_industry',
    public_works: 'polish_gov_public_works', land_program: 'polish_gov_land', agriculture_development: 'polish_gov_agriculture',
    education_program: 'polish_gov_education', minority_school_rights: 'polish_gov_minority_schools', internal_security: 'polish_gov_interior',
    justice_policy: 'polish_gov_justice', military_policy: 'polish_gov_military', pils_agreement: 'polish_gov_pils_agreement',
    heritage_restoration: 'polish_gov_heritage',
    // Z — 0.94: the card Economic Democracy of Industry and Trade; the customs war is an urgent card, not in the pool.
    economic_democracy: 'polish_gov_economic_democracy',
    // Z — 0.99: the cards „Kresy i mniejszości” and „Wolności obywatelskie” of the Interior.
    minorities_kresy: 'polish_gov_kresy', civil_liberties: 'polish_gov_liberties',
    // Z — 1.00: the card „Prawo i rodzina” of Justice.
    family_law: 'polish_gov_family',
    // Z — 2.27: the card „Sprawy zagraniczne” of our premier.
    foreign_affairs: 'polish_gov_foreign',
  };
  assert.equal(Object.keys(FAMILIES).length, 21);
  // Z — 0.93 (decision 3A of 24 X 2026): the Treasury family has one card again.
  const polish = Object.values(FAMILIES);
  for (const id of polish) assert.ok(engine.game.scenes[id], id);
  // A fixture cabinet in which PPS holds all nine portfolios, in a financial crisis (the stabilisation).
  if (!S.cabinet.partner_ids.includes('pps')) S.cabinet.partner_ids.push('pps');
  for (const key of Object.keys(S.cabinet.portfolios)) S.cabinet.portfolios[key] = 'pps';
  S.economy.history.push({ t: Q.time - 1, inflation_m: 30, budget: 1, credit: 50 }, { t: Q.time, inflation_m: 40, budget: 1, credit: 50 });
  PolishGovernment.writeGovernmentMirrors(Q);
  const offered = (engine._compileChoices(engine.game.scenes['main.govt']) || []).filter(c => c.canChoose !== false).map(c => c.id);
  assert.deepEqual(offered.filter(id => !polish.includes(id)), [], 'no German card with every portfolio');
  assert.ok(polish.filter(id => offered.includes(id)).length >= 15, 'the families with their access');
  assert.ok(!topScenes(engine).some(id => /strike_response_government|business_conflict/.test(id)), 'no extra menus B10/B20');
  for (const key of Object.keys(S.cabinet.portfolios)) S.cabinet.portfolios[key] = key === 'foreign' ? 'pps' : 'expert';
  PolishGovernment.writeGovernmentMirrors(Q);
  const open = () => (engine._compileChoices(engine.game.scenes['main.govt']) || []).filter(c => c.canChoose !== false && c.id !== 'root').map(c => c.id);
  assert.deepEqual(open(), [], 'Foreign Affairs alone opens no card');
  Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: 'pps', sanacja: false});
  S.cabinet.portfolios.foreign = 'expert';
  PolishGovernment.writeGovernmentMirrors(Q);
  assert.deepEqual(open(), ['polish_gov_foreign'], 'the card of our premier');
  assert.ok(optionIds(engine, 'polish_event_credit_crisis').length >= 2, 'the credit crisis answers through the existing policies');
});

test('Karty rządowe bez pustych opcji: Welfare, Stabilisation, Industry, Justice, Military Affairs and Wawel have no options of keeping, postponing or leaving it to the owners; closing is free', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  for (const id of ['polish_gov_social_welfare', 'polish_gov_currency', 'polish_gov_industry', 'polish_gov_justice', 'polish_gov_military', 'polish_gov_heritage']) {
    const options = optionIds(engine, id);
    assert.ok(options.includes('easy_discard'), id + ': closing without cost');
    assert.deepEqual(options.filter(o => /retain|defer|postpone|keep|owner|leave|wait/.test(o)), [], id + ': no empty option');
  }
  if (!Q.S.cabinet.partner_ids.includes('pps')) Q.S.cabinet.partner_ids.push('pps');
  Q.S.cabinet.portfolios.labor = 'pps';
  engine.goToScene('main');
  const t = Q.time;
  playFromHand(engine, 'polish_gov_social_welfare');
  choose(engine, 'easy_discard');
  assert.deepEqual([Q.time, Q.month_actions || 0], [t, 0], 'closing the card costs nothing');
});

test('Sceny wycofane B: the old cases of Żyrardów, the confiscations, land and languages or the refusal of business have no menu and no reward; the ordinary policies and real consequences still work', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities, S = Q.S;
  assert.ok(!topScenes(engine).some(id => /confiscat|zyrardow|land_language|language_land|business_refusal|business_conflict/.test(id)),
    'B6, B15, B17 and B20 have no scene');
  const reach = PolishParty.pressEffective(S).reach;
  assert.equal(PolishParty.addPressRestriction(Q, { id: 'fixture_confiscation', event_id: null }), true);
  assert.equal(PolishParty.pressEffective(S).reach, reach - 10, 'a real restriction of the press still works (13.2)');
  const pressure = S.economy.business_pressure;
  PolishEconomy.changeBusinessPressure(S, 15, 'fixture_reform:business', Q.time, 'fixture');
  assert.equal(S.economy.business_pressure, pressure + 15, 'the reaction of business to real reforms still works (11.7)');
});

test('Izolacja Polski: with the new models of the economy and the coup active, no old German field changes their outcome', () => {
  const run = poisoned => {
    const engine = dendry.startJanuaryGame();
    const Q = engine.state.qualities;
    Q.S.scenario.inputs.dispute_1922 = false;
    if (poisoned) {
      Object.assign(Q, { coup_progress: 10, pro_republic: 0, capital_strike_progress: 10, budget: -10, inflation: 25, unemployed: 40,
        reichswehr_strength: 500, reichswehr_loyalty: 0, reichswehr_militancy: 5, nationalism: 100, nsdap_r: 30, sa_strength: 500 });
    }
    for (let m = 0; m < 4; m++) spendMonth(engine);
    const S = Q.S;
    return { economy: [S.economy.inflation_m, S.economy.output, S.economy.unemployment, S.economy.budget], politics: [S.politics.democracy, S.politics.violence, S.coup.pressure],
      forces: PolishSecurity.capacity(S), resolution: PolishSecurity.resolveCoup({ strength: 160, readiness: 0.8, command: 0.81,
        loyalty: PolishSecurity.effectiveLoyalty(S.security.forces[0], S.politics.democracy), turnout: { pils: 1, legal: 1 }, stance: 'neutral',
        settlement: S.politics.democracy >= 45, offers: PolishSecurity.feasibleOffers(Q), objective: { pils: true, legal: true } }).outcome, Q, engine };
  };
  const clean = run(false), poisoned = run(true);
  assert.deepEqual(poisoned.economy, clean.economy, 'the economy');
  assert.deepEqual(poisoned.politics, clean.politics, 'democracy, violence and pressure');
  assert.equal(poisoned.forces, clean.forces, 'the forces of the state');
  assert.equal(poisoned.resolution, clean.resolution, 'the coup');
  // The German writers of the coup counter and of the support for the Republic cannot run in the Polish game.
  const Q = poisoned.Q, engine = poisoned.engine;
  Q.year = 1930; Q.month = 12; Q.spd_in_government = 1; Q.spd_prussia = 1;
  for (const id of ['march_on_berlin', 'capital_strike', 'harzburg_front', 'return_to_normalcy', 'all_quiet', 'weltbuhne', 'banking_crisis',
    'deport_hitler', 'foreign_policy', 'military_policy', 'police', 'confronting_nazis', 'crisis_program', 'leber', 'rosenfeld', 'sender', 'seydewitz']) {
    assert.equal(engine._runPredicate(engine.game.scenes[id].viewIf, true), false, id);
  }
});

test('Kolejność i zakres: after the report of a coup no new action and no month; Sanacja and SL are not formed and Drobner is not in the pool before 1928', () => {
  const engine = toCoup({ turnout: [1.2, 0.8] });
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_event_coup.begin');
  choose(engine, 'polish_event_coup.mediate');
  choose(engine, 'polish_event_coup.commit_none');
  assert.equal(S.chapter.status, 'ended');
  const time = Q.time, months = S.history.months.length, actions = S.history.actions.length;
  for (const scene of ['main', 'post_event', 'root']) {
    engine.goToScene(scene);
    assert.equal(engine.state.sceneId, 'polish_chapter_report', scene + ' leads to the report');
  }
  assert.deepEqual([Q.time, S.history.months.length, S.history.actions.length], [time, months, actions], 'no month and no action after the report');
  assert.equal(Q.bbwr_formed, 0, 'no Sanacja');
  assert.ok(!Q.parties.some(p => /sanacja|bbwr|^sl$/.test(p)), 'no new party is formed automatically');
  assert.equal(PolishParty.adviserInPool(Q, 'drobner'), false, 'Drobner belongs to the continuation');
});

test('Karty 3–5 bez odnowienia: an answered budget package, a refused motion and a refused army law are not offered again unchanged; a changed offer is', () => {
  // Card 3: one answer per package (0 T, decision of stage 4); a new package of the cabinet opens a new answer.
  const engine = quietGame(true);
  const Q = engine.state.qualities, S = Q.S;
  PolishProjects.newPackage(Q, { instruments: ['broad'], necessary: false, reason: 'deficit' });
  assert.equal(PolishProjects.budgetCardAvailable(Q), true);
  PolishProjects.answerBudget(Q, 'refuse');
  assert.equal(PolishProjects.budgetCardAvailable(Q), false, 'the same package is not answered again');
  S.economy.pending_package = null;
  PolishProjects.newPackage(Q, { instruments: ['wealth_tax'], necessary: false, reason: 'deficit' });
  assert.equal(PolishProjects.budgetCardAvailable(Q), true, 'a changed package can be answered');
  // Card 5: the refused law of civilian control is not filed again unchanged; the limited reform (1 T) is a changed offer.
  const hostile = (G) => {
    if (!G.S.cabinet.partner_ids.includes('pps')) G.S.cabinet.partner_ids.push('pps');
    G.S.cabinet.portfolios.reichswehr = 'pps';
    const clubs = G.S.parliament.clubs;
    G.S.parliament.clubs = [clubs.find(c => c.id === 'pps'), clubs.find(c => c.id === 'pschd')]; // fixture: a Sejm that refuses the law
    G.S.parliament.clubs[0].seats = 1; G.S.parliament.clubs[1].seats = 443;
    G.S.actors.relations.pschd = 0; // fixture: the Christian Democrats vote against, not abstain
  };
  hostile(Q);
  const pils = S.actors.relations.pilsudski, pd = S.actors.pps.factions.pilsudczycy.dissent;
  const laws = S.parliament.laws.length;
  // Z — 1.00/1.02 (the user's decisions of 7 XI 2026): the ministry decides at once, even in a Sejm that would refuse it: the promotion
  // of officers loyal to the government files no law and goes against Piłsudski and the Piłsudczycy of PPS at once.
  PolishProjects.chooseOption(Q, 'military_policy', 'promote_officers');
  assert.equal(S.actors.relations.pilsudski, Math.max(0, pils - 10));
  assert.equal(S.actors.pps.factions.pilsudczycy.dissent, Math.min(100, pd + 8));
  assert.equal(S.parliament.laws.length, laws, 'no law, no vote');
  // The old card of the Parliament deck (out of the deck since 0.81) still files a law: refused, it is not filed again unchanged.
  const P = quietGame().state.qualities;
  hostile(P);
  PolishPolitics.openCase(P, { id: 'military_case', kind: 'military', subject: 'the organisation of the supreme military authorities' });
  PolishProjects.armyOversightChoose(P, 'civilian_oversight');
  assert.equal(P.S.parliament.laws.at(-1).status, 'rejected');
  P.month_actions = 0; P.S.turn.pending = null;
  assert.match(PolishProjects.armyOversightStatus(P, 'civilian_oversight').reason, /same law was refused/);
  assert.equal(PolishProjects.armyOversightAvailable(P), true, 'the card has no cooldown');
  const filed = P.S.parliament.laws.length;
  PolishProjects.armyOversightChoose(P, 'limited_reform');
  assert.equal(P.month_actions, 1, '1 T');
  assert.equal(P.S.parliament.laws.length, filed + 1, 'the changed offer is filed');
  assert.match(P.S.parliament.laws.at(-1).title, /limited reform/);
  // Card 4 (Z — 0.82, decision 3A of 21 X 2026): a motion of the constitutional debate that fails does not come back, even when the
  // situation changes.
  const C = quietGame().state.qualities;
  C.S.senate.status = 'constituted'; C.S.senate.club_seats = { pps: 40, pschd: 71 }; C.S.senate.total = 111;
  const cc = C.S.parliament.clubs;
  C.S.parliament.clubs = [cc.find(c => c.id === 'pps'), cc.find(c => c.id === 'pschd')];
  C.S.parliament.clubs[0].seats = 150; C.S.parliament.clubs[1].seats = 294;
  C.S.actors.relations.pschd = 0;
  PolishProjects.openConstitutionDebate(C);
  PolishProjects.debateToggle(C, 'democratic_guarantees');
  PolishProjects.debateDeclare(C);
  const debate = PolishProjects.debateState(C.S);
  debate.pending = { id: 'democratic_guarantees', drawn_at: C.time - 1 };
  C.S.rng.rolls['constitution:vote:democratic_guarantees:t' + (C.time - 1)] = 0.99;
  PolishProjects.constitutionVoteResolve(C);
  assert.equal(C.S.parliament.laws.at(-1).status, 'rejected', 'no two thirds');
  C.S.actors.relations.pschd = 100; // a changed situation: the Christian Democrats no longer vote against
  PolishGovernment.writeGovernmentMirrors(C);
  assert.deepEqual([debate.motions.democratic_guarantees.status, PolishProjects.constitutionAgenda(C, C.time), debate.pending],
    ['failed', null, null], 'the failed motion does not come back');
});

test('Kampania od stycznia 1922 do raportu: two walks of the whole chapter end in one report — after the coup or after the next election — with a valid state and no engine error', () => {
  for (const variant of [0, 1]) {
    const { engine } = dendry.walk(dendry.startGame(1922 + variant), { variant, maxSteps: 4000, lastYear: 1928 });
    const Q = engine.state.qualities, S = Q.S;
    // Z — 1.50: after a victory of Piłsudski the walk may go on into chapter II; chapter I and its report are then kept in S.chapter_one.
    const one = S.chapter_one || S.chapter;
    assert.equal(one.status, 'ended', `walk ${variant}`);
    assert.ok(['coup', 'end_of_1926', 'next_legal_election'].includes(one.reason));
    // Z — 1.47: the walk stops at the balance, at the outcome of the coup or at a page of chapter II.
    assert.ok(PolishRules.chapterNumber(S) === 2 || ['polish_chapter_report', 'polish_event_coup.f10', 'polish_chapter_two'].includes(engine.state.sceneId) ||
      engine.state.sceneId.startsWith('polish_chapter_two'), engine.state.sceneId);
    assert.ok(one.report.state.society && one.report.state.politics && one.report.state.security && one.report.state.unfinished);
    assert.deepEqual(PolishRules.validateState(S), []);
  }
});
