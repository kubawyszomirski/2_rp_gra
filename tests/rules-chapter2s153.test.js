'use strict';

// Z — 1.53 (decisions G1A–G11A of 3 XII 2026): the third stage of the path of Sanacja, X 1929 – XI 1930, and the end of chapter II — the
// sabres in the Sejm, the price of a place beside the cabinet, the votes of no confidence, the congress in Kraków and the list of the
// Centrolew, the dissolution of the Sejm with the second wave of BBWR, the arrests and the answers to them, the confiscations of "Robotnik",
// the pacification, the depression, the election of 1930 and the balance of chapter II.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const T = (y, m) => PolishRules.timeOf(y, m);
function snapshot() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sandbox);
  return sandbox.window.PL_CHAPTER2_START;
}
const choices = engine => (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id, ok: c.canChoose !== false }));
function choose(engine, prefer) {
  const open = choices(engine).filter(c => c.ok);
  for (const p of prefer) {
    const c = open.find(x => x.id && x.id.endsWith('.' + p));
    if (c) { engine.choose(c.i); return c.id; }
  }
  const c = open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0];
  engine.choose(c.i);
  return c.id;
}
// Z — 1.97: after the balance of chapter II the game goes on into chapter III, so the play stops on the balance.
const THREE = 'polish_chapter_report';
const balanceTwo = (Q, sid) => sid === THREE && Q.S.chapter.status === 'ended' && PolishRules.chapterNumber(Q.S) === 2;
function play(engine, prefer, cards, until) {
  const Q = engine.state.qualities, met = [], log = console.log;
  console.log = () => {};
  try {
    for (let steps = 0; steps < 6000; steps++) {
      const sid = engine.state.sceneId;
      if (balanceTwo(Q, sid) || (until && until(Q))) break;
      if (sid === 'main') {
        let card = null;
        for (const id of cards) if (PolishRules.mainActionAvailable(Q) && H.runPath(engine, [id])) { card = id; break; }
        if (card) met.push([H.ym(Q.time), card]);
        else assert.ok(H.runPath(engine, H.P.organize('industry')));
        continue;
      }
      const base = sid.split('.')[0];
      if (/^polish_event_/.test(base) && sid === base) met.push([H.ym(Q.time), base]);
      if (sid === 'polish_list_agreement') met.push([H.ym(Q.time), base]);
      choose(engine, prefer);
    }
  } finally {
    console.log = log;
  }
  return met;
}
function enterS(prefer) {
  const engine = dendry.restoreState(snapshot());
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) choose(engine, prefer);
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
const OPPOSITION = ['opposition', 'own', 'right', 'reject', 'condemn', 'counter', 'expel', 'hromada', 'refuse', 'daszynski_c2', 'fascism', 'tribunal', 'left',
  'defend', 'motion', 'democracy', 'centrolew_list', 'protest', 'blank', 'alone'];
// Z — 1.87 (3B): the agreement is an event, answered by OPPOSITION's 'left'.
const OPPOSITION_CARDS = ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs', 'polish_parl_sanacja_no_confidence'];
const SUPPORT = ['labour', 'support', 'pilsudski', 'sanacja', 'dissolution', 'tolerate', 'abstain', 'agree', 'silent', 'legality', 'trust', 'camp_joint', 'bbwr_list',
  'alone', 'daszynski_c2', 'own', 'committee', 'with_pils', 'soften', 'yield', 'refuse', 'commission', 'without_agreement', 'accept', 'compromise'];
// Z — 2.47: 'accept' (the colonels) and 'compromise' (the sabres) keep the support; a condemnation would put PPS into opposition, and the card of the stance
// comes back only after a year.
const STANCE_CARDS = ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs'];
const lastElection = Q => Q.sejm_results[Q.sejm_results.length - 1];

test('Etap 3 w opozycji (G1A, G3A, G4A, G7A, G8, G11A): the sabres in October 1929, two votes of no confidence, the congress, the dissolution of August 1930, the list of the Centrolew, the election of November and the balance of chapter II', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  const met = play(engine, OPPOSITION, OPPOSITION_CARDS);
  const at = id => met.filter(m => m[1] === id).map(m => m[0]);
  assert.equal(engine.state.sceneId, THREE, 'the chapter ends on its balance');
  assert.deepEqual(at('polish_event_sejm_sabres'), ['1929-10'], 'the officers in the Sejm open the third stage');
  assert.equal(S.chapter_two.events.sabres.variant, 'officers');
  assert.deepEqual(at('polish_parl_sanacja_no_confidence').length, 2, 'at most twice');
  assert.ok(S.chapter_two.events.no_confidence.filter(v => v.passed && v.after).length >= 1, 'the Sejm has overthrown a cabinet and Piłsudski appointed a new one');
  assert.deepEqual(at('polish_event_centrolew_congress'), ['1930-06'], 'the congress in Kraków in June 1930');
  assert.deepEqual(at('polish_event_robotnik'), ['1929-12']);
  assert.deepEqual(at('polish_event_pacification'), ['1930-10']);
  assert.deepEqual([S.chapter_two.dissolution.dissolved_at, S.chapter_two.dissolution.vote_date, S.chapter_two.dissolution.early], ['1930-08-30', '1930-11-16', false],
    'three steps of the conflict do not hasten the dissolution');
  const r = lastElection(Q);
  assert.equal(r.ballot_date, '1930-11-16');
  assert.ok(r.lists.some(l => l.members.includes('pps') && l.members.includes('psl_wyzwolenie')), 'the joint list of the Centrolew');
  // Z — 2.42: BBWR takes a fifth of the voters of a PPS in opposition and the abuses reach 16 points (46.7% and 249 seats in 1930, PL-ELECTION-1930).
  assert.ok(r.party_votes.bbwr >= 42 && r.party_votes.bbwr <= 55, 'BBWR about as in 1930: ' + r.party_votes.bbwr);
  assert.ok(S.chapter_two.abuse.points > 8 && S.chapter_two.abuse.points <= 16, 'larger abuses after the dissolution');
  assert.deepEqual([S.chapter.status, S.chapter.number, S.chapter.report.chapter, S.chapter.report.reason], ['ended', 2, 2, 'chapter_two_election']);
  assert.equal(S.chapter.report.state.pps.previous_year, 1928);
  assert.ok(PolishSecurity.chapterTwoComparison(Q).length > 0, 'the balance compares the chapter with chapter I');
  assert.equal(S.chapter_one.report.chapter, undefined, 'the report of chapter I stays');
  assert.deepEqual(PolishRules.validateState(S), []);
  // The balance of chapter II, then the page of chapter III.
  engine.goToScene('polish_chapter_report');
  assert.equal(Q.pl_report_heading, 'The end of the second chapter');
  assert.ok(Q.pl_report_two_election && Q.pl_report_compare);
});

test('Cena miejsca przy rządzie (G2A, G8): Piłsudski demands obedience about every six months; after two concessions he offers his list, and a PPS beside the camp goes to the election with BBWR', () => {
  const engine = enterS(SUPPORT);
  const Q = engine.state.qualities, S = Q.S;
  const met = play(engine, SUPPORT, STANCE_CARDS);
  const at = id => met.filter(m => m[1] === id).map(m => m[0]);
  assert.deepEqual(at('polish_event_sanacja_demand'), ['1929-11', '1930-05']);
  assert.ok(S.chapter_two.subordinated, 'two concessions make PPS a subordinated partner');
  // Z — 1.88 (decision 1B): the camp arrests the rest of the opposition also when PPS stands beside it; PPS loses nothing and, answering
  // „silent”, keeps its place.
  assert.equal(S.chapter_two.events.arrests.pps_mode, 'external_support', 'the arrests hit the rest of the opposition');
  assert.deepEqual(at('polish_event_brest_cabinet').length, 1);
  assert.deepEqual(at('polish_event_brest'), []);
  assert.equal(S.chapter_two.events.brest_cabinet.choice, 'silent');
  assert.ok(!(S.party_orgs.press.restrictions || []).some(r => /^brest:/.test(r.id)), 'no losses of PPS');
  assert.deepEqual(at('polish_event_robotnik'), [], 'no confiscations of a friendly paper');
  const r = lastElection(Q);
  assert.equal(r.ballot_date, '1930-11-16');
  assert.ok(r.lists.some(l => l.members.includes('pps') && l.members.includes('bbwr')), 'PPS goes to the election with BBWR');
  assert.equal(S.chapter.report.reason, 'chapter_two_election');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Odmowa (G2A): resisting wins when Piłsudski needs our votes; otherwise a lost resistance pushes PPS into opposition', () => {
  const engine = enterS(SUPPORT);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, SUPPORT, STANCE_CARDS, q => PolishSecurity.demandDue(q));
  assert.equal(H.ym(Q.time), '1929-11');
  const saved = JSON.stringify(S);
  // When the camp needs our votes, Piłsudski withdraws the demand.
  S.parliament.clubs.find(c => c.id === 'pps').seats = 120;
  S.actors.relations.pilsudski = 85;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), true);
  assert.equal(PolishSecurity.resistChance(Q), 1);
  S.rng.rolls['chapter_two:demand1'] = 0.99;
  PolishSecurity.demandChoose(Q, 'resist');
  assert.notEqual(S.cabinet.pps_mode, 'opposition', 'Piłsudski withdraws the demand');
  assert.equal(S.chapter_two.events.demands[0].won, true);
  // Otherwise the chance is small, and a lost resistance ends in opposition.
  Q.S = JSON.parse(saved);
  Q.S.parliament.clubs.find(c => c.id === 'pps').seats = 10;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  assert.ok(PolishSecurity.resistChance(Q) <= 0.5);
  Q.S.rng.rolls['chapter_two:demand1'] = 0.99;
  PolishSecurity.demandChoose(Q, 'resist');
  assert.equal(Q.S.cabinet.pps_mode, 'opposition', 'Piłsudski does not give way');
  assert.deepEqual(PolishRules.validateState(Q.S), []);
});

test('Brześć (G5A, G6A): the arrests follow the congress; a won strike frees the prisoners and halves the abuses; arms need the Milicja and partners, and a defeat breaks the Milicja', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, OPPOSITION, OPPOSITION_CARDS, q => q.time >= T(1930, 8));
  assert.ok(S.chapter_two.events.congress, 'the congress came in June');
  S.rng.rolls['chapter_two:arrests'] = 0;
  PolishSecurity.dissolveSejm(Q, T(1930, 9));
  const arrests = PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.ok(arrests && arrests.happened, 'a strong camp arrests the leaders of the opposition');
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'arrests'));
  assert.equal(PolishSecurity.brestDue(Q), true);
  const saved = JSON.stringify(S);
  // A won general strike.
  S.rng.rolls['chapter_two:brest_strike'] = 0;
  PolishSecurity.brestChoose(Q, 'strike');
  assert.equal(S.chapter_two.events.arrests.freed, Q.time);
  const votes = {bbwr: 30, pps: 10, zln: 15, other: 45};
  const freed = PolishSecurity.electionAbuse(Q, Object.assign({}, votes));
  Q.S = JSON.parse(saved);
  const held = PolishSecurity.electionAbuse(Q, Object.assign({}, votes));
  assert.ok(freed < held, 'a camp forced to give way abuses less: ' + freed + ' < ' + held);
  // Armed resistance: since 1.90 always open, its chance growing with the Milicja and the partners; a defeat breaks the Milicja.
  Q.S.militia.strength = 100;
  const partnersBefore = Q.S.chapter_two.centrolew ? (Q.S.chapter_two.centrolew.list_partners || Q.S.chapter_two.centrolew.partners).length : 0;
  assert.equal(PolishSecurity.brestStatus(Q, 'armed').available, true, 'Z — 1.90: also with a weak Milicja');
  const weak = PolishSecurity.armedChance(Q);
  Q.S.militia.strength = 800;
  assert.ok(PolishSecurity.armedChance(Q) > weak, 'a stronger Milicja has a better chance');
  Q.S.chapter_two.centrolew = Q.S.chapter_two.centrolew || {partners: []};
  // Z — 1.77 (3A): the agreement of the left has one partner now, so the fixture sets the partners of the joint list too.
  Q.S.chapter_two.centrolew.partners = ['psl_wyzwolenie', 'npr'];
  Q.S.chapter_two.centrolew.list_partners = ['psl_wyzwolenie', 'npr'];
  assert.equal(PolishSecurity.brestStatus(Q, 'armed').available, true);
  assert.ok(partnersBefore >= 2 || PolishSecurity.armedChance(Q) > weak, 'partners raise the chance');
  assert.ok(PolishSecurity.armedChance(Q) <= 0.4, 'success is rare');
  Q.S.rng.rolls['chapter_two:brest_armed'] = 0.99;
  PolishSecurity.brestChoose(Q, 'armed');
  assert.equal(Q.S.militia.strength, 240);
  assert.ok(Q.S.chapter_two.armed_defeat);
  assert.deepEqual(PolishRules.validateState(Q.S), []);
});

test('Rozwiązanie (G3A, G7A): four steps of the conflict hasten the dissolution from April 1930; a PPS in the cabinet that the camp needs keeps the Sejm, and chapter II ends with 1930', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, OPPOSITION, OPPOSITION_CARDS, q => q.time >= T(1930, 3));
  const saved = JSON.stringify(S);
  S.chapter_two.events.heat = 4;
  assert.equal(PolishSecurity.dissolutionDue(Q, T(1930, 4)), true, 'an early dissolution');
  S.chapter_two.events.heat = 3;
  assert.equal(PolishSecurity.dissolutionDue(Q, T(1930, 4)), false);
  assert.equal(PolishSecurity.dissolutionDue(Q, T(1930, 9)), true, 'the default dissolution at the end of August');
  // A PPS in the cabinet that the camp needs.
  Q.S = JSON.parse(saved);
  Q.S.cabinet.pps_mode = 'member';
  Q.S.cabinet.partner_ids = (Q.S.cabinet.partner_ids || []).concat(['pps']);
  Q.S.parliament.clubs.find(c => c.id === 'pps').seats = 120;
  Q.S.actors.relations.pilsudski = 85;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), true);
  assert.equal(PolishSecurity.dissolutionDue(Q, T(1930, 9)), false, 'no dissolution');
  Q.time = T(1931, 1);
  const chapter = PolishInstitutions.endChapterIfDue(Q);
  assert.ok(chapter && chapter.status === 'ended');
  assert.equal(Q.S.chapter.report.reason, 'end_of_1930');
  assert.equal(Q.S.chapter.report.chapter, 2);
});

test('Wotum nieufności (G3A): the card is the month’s action, only in opposition, at most twice; the successor is milder when the camp is weak', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, OPPOSITION, STANCE_CARDS, q => q.time >= T(1929, 11) && q.S.cabinet.pps_mode === 'opposition');
  assert.equal(PolishSecurity.noConfidenceAvailable(Q), true);
  const tally = PolishSecurity.noConfidenceTally(S);
  assert.ok(tally.yes > tally.no, 'the opposition has a majority in the Sejm of 1928');
  S.cabinet.pps_mode = 'external_support';
  assert.equal(PolishSecurity.noConfidenceAvailable(Q), false, 'only in opposition');
});

test('Rozdział I bez zmian (1.53): the scripted campaigns of chapter I end as before, and the depression and the third stage belong to chapter II only', () => {
  const log = console.log;
  console.log = () => {};
  let run;
  try { run = H.runCampaign('N_C', 1922); } finally { console.log = log; }
  const S = run.engine.state.qualities.S;
  assert.equal(PolishRules.chapterNumber(S), 1);
  assert.ok(!(S.economy.shocks || []).some(s => /depression/.test(s.id || '')), 'no depression in chapter I');
  assert.equal(PolishSecurity.stage3(run.engine.state.qualities), false);
});
