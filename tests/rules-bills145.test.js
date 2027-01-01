'use strict';

// Z — 1.45 (decision U4 of 28 XI 2026): in a cabinet without the ministry a bill concerns, its card comes to the Parliament deck with
// another description — PPS proposes the bill to its partners, in its full or its limited version, and the cabinet files it when all of
// them agree; the clubs of the coalition then vote for it. While PPS holds the ministry, the bill goes through the ministry card and
// its card waits.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

function coalition(portfolios, lang) {
  const engine = dendry.startGame(1922, lang);
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  Object.assign(Q.S.cabinet, { pm: 'thugutt', pm_name: 'Stanisław Thugutt', party: 'psl_wyzwolenie', partner_ids: ['psl_wyzwolenie', 'pps', 'npr'],
    supporter_ids: [], pps_mode: 'member', status: 'active', portfolios: Object.assign({}, Q.S.cabinet.portfolios, portfolios) });
  Q.S.party_orgs.cash = 5;
  return { engine, Q };
}

test('Ustawa w rządzie 1.45 (U4): without the ministry PPS proposes the bill to its partners; a partner who would not agree closes the option with its name', () => {
  const { Q } = coalition({ labor: 'psl_wyzwolenie', finance: 'pps' }, 'pl');
  try {
    assert.equal(PolishProjects.billMode(Q, 'unemployment'), 'partners');
    assert.equal(PolishProjects.billMode(Q, 'progressive_tax'), 'ministry', 'the treasury is ours');
    Q.S.economy.unemployment = 6;
    PolishProjects.billWindows(Q, Q.time - 1);
    assert.equal(PolishProjects.billCardAvailable(Q, 'unemployment'), true);
    PolishProjects.billCardView(Q, 'unemployment');
    // Z — 1.78: no limited version; who files the bill stands in the option.
    assert.deepEqual([Q.pl_bill_file_title, Q.pl_bill_limited_show], ['Proponujemy partnerom ustawę: zasiłek dla każdego bezrobotnego', 0]);
    // Z — 1.89 (decision 8A): proposing the bill to the partners costs no resources.
    assert.match(Q.pl_bill_file_line, /^Koszt: decyzja miesiąca\. Każdy bezrobotny dostanie zasiłek z budżetu państwa.* PPS jest w rządzie, ale resort pracy nie jest nasz: gdy wszyscy partnerzy się zgodzą, wniesie ją rząd\. Gdyby Sejm głosował dziś, ustawa /);
    Q.S.actors.relations.npr = 0;
    const refused = PolishProjects.billFileStatus(Q, 'unemployment', 'file');
    assert.deepEqual([refused.available, refused.reason], [false, 'Partnerzy się nie zgodzą: odmawia Narodowa Partia Robotnicza.']);
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('Ustawa w rządzie 1.45 (U4): with the partners’ consent the cabinet files the variant they agreed to, and the clubs of the coalition vote for it', () => {
  const { Q } = coalition({ labor: 'psl_wyzwolenie' });
  for (const id of ['psl_wyzwolenie', 'npr']) Q.S.actors.relations[id] = 90;
  Q.S.economy.unemployment = 6;
  PolishProjects.billWindows(Q, Q.time - 1);
  // Z — 1.78: NPR will not agree to the full benefit, but it agrees to the compromise of the card proposed to the partners.
  assert.deepEqual(PolishProjects.billRefusals(Q, 'unemployment', 0), ['npr']);
  assert.deepEqual(PolishProjects.billRefusals(Q, 'unemployment', 1, 'c0'), []);
  assert.equal(PolishProjects.billFileStatus(Q, 'unemployment', 'c0').available, true);
  const text = PolishProjects.billFile(Q, 'unemployment', 'c0');
  assert.match(text, /^Our partners agree, and the cabinet files the bill “Protection of the unemployed \(a benefit without the farm labourers and the small workshops\)”\. The Sejm opens the debate\./); // Z — 1.92 (8A)
  const pending = PolishProjects.initiativeState(Q.S).pending;
  assert.deepEqual([pending.sponsor, pending.index, pending.offer, pending.deal], ['cabinet', 1, 'both', 'c0']);
  // Z — 1.92 (8A): the vote in the same month.
  const view = PolishProjects.initiativeVoteView(Q);
  assert.match(view.line, /^(Besides the clubs of the cabinet, .* for the bill|Only the clubs of the cabinet are for the bill)/);
  assert.match(PolishProjects.initiativeResolve(Q, view.forced ? 'vote' : 'plain'), /^The Sejm (passes|rejects) the bill of the cabinet/);
  const votes = PolishProjects.initiativeCounts(Q, 'unemployment', 1, 'cabinet', 'c0').club_votes;
  assert.deepEqual([votes.psl_wyzwolenie.vote, votes.npr.vote], ['yes', 'yes'], 'the coalition votes for the bill of its cabinet');
});

test('Ustawa w rządzie 1.45: while PPS holds the ministry the card waits, and it comes when PPS no longer holds it', () => {
  const { Q } = coalition({ finance: 'pps' });
  Q.S.economy.inflation_m = 30;
  Q.S.economy.history.push({ t: Q.time - 2, inflation_m: 30, budget: 1, credit: 50 }, { t: Q.time - 1, inflation_m: 30, budget: 1, credit: 50 });
  PolishProjects.billWindows(Q, Q.time - 1);
  assert.equal(PolishProjects.billCardAvailable(Q, 'progressive_tax'), false, 'the ministry card carries it');
  Q.S.cabinet.portfolios.finance = 'npr';
  PolishProjects.billWindows(Q, Q.time - 1);
  assert.equal(PolishProjects.billCardAvailable(Q, 'progressive_tax'), true, 'without the treasury the bill comes as a proposal to the partners');
  assert.equal(PolishProjects.billMode(Q, 'progressive_tax'), 'partners');
});
