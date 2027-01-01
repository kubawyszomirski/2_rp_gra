'use strict';

// Z — 1.78 (the user's notes and decisions of 12 XII 2026): the bills of the legislative initiative as matters of PPS. The card of a
// matter offers the bill (1 resource and the month's decision), the roads outside the Sejm and „Nie podejmujemy tej sprawy” with its
// gains; the next month the urgent card of the debate puts a bill with a majority to the vote, and a bill without one may be voted
// unchanged, carried by a compromise (1 resource) or withdrawn; after every vote the page „Poza Sejmem” offers the roads of the card
// again. The clubs of the government vote by their own view when our relation with it is 65 or more (2A); parliamentarism adds 6 to
// every club's view of our bills; the other characteristics change the roads outside the Sejm.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const IDS = ['unemployment', 'labor_inspection', 'progressive_tax', 'public_works', 'workers_housing', 'tenants', 'old_age', 'army_oversight',
  'secular_school', 'autonomy', 'land_reform', 'abortion'];
const adopt = (Q, ...ids) => { for (const id of ids) { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); } };
const open = (Q, id) => { const r = PolishProjects.lawCardRecord(Q.S, id); r.window_from = Q.time; r.window_until = Q.time + 3; };
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const history = (Q, id) => PolishProjects.lawCardRecord(Q.S, id).history.map(h => h.kind + (h.key ? ':' + h.key : ''));

// The cabinet of Witos (PSL Piast, the Christian Democrats and ZLN) in November 1925, PPS in opposition, with an open dispute
// about the army.
function witos(lang) {
  const engine = dendry.startGame(1922, lang);
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1925, 11); Q.year = 1925; Q.month = 11;
  Object.assign(Q.S.cabinet, { pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'],
    supporter_ids: [], pps_mode: 'opposition', status: 'active', sanacja: false });
  Q.S.party_orgs.cash = 6;
  Q.S.economy.unemployment = 9;
  Q.S.politics.cases.military_case = { id: 'military_case', kind: 'military', status: 'open', subject: 'test', opened_at: Q.time };
  return { engine, Q };
}

test('Sprawy 1.78: every card of a matter offers the bill, the roads outside the Sejm and „Nie podejmujemy tej sprawy”, each with its cost', () => {
  const { Q } = witos('pl');
  try {
    const shown = [];
    for (const id of IDS) {
      open(Q, id);
      if (!PolishProjects.billCardAvailable(Q, id)) continue;
      shown.push(id);
      PolishProjects.billCardView(Q, id);
      assert.match(Q.pl_bill_file_line, /^Koszt: decyzja miesiąca\. /, id + ' (1.89, decision 8A: filing costs no resources, only the month)');
      assert.match(Q.pl_bill_skip_line, /^Koszt: 0 jednostek środków\. .+\./, id + ': not taking the matter up has its gains');
      assert.equal(Q.pl_bill_limited_show, 0, id + ': no limited version');
      const texts = [Q.pl_bill_intro, Q.pl_bill_file_line, Q.pl_bill_skip_line];
      for (const key of ['o0', 'o1', 'o2']) {
        if (!Q['pl_bill_' + key + '_show']) continue;
        assert.match(Q['pl_bill_' + key + '_line'], /^Koszt: (\d jednost(ka|ki|ek) środków i )?decyzja miesiąca\. /, id + '.' + key);
        texts.push(Q['pl_bill_' + key + '_title'], Q['pl_bill_' + key + '_line']);
      }
      for (const text of texts) assert.doesNotMatch(text, /undefined|NaN|\[object|\(\+0\)|\(−0\)/, id + ': ' + text);
      const r = PolishProjects.lawCardRecord(Q.S, id); r.window_from = null; r.window_until = null;
    }
    assert.ok(shown.length >= 11, 'the cards of chapter I lie: ' + shown.join(', '));
    // The user's wording of the industrialists (12 XII 2026).
    open(Q, 'labor_inspection');
    PolishProjects.billCardView(Q, 'labor_inspection');
    assert.match(Q.pl_bill_skip_line, /[Nn]iezadowolenie przemysłowców spada \(−3\)/i);
    assert.match(Q.pl_bill_o1_line, /niezadowolenie przemysłowców wzrasta \(\+3\)/);
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('Sprawy 1.78: „Nie podejmujemy tej sprawy” costs nothing, brings its gains, keeps the month’s decision and closes the card', () => {
  const { Q } = witos('en');
  open(Q, 'unemployment');
  const before = Q.S.actors.relations.psl_piast;
  assert.equal(PolishProjects.governmentActor(Q.S), 'psl_piast', 'the party of the premier');
  PolishProjects.billSkip(Q, 'unemployment');
  assert.equal(Q.S.actors.relations.psl_piast, before + 3, 'the government need not look for the money');
  assert.deepEqual([Q.S.party_orgs.cash, Q.month_actions], [6, 0]);
  assert.equal(PolishProjects.billCardAvailable(Q, 'unemployment'), false);
  assert.deepEqual(history(Q, 'unemployment'), ['skipped']);
});

test('Sprawy 1.78: a road outside the Sejm costs its resources and the month’s decision; radicalism and the Milicja change the street', () => {
  const run = setup => {
    const { Q } = witos('pl');
    setup(Q);
    open(Q, 'unemployment');
    const text = PolishProjects.billOutside(Q, 'unemployment', 'o0', 'card');
    return { Q, text };
  };
  try {
    const plain = run(() => {});
    assert.deepEqual([plain.Q.S.party_orgs.cash, plain.Q.month_actions], [5, 1]);
    assert.equal(PolishProjects.billCardAvailable(plain.Q, 'unemployment'), false, 'the card goes');
    assert.deepEqual(history(plain.Q, 'unemployment'), ['outside:o0']);
    assert.match(plain.text, /zaufanie bezrobotnych do PPS rośnie \(\+3\)/i);
    assert.match(plain.text, /na ulicach dochodzi do starć z policją/);
    const radical = run(Q => adopt(Q, 'radicalism'));
    assert.match(radical.text, /zaufanie bezrobotnych do PPS rośnie \(\+4\)/i, 'radicalism: +1 trust');
    assert.match(radical.text, /prawicy/i, 'and the right mobilises');
    const guarded = run(Q => { Q.S.militia.militancy = 0.25; Q.S.militia.banned = false; });
    assert.doesNotMatch(guarded.text, /starć z policją/, 'a trained Milicja keeps the rally from the police');
  } finally {
    PolishRules.setLanguage('en');
  }
  // Unionism: an institution costs 1 resource less.
  const { Q } = witos('en');
  open(Q, 'unemployment');
  adopt(Q, 'unionism');
  PolishProjects.billOutside(Q, 'unemployment', 'o1', 'card');
  assert.equal(Q.S.party_orgs.cash, 5, '2 − 1');
});

test('Debata 1.78: a bill with a majority is put to the vote; one without may be voted unchanged, carried by a compromise or withdrawn', () => {
  const { Q } = witos('en');
  // The workers' housing has a majority.
  open(Q, 'workers_housing');
  PolishProjects.billFile(Q, 'workers_housing', 'file');
  assert.deepEqual([Q.S.party_orgs.cash, Q.month_actions], [6, 1], 'the month, no resources (1.89, decision 8A)');
  nextMonth(Q);
  let view = PolishProjects.initiativeVoteView(Q);
  if (view.majority) {
    assert.equal(view.forced, true);
    assert.deepEqual(['vote', 'plain', 'withdraw', 'c0'].map(c => PolishProjects.initiativeChoiceStatus(Q, c).available), [true, false, false, false]);
  }
  PolishProjects.initiativeResolve(Q, view.forced ? 'vote' : 'plain');
  assert.equal(Q.month_actions, 0, 'the vote costs no decision');
  // The page „Poza Sejmem” follows the vote, won or lost (1A).
  assert.equal(PolishProjects.initiativeState(Q.S).after.id, 'workers_housing');
  PolishProjects.billAfterView(Q);
  assert.deepEqual([Q.pl_iv_id, Q.pl_iv_o0_show], ['workers_housing', 1]);
  PolishProjects.billNothing(Q);
  assert.equal(PolishProjects.initiativeState(Q.S).after, null);
  assert.ok(history(Q, 'workers_housing').includes('after_nothing'));
  // The unemployment benefit has no majority in a cabinet of Witos: the compromise with Piast makes Piast vote for it.
  open(Q, 'unemployment');
  PolishProjects.billFile(Q, 'unemployment', 'file');
  nextMonth(Q);
  view = PolishProjects.initiativeVoteView(Q);
  assert.deepEqual([view.majority, view.forced], [false, false]);
  assert.deepEqual(view.deals.map(d => d.key), ['c0', 'c1']);
  assert.equal(PolishProjects.initiativeChoiceStatus(Q, 'vote').available, false);
  assert.equal(PolishProjects.initiativeCounts(Q, 'unemployment', 0).club_votes.psl_piast.vote, 'no', 'the governing party against our bill');
  assert.equal(PolishProjects.initiativeCounts(Q, 'unemployment', 1, 'pps', 'c0').club_votes.psl_piast.vote, 'yes', 'but for the compromise');
  const cash = Q.S.party_orgs.cash;
  PolishProjects.initiativeResolve(Q, 'c0');
  assert.equal(Q.S.party_orgs.cash, cash, 'a compromise costs no resources (1.89, decision 8A)');
  assert.deepEqual(history(Q, 'unemployment').slice(0, 3), ['filed', 'compromise:c0', 'enacted']);
  assert.equal(PolishProjects.lawCardRecord(Q.S, 'unemployment').history[2].deal, 'c0', 'the law keeps the compromise it passed with');
  // Z — 1.89 (decision 8A): a compromise needs no resources any more, so the party without money may still offer one.
  PolishProjects.billNothing(Q);
  open(Q, 'tenants');
  PolishProjects.billFile(Q, 'tenants', 'file');
  nextMonth(Q);
  Q.S.party_orgs.cash = 0;
  const tenants = PolishProjects.initiativeVoteView(Q);
  if (!tenants.majority && tenants.deals.length) assert.equal(PolishProjects.initiativeChoiceStatus(Q, 'c0').available, true);
  PolishProjects.initiativeResolve(Q, 'withdraw');
  assert.ok(history(Q, 'tenants').includes('withdrawn'));
  assert.deepEqual(PolishProjects.initiativeState(Q.S).after, { id: 'tenants', t: Q.time, passed: false }, 'the page „Poza Sejmem” after a withdrawal too');
});

test('Debata 1.78: the army card — vote despite the threats or give way to the Piłsudczycy; the deal on the inspector wins the friends of Piłsudski', () => {
  const { Q } = witos('pl');
  try {
    open(Q, 'army_oversight');
    assert.equal(PolishProjects.billCardAvailable(Q, 'army_oversight'), true);
    PolishProjects.billFile(Q, 'army_oversight', 'file');
    nextMonth(Q);
    PolishProjects.initiativeDebateView(Q);
    assert.equal(Q.pl_iv_forced, 0, 'the army card is never forced');
    assert.deepEqual([Q.pl_iv_plain_title, Q.pl_iv_withdraw_title], ['Głosujemy projekt mimo gróźb', 'Ustępujemy piłsudczykom i wycofujemy projekt']);
    const deal = PolishProjects.initiativeCounts(Q, 'army_oversight', 1, 'pps', 'c1').club_votes;
    assert.equal(deal.zln.vote, 'no', 'the National Democrats against');
    const text = PolishProjects.initiativeResolve(Q, 'withdraw');
    assert.match(text, /niezadowolenie piłsudczyków w PPS spada \(−8\)/i);
    assert.equal(PolishProjects.billCardAvailable(Q, 'army_oversight'), false, 'the bill does not come back in the chapter');
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('Głosowania 1.78: the clubs of the government judge our bills by their own view at a relation of 65 (2A); parliamentarism adds 6', () => {
  const { Q } = witos('en');
  Object.assign(Q.S.cabinet, { party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'] });
  const piast = () => PolishProjects.initiativeCounts(Q, 'unemployment', 1).club_votes.psl_piast.vote;
  Q.S.actors.relations.zln = 40;
  assert.equal(PolishProjects.governmentFreeHand(Q.S), false);
  assert.equal(piast(), 'no', 'the cabinet against a bill of the opposition');
  Q.S.actors.relations.zln = 65;
  assert.equal(PolishProjects.governmentFreeHand(Q.S), true);
  assert.equal(piast(), 'yes', 'a free hand: Piast votes by its programme');
  const bill = { sponsor: 'pps', initiative_bill: true, law_id: 'tenants' };
  assert.equal(PolishProjects.pairStanceBonus(Q.S, 'npr', bill), 0);
  adopt(Q, 'parliamentarism');
  assert.equal(PolishProjects.pairStanceBonus(Q.S, 'npr', bill), 6);
  assert.equal(PolishProjects.pairStanceBonus(Q.S, 'npr', { sponsor: 'cabinet', initiative_bill: true, law_id: 'tenants' }), 0, 'only our own bills');
});

test('Sprawy 1.78: reformism halves the dissent of the Left over a compromise', () => {
  const dissent = reform => {
    const { Q } = witos('en');
    if (reform) adopt(Q, 'reformism');
    open(Q, 'old_age');
    PolishProjects.billFile(Q, 'old_age', 'file');
    nextMonth(Q);
    return PolishProjects.initiativeResolve(Q, 'c1');
  };
  assert.match(dissent(false), /the dissent of the Left of PPS rises \(\+5\)/i);
  assert.match(dissent(true), /the dissent of the Left of PPS rises \(\+3\)/i);
});
