const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of politics, democracy and the events of stage 7 (implementation plan, stage 7; technical reference
// 10.7, 15.1–15.3, 17.6–17.7; card catalogue 9.1–9.6): the events are played through the real Dendry engine and the
// month is settled once through post_event.
const { choose } = dendry;
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

function ids(engine) {
  return (engine.getCurrentChoices() || []).map(item => item.id);
}
// One month spent on organisational work in the party agenda (0 R); the engine stops at the first event or at main.
function spendMonth(engine) {
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  choose(engine, 'polish_party_agenda.organize_unions');
  choose(engine, 'root');
}

// June 1922 with the dated inputs of the scenario: the cabinet crisis (B1, category 2) and its formation first. Z — 1.63: a new game opens
// in July 1922, after the crisis; the tests of B1 play a game saved by 1.62 in January 1922 (dendry.startJanuaryGame).
function toJune1922(engine) {
  for (let m = 1; m <= 5; m++) {
    spendMonth(engine);
    if (m < 5) assert.equal(engine.state.sceneId, 'main', `month ${m}`);
  }
  assert.deepEqual([engine.state.qualities.year, engine.state.qualities.month], [1922, 6]);
  assert.equal(engine.state.sceneId, 'polish_event_cabinet_1922');
}
function formationAfterB1(engine, mode) {
  // Z — 0.72: B1 has one answer; the answer of PPS is given in the formation that follows.
  choose(engine, 'polish_event_cabinet_1922.formation');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation');
  return dendry.formCabinet(engine, mode ? { mode } : {});
}

// Z — 0.56 (item 5 of 5 X 2026): B2 is a card of the Parliament deck for three months; it shows an authentic quotation of
// Piłsudski without its date, the answer costs the month, and returning the card is free.
const offered = engine => (engine._compileChoices(engine.game.scenes['main.parliament']) || []).filter(c => c.canChoose !== false).map(c => c.id);
// Z — 1.63 (decision 3B of 5 XII 2026): a new game opens in July 1922 after the dispute of the summer, settled by the cabinet of Nowak:
// there is no B1 and no formation, Piłsudski's speech is given in the opening month, and B2 can be answered in VII, VIII and IX 1922.
// Z — 1.69 (decision 4A of 9 XII 2026): the speech waits until September 1922.
const toSeptember1922 = engine => {
  for (let m = 0; m < 2; m++) {
    assert.equal(engine.state.sceneId, 'main', 'no event in month ' + (7 + m));
    spendMonth(engine);
  }
  assert.deepEqual([engine.state.qualities.year, engine.state.qualities.month], [1922, 9]);
  // September opens with the agreement on the electoral lists; the speech follows it.
  assert.equal(engine.state.sceneId, 'polish_list_agreement');
  choose(engine, 'polish_list_agreement.alone');
  for (let steps = 0; steps < 5 && engine.state.sceneId !== 'polish_event_pils_criticism'; steps++) {
    const next = ids(engine).find(id => id === 'root' || /\.continue$|^post_event/.test(id)) || ids(engine)[0];
    choose(engine, next);
  }
};
test('Start w lipcu 1922 (1.63, 1.66, 1.69): no B1 and no cabinet crisis; the speech of the dispute comes in September as the event B2, answered without the month', () => {
  const engine = dendry.startGame(1922, 'en', { event: 'keep' });
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([Q.time, Q.year, Q.month], [7, 1922, 7]);
  assert.deepEqual([S.cabinet.id, S.cabinet.status, S.cabinet.pps_mode, S.cabinet_crisis], ['nowak_1922', 'active', 'opposition', null]);
  assert.deepEqual([S.politics.cases.dispute_1922.status, S.politics.cases.dispute_1922.closed_by], ['closed', 'nowak_compromise']);
  assert.equal(S.politics.cases.dispute_1922.subject, 'the dispute of the Naczelnik with the Sejm over the appointment of the cabinet');
  assert.equal(PolishPolitics.cabinet1922Due(Q), false, 'no B1');
  assert.deepEqual(S.politics.speeches, [], 'no speech in the opening month');
  toSeptember1922(engine);
  assert.deepEqual(S.politics.speeches.map(sp => [sp.id, sp.t, sp.response]), [['speech_1922_dispute', 9, null]]);
  // Z — 1.66 (decision 2 of 5 XII 2026): an event on the screen, not a timed card of the Parliament deck.
  assert.equal(engine.state.sceneId, 'polish_event_pils_criticism');
  // Z — 1.86 (decision 2A): „Do not react” is one option with the reform.
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['support', 'defend', 'reform']);
  assert.ok(!offered(engine).includes('polish_event_pils_criticism'), 'no card in the Parliament deck');
  assert.deepEqual(PolishRules.TIMED_CARDS, [], 'no timed card');
  const page = JSON.stringify(engine.ui.paragraphs);
  assert.ok(page.includes(PolishPolitics.QUOTES[0][0]), 'the first and mildest quotation');
  assert.match(page, /PPS must decide whether and how to answer him\./);
  const pils = S.actors.relations.pilsudski;
  choose(engine, 'polish_event_pils_criticism.defend');
  assert.deepEqual([Q.time, Q.month_actions || 0], [9, 0], 'the answer does not use the month');
  assert.equal(S.actors.relations.pilsudski, pils - 4);
  assert.deepEqual([S.politics.speeches[0].response, S.politics.speeches[0].answered_at], ['defend', 9]);
  assert.equal(S.politics.institutional_log.filter(e => e.kind === 'stance_defense').length, 1);
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main', 'answered once');
  assert.equal(PolishPolitics.criticismEventDue(Q), false);
  assert.equal(S.history.negotiations.length, 0, 'no formation before the election');
});

// Z — 1.66 (decision 2): „Do not react” records the silence at once, with no weight, as three months without an answer do.
// Z — 1.86 (decision 2A): the card no longer offers it; the answer stays in the rules for an old save and the scripts.
test('B2 1.66: „Nie reaguj” records silence at once, with no weight and no change of the relations', () => {
  const engine = dendry.startGame(1922, 'en', { event: 'keep' });
  const Q = engine.state.qualities, S = Q.S;
  toSeptember1922(engine);
  const before = [S.actors.relations.pilsudski, S.actors.pps.factions.centrum.dissent, S.actors.pps.factions.pilsudczycy.dissent];
  const authority = S.politics.parliament_authority;
  PolishPolitics.criticismChoose(Q, 'silent');
  assert.deepEqual([S.politics.speeches[0].response, S.politics.speeches[0].silent_at], ['silence', 9]);
  assert.equal(S.politics.institutional_log.filter(e => e.kind === 'stance_silence').length, 1);
  assert.equal(PolishRules.authorityFromLog(S.politics.institutional_log, Q.time), authority, 'silence has no weight');
  assert.deepEqual([S.actors.relations.pilsudski, S.actors.pps.factions.centrum.dissent, S.actors.pps.factions.pilsudczycy.dissent], before);
  assert.equal(Q.month_actions || 0, 0);
});

test('Karta B2 (an event again since 1.66): the speech of June 1922 in an old save comes as an event after the formation, with an authentic quotation and no date', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  toJune1922(engine);
  formationAfterB1(engine, 'opposition');
  assert.equal(engine.state.sceneId, 'polish_event_pils_criticism', 'the event follows the formation');
  assert.equal(Q.S.politics.speeches[0].response, null);
  // Z — 1.86 (decision 2A): „Do not react” is one option with the reform.
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['support', 'defend', 'reform']);
  const page = JSON.stringify(engine.ui.paragraphs);
  assert.ok(page.includes(PolishPolitics.QUOTES[0][0]), 'the first and mildest quotation');
  assert.doesNotMatch(page, /not a historical quotation|19[23]\d/, 'no synthetic disclaimer and no date');
  choose(engine, 'polish_event_pils_criticism.defend');
  assert.equal(Q.month_actions || 0, 0, 'the answer does not use the month');
  choose(engine, 'root');
  assert.equal(Q.time, 6);
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(Q.S.politics.speeches[0].response, 'defend');
  assert.equal(Q.S.politics.institutional_log.filter(e => e.kind === 'stance_defense').length, 1);
});

// Z — 0.56: without an answer for three months the speech is silence, recorded in the journal with no weight; an open
// cabinet crisis half a year after the last speech brings another speech with the next quotation.
test('Milczenie i kolejne wystąpienia B2: silence after three months; a later cabinet crisis brings another, sharper quotation', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities, S = Q.S;
  PolishPolitics.scheduleSpeech(Q, 'speech_1922_dispute', Q.time);
  const authority = S.politics.parliament_authority;
  for (let m = 0; m < 3; m++) spendMonth(engine);
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(S.politics.speeches[0].response, 'silence');
  assert.equal(S.politics.institutional_log.filter(e => e.kind === 'stance_silence').length, 1);
  assert.equal(PolishRules.authorityFromLog(S.politics.institutional_log, Q.time), authority, 'silence has no weight');
  assert.equal(PolishPolitics.criticismDue(Q), false);
  Q.time = PolishRules.timeOf(1923, 3);
  PolishGovernment.openCrisis(Q, 'cabinet_fall', S.cabinet.id);
  PolishPolitics.afterEvents(Q);
  const second = S.politics.speeches[1];
  assert.equal(second.id, 'speech_crisis_' + S.cabinet_crisis.id);
  assert.equal(PolishPolitics.criticismDue(Q), true);
  PolishPolitics.criticismView(Q);
  assert.equal(Q.pl_crit_quote, PolishPolitics.QUOTES[1][0], 'the next quotation');
  assert.equal(Q.pl_crit_topic, 'the rule of the parties over the governments');
  PolishPolitics.afterEvents(Q);
  assert.equal(S.politics.speeches.length, 2, 'one speech for one crisis');
});

test('B1/B2: the dispute of June 1922 leads into one free formation where PPS answers; the reformist answer of B2 creates no project, unlocks no variant and gives no votes', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities, S = Q.S;
  toJune1922(engine);
  // Z — 0.72 (decision 1A of 8 X 2026): the event tells what has happened; PPS answers once, in the formation.
  assert.deepEqual(ids(engine), ['polish_event_cabinet_1922.formation'], 'one answer, no choice made twice');
  assert.ok((engine.getCurrentChoices() || []).every(c => c.canChoose !== false));
  assert.deepEqual([S.politics.cases.dispute_1922.status, S.politics.cases.dispute_1922.closed_by], ['closed', 'ponikowski_resigned']);
  assert.deepEqual([S.cabinet.id, S.cabinet.status, S.cabinet_crisis.reason], ['ponikowski_1', 'caretaker', 'cabinet_fall']);
  choose(engine, 'polish_event_cabinet_1922.formation');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation');
  const neg = S.negotiation;
  assert.deepEqual([neg.context.reason, neg.mandatory, neg.cost_t, neg.draft.configuration_id, neg.draft.candidate_id, neg.draft.pps_mode],
    ['cabinet_fall', true, 0, 'expert', 'sliwinski', 'external_support'], 'the one mandatory formation of 8.8 with the Naczelnik’s candidate');
  // Z — 0.71: the introduction names the cause; the page of the prime minister offers the two men of VI 1922, Śliwiński first.
  assert.match(JSON.stringify(engine.ui.paragraphs), /The cabinet of Antoni Ponikowski has fallen/);
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_expert');
  assert.deepEqual(ids(engine), ['polish_cabinet_formation.cand_sliwinski', 'polish_cabinet_formation.cand_nowak', 'polish_cabinet_formation.back_variants']);
  assert.equal(S.negotiation.draft.candidate_id, 'sliwinski', 'the default offer keeps the Naczelnik’s candidate');
  // Z — 0.72: only Śliwiński is marked as the Naczelnik's candidate; Nowak stands beside him as a compromise of the Sejm (2B).
  const subtitle = id => JSON.stringify((engine.getCurrentChoices() || []).find(c => c.id === 'polish_cabinet_formation.' + id).subtitle);
  // Z — 0.79 (decision 3 of 14 X 2026): who he is, who stands behind and against him, his programme, the gain and the cost, in lines.
  const plain = id => subtitle(id).replace(/<br>/g, ' | ').replace(/<[^>]+>/g, '');
  assert.match(plain('cand_sliwinski'), /Who he is: a non-party expert; the candidate of the Naczelnik Państwa \(Piłsudski\) for this period\. \| Behind him: .* \| Against him: ZLN, PSChD \(\d+ MPs\)\. \| Programme: .* \| Cost of choosing him: none — supporting him costs nothing with Piłsudski\./);
  assert.doesNotMatch(plain('cand_nowak'), /candidate of the Naczelnik/);
  // Z — 0.76 (decision 5 of 8 X 2026): what Nowak gives and what going against the Naczelnik costs; Z — 0.79 without history.
  assert.match(plain('cand_nowak'), /Who he is: a non-party expert; the candidate of a compromise in the Sejm\. .* \| Gain: the right does not fight him, so he has a better chance of a majority in the Sejm\. \| Cost of choosing him: 1 resource for the talks, and the relation with Piłsudski worsens \(−5\), because we go against the choice of the Naczelnik\./); // Z — 1.08
  assert.doesNotMatch(plain('cand_nowak'), /Historically/);
  PolishRules.setLanguage('pl');
  try {
    const pl = PolishGovernment.candidateNote(Q, 'nowak').replace(/<br>/g, ' | ').replace(/<[^>]+>/g, '');
    assert.match(pl, /^Julian Nowak \| Kim jest: bezpartyjny fachowiec; kandydat sejmowego kompromisu\. \| Za nim stoją: .* \| Przeciw niemu: nikt\. \| Program: .* \| Zysk: .* \| Koszt wyboru: 1 jednostka środków na rozmowy, a stosunki z Piłsudskim się pogarszają \(−5\), bo idziemy wbrew wyborowi Naczelnika\./); // Z — 1.08
  } finally {
    PolishRules.setLanguage('en');
  }
  choose(engine, 'polish_cabinet_formation.cand_sliwinski');
  // Z — 1.89 (decision 18A): nothing to set on the summary, so the offer goes at once.
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  const result = S.history.negotiations.at(-1).result;
  assert.equal(result.pps_offer.candidate_id, 'sliwinski');
  choose(engine, 'polish_cabinet_formation.done');
  assert.equal(S.history.negotiations.length, 1, 'one formation sequence');
  assert.deepEqual([Q.time, Q.month_actions || 0], [6, 0], 'no month is spent');
  // Z — 1.66: the speech of the same dispute follows the formation as the event B2.
  assert.equal(engine.state.sceneId, 'polish_event_pils_criticism');
  const projects = Object.keys(S.projects).length;
  const guarantees = PolishProjects.justiceGuaranteesStatus(Q).reason;
  const pps = S.society.cells.map(c => c.propensity.pps);
  const centrum = S.actors.pps.factions.centrum.dissent;
  choose(engine, 'polish_event_pils_criticism.reform');
  assert.equal(Object.keys(S.projects).length, projects, 'no project');
  assert.deepEqual(S.society.cells.map(c => c.propensity.pps), pps, 'no votes');
  assert.equal(S.actors.pps.factions.centrum.dissent, Math.max(0, centrum - 2), 'only the Centrum −2');
  // Z — 1.66: the answer does not spend the month; the path of the reform is compared after it.
  choose(engine, 'root');
  assert.equal(PolishProjects.justiceGuaranteesStatus(Q).reason, guarantees, 'no variant or path unlocked');
  assert.equal(PolishProjects.constitutionDebateOpen(S), false, 'no constitutional debate either');
  // With another cabinet in office the sequence is not replayed: one case of the dispute, no fall.
  const other = dendry.startJanuaryGame().state.qualities;
  other.S.cabinet.id = 'fixture_other_cabinet';
  other.time = PolishRules.timeOf(1922, 6); other.month = 6;
  PolishPolitics.afterEvents(other);
  assert.deepEqual([other.S.politics.cases.dispute_1922.closed_by, other.S.cabinet.status, other.S.cabinet_crisis], ['no_opening_cabinet', 'active', null]);
  assert.equal(PolishPolitics.cabinet1922Due(other), false);
});

// Z — 0.76 (decision 5 of 8 X 2026): a cabinet of experts led by another man than the Naczelnik's own candidate goes against
// Piłsudski: the offer costs relation with Piłsudski −5 and 1 R for the talks, said beforehand and on the result.
test('Wbrew Naczelnikowi 0.76: Nowak instead of Śliwiński costs relation with Piłsudski −5 and 1 R; without 1 R he is greyed', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities, S = Q.S;
  toJune1922(engine);
  choose(engine, 'polish_event_cabinet_1922.formation');
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_expert');
  const cash = S.party_orgs.cash, relation = S.actors.relations.pilsudski;
  assert.ok(cash >= 1);
  // Z — 0.80: the price in words, not in abbreviations; Z — 1.89 (decision 18A): with nothing to set on the summary the offer goes
  // at once after the choice of the prime minister, so the price stands on his option.
  assert.match(JSON.stringify((engine.getCurrentChoices() || []).find(c => c.id === 'polish_cabinet_formation.cand_nowak').subtitle),
    /Cost of choosing him:<\/strong> 1 resource for the talks, and the relation with Piłsudski worsens \(−5\)/);
  assert.deepEqual([S.party_orgs.cash, S.actors.relations.pilsudski], [cash, relation], 'nothing is paid before the choice');
  choose(engine, 'polish_cabinet_formation.cand_nowak');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  assert.ok(Math.abs(S.party_orgs.cash - (cash - 1)) < 1e-9, '1 R for the talks');
  assert.equal(S.actors.relations.pilsudski, relation - 5);
  // Z — 1.70 (decision 3A): the result page no longer repeats the price shown on the summary.
  assert.match(JSON.stringify(engine.ui.paragraphs), /The Sejm expresses its support for the cabinet of Julian Nowak/);
  // Supporting the Naczelnik's own candidate costs nothing; without 1 R Nowak cannot be proposed.
  const poor = dendry.startJanuaryGame();
  const P = poor.state.qualities;
  toJune1922(poor);
  choose(poor, 'polish_event_cabinet_1922.formation');
  P.S.party_orgs.cash = 0.5;
  const nowak = PolishGovernment.candidateStatus(P, 'nowak', { ...P.S.negotiation.draft, configuration_id: 'expert', pps_mode: 'external_support' });
  assert.equal(nowak.available, false);
  assert.match(nowak.reason, /The talks against the Naczelnik’s own candidate \(Artur Śliwiński\) cost 1 R; PPS has 0.5 R/);
  // With one possible prime minister the page of the prime minister is skipped (0.71).
  choose(poor, 'polish_cabinet_formation.variants');
  const before = P.S.actors.relations.pilsudski;
  choose(poor, 'polish_cabinet_formation.var_expert');
  // Z — 1.89 (decision 18A): nothing to set on the summary, so the offer goes at once.
  assert.equal(poor.state.sceneId, 'polish_cabinet_formation.result');
  assert.deepEqual([P.S.party_orgs.cash, P.S.actors.relations.pilsudski], [0.5, before], 'his own candidate costs nothing');
});

// ---- December 1922 and the presidency (17.6–17.7) ----
const HISTORICAL_LIKE = { zln: 22, pschd: 10, psl_piast: 13, psl_wyzwolenie: 11, pps: 10, npr: 5, minorities_bloc: 16, kpp: 1.5, other: 11.5 };
// Z — 0.76 (decision 7A of 8 X 2026): with Baudouin de Courtenay as a symbolic candidate Narutowicz wins in the historical
// Sejm, so the branch without him needs a strong PSL Piast: Piast and NPR outvote PSL Wyzwolenie, PPS and the minorities.
const PIAST_AHEAD = { kpp: 2, pps: 8, npr: 8, psl_wyzwolenie: 6, psl_piast: 30, pschd: 8, zln: 22, minorities_bloc: 8, other: 8 };
function december({ values = HISTORICAL_LIKE } = {}) {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  Q.S.scenario.inputs.dispute_1922 = false;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  if (values) {
    for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = values[party] || 0;
    PolishElectorate.seedCells(Q); PolishElectorate.writeClassMirrors(Q);
  }
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('sejm_election');
  choose(engine, 'sejm_election.calculate');
  dendry.formCabinet(engine, { mode: 'opposition' });
  choose(engine, 'root');
  spendMonth(engine);
  assert.equal(engine.state.sceneId, 'polish_speaker_election.choice');
  choose(engine, 'polish_speaker_election.rataj');
  choose(engine, 'polish_speaker_election.finish');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_nomination');
  return engine;
}

test('B3/B4: the threat settles without a menu; only a confirmed death, after the vacancy is filled, opens the three answers of B4', () => {
  const engine = december();
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  assert.deepEqual(ids(engine), ['root'], 'no menu of B3');
  const death = S.politics.episodes.find(e => e.kind === 'security_crisis');
  assert.deepEqual([death.holder_id, death.outcome, death.protection, death.perpetrator],
    ['gabriel_narutowicz', 'death', 'not_modelled_in_chapter_1', 'Eligiusz Niewiadomski'], 'decision 2B: the historical branch');
  const c = S.politics.cases[death.case_id];
  assert.deepEqual([c.kind, c.institutional, c.label, c.suspected], ['unconstitutional_violence', true, 'far_right', null]);
  assert.equal(S.events.resolved['security_crisis:gabriel_narutowicz'].definition_id, 'presidency.security_crisis');
  assert.deepEqual([Q.polish_presidency.current.holder_id, Q.polish_presidency.current.status], ['maciej_rataj', 'acting'], 'the vacancy first');
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'polish_event_assassination_response', 'B4 from the queue, before the second election');
  assert.deepEqual(ids(engine), ['polish_event_assassination_response.defend', 'polish_event_assassination_response.restraint',
    'polish_event_assassination_response.retaliation']);
  const cash = S.party_orgs.cash;
  choose(engine, 'polish_event_assassination_response.defend'); // Z — 1.23: no step with the Milicja
  assert.ok(Math.abs(S.party_orgs.cash - (cash - 1)) < 1e-6, '1 R');
  assert.deepEqual(S.politics.democracy_effects.filter(e => e.cause === 'B4').map(e => e.value), [2], 'a peaceful gathering: +2 once');
  assert.ok(S.party_orgs.press.campaigns.some(k => k.topic === 'democracy'), 'a campaign on the defence of democracy');
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.second_nomination');
  const restored = dendry.saveAndRestore(engine);
  assert.equal(PolishPolitics.responseDue(restored.state.qualities), false, 'answered once, also after loading');
  choose(restored, 'polish_presidential_sequence.do_not_run_daszynski_second');
  dendry.lastVote(restored);
  assert.equal(restored.state.qualities.S.politics.cases[death.case_id].closed_by, 'lawful_succession');
  // No death, no B4: with a strong PSL Piast another President is elected (PIAST_AHEAD).
  const other = december({ values: PIAST_AHEAD });
  choose(other, 'polish_presidential_sequence.confirm_daszynski');
  dendry.lastVote(other);
  assert.notEqual(other.state.qualities.polish_presidency.elections[0].winner_id, 'gabriel_narutowicz');
  choose(other, 'polish_presidential_sequence.first_transfer');
  choose(other, 'polish_presidential_sequence.first_done');
  const OQ = other.state.qualities;
  assert.deepEqual([OQ.S.politics.episodes.filter(e => e.kind === 'security_crisis').length, PolishPolitics.responseDue(OQ)], [0, false]);
  assert.ok(!Object.values(OQ.S.politics.cases).some(k => k.kind === 'unconstitutional_violence'));
});

test('B3/B4 (retaliation): the authorised confrontation costs 0.5 R and the Centrum +8; only a confrontation that happens is a case against PPS, and a repressive cabinet bans the Milicja', () => {
  const run = (clash, repressive) => {
    const Q = dendry.startGame().state.qualities, S = Q.S;
    Q.time = 12; Q.month = 12;
    S.party_orgs.cash = 5;
    if (repressive) S.cabinet.configuration_id = 'chjeno_piast'; // fixture: the repressive profile of 14.4
    PolishPolitics.securityCrisis(Q, { holder_id: 'gabriel_narutowicz', holder_name: 'Gabriel Narutowicz', date: '1922-12-16', perpetrator: 'Eligiusz Niewiadomski' });
    Q.polish_presidency.current = { office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1922-12-16' };
    S.rng.rolls['b4:security_crisis:gabriel_narutowicz:clash'] = clash ? 0 : 0.999; // fixture: the recorded roll of the clash
    const centrum = S.actors.pps.factions.centrum.dissent, people = S.militia.strength;
    const record = PolishPolitics.responseChoose(Q, 'retaliation');
    return { S, record, centrum, people };
  };
  const quiet = run(false, false);
  assert.equal(quiet.record.pps_authorizes_confrontation, true);
  assert.equal(quiet.S.actors.pps.factions.centrum.dissent, quiet.centrum + 8);
  assert.ok(Math.abs(quiet.S.party_orgs.cash - 4.5) < 1e-6);
  assert.deepEqual([quiet.record.clash.clash, Object.values(quiet.S.politics.cases).filter(k => k.kind === 'pps_violence').length], [false, 0],
    'the declaration creates no victims and no case');
  const clash = run(true, true);
  const own = Object.values(clash.S.politics.cases).filter(k => k.kind === 'pps_violence');
  assert.deepEqual([clash.record.clash.clash, own.length, own[0].assigned_party], [true, 1, 'pps']);
  assert.equal(clash.S.militia.strength, clash.people - Math.round(0.02 * clash.people), 'the Milicja loses 2% of its people once');
  assert.deepEqual([clash.S.militia.banned, Object.values(clash.S.politics.restrictions).map(r => [r.kind, r.lawful])], [true, [['militia_ban', true]]]);
  assert.equal(clash.S.politics.violence_episodes.filter(e => e.id === 'b4:security_crisis:gabriel_narutowicz').map(e => e.value)[0], 10, 'one serious episode');
});

// Z — 0.79 (the user's note of 14 X 2026): the result after the assassination says plainly what PPS did, what happened and
// what it cost; the title names the assassination of the President, not "the coup".
test('Po zabójstwie Narutowicza 0.79: the result says what PPS did, what happened and what it cost', () => {
  const run = (choice, lang) => {
    const engine = dendry.startGame(), Q = engine.state.qualities, S = Q.S;
    if (lang) PolishRules.setLanguage(lang);
    Q.time = 12; Q.month = 12;
    S.party_orgs.cash = 5;
    PolishPolitics.securityCrisis(Q, { holder_id: 'gabriel_narutowicz', holder_name: 'Gabriel Narutowicz', date: '1922-12-16', perpetrator: 'Eligiusz Niewiadomski' });
    Q.polish_presidency.current = { office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1922-12-16' };
    S.rng.rolls['b4:security_crisis:gabriel_narutowicz:clash'] = 0.999; // fixture: no clash
    PolishPolitics.responseChoose(Q, choice);
    return Q.pl_b4_result;
  };
  assert.equal(run('retaliation'), 'We allow our Milicja to answer by force (0.5 resources). Centrum PPS sees it as recklessness: its dissent rises (+8). ' +
    'No clash happened, so there are no victims and no case against PPS.');
  // Z — 1.70 (decision 7A of 10 XII 2026): what PPS does in plain words.
  assert.match(run('restraint'), /^PPS condemns the assassination and calls for calm, but does not bring people into the streets\. The National Assembly will elect the successor of the President\.$/);
  try {
    assert.match(run('retaliation', 'pl'), /^Pozwalamy Milicji odpowiedzieć siłą \(0,5 jednostki środków\)\. Centrum PPS uważa to za awanturnictwo, więc jego niezadowolenie wzrasta \(\+8\)\. Do starcia nie doszło, więc nie ma ofiar ani sprawy przeciw PPS\.$/);
  } finally {
    PolishRules.setLanguage('en');
  }
  const pl = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '../out/html/game_pl.json'), 'utf8'));
  assert.equal(pl.scenes.polish_event_assassination_response.title, 'Po zabójstwie prezydenta');
});

test('Msza B5: four answers (Z — 0.59: also breaking up the services); without a host the mass is blocked at no cost; with one it is held once, without an automatic alliance with the Christian Democrats', () => {
  const engine = december();
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  choose(engine, 'root');
  choose(engine, 'polish_event_assassination_response.restraint');
  choose(engine, 'root');
  choose(engine, 'polish_presidential_sequence.do_not_run_daszynski_second');
  choose(engine, 'polish_presidential_sequence.finish');
  S.party_orgs.cash = 5;
  spendMonth(engine);
  assert.deepEqual([Q.year, Q.month], [1923, 1]);
  assert.equal(engine.state.sceneId, 'main', 'stage 8 (8f): the commemoration comes after the execution of 31 I 1923');
  spendMonth(engine);
  assert.deepEqual([Q.year, Q.month], [1923, 2]);
  assert.equal(engine.state.sceneId, 'polish_event_niewiadomski_cult');
  assert.deepEqual(ids(engine), ['polish_event_niewiadomski_cult.condemn', 'polish_event_niewiadomski_cult.democracy_mass',
    'polish_event_niewiadomski_cult.disrupt', 'polish_event_niewiadomski_cult.stay_out']);
  assert.equal(S.politics.episodes.find(e => e.kind === 'assassin_commemoration').place,
    'Warsaw, the Powązki cemetery: the funeral of Eligiusz Niewiadomski on 6 February 1923');
  const mass = () => (engine.getCurrentChoices() || []).find(c => c.id === 'polish_event_niewiadomski_cult.democracy_mass');
  const cash = S.party_orgs.cash;
  assert.equal(S.actors.relations.pschd, 30);
  assert.equal(mass().canChoose, false, 'no clergyman or host agrees');
  assert.match(Q.pl_b5_democracy_mass_why, /host/);
  assert.equal(S.party_orgs.cash, cash, 'the refusal costs nothing');
  S.actors.relations.pschd = 45;
  PolishGovernment.writeGovernmentMirrors(Q);
  const restored = dendry.saveAndRestore(engine);
  restored.goToScene('polish_event_niewiadomski_cult');
  const R = restored.state.qualities;
  const choiceIndex = (restored.getCurrentChoices() || []).findIndex(c => c.id === 'polish_event_niewiadomski_cult.democracy_mass');
  assert.equal(restored.getCurrentChoices()[choiceIndex].canChoose, true, 'with a host the mass can be held');
  const relation = R.S.actors.relations.pschd;
  choose(restored, 'polish_event_niewiadomski_cult.democracy_mass');
  assert.ok(Math.abs(R.S.party_orgs.cash - (cash - 1)) < 1e-6, '1 R');
  assert.deepEqual(R.S.politics.democracy_effects.filter(e => e.cause === 'B5').map(e => e.value), [2]);
  // Z — 1.79: no alliance, only the half of the Church (+3 → +2) that follows with the Christian Democrats.
  assert.equal(R.S.actors.relations.pschd, relation + 2, 'no automatic alliance');
  assert.equal(R.S.actors.relations.church, 33);
  assert.ok(R.S.party_orgs.press.campaigns.some(k => k.topic === 'democracy'));
  choose(restored, 'root');
  assert.equal(PolishPolitics.cultDue(R), false, 'held once');
  const again = dendry.saveAndRestore(restored);
  assert.equal(PolishPolitics.cultDue(again.state.qualities), false, 'a new entry after loading adds nothing');
  assert.deepEqual(again.state.qualities.S.politics.democracy_effects.filter(e => e.cause === 'B5').length, 1);
});

// Z — 0.59 (the user's decision of 6 X 2026): PPS may break up the services with its Milicja, on the model of the retaliation
// of B4. The sources record a PPS march with a clash in Kraków on 10 II 1923; whether the Milicja broke up a service itself is TBD,
// so the answer is an alternative of the game.
test('Rozbicie nabożeństwa B5 (Z — 0.59): a free Milicja and 0.5 R; the Centrum +8, the Christian Democrats −5, PPS −1 among the peasants and the petty bourgeoisie; an authorised confrontation', () => {
  const engine = december();
  const Q = engine.state.qualities, S = Q.S;
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  choose(engine, 'polish_presidential_sequence.first_transfer');
  choose(engine, 'polish_presidential_sequence.assassination');
  choose(engine, 'root');
  choose(engine, 'polish_event_assassination_response.restraint');
  choose(engine, 'root');
  choose(engine, 'polish_presidential_sequence.do_not_run_daszynski_second');
  choose(engine, 'polish_presidential_sequence.finish');
  S.party_orgs.cash = 5;
  spendMonth(engine);
  spendMonth(engine);
  assert.equal(engine.state.sceneId, 'polish_event_niewiadomski_cult');
  const option = () => (engine.getCurrentChoices() || []).find(c => c.id === 'polish_event_niewiadomski_cult.disrupt');
  S.militia.banned = true;
  PolishPolitics.cultView(Q);
  assert.equal(PolishPolitics.cultStatus(Q, 'disrupt').available, false);
  assert.match(Q.pl_b5_disrupt_why, /banned or has no members/); // Z — 1.92: no limit of the matters protected at once
  S.militia.banned = false;
  engine.goToScene('polish_event_niewiadomski_cult');
  assert.equal(option().canChoose, true);
  const share = id => PolishElectorate.aggregate(S, c => c.class_id === id, 'pps');
  const before = { cash: S.party_orgs.cash, centrum: S.actors.pps.factions.centrum.dissent, pschd: S.actors.relations.pschd,
    rural: share('rural'), old_middle: share('old_middle'), workers: share('workers') };
  const key = S.politics.due.polish_event_niewiadomski_cult;
  S.rng.rolls[`b5:${key}:clash`] = 0.01; // fixture: the confrontation takes place
  choose(engine, 'polish_event_niewiadomski_cult.disrupt');
  assert.ok(Math.abs(S.party_orgs.cash - (before.cash - 0.5)) < 1e-9, '0.5 R');
  assert.equal(S.actors.pps.factions.centrum.dissent, before.centrum + 8);
  assert.equal(S.actors.relations.pschd, before.pschd - 5);
  for (const id of ['rural', 'old_middle']) {
    const lost = before[id] - share(id);
    assert.ok(lost > 0.5 && lost <= 1 + 1e-9, id + ': PPS −1');
  }
  assert.ok(Math.abs(share('workers') - before.workers) < 1e-9, 'no change among the workers');
  const record = S.politics.episodes.find(e => e.kind === 'cult_response');
  assert.deepEqual([record.choice, record.pps_authorizes_confrontation, record.clash.clash], ['disrupt', true, true]);
  assert.equal(S.politics.cases[`b5:${key}:pps`].assigned_party, 'pps', 'a case against the PPS organisations');
  assert.match(JSON.stringify(engine.ui.paragraphs), /The Milicja breaks up the service and clashes with its participants/);
});
