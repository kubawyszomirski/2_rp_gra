'use strict';

// Z — 1.51 (decisions D1B–D8A of 29 XI 2026): on the path of Sanacja BBWR is founded as a party of its own when the lists open, the election
// of 1928 is held inside chapter II with the abuses of the camp, the cabinet of the camp stays, a lost election may be contested, the new Sejm
// elects its Marshal, and the game pauses; the joint lists with the camp and the push for an early election.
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
function play(engine, prefer, until) {
  const Q = engine.state.qualities, log = console.log;
  console.log = () => {};
  try {
    for (let steps = 0; steps < 4000; steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'polish_chapter_two.pause' || (until && until(Q))) break;
      if (sid === 'main') {
        let done = false;
        for (const id of ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs']) {
          if (PolishRules.mainActionAvailable(Q) && H.runPath(engine, [id])) { done = true; break; }
        }
        if (!done) assert.ok(H.runPath(engine, H.P.organize('industry')));
        continue;
      }
      choose(engine, prefer);
    }
  } finally {
    console.log = log;
  }
}
function enterS(prefer) {
  const engine = dendry.restoreState(snapshot());
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) choose(engine, prefer);
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
const PRO = ['support', 'pilsudski', 'sanacja', 'dissolution', 'tolerate', 'abstain', 'agree', 'silent', 'legality', 'trust', 'labour', 'alone', 'daszynski_c2', 'without_agreement'];

test('BBWR 1.51 (D1B, D2A): founded when the lists open, a party of its own with a valid electorate; chapter I has no BBWR', () => {
  const run = (() => { const log = console.log; console.log = () => {}; try { return H.runCampaign('N_C', 1922); } finally { console.log = log; } })();
  assert.ok(!run.engine.state.qualities.parties.includes('bbwr'), 'chapter I keeps nine parties');
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, q => q.parties.includes('bbwr'));
  assert.equal(Q.time, T(1927, 12), 'two months before the vote of 19 February 1928');
  assert.deepEqual([Q.party_names.bbwr, typeof Q.party_colors.bbwr, S.society.parties.includes('bbwr')], ['BBWR', 'string', true]);
  for (const cell of S.society.cells) {
    const sum = Object.values(cell.propensity).reduce((n, v) => n + v, 0);
    assert.ok(Math.abs(sum - 100) < 1e-6 && cell.propensity.bbwr >= 0, cell.id);
  }
  assert.equal(S.actors.relations.bbwr, S.actors.relations.pilsudski);
  assert.ok(S.cabinet.supporter_ids.includes('bbwr'), 'BBWR stands behind the cabinet of the camp');
  assert.ok(Q.bbwr_normalized > 0.15 && Q.bbwr_normalized < 0.25, 'BBWR before the abuses: ' + Q.bbwr_normalized);
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Wybory 1928 (D5A, D6A, D8A): BBWR wins about a quarter with the abuses, the cabinet of the camp stays, Daszyński may become Marshal, until October 1929', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  const cabinet = S.cabinet.id;
  // Z — 1.53: no pause in October 1929; the run stops where the third stage begins.
  play(engine, PRO, q => q.time >= T(1929, 10));
  assert.equal(Q.time, T(1929, 10));
  const r = Q.sejm_results[Q.sejm_results.length - 1];
  assert.equal(r.ballot_date, '1928-02-19');
  assert.ok(r.party_votes.bbwr > 20 && r.party_votes.bbwr < 27, 'BBWR votes ' + r.party_votes.bbwr);
  assert.ok(S.chapter_two.abuse.points > 0 && S.chapter_two.abuse.points <= 4);
  assert.ok(r.party_seats.bbwr >= 100 && r.party_seats.bbwr <= 140, 'BBWR seats ' + r.party_seats.bbwr);
  assert.deepEqual([S.cabinet.id, S.cabinet.status, PolishGovernment.formationPending(Q)], [cabinet, 'active', false], 'the Sejm forms no government');
  assert.equal(S.parliament.speaker.person_id, 'ignacy_daszynski', 'Daszyński wins as in 1928');
  assert.ok(S.chapter_two.daszynski_marshal !== undefined);
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Listy z obozem (D3A): a joint list when PPS is strong and the camp weak; the list of BBWR for a subordinated PPS, giving up the left policy', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, q => q.S.parliament.next_election && q.time === q.S.parliament.next_election.time - 2 && q.parties.includes('bbwr'));
  assert.equal(PolishGovernment.listWindow(Q).open, true);
  // A subordinated PPS: the camp can do without it, the relation is warm.
  S.actors.relations.pilsudski = 90;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  assert.equal(PolishSecurity.campListStatus(Q, 'bbwr_list').available, true);
  // Z — 1.53 (the user's note to G8): a camp that values PPS (a relation of at least 70) offers the joint list as well, a cooler one only
  // the list of BBWR.
  assert.equal(PolishSecurity.campListStatus(Q, 'camp_joint').available, true);
  S.actors.relations.pilsudski = 60;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  assert.equal(PolishSecurity.campListStatus(Q, 'camp_joint').available, false);
  // Z — 1.65 (decision 5A): the list of BBWR needs very friendly relations with Piłsudski (75).
  assert.equal(PolishSecurity.campListStatus(Q, 'bbwr_list').reason, 'Needs very friendly relations with Piłsudski.');
  S.actors.relations.pilsudski = 74;
  assert.equal(PolishSecurity.campListStatus(Q, 'bbwr_list').available, false);
  S.actors.relations.pilsudski = 75;
  assert.equal(PolishSecurity.campListStatus(Q, 'bbwr_list').available, true);
  const lewica = S.actors.pps.factions.lewica.dissent;
  PolishSecurity.campListChoose(Q, 'bbwr_list');
  assert.deepEqual([S.actors.pps.strategy.pils_influence, S.actors.pps.strategy.form_of_power, S.actors.pps.strategy.main_opponent],
    ['support', 'strong_presidency', 'communists'], 'the party gives up its left policy');
  assert.equal(S.actors.pps.factions.lewica.dissent, Math.min(99, lewica + 15));
  const alliance = S.parliament.alliances[S.parliament.alliances.length - 1];
  assert.deepEqual([alliance.members, alliance.name], [['bbwr', 'pps'], 'BBWR']);
  assert.equal(PolishSecurity.campListStatus(Q, 'camp_joint').available, false, 'one list');
  // A strong PPS with a weak camp gets the joint list as a partner.
  const other = enterS(PRO), OQ = other.state.qualities;
  play(other, PRO, q => q.S.parliament.next_election && q.time === q.S.parliament.next_election.time - 2 && q.parties.includes('bbwr'));
  OQ.S.parliament.clubs.find(c => c.id === 'pps').seats = 60;
  OQ.S.actors.relations.pilsudski = 85;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(OQ), true);
  assert.equal(PolishSecurity.campListStatus(OQ, 'camp_joint').available, true);
  assert.equal(PolishSecurity.campListStatus(OQ, 'bbwr_list').available, false);
});

test('Wcześniejsze wybory (D4A): a strong PPS presses; a weak camp dissolves the Sejm and the election comes about three months later, a strong one refuses', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, q => q.time >= T(1927, 1));
  assert.equal(PolishSecurity.earlyElectionAvailable(Q), true, 'six months after the start, after the amendment, with leverage');
  S.chapter_two.president.side = 'right';  // a President of the right weakens the camp
  S.parliament.clubs.find(c => c.id === 'pps').seats = 60;
  S.actors.relations.pilsudski = 85;
  PolishSecurity.earlyElectionChoose(Q);
  const next = S.parliament.next_election;
  assert.equal(next.kind, 'dissolution');
  assert.ok(next.time - Q.time >= 2 && next.time - Q.time <= 3, 'about three months: ' + (next.time - Q.time));
  assert.equal(PolishSecurity.earlyElectionAvailable(Q), false, 'once');
  const refused = enterS(PRO), RQ = refused.state.qualities;
  play(refused, PRO, q => q.time >= T(1927, 1));
  PolishSecurity.earlyElectionChoose(RQ);
  assert.deepEqual([RQ.S.chapter_two.events.early.agreed, RQ.S.parliament.next_election.kind], [false, 'term_end'], 'a strong camp refuses');
});

test('Kryzys wyniku (D7A): when BBWR wins less than 15%, the camp contests the result before the Marshal; agreeing to repeat the vote gives it seats and is a precedent', () => {
  const engine = enterS(PRO);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, PRO, q => q.sejm_results.length > 1 && q.sejm_results[q.sejm_results.length - 1].year >= 1928 && !q.sejm_election_in_progress);
  const r = Q.sejm_results[Q.sejm_results.length - 1];
  r.party_votes.bbwr = 12;
  assert.equal(PolishSecurity.contestDue(Q), true);
  assert.equal(PolishInstitutions.speakerDue(Q), false, 'the contest comes before the Marshal');
  assert.equal(PolishSecurity.chapterTwoPauseDue(Q), false);
  const before = S.parliament.clubs.find(c => c.id === 'bbwr').seats;
  PolishSecurity.contestChoose(Q, 'repeat');
  assert.equal(S.parliament.clubs.find(c => c.id === 'bbwr').seats, before + 15);
  assert.equal(S.parliament.clubs.reduce((n, c) => n + c.seats, 0), 444, 'the seats still add up');
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'annulment'));
  assert.equal(PolishSecurity.contestDue(Q), false);
  assert.deepEqual(PolishRules.validateState(S), []);
});
