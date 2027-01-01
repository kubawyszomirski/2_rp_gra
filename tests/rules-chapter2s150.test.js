'use strict';

// Z — 1.50 (decisions Q1A, Q2B, Q3A, Q4B, Q5A, Q6A, Q7A of 29 XI 2026; docs/POLISH_CHAPTER2_OUTLINE.md 6): chapter II on the path of Sanacja
// is played month by month from the election of the President to the end of the term of the Sejm in November 1927, with the cards of its
// first stage; the mechanisms of chapter I that do not belong to it are closed.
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
// A player who organises every month, plays the cards of the stance and of the organisations when they are open, and answers every event
// with the first of its preferences; returns the events and cards met with their months.
function play(engine, prefer, until) {
  const Q = engine.state.qualities, met = [];
  const log = console.log;
  console.log = () => {};
  try {
    for (let steps = 0; steps < 3000; steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'polish_chapter_two.pause' || (until && until(Q))) break;
      if (sid === 'main') {
        let card = null;
        for (const id of ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs']) {
          if (PolishRules.mainActionAvailable(Q) && H.runPath(engine, [id])) { card = id; break; }
        }
        if (card) met.push([H.ym(Q.time), card]);
        else assert.ok(H.runPath(engine, H.P.organize('industry')), 'organisational work is open');
        continue;
      }
      const base = sid.split('.')[0];
      if (/^polish_event_/.test(base) && sid === base) met.push([H.ym(Q.time), base]);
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
  assert.equal(engine.state.sceneId, 'main', 'chapter II starts after the card of the cabinet and the election of the President');
  return engine;
}

test('Rozdział II 1.50 (1.51, 1.52), ścieżka S: from May 1926 to October 1929 the cards of the first stage come at their months', () => {
  const engine = enterS(['support', 'pilsudski', 'sanacja']);
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter.number, S.chapter.status, S.chapter_two.started_at, S.chapter_one.reason], [2, 'active', T(1926, 5), 'coup']);
  assert.equal(S.cabinet.sanacja, true);
  // Z — 1.53: no pause in October 1929; the run stops where the third stage begins.
  // Z — 2.41 (A16): 'accept' — a PPS that condemns the cabinet of the colonels in April 1929 would end its support, and the card of the stance
  // would then pause for six months.
  const met = play(engine, ['dissolution', 'tolerate', 'abstain', 'agree', 'silent', 'legality', 'trust', 'labour', 'accept'], q => q.time >= T(1929, 10));
  const at = id => met.filter(m => m[1] === id).map(m => m[0]);
  assert.deepEqual(at('polish_event_sanacja_amendment'), ['1926-07']);
  assert.deepEqual(at('polish_event_sanacja_confidence'), ['1926-09']);
  assert.deepEqual(at('polish_event_landowners'), ['1926-10']);
  assert.deepEqual(at('polish_event_press_decree'), ['1926-11', '1927-05']);
  assert.deepEqual(at('polish_event_hromada'), ['1927-01']);
  assert.deepEqual(at('polish_party_sanacja_stance'), ['1926-11', '1927-05', '1927-11', '1928-05', '1928-11', '1929-05'], 'about every six months');
  assert.deepEqual(at('polish_party_sanacja_orgs'), ['1927-01', '1928-01', '1929-01'], 'once a year');
  // Z — 1.52 (E8): the second stage ends in October 1929, after the election of February 1928 and the Marshal.
  assert.equal(Q.time, T(1929, 10));
  assert.ok(Q.parties.includes('bbwr') && S.parliament.clubs.some(c => c.id === 'bbwr' && c.seats > 0), 'BBWR was founded and won seats');
  assert.ok(S.parliament.speaker, 'the new Sejm has its Marshal');
  // After the reappointment Piłsudski heads the cabinet; Z — 1.52: in 1929 the cabinet of the colonels follows.
  assert.equal(S.cabinet.pm_name, 'Kazimierz Świtalski', 'the cabinet of the colonels in 1929');
  assert.ok(S.history.reasons.some(r => r.kind === 'sanacja_premier' && r.pm === 'pilsudski'), 'Piłsudski headed the cabinet after the reappointment');
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'reappointment'));
  assert.ok(S.politics.speeches.some(s => s.id === 'speech_sanacja_reappointment'), 'Piłsudski speaks against the Sejm after the precedent (Q6A)');
  assert.ok(S.chapter_two.amendment && S.chapter_two.amendment.decrees, 'the amendment gives the President decrees');
  assert.deepEqual(PolishRules.validateState(S), []);
  const restored = dendry.saveAndRestore(engine);
  restored.goToScene('main');
  assert.notEqual(restored.state.sceneId, 'polish_incompatible_save', 'the game goes on after a save');
  assert.deepEqual(PolishRules.validateState(restored.state.qualities.S), []);
});

test('Rozdział II 1.50: the mechanisms of chapter I are closed — the cuts, the amendment of June 1926, the army mood, the old cards of the relation to the cabinet and the end of chapter I', () => {
  const engine = enterS(['enter', 'support', 'pilsudski', 'sanacja']);
  const Q = engine.state.qualities, S = Q.S;
  S.cabinet.pps_mode = 'member';
  S.cabinet.partner_ids = ['pps'];
  assert.equal(PolishProjects.cutsActive(Q), false, 'no cuts card in chapter II');
  assert.equal(PolishSecurity.armyMoodDue(Q), false);
  assert.equal(PolishParty.stanceAvailable(Q, 'pils_influence'), false, 'the new card replaces the line towards Piłsudski (Q3A)');
  assert.equal(PolishGovernment.supportCardAvailable(Q), false);
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false);
  Q.time = T(1927, 2);
  assert.equal(PolishInstitutions.endChapterIfDue(Q), null, 'the end of chapter I does not end chapter II');
  const fall = S.cabinet.id;
  PolishGovernment.cabinetFalls(Q, 'dismissal');
  assert.deepEqual([S.cabinet.id, S.cabinet.status], [fall, 'active'], 'the cabinet of the camp does not fall by the arithmetic of the Sejm');
});

test('Rozdział II 1.50 (Q2B): the candidate of Piłsudski has the best chance; with PPS behind the right the right may win', () => {
  // Z — 1.85 (the user's note of 13 XII 2026): the last vote comes after our own candidate, Marek, has dropped out; blank ballots give the
  // candidate of Piłsudski a chance between the two votes.
  for (const [rollValue, choice, winner] of [[0.8, 'right', 'Adolf Bniński'], [0.8, 'sanacja', 'Ignacy Mościcki'], [0.5, 'right', 'Ignacy Mościcki'],
    [0.95, 'sanacja', 'Adolf Bniński'], [0.75, 'blank', 'Ignacy Mościcki'], [0.85, 'blank', 'Adolf Bniński']]) {
    const engine = dendry.restoreState(snapshot());
    const Q = engine.state.qualities, S = Q.S;
    PolishSecurity.chapterTwoGovernmentChoose(Q, 'support');
    S.rng.rolls['chapter_two:president_1926'] = rollValue;
    PolishSecurity.presidentNominate(Q, 'pilsudski');
    assert.equal(PolishSecurity.presidentStatus(Q, 'final', choice).available, false, 'no last vote without our own candidate');
    PolishSecurity.presidentSecond(Q, 'own');
    const relation = S.actors.relations.pilsudski;
    PolishSecurity.presidentFinal(Q, choice);
    assert.equal(Q.polish_presidency.current.holder_name, winner, rollValue + ' ' + choice);
    assert.equal(S.actors.relations.pilsudski, Math.max(0, Math.min(100, relation + (choice === 'right' ? -6 : choice === 'blank' ? 0 : 2))));
    if (winner === 'Adolf Bniński') assert.ok(PolishSecurity.sanacjaStrength(Q) < 48.4, 'a President of the right weakens the camp');
  }
  // Mościcki backed from the start decides the election at once, with the chance of a vote for him.
  const engine = dendry.restoreState(snapshot());
  const Q = engine.state.qualities, S = Q.S;
  PolishSecurity.chapterTwoGovernmentChoose(Q, 'support');
  S.rng.rolls['chapter_two:president_1926'] = 0.85;
  PolishSecurity.presidentNominate(Q, 'own');
  assert.equal(PolishSecurity.presidentStatus(Q, 'second', 'sanacja').available, false, 'the first election waits for its last vote');
  PolishSecurity.presidentFirstLast(Q, 'blank');
  assert.match(Q.pl_c2_p_first, /PPS cast blank ballots, and the Assembly elected Piłsudski/);
  PolishSecurity.presidentSecond(Q, 'sanacja');
  assert.equal(Q.polish_presidency.current.holder_name, 'Ignacy Mościcki');
  assert.equal(S.chapter_two.president.final, 'sanacja');
});

test('Rozdział II 1.50: supporting the press decree is a precedent — the journal of the Sejm, less democracy and a speech of Piłsudski; a strong camp withholds the repeal of the second', () => {
  const engine = enterS(['support', 'pilsudski', 'sanacja']);
  const Q = engine.state.qualities, S = Q.S;
  S.politics.due.polish_event_press_decree = 'decree:1';
  assert.equal(PolishSecurity.pressDecreeDue(Q), true);
  const democracy = S.politics.democracy;
  PolishSecurity.pressDecreeChoose(Q, 'support');
  assert.deepEqual([S.chapter_two.precedents.map(p => p.id), S.chapter_two.press_law], [['decree1'], true]);
  assert.ok(S.politics.institutional_log.some(e => e.kind === 'precedent' && e.source_id === 'sanacja:decree1'));
  assert.equal(S.politics.democracy, democracy - 2);
  assert.ok(S.politics.speeches.some(s => s.id === 'speech_sanacja_decree1'));
  S.politics.due.polish_event_press_decree = 'decree:2';
  S.chapter_two.started_at = Q.time - 36;  // a camp long in power, before a weak Sejm, is strong
  const authority = S.politics.parliament_authority;
  S.politics.parliament_authority = 40;
  assert.ok(PolishSecurity.sanacjaStrength(Q) >= 60);
  PolishSecurity.pressDecreeChoose(Q, 'counter');
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'decree_withheld'), 'the resolution of the Sejm is withheld');
  assert.match(Q.pl_c2_d_result, /does not publish the resolution of the Sejm/);
  S.politics.parliament_authority = authority;
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Rozdział II 1.50 (Q5A): a club of 50 deputies with a relation of 80 opens the Ministry of Labour; standing by Piłsudski in the coup wins him over much more', () => {
  const engine = dendry.restoreState(snapshot());
  const Q = engine.state.qualities, S = Q.S;
  const coup = S.history.reasons.find(r => r.kind === 'relation' && r.actor === 'pilsudski' && String(r.reason).startsWith('coup:'));
  assert.equal(coup.delta, 20, 'support with the railway strike: +12 and +8');
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  const pps = S.parliament.clubs.find(c => c.id === 'pps');
  pps.seats = 50;
  S.actors.relations.pilsudski = 80;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), true);
  S.actors.relations.pilsudski = 79;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
});

test('Rozdział II 1.50 (Q4B): the bills of a date come one at a time in chapter II, the first about three months after the start, then every four months', () => {
  const engine = enterS(['opposition', 'own', 'sanacja']);
  const Q = engine.state.qualities, S = Q.S;
  const dated = ['old_age', 'tenants', 'workers_housing', 'secular_school', 'land_reform', 'autonomy'];
  const opened = [];
  play(engine, ['reject', 'condemn', 'counter', 'suspend', 'condemn', 'legality', 'opposition', 'refuse'], () => {
    const records = (S.chapter.initiatives && S.chapter.initiatives.records) || {};
    for (const id of dated) {
      const r = records[id];
      if (r && r.window_from !== null && r.window_from !== undefined && !opened.some(o => o.id === id)) opened.push({ id, t: r.window_from });
    }
    return false;
  });
  const times = opened.map(o => o.t).sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= 4, 'four months apart: ' + JSON.stringify(opened));
  assert.ok(times.length >= 1 && times[0] >= T(1926, 8), 'the first about three months after the start: ' + JSON.stringify(opened));
  assert.ok(times.length <= 6, 'at most the six bills of a date');
});
