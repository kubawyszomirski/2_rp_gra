'use strict';

// Z — 1.49 (decisions K1–K10 and P1A–P6A of 29 XI 2026; docs/POLISH_CHAPTER2_OUTLINE.md): chapter I ends with the coup or at the latest
// with December 1926, and the button Chapter II of the balance enters chapter II once — its path follows the outcome of the coup (S after a
// victory of Piłsudski, L after a victory of the legal government, C after a compromise or without a coup), the state after the coup is
// set, the characteristics get points for the part of PPS in the fighting, and the pages of the entry end at "in preparation".
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');
const strategies = require('./helpers/strategies');

const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
const page = engine => plain(engine.ui.paragraphs.map(p => [p.content, ' ']));

test('Rozdział II 1.49, ścieżka S: after a victory of Piłsudski the President and the cabinet resign, the Marshal acts as President, Bartel forms the cabinet, and the card of the cabinet comes after the balance', () => {
  const run = quiet(() => strategies.runCampaign('N_A', 1922));
  const Q = run.engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter.reason, S.coup.outcome, S.coup.stance], ['coup', 'pils_victory', 'mediate']);
  const president = Q.polish_presidency.current.holder_name, speaker = S.parliament.speaker.name;
  // The pages in Polish: a game restored in the Polish version.
  const pl = dendry.restoreState(run.engine.getExportableState(), 'pl');
  try {
    chapterTwoPathS(pl, president, speaker);
  } finally {
    PolishRules.setLanguage('en');
  }
});

function chapterTwoPathS(engine, president, speaker) {
  const Q = engine.state.qualities, S = Q.S;
  {  // the balance, the card and the page in preparation
    engine.goToScene('polish_chapter_report');
    dendry.choose(engine, 'polish_chapter_report.chapter2');
    assert.equal(engine.state.sceneId, 'polish_chapter_two_bilans');
    const text = page(engine);
    assert.match(text, /Bilans przewrotu/);
    // Z — 1.75 (decision 5A of 10 XII 2026): what changed, without the march, the bridge, the names of the premier and the President and
    // the characteristics; days of fighting.
    assert.doesNotMatch(text, /moście Poniatowskiego|ruszyły na Warszawę|wzmocnił w partii/);
    assert.ok(president);
    assert.doesNotMatch(text, /Stanisław Wojciechowski|Wincenty Witos/, 'the outgoing premier and President are not named');
    assert.match(text, new RegExp('zakończył się zwycięstwem Piłsudskiego: premier i prezydent podali się do dymisji, a obowiązki prezydenta przejął marszałek Sejmu ' + speaker + '\\.'));
    assert.match(text, /W kilkudniowych walkach zginęło kilkaset osób, wśród nich wielu cywilów, a rannych było blisko tysiąc\./);
    assert.match(text, /PPS nie poparła żadnej ze stron\./);
    assert.doesNotMatch(text, /\d+ (osób|ofiar|rannych|zabitych)/, 'the balance is in words (P5B)');
    assert.deepEqual([S.chapter_two.number, S.chapter_two.path, S.chapter_two.variant, S.chapter_two.seeds], [2, 'S', 'pils_victory', []],
      'neutrality builds nothing');
    assert.deepEqual([S.cabinet.pm_name, S.cabinet.pps_mode, S.cabinet.configuration_id], ['Kazimierz Bartel', 'opposition', 'expert']);
    assert.deepEqual([Q.polish_presidency.current.holder_name, Q.polish_presidency.current.status], [speaker, 'acting']);
    assert.deepEqual([S.coup.pressure, PolishPolitics.openMilitaryCase(S)], [0, null], 'the army stands with the new power');
    dendry.choose(engine, 'polish_chapter_two');
    assert.equal(engine.state.sceneId, 'polish_chapter_two_government');
    assert.match(page(engine), /pełniący obowiązki prezydenta, powierzył rząd Kazimierzowi Bartlowi/);
    assert.equal(PolishSecurity.chapterTwoGovernmentStatus(Q, 'enter').available, false, 'a neutral PPS has no leverage for a portfolio');
    const pilsudczycy = S.actors.pps.factions.pilsudczycy.dissent, relation = S.actors.relations.pilsudski;
    dendry.choose(engine, 'polish_chapter_two_government.opposition');
    assert.deepEqual([S.cabinet.pps_mode, S.chapter_two.government_choice], ['opposition', 'opposition']);
    assert.equal(S.actors.relations.pilsudski, relation - 6);
    assert.equal(S.actors.pps.factions.pilsudczycy.dissent, Math.min(99, pilsudczycy + 8), 'every disagreement with Piłsudski angers the Piłsudczycy');
    assert.match(page(engine), /PPS przeszła do opozycji wobec rządu Bartla\./);
    // Z — 1.50: the election of the President follows, then chapter II is played month by month.
    dendry.choose(engine, 'polish_chapter_two');
    assert.equal(engine.state.sceneId, 'polish_chapter_two_president');
    dendry.choose(engine, 'polish_chapter_two_president.pilsudski');
    dendry.choose(engine, 'polish_chapter_two_president.second');
    dendry.choose(engine, 'polish_chapter_two_president.sanacja');
    dendry.choose(engine, 'polish_chapter_two');
    assert.equal(engine.state.sceneId, 'main');
    assert.deepEqual([PolishRules.chapterNumber(S), S.chapter.status, S.chapter_one.reason], [2, 'active', 'coup']);
    // Entering again leads to the game; nothing is applied twice.
    const restored = dendry.saveAndRestore(engine);
    restored.goToScene('polish_chapter_two');
    assert.equal(restored.state.sceneId, 'main');
    assert.deepEqual(PolishRules.validateState(restored.state.qualities.S), []);
  }
}

test('Rozdział II 1.49: joining the cabinet of the camp of Piłsudski needs his need of the votes of PPS — a decisive part in his victory opens the Ministry of Labour', () => {
  const run = quiet(() => strategies.runCampaign('N_A', 1922));
  const Q = run.engine.state.qualities, S = Q.S;
  PolishSecurity.chapterTwoEnter(Q);
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  S.coup.attempt.resolution.stance = 'pils';
  S.coup.pps_contribution = 'decisive';
  // Z — 2.27: the bots support Locarno in the Sejm (Piłsudski −4); the case keeps the relation it had before that vote.
  PolishGovernment.changeRelation(Q, 'pilsudski', 4, 'test');
  assert.ok(PolishSecurity.ppsLeverage(Q) >= PolishSecurity.sanacjaStrength(Q), 'his victory owed to PPS');
  assert.equal(PolishSecurity.chapterTwoGovernmentStatus(Q, 'enter').available, true);
  const lewica = S.actors.pps.factions.lewica.dissent;
  PolishSecurity.chapterTwoGovernmentChoose(Q, 'enter');
  // Z — 1.76 (5A): PPS then chooses two portfolios.
  assert.deepEqual([S.cabinet.pps_mode, S.cabinet.portfolios.labor, S.cabinet.partner_ids], ['member', 'expert', ['pps']]);
  PolishSecurity.portfolioPickChoose(Q, 'labor');
  PolishSecurity.portfolioPickChoose(Q, 'finance');
  assert.deepEqual([S.cabinet.portfolios.labor, S.cabinet.portfolios.finance, PolishSecurity.portfolioPickPending(Q)], ['pps', 'pps', false]);
  assert.equal(S.actors.pps.factions.lewica.dissent, Math.min(99, lewica + 4));
  assert.equal(PolishSecurity.chapterTwoGovernmentStatus(Q, 'support').available, false, 'one decision');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Rozdział II 1.49, ścieżka L: after a victory of the legal government Piłsudski is under house arrest; defending it with the railway workers and the Milicja builds militarism, unionism and reformism', () => {
  // Z — 1.64, 2.42: seed 24 (10 until 2.41) — without the card of the defence of the constitution (decision 1A) seed 7 ends in a compromise.
  const run = quiet(() => strategies.runCampaign('constitutional_defense', 24));
  const engine = run.engine, Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.coup.outcome, S.coup.stance, S.coup.commitments], ['legal_victory', 'defend_legal', ['rail', 'militia']]);
  const cabinet = S.cabinet.id;
  const seeds = Object.assign({}, S.actors.pps.profile.seeds);
  engine.goToScene('polish_chapter_two');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_bilans');
  // Z — 1.75 (decision 5A): the course in one sentence, the losses of the Milicja with the toll, our part without the characteristics.
  assert.match(page(engine), /failed: the legal government kept power, Józef Piłsudski is under house arrest in Sulejówek/);
  assert.match(page(engine), /nearly a thousand were wounded; the Milicja of PPS lost (a few|dozens of|over a hundred) people\./);
  assert.match(page(engine), /PPS defended the legal government, but its organisations were too weak to decide the outcome\./);
  assert.doesNotMatch(page(engine), /The fighting strengthened/);
  // Z — 1.54 (the user's answer to 2 of 3 XII 2026): PPS was not in the attacked cabinet, so the President appoints the crisis cabinet of Skrzyński.
  assert.notEqual(S.cabinet.id, cabinet);
  assert.deepEqual([S.chapter_two.path, S.chapter_two.pilsudski, S.cabinet.pm_name, S.cabinet.crisis, S.cabinet.pps_mode, S.coup.pressure],
    ['L', 'house_arrest', 'Aleksander Skrzyński', true, 'opposition', 0]);
  assert.deepEqual(S.chapter_two.seeds.map(s => s.id), ['militarism', 'unionism', 'reformism']);
  assert.ok(S.actors.pps.profile.seeds.militarism > seeds.militarism && S.actors.pps.profile.seeds.reformism > seeds.reformism);
  dendry.choose(engine, 'polish_chapter_two');
  // Z — 1.54: on the path L the page of the cabinet after the coup comes next.
  assert.equal(engine.state.sceneId, 'polish_chapter_two_legal');
});

test('Rozdział II 1.49, ścieżka C: a compromise keeps the cabinet; without a coup chapter I ends in December 1926 and chapter II opens in January 1927', () => {
  const compromise = quiet(() => strategies.runCampaign('N_A', 7)), CQ = compromise.engine.state.qualities;
  const cabinet = CQ.S.cabinet.id;
  compromise.engine.goToScene('polish_chapter_two');
  assert.equal(compromise.engine.state.sceneId, 'polish_chapter_two_bilans');
  assert.match(page(compromise.engine), /ended in a settlement negotiated by the Marshal of the Sejm, /);
  assert.deepEqual([CQ.S.chapter_two.path, CQ.S.chapter_two.variant, CQ.S.cabinet.id], ['C', 'compromise', cabinet]);

  const run = quiet(() => strategies.runCampaign('N_C', 1922, {setup: strategies.holdBroadCoalition})); // Z — 2.42: the broad coalition holds
  const Q0 = run.engine.state.qualities;
  PolishTopbar.goalsView(Q0);
  assert.ok(Object.keys(Q0.S.achievements.earned).includes('no_coup'));
  const engine = dendry.restoreState(run.engine.getExportableState(), 'pl'), Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter.reason, S.chapter.trigger_id, S.chapter.report.date, Q.time], ['end_of_1926', 'end_of_1926', '1926-12', PolishRules.timeOf(1927, 1)]);
  assert.equal(S.coup.attempt_id, null, 'no coup in chapter I');
  assert.equal(Q.sejm_results.length, 1, 'the election of 1928 belongs to chapter II');
  try {
    engine.goToScene('polish_chapter_report');
    assert.match(page(engine), /Punkt zwrotny\. Rok 1926 dobiegł końca bez zamachu stanu\. Tu kończy się pierwszy rozdział\./);
    assert.match(page(engine), /Republika\. Bez zamachu do końca 1926 roku\./);
    dendry.choose(engine, 'polish_chapter_report.chapter2');
    assert.equal(engine.state.sceneId, 'polish_chapter_two_opening');
    assert.match(page(engine), /Rozdział II: styczeń 1927/);
    assert.match(page(engine), /Rok 1926 minął bez zamachu stanu, a rząd, na którego czele stoi .+, pozostaje u władzy\./);
    assert.match(page(engine), /Nastroje w wojsku: /);
    assert.deepEqual([S.chapter_two.path, S.chapter_two.variant, S.chapter_two.seeds], ['C', 'no_coup', []]);
    dendry.choose(engine, 'polish_chapter_two');
    // Z — 1.56: the path C is played month by month from the opening (no longer the page in preparation).
    assert.equal(engine.state.sceneId, 'main');
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('Rozdział II 1.49: chapter I does not end by the date while a coup is under way, and a 1.48 save of the historical start enters as the path S', () => {
  const run = quiet(() => strategies.runCampaign('N_C', 1922, {stopWhen: Q => Q.time >= PolishRules.timeOf(1926, 12)}));
  const Q = run.engine.state.qualities, S = Q.S;
  assert.equal(S.chapter.status, 'active');
  Q.time = PolishRules.timeOf(1927, 1);
  S.coup.attempt_id = 'coup-test';
  S.coup.phase = 'attempt_declared';
  assert.equal(PolishInstitutions.dateEndpoint(Q), false, 'the coup decides first');
  S.coup.phase = 'resolved';
  S.coup.attempt_id = null;
  assert.equal(PolishInstitutions.dateEndpoint(Q), true);

  const old = quiet(() => strategies.runCampaign('N_A', 1922)), OQ = old.engine.state.qualities;
  OQ.S.chapter_two = {start: 'historical', t: OQ.time, coup_id: OQ.S.coup.attempt_id};
  const record = PolishSecurity.chapterTwoEnter(OQ);
  assert.deepEqual([record.path, record.variant, record.bilans_seen], ['S', 'historical', true]);
  assert.equal(PolishSecurity.chapterTwoNext(OQ), 'government');
});
