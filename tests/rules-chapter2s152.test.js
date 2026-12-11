'use strict';

// Z — 1.52 (decisions E1A–E8 of 3 XII 2026): the second stage of the path of Sanacja, 1928–1929 — the split of the Piłsudczycy from the
// mechanics into the club of PPS – dawna Frakcja Rewolucyjna, May Day once in the chapter, the congress of the International, the affair of
// the abuses before the Tribunal of State, the cabinet of the colonels, the first step of the Centrolew in opposition, and the pause of
// October 1929.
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
function play(engine, prefer, cards, until) {
  const Q = engine.state.qualities, met = [], log = console.log;
  console.log = () => {};
  try {
    for (let steps = 0; steps < 6000; steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'polish_chapter_two.pause' || (until && until(Q))) break;
      if (sid === 'main') {
        let card = null;
        for (const id of cards) if (PolishRules.mainActionAvailable(Q) && H.runPath(engine, [id])) { card = id; break; }
        if (card) met.push([H.ym(Q.time), card]);
        else assert.ok(H.runPath(engine, H.P.organize('industry')));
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
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
const PRO = ['support', 'pilsudski', 'sanacja', 'dissolution', 'tolerate', 'abstain', 'agree', 'silent', 'legality', 'trust', 'labour', 'alone', 'daszynski_c2',
  'own', 'dictatorship', 'committee', 'accept'];
const OPPOSITION = ['opposition', 'own', 'right', 'reject', 'condemn', 'counter', 'expel', 'hromada', 'refuse', 'alone', 'daszynski_c2', 'fascism', 'tribunal', 'left'];
const STANCE_CARDS = ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs'];

test('Etap 2 (1.52): May Day once in April 1928, the International in August, the abuses in February 1929, the colonels in April, until October 1929', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  // Z — 1.53: no pause; the run stops where the third stage begins.
  const met = play(engine, PRO, STANCE_CARDS, q => q.time >= T(1929, 10));
  const at = id => met.filter(m => m[1] === id).map(m => m[0]);
  assert.deepEqual(at('polish_event_mayday'), ['1928-04'], 'once in chapter II (E2)');
  assert.deepEqual(at('polish_event_lsi_congress'), ['1928-08']);
  assert.deepEqual(at('polish_event_sanacja_abuses'), ['1929-02']);
  assert.deepEqual(at('polish_event_colonels'), ['1929-04']);
  assert.equal(Q.time, T(1929, 10));
  assert.equal(S.cabinet.pm_name, 'Kazimierz Świtalski');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Rozłam (E1A): angering the Piłsudczycy in opposition opens their demand to back the cabinet of the camp; those who leave form the club of PPS – dawna Frakcja Rewolucyjna behind the cabinet', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  const met = play(engine, OPPOSITION, ['polish_party_centrolew'].concat(STANCE_CARDS), q => q.time >= T(1929, 10));
  assert.ok(met.some(m => m[1] === 'polish_event_faction_split'), 'the split comes from the mechanics');
  const dfr = S.parliament.clubs.find(c => c.id === 'pps_dfr');
  assert.ok(dfr && dfr.seats > 0, 'the club of the former Revolutionary Faction');
  assert.ok(S.cabinet.supporter_ids.includes('pps_dfr'), 'it stands behind the cabinet of the camp');
  assert.ok(S.history.reasons.some(r => r.kind === 'faction_departure' && r.faction === 'pilsudczycy'));
  engine.goToScene('status');
  assert.equal(Q.pps_seats, S.parliament.clubs.find(c => c.id === 'pps').seats, 'PPS counts only its own club');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('1 Maja (E2): a march guarded by the Milicja may end in a clash with dead and wounded; a joint march brings the communists closer', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, STANCE_CARDS, q => PolishSecurity.maydayDue(q));
  assert.equal(Q.month, 4);
  S.rng.rolls['chapter_two:mayday'] = 0;
  const violence = S.politics.violence, kpp = S.actors.relations.kpp;
  PolishSecurity.maydayChoose(Q, 'guarded');
  assert.equal(S.chapter_two.events.mayday.clash, true);
  assert.equal(S.politics.violence, Math.min(100, violence + 5));
  assert.equal(S.actors.relations.kpp, Math.max(0, kpp - 10));
  assert.match(Q.pl_c2_md_result, /shots are fired/);
  assert.equal(PolishSecurity.maydayDue(Q), false, 'once');
});

test('Sprawa nadużyć (E4A): the clubs vote the minister before the Tribunal of State, Piłsudski answers with a speech; a PPS in the cabinet cannot accuse it', () => {
  const engine = enterS(OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, OPPOSITION, STANCE_CARDS, q => PolishSecurity.abusesDue(q));
  assert.ok(Q.time >= T(1929, 2));
  const mode = S.cabinet.pps_mode;
  S.cabinet.pps_mode = 'member';
  assert.equal(PolishSecurity.abusesStatus(Q, 'tribunal').available, false);
  S.cabinet.pps_mode = mode;
  S.politics.speeches = S.politics.speeches.filter(s => Q.time - s.t >= 6);
  PolishSecurity.abusesChoose(Q, 'tribunal');
  const a = S.chapter_two.events.abuses;
  assert.ok(a.passed && a.yes > a.no, JSON.stringify(a));
  assert.ok(S.politics.speeches.some(s => s.id === 'speech_sanacja_tribunal'), 'Piłsudski attacks the Sejm');
  assert.match(Q.pl_c2_ab_result, /Tribunal of State/);
});

test('Rząd pułkowników (E5A) and the Centrolew (E6A): joining the colonels needs militarism and a warm relation; the agreement comes only in opposition and fails when a partner is cool', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, STANCE_CARDS, q => PolishSecurity.colonelsDue(q));
  S.cabinet.pps_mode = 'external_support';
  S.actors.relations.pilsudski = 80;
  assert.equal(PolishSecurity.colonelsStatus(Q, 'enter').available, false, 'not without militarism');
  S.actors.pps.profile.adopted = S.actors.pps.profile.adopted.concat([{ id: 'militarism', t: Q.time }]);
  assert.equal(PolishSecurity.colonelsStatus(Q, 'enter').available, true);
  PolishSecurity.colonelsChoose(Q, 'enter');
  assert.deepEqual([S.cabinet.pps_mode, S.cabinet.portfolios.labor, S.cabinet.pm_name], ['member', 'pps', 'Kazimierz Świtalski']);
  assert.equal(PolishSecurity.centrolewAvailable(Q), false, 'not while PPS sits in the cabinet');
  // PPS goes into opposition later: the card comes then.
  S.cabinet.pps_mode = 'opposition';
  S.cabinet.partner_ids = [];
  assert.equal(PolishSecurity.centrolewAvailable(Q), true);
  // Z — 1.77 (3A): only the two PSL decide; PSL Wyzwolenie refuses when it is cool, NPR is not asked.
  S.actors.relations.psl_wyzwolenie = 40;
  S.actors.relations.npr = 10;
  PolishSecurity.centrolewChoose(Q, 'left');
  assert.equal(S.chapter_two.centrolew, undefined, 'PSL Wyzwolenie refuses');
  assert.equal(PolishSecurity.centrolewAvailable(Q), false, 'three months to wait');
  Q.time += 3;
  S.turn.pending = null; Q.month_actions = 0; // Z — 1.54 (10A): the card is the month's action; a new month frees it
  S.actors.relations.psl_wyzwolenie = 60;
  PolishSecurity.centrolewChoose(Q, 'left');
  assert.deepEqual(S.chapter_two.centrolew.partners, ['psl_wyzwolenie']);
  assert.equal(PolishSecurity.centrolewAvailable(Q), false, 'once');
});
