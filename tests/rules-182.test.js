'use strict';

// Z — 1.82 (the user's decision A of 12 XII 2026): a dismissal motion that PPS left without an answer is voted at the start of the next
// settlement, before the cabinet's review of the month and its new bills, so ignoring the card ends as answering it does. Before 1.82 the
// cabinet of experts of 1923 could still pass its currency reform in its last settlement when PPS in opposition did not answer the card.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const done = () => PolishRules.setLanguage('en');
const motion = (Q, extra) => Object.assign({ id: 'motion-test', opened_at: Q.time - 1, after_withdrawal_of: null, status: 'open', pps_vote: null,
  ballot_id: null, successor: null }, extra || {});

test('1.82: an unanswered motion is voted once, PPS abstaining, and only from the month after it was opened', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    assert.equal(PolishGovernment.voteUnansweredMotion(Q, Q.time), null, 'no motion');
    S.cabinet.dismissal_motion = motion(Q, { opened_at: Q.time });
    assert.equal(PolishGovernment.voteUnansweredMotion(Q, Q.time), null, 'opened in this settlement: PPS still has a month to answer');
    assert.equal(S.cabinet.dismissal_motion.status, 'open');
    S.cabinet.dismissal_motion = motion(Q, { by_opposition: true });
    const ballot = PolishGovernment.voteUnansweredMotion(Q, Q.time);
    assert.ok(ballot, 'a motion of the month before is voted');
    assert.equal(S.cabinet.dismissal_motion.pps_vote, 'abstain');
    assert.equal(S.cabinet.dismissal_motion.answer, 'unanswered');
    assert.equal(S.cabinet.dismissal_motion.status, ballot.result === 'passed' ? 'passed' : 'failed');
    assert.equal(S.cabinet.opposition_vote.result, ballot.result, 'the result line of an opposition motion');
    assert.equal(PolishGovernment.voteUnansweredMotion(Q, Q.time), null, 'voted once');
    const ballots = S.ballots.length;
    PolishGovernment.settleAgreements(Q);
    assert.equal(S.ballots.length, ballots, 'the settlement of the agreements does not vote it again');
  } finally { done(); }
});

test('1.82: the cabinet of experts of 1923 falls before it passes its currency reform also when PPS in opposition ignores the card', () => {
  const log = console.log;
  console.log = () => {};
  let zloty = null, law = null;
  try {
    H.runCampaign('passive_opening', 1922, {
      stopWhen: Q => Q.time > PolishRules.timeOf(1924, 6),
      onMonth: e => {
        const S = e.state.qualities.S;
        const reform = Object.values(S.projects || {}).filter(p => p.type === 'currency_reform')[0];
        if (!zloty && reform && reform.status === 'completed') zloty = H.ym(e.state.qualities.time);
        const enacted = (S.parliament.laws || []).filter(l => l.status === 'enacted' && reform && l.project_id === reform.id)[0];
        if (!law && enacted) law = enacted.id;
      },
    });
  } finally { console.log = log; done(); }
  assert.notEqual(law, 'law-1-t18', 'before 1.82 the falling cabinet passed the reform in June 1923');
  assert.equal(zloty, '1924-04', 'the złoty comes in April 1924, as when PPS answers the card (before 1.82: November 1923)');
});
