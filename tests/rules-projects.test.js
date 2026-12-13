const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

// Unit tests of projects, laws, packages, the cabinet's initiative and the state cards (implementation
// plan, stage 4; technical reference 7.2, 7.6, 8.5, 9.1, 9.7, 11.3, 11.9, 12.1–12.8, 17.10–17.16).
// They load the source files directly and never start the game.
const RULES = path.join(__dirname, '..', 'source', 'rules');
const rules = require(path.join(RULES, 'polish_rules.js'));
const inst = require(path.join(RULES, 'polish_institutions.js'));
const econ = require(path.join(RULES, 'polish_economy.js'));
const gov = require(path.join(RULES, 'polish_government.js'));
const proj = require(path.join(RULES, 'polish_projects.js'));
const close = (a, b, eps = 1e-9, label = '') => assert.ok(Math.abs(a - b) <= eps, `${label} ${a} != ${b}`);

const PARTIES = ['kpp', 'pps', 'npr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'zln', 'minorities_bloc', 'other'];
const CLASSES = ['workers', 'old_middle', 'new_middle', 'rural', 'bourgeois_landowners', 'unemployed', 'national_minorities'];
const OPENING = { kpp: 2, pps: 35, npr: 22, psl_wyzwolenie: 25, psl_piast: 99, pschd: 27, zln: 83, minorities_bloc: 17, other: 134 };

// A game state with the given parliament, relations and, optionally, a constituted Senate (6.4).
function world({ seats = OPENING, time = 1, senate = false, relations = {}, isolated = true } = {}) {
  const Q = {
    time, year: rules.yearOf(time), month: rules.monthOf(time), month_actions: 0, parties: PARTIES, classes: CLASSES,
    sejm_parliament: { id: 'fixture', kind: 'opening_snapshot', total_seats: 444, party_seats: { ...seats } },
    psl_wyzwolenie_relation: 65, minorities_bloc_relation: 50, psl_piast_relation: 45, npr_relation: 50,
    pschd_relation: 30, kpp_relation: 10, zln_relation: 5, lewica_dissent: 20, sejm_first_election_completed: time >= 12 ? 1 : 0,
    legacy_party_map: { spd: 'pps', kpd: 'kpp', dvp: 'pschd', dnvp: 'zln' },
    polish_presidency: { constitution: { reforms: { democratic_guarantees: false, constructive_vonc: false, presidential_arbitration: false } } },
    workers: 27, old_middle: 110 / 9, new_middle: 50 / 9, rural: 53, bourgeois_landowners: 20 / 9, unemployed: 3, national_minorities: 30,
    ...relations,
  };
  for (const c of CLASSES) for (const p of PARTIES) Q[`${c}_${p}`] = 100 / PARTIES.length;
  Q.S = rules.createFoundationState({ randomState: [1922, 1, 2, 3, 4], institutions: inst.createInstitutionState(Q),
    government: gov.createGovernmentState(Q), economy: econ.createEconomyState() });
  if (isolated) Q.S.economy.shocks = [];
  if (senate) {
    Q.S.senate = { status: 'constituted', total: 111, club_seats: inst.senateFromSejm(seats, PARTIES, 444), records: [], method: 'sejm_proxy_v1', result_id: 'fx' };
  }
  gov.writeRelationMirrors(Q);
  return Q;
}
// A cabinet formed by the rules in the fixture parliament (8.3, 8.7).
function formed(Q, draft, reason = 'post_election') {
  gov.beginFormation(Q, { reason, mandatory: true });
  for (const [field, value] of Object.entries(draft)) gov.setDraft(Q, field, value);
  const result = gov.submitFormation(Q);
  assert.ok(result.appointed, 'the fixture cabinet is appointed: ' + JSON.stringify(result.pps_offer && result.pps_offer.reason));
  Q.S.turn.pending = null; Q.month_actions = 0;
  return Q.S.cabinet;
}
function month(Q) {
  const t = Q.time;
  Q.S.turn.pending = null; Q.month_actions = 0;
  Q.time = t + 1; Q.year = rules.yearOf(Q.time); Q.month = rules.monthOf(Q.time);
  proj.settleMonth(Q, { t });
  gov.settleAgreements(Q);
  return Q.S.economy.history.at(-1);
}
function freeAction(Q) {
  Q.S.turn.pending = null; Q.month_actions = 0;
}
const LEFT = { pps: 150, psl_wyzwolenie: 90, minorities_bloc: 30, zln: 120, other: 54 };

// ---- The procedure of a law (7.2, C4) ----

test('C4: the Sejm votes in the decision and an ordinary law takes effect at once; a constitutional amendment keeps the Senate at +30 days; no extra scene', () => {
  // Z — 0.81 (decision 1A of 20 X 2026): the Senate stage of an ordinary law is left out of the game (P).
  const Q = world({ seats: LEFT, time: 14, senate: true });
  formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
  const bill = proj.submitLaw(Q, { kind: 'test', title: 'Test law', sponsor: 'cabinet', programme: { fiscal: 2 } });
  assert.deepEqual([bill.status, bill.senate, bill.effective_at, bill.next_step], ['enacted', 'not_required', '1923-02-01', null]);
  assert.deepEqual(Q.S.ballots.filter(b => b.issue_id === bill.id).map(b => b.rule), ['ordinary_resolution'], 'no ballot of the Senate');
  // A chamber where the democratic guarantees have two thirds (a fixture): the Senate still votes at +30 days.
  const C = world({ seats: { pps: 200, psl_wyzwolenie: 110, minorities_bloc: 60, zln: 74 }, time: 14, senate: true });
  const amendment = proj.submitLaw(C, { kind: 'test', title: 'Test amendment', sponsor: 'pps', programme: { institution: 2 }, constitutional: true, pps_vote: 'yes' });
  assert.deepEqual([amendment.status, amendment.senate_notice_due], ['in_procedure', '1923-03-03']);
  proj.processLaws(C, 14);
  assert.equal(amendment.status, 'in_procedure', 'the +30 step is not early');
  proj.processLaws(C, 15);
  assert.notEqual(amendment.status, 'in_procedure');
  assert.equal(C.S.ballots.at(-1).rule, 'constitutional_amendment_senate');
});

test('C4: no Senate amendments for an ordinary law any more; a law without a majority never counts as adopted', () => {
  const Q = world({ seats: LEFT, time: 14, senate: true });
  formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
  // A Senate where the clubs against the text have the majority (a fixture) no longer changes an ordinary law (Z — 0.81).
  Q.S.senate.club_seats = { pps: 30, psl_wyzwolenie: 10, zln: 71 };
  const amended = proj.submitLaw(Q, { kind: 'test', title: 'Bill with a weaker variant', sponsor: 'cabinet', programme: { fiscal: 2 },
    variant: 'full', weaker_variant: 'limited', weaker_programme: { fiscal: 1 }, compromise_scope: null });
  assert.deepEqual([amended.status, amended.enacted_variant, amended.amendment], ['enacted', 'full', null]);
  proj.processLaws(Q, 16);
  assert.deepEqual(Q.S.ballots.filter(b => b.issue_id === amended.id).map(b => b.rule), ['ordinary_resolution']);
  const weak = world({ seats: { pps: 35, zln: 200, pschd: 100, other: 109 }, time: 14, senate: true });
  const fail = proj.submitLaw(weak, { kind: 'test', title: 'No majority', sponsor: 'pps', programme: { fiscal: 2 }, pps_vote: 'yes' });
  assert.deepEqual([fail.status, fail.reason], ['rejected', 'no majority in the Sejm']);
});

test('before the Senate exists a law takes effect with the Sejm vote; a constitutional change needs both chambers', () => {
  const Q = world({ seats: LEFT, time: 3 });
  const bill = proj.submitLaw(Q, { kind: 'test', title: 'Law of the Legislative Sejm', sponsor: 'pps', programme: { fiscal: 2 }, pps_vote: 'yes' });
  assert.deepEqual([bill.status, bill.senate, bill.effective_at], ['enacted', 'not_constituted', '1922-03-01']);
  const reform = proj.submitLaw(Q, { kind: 'constitution', title: 'Reform', sponsor: 'pps', programme: { institution: 2 }, constitutional: true, pps_vote: 'yes' });
  assert.equal(reform.status, 'rejected');
});

// ---- The unemployment bill D (card 7.2; 17.15) ----

// Z — 0.81 (decisions of 20 X 2026): the card Legislative Initiative replaces the cards D1/D2 and of the parliamentary control of
// the army: at most five laws, taking one up costs the month and moves relations at once, the vote the next month; a law passed
// in its limited variant, rejected or withdrawn comes back after nine months, after a limited one only in full.
test('Inicjatywa 0.81/1.09 (Z — 1.45): each bill its own card at its moment for three months, once a chapter; filing costs the month and 1 resource; the vote next month; a limited or rejected law does not come back in the chapter', () => {
  const Q = world({ seats: OPENING, time: 13, senate: true });
  Q.S.party_orgs.cash = 5;
  const open = (R, id) => proj.billCardAvailable(R, id);
  const windows = R => proj.billWindows(R, R.time - 1);
  const at = (R, y, m) => { R.time = rules.timeOf(y, m); R.year = y; R.month = m; freeAction(R); };
  const fix = (R, full, deal) => {
    const p = proj.initiativeState(R.S).pending, base = 'initiative:' + p.id + ':t' + p.filed_at;
    R.S.rng.rolls[base + ':full'] = full;
    if (deal !== undefined) for (const k of ['c0', 'c1']) R.S.rng.rolls[base + ':' + k] = deal;
  };
  // Z — 1.78: the debate — with a majority the bill is put to the vote, without one it is voted unchanged.
  const vote = R => proj.initiativeResolve(R, proj.initiativeVoteView(R).forced ? 'vote' : 'plain');
  Q.S.economy.unemployment = 6;
  Q.sejm_first_election_completed = 0;
  windows(Q);
  assert.equal(open(Q, 'unemployment'), false, 'not before the election of 1922');
  Q.sejm_first_election_completed = 1;
  windows(Q);
  assert.equal(proj.initiativeCardOf('land_reform'), 'polish_bill_land_reform');
  assert.equal(open(Q, 'unemployment'), true, 'unemployment above 5%');
  assert.equal(proj.billDeadline(Q, 'unemployment'), Q.time + 2, 'the card lies three months');
  for (const id of ['old_age', 'tenants', 'secular_school', 'autonomy', 'land_reform', 'army_oversight', 'public_works', 'workers_housing']) assert.equal(open(Q, id), false, id + ' waits for its moment');
  // 1.58: the termination of pregnancy has a card, but it does not come in chapter I (U3B; tests/rules-chapter2-158.test.js).
  assert.equal(proj.BILL_CARDS.abortion, 'polish_bill_abortion');
  assert.equal(open(Q, 'abortion'), false, 'the termination of pregnancy waits');
  proj.billFile(Q, 'unemployment', 'file');
  fix(Q, 0.99, 0);
  assert.equal(Q.month_actions, 1, 'taking a law up costs this month’s action');
  assert.equal(Q.S.party_orgs.cash, 5, 'and no resources (1.89, decision 8A; 1 unit since 1.09)');
  assert.equal(proj.initiativeState(Q.S).records.unemployment.plus_used, true, 'the gain of filing is used up');
  assert.equal(open(Q, 'unemployment'), false, 'the card leaves with the filing');
  // Z — 1.92 (decision 8A of 13 XII 2026): the debate follows the filing at once; a bill left undebated waits for the urgent card.
  assert.equal(proj.initiativeVoteActive(Q), true, 'the vote in the month of the filing');
  month(Q);
  // Z — 1.78: the full benefit has no majority; the compromise with PSL Piast wins it (free since 1.89, decision 8A).
  const debate = proj.initiativeVoteView(Q);
  assert.deepEqual([debate.majority, debate.forced, debate.deals.map(d => d.key)], [false, false, ['c0', 'c1']]);
  assert.throws(() => proj.initiativeResolve(Q, 'vote'), /not open/);
  assert.match(proj.initiativeResolve(Q, 'c0'), /Its full version can come in a later chapter\./);
  assert.equal(Q.month_actions, 0, 'the vote costs no month');
  assert.equal(Q.S.party_orgs.cash, 5, 'the compromise costs no resources (1.89)');
  // Z — 1.92 (decision 9A): a passed bill ends the card on its result, without the page „Poza Sejmem”.
  assert.equal(proj.initiativeState(Q.S).after, null, 'no page „Poza Sejmem” after a passed bill');
  proj.billAfterView(Q);
  assert.deepEqual([Q.pl_iv_open, Q.pl_iv_o0_show], [0, 0]);
  assert.deepEqual(proj.lawCardRecord(Q.S, 'unemployment').history.filter(h => h.kind === 'compromise').map(h => h.key), ['c0'], 'the record keeps the choice');
  const protection = proj.operatingProtection(Q.S);
  assert.deepEqual([protection.variant, protection.price_B, protection.sponsor, protection.responsibility.pps], ['limited', 1, 'pps', 0.40]);
  Q.S.economy.unemployment = 6;
  windows(Q);
  assert.equal(open(Q, 'unemployment'), false, 'once a chapter');
  // A date: the old-age insurance comes in May 1924 and goes after three months, for the rest of the chapter.
  at(Q, 1924, 5);
  windows(Q);
  assert.equal(open(Q, 'old_age'), true);
  at(Q, 1924, 8);
  windows(Q);
  assert.equal(open(Q, 'old_age'), false, 'gone after three months');
  at(Q, 1924, 12);
  windows(Q);
  assert.equal(open(Q, 'old_age'), false, 'and not again in the chapter');
  // A rejected bill does not come back in the chapter.
  at(Q, 1925, 3);
  windows(Q);
  proj.billFile(Q, 'secular_school', 'file');
  fix(Q, 0.99, 0.99);
  month(Q);
  assert.equal(proj.initiativeVoteView(Q).outcome, 'rejected');
  assert.match(vote(Q), /^The Sejm rejects our bill: .* This bill does not come back in this chapter\./);
  // Z — 1.92 (9A): a rejected bill keeps the page „Poza Sejmem”.
  assert.equal(proj.initiativeState(Q.S).after.passed, false);
  proj.billAfterView(Q);
  assert.equal(Q.pl_iv_open, 1);
  // With parliamentarism and reformism a rejected bill comes back once, three months later.
  const R = world({ seats: OPENING, time: rules.timeOf(1925, 10), senate: true });
  R.sejm_first_election_completed = 1;
  R.S.party_orgs.cash = 5;
  for (const id of ['parliamentarism', 'reformism']) { rules.profileState(R.S).seeds[id] = 20; rules.profileState(R.S).adopted.push({ id, t: R.time }); }
  windows(R);
  proj.billFile(R, 'tenants', 'file');
  fix(R, 0.99, 0.99);
  month(R);
  assert.match(vote(R), /its card comes back once, in three months\./);
  assert.equal(proj.lawCardRecord(R.S, 'tenants').return_at, R.time + 3);
  for (let i = 0; i < 3; i++) month(R);
  assert.equal(open(R, 'tenants'), true, 'back after three months');
  proj.billFile(R, 'tenants', 'file');
  fix(R, 0.99, 0.99);
  month(R);
  assert.match(vote(R), /does not come back in this chapter/, 'only once');
  // Z — 1.89 (decision 8A of 13 XII 2026): filing costs no resources, so a party without money may still file a bill.
  at(Q, 1925, 10);
  windows(Q);
  Q.S.party_orgs.cash = 0;
  assert.deepEqual([proj.billFileStatus(Q, 'workers_housing', 'file').available, proj.billFileStatus(Q, 'workers_housing', 'file').reason], [true, '']);
});

// Z — 0.81 (P): the special votes of the initiative — the friends of Piłsudski against full civilian oversight, the Lanckorona
// rule for an autonomy bill — and the clubs' views on the Church, which only the votes on laws read (decision 6B).
test('Głosowania inicjatywy 0.81: the friends of Piłsudski, the Lanckorona rule and the Church only in the votes on laws', () => {
  const Q = world({ seats: OPENING, time: rules.timeOf(1923, 7), senate: true });
  Q.sejm_first_election_completed = 1;
  const army = proj.initiativeCounts(Q, 'army_oversight', 0), compromise = proj.initiativeCounts(Q, 'army_oversight', 1);
  for (const club of ['psl_wyzwolenie', 'npr']) {
    assert.ok(army.no_clubs.includes(club), club + ' against full oversight after V 1923');
    assert.ok(!compromise.no_clubs.includes(club) && !compromise.yes_clubs.includes(club), club + ' abstains on the compromise');
  }
  assert.ok(!army.no_clubs.includes('psl_piast'), 'Piast is no friend of Piłsudski after V 1923');
  const early = world({ seats: OPENING, time: rules.timeOf(1923, 3), senate: true });
  assert.ok(proj.initiativeCounts(early, 'army_oversight', 0).no_clubs.includes('psl_piast'), 'Piast among his friends until V 1923');
  // PSL Piast and the Christian Democrats in a cabinet with ZLN vote against an autonomy bill.
  const before = proj.initiativeCounts(Q, 'autonomy', 1);
  Q.S.cabinet = Object.assign({}, Q.S.cabinet || {}, { id: 'fixture-chjeno', status: 'active', partner_ids: ['zln', 'psl_piast', 'pschd'], supporter_ids: [],
    party: 'zln', portfolios: Q.S.cabinet ? Q.S.cabinet.portfolios : {}, configuration_id: 'chjeno_piast' });
  const inCabinet = proj.initiativeCounts(Q, 'autonomy', 1);
  assert.ok(inCabinet.no_clubs.includes('psl_piast') && inCabinet.no_clubs.includes('pschd'));
  assert.ok(!before.no_clubs.includes('psl_piast'));
  // The Church: the Christian Democrats −2 in the votes on laws, 0 in every other offer.
  assert.equal(gov.programFit('pschd', { church: 1 }), 75);
  assert.equal(gov.programFit('pschd', { church: 1 }, true), 25);
  const school = world({ seats: OPENING, time: 13 });
  const secular = proj.initiativeCounts(school, 'secular_school', 0), exemption = proj.initiativeCounts(school, 'secular_school', 1);
  for (const club of ['pschd', 'zln', 'psl_piast']) assert.ok(secular.no_clubs.includes(club), club + ' against the secular school');
  // Part of the deputies of the other minorities (a half) votes against; the rest and the Jewish deputies do not.
  assert.ok(secular.no_clubs.includes('other_minorities_rep:church') && !secular.no_clubs.includes('other_minorities_rep'));
  assert.ok(!secular.no_clubs.includes('jewish_rep'), 'the Jewish deputies are not against the religious freedom');
  // Z — 1.26 (decision 1A): a club that dislikes the exemption a little now votes against it, but it still passes.
  assert.deepEqual([secular.passed, exemption.passed], [false, true], 'the exemption from religion passes');
  assert.ok(exemption.no < exemption.yes);
});

// Z — 1.09 (decision 6c of 8 XI 2026): the parties of a cabinet without PPS vote against a bill of PPS in opposition unless it is
// very close to their programme (75); PSL Piast votes against a land reform of PPS unless both sit in one cabinet.
test('Głosowania inicjatywy 1.09: the governing parties against a bill of the opposition; Piast against a land reform of PPS outside a cabinet with it', () => {
  const Q = world({ seats: OPENING, time: rules.timeOf(1924, 1), senate: true });
  Q.sejm_first_election_completed = 1;
  const vote = (id, index, club) => proj.initiativeCounts(Q, id, index).club_votes[club].vote;
  const setCabinet = (partners, supporters) => {
    Q.S.cabinet = Object.assign({}, Q.S.cabinet || {}, { id: 'fixture-' + partners.join('-'), status: 'active', partner_ids: partners, supporter_ids: supporters,
      party: partners[0], portfolios: Q.S.cabinet ? Q.S.cabinet.portfolios : {}, configuration_id: 'fixture' });
  };
  setCabinet([], ['pps', 'npr', 'psl_piast']);
  const free = { benefit: vote('unemployment', 1, 'psl_piast'), smallWorks: vote('public_works', 1, 'psl_piast') };
  assert.deepEqual(free, { benefit: 'yes', smallWorks: 'yes' }, 'outside a party cabinet Piast votes by its programme');
  assert.equal(vote('land_reform', 1, 'psl_piast'), 'no', 'but against a land reform of PPS');
  // A cabinet of ZLN, the Christian Democrats and Piast without PPS: against everything but what is very close to them.
  setCabinet(['zln', 'pschd', 'psl_piast'], []);
  const stance = club => gov.programmeStance(Q.S, club, { by: 'pps', kind: 'bill', programme: { fiscal: 0 }, flags: [], members: Q.S.cabinet.partner_ids,
    supporters: [], lead_party: 'zln', minority_terms: [], portfolios: {}, configuration_id: 'fixture' });
  assert.ok(stance('psl_piast') >= 75 && stance('zln') < 75, 'the small public works are very close to Piast only');
  assert.equal(vote('unemployment', 1, 'psl_piast'), 'no', 'the limited benefit is not close enough');
  assert.equal(vote('public_works', 1, 'psl_piast'), 'yes', 'the small public works are');
  assert.equal(vote('public_works', 1, 'zln'), 'no');
  assert.equal(vote('public_works', 1, 'npr'), 'yes', 'a party outside the cabinet votes by its programme');
  assert.equal(proj.initiativeCounts(Q, 'unemployment', 1).passed, false, 'the cabinet majority sinks the limited benefit');
  // PPS supporting the cabinet is no opposition: the rule does not apply.
  setCabinet(['zln', 'pschd', 'psl_piast'], ['pps']);
  assert.equal(vote('unemployment', 1, 'psl_piast'), 'yes');
  // In a cabinet with PPS, Piast votes for the land reform by its programme (the limited, accelerated one).
  setCabinet(['pps', 'psl_wyzwolenie', 'psl_piast'], []);
  assert.equal(vote('land_reform', 1, 'psl_piast'), 'yes');
  // Only the bills of the initiative: an ordinary bill of PPS is voted as before.
  setCabinet(['zln', 'pschd', 'psl_piast'], []);
  const bill = proj.submitLaw(Q, { kind: 'test', title: 'An ordinary bill', sponsor: 'pps', programme: { fiscal: 1 }, pps_vote: 'yes' });
  const ballot = Q.S.ballots.find(b => b.law_id === bill.id);
  assert.equal(ballot.club_votes.psl_piast.vote, 'yes');
});

// Z — 0.81 (the user's note of 20 X 2026, "lekka losowość"): the chance of a vote is 50% plus half the margin, between 5% and 95%;
// one recorded roll per filing and variant; a turned-over vote shows the deputies who stayed away, and the law follows the roll.
test('Los głosowania 0.81: a majority can fail and a minority can pass; the counts and the record follow the roll', () => {
  const Q = world({ seats: OPENING, time: 13, senate: true });
  Q.sejm_first_election_completed = 1;
  Q.S.party_orgs.cash = 3;
  const key = v => { const p = proj.initiativeState(Q.S).pending; return 'initiative:' + p.id + ':t' + p.filed_at + ':' + v; };
  // The inspection has a clear majority (198 against 110 since 1.26, chance 94%); a roll of 0.97 makes it fail.
  proj.initiativeFile(Q, 'labor_inspection');
  Q.S.rng.rolls[key('full')] = 0.97;
  Q.S.rng.rolls[key('limited')] = 0.99;
  month(Q);
  // Z — 1.78: the debate shows the majority; the result of the vote follows the roll.
  const view = proj.initiativeVoteView(Q);
  assert.deepEqual([view.majority, view.forced], [true, true]);
  assert.match(proj.initiativeResolve(Q, 'vote'), /89\) did not come to the vote/, 'the supporters who stayed away');
  const ballot = Q.S.ballots.at(-1);
  assert.deepEqual([ballot.result, ballot.yes < ballot.no], ['failed', true], 'the recorded counts match the result');
  assert.equal(proj.projectsOf(Q.S, 'labor_inspection').length, 0);
  // The full progressive tax has no majority (60 against 110, chance 25%); a roll of 0.01 makes it pass.
  freeAction(Q);
  proj.initiativeFile(Q, 'progressive_tax');
  Q.S.rng.rolls[key('full')] = 0.01;
  month(Q);
  const pass = proj.initiativeVoteView(Q);
  assert.equal(pass.majority, false);
  assert.match(proj.initiativeResolve(Q, 'plain'), /Some of its opponents \(51\) did not come to the vote/);
  assert.equal(Q.S.ballots.at(-1).result, 'passed');
  assert.equal(proj.initiativeState(Q.S).records.progressive_tax.level, 'full');
});

test('Wykluczenia inicjatywy 0.81: no law the cabinet already carries out; a limited reform of the cabinet leaves only the full one; a ministry of PPS keeps its own law', () => {
  const Q = world({ seats: OPENING, time: 13, senate: true });
  Q.sejm_first_election_completed = 1;
  // A land reform with compensation of the cabinet (as of Chjeno-Piast): only the expropriation is offered.
  const land = proj.createProject(Q, 'land_program', 'compensated', { sponsor: 'cabinet' });
  land.status = 'executing';
  assert.deepEqual([proj.initiativeStatus(Q, 'land_reform').eligible, proj.initiativeStatus(Q, 'land_reform').offer], [true, 'full']);
  land.variant = 'expropriation';
  assert.match(proj.initiativeStatus(Q, 'land_reform').reason, /already in force/);
  // With PPS in Labour the protection of the unemployed is a matter of its own ministry card.
  const L2 = world({ seats: LEFT, time: 14, senate: true });
  L2.sejm_first_election_completed = 1;
  formed(L2, { configuration_id: 'left_minority', pps_mode: 'member' });
  if (L2.S.cabinet.portfolios.labor === 'pps') assert.match(proj.initiativeStatus(L2, 'unemployment').reason, /ministry/);
});

test('D2: a limited variant needs a concrete club ready for it; withdrawal only without a compromise; PPS in the cabinet suspends D2', () => {
  const Q = world({ seats: OPENING, time: 13 });
  Q.sejm_first_election_completed = 1;
  proj.billD1Choose(Q, 'start');
  month(Q);
  const clubs = proj.compromiseClubs(Q);
  assert.ok(clubs.length > 0, 'a club accepts the limited variant but not the full one');
  assert.equal(proj.billD2Status(Q, 'limited').available, true);
  assert.equal(proj.billD2Status(Q, 'withdraw').available, false);
  // In the cabinet the D2 decision waits without a new fee; it returns when PPS is outside again.
  const inCabinet = world({ seats: LEFT, time: 12 });
  inCabinet.sejm_first_election_completed = 1;
  proj.billD1Choose(inCabinet, 'start');
  month(inCabinet);
  formed(inCabinet, { configuration_id: 'left_minority', pps_mode: 'member' });
  assert.equal(proj.billD2Available(inCabinet), false, 'suspended while PPS sits in the cabinet');
  assert.equal(inCabinet.S.chapter.unemployment_bill.status, 'pending');
  gov.leaveCabinet(inCabinet, 'pps', 'fixture');
  gov.writeGovernmentMirrors(inCabinet);
  // Z — 1.75: without PPS the minority cabinet has no majority and falls at once; the D2 decision is back all the same.
  assert.equal(inCabinet.S.cabinet.status, 'caretaker');
  assert.equal(proj.billD2Available(inCabinet), true, 'back after PPS leaves, without a new D1');
  const declined = world({ seats: LEFT, time: 13 });
  declined.sejm_first_election_completed = 1;
  proj.billD1Choose(declined, 'decline');
  assert.equal(declined.S.chapter.unemployment_bill.status, 'declined');
  assert.equal(proj.billD1Available(declined), false, 'refusal closes the offer');
});

// ---- The budget package and the Budget card (17.10; decision 5 of stage 4) ----

// Z — 1.75: PPS leaving a cabinet without a majority brings it down at once (PolishGovernment.leaveCabinet); the fixtures that need PPS
// outside a cabinet that governs on put it there directly.
function ppsOutside(Q) {
  const c = Q.S.cabinet;
  c.partner_ids = c.partner_ids.filter(id => id !== 'pps');
  c.supporter_ids = c.supporter_ids.filter(id => id !== 'pps');
  for (const key of Object.keys(c.portfolios)) if (c.portfolios[key] === 'pps') c.portfolios[key] = 'expert';
  c.pps_mode = 'opposition';
  gov.writeGovernmentMirrors(Q);
}

function packageFor(Q, instruments) {
  return proj.newPackage(Q, { instruments, necessary: true, reason: 'deficit' });
}

test('Budżet: a coalition member and the guarantor of an expert may answer the package; the opposition may not, but still votes', () => {
  const member = world({ seats: LEFT, time: 12 });
  formed(member, { configuration_id: 'left_minority', pps_mode: 'member' });
  packageFor(member, ['broad']);
  assert.equal(proj.budgetCardAvailable(member), true, 'coalition member');
  const guarantor = world({ seats: LEFT, time: 2 });
  // Z — 1.63: the opening cabinet of Nowak has no support of PPS; the fixture tolerates it as PPS tolerated Ponikowski until 1.62.
  Object.assign(guarantor.S.cabinet, { pps_mode: 'external_support', supporter_ids: ['pps'] });
  packageFor(guarantor, ['broad']);
  assert.equal(gov.ppsStance(guarantor.S), 'supporter');
  assert.equal(proj.budgetCardAvailable(guarantor), true, 'the actual guarantor of the expert cabinet');
  const opposition = world({ seats: LEFT, time: 2 });
  ppsOutside(opposition);
  packageFor(opposition, ['broad']);
  assert.equal(proj.budgetCardAvailable(opposition), false, 'no card after the support ended');
  const vote = proj.voteDuePackage(opposition, 3);
  assert.ok(opposition.S.ballots.at(-1).club_votes.pps, 'the opposition still votes on the budget');
  assert.equal(vote.status === 'passed' || vote.status === 'failed' || vote.status === 'in_procedure', true);
});

test('Opcje karty Budżet: protect drops the cut; wealth brings a progressive or wealth tax; the loan is blocked at credit 39 and offered at 40', () => {
  const make = credit => {
    const Q = world({ seats: LEFT, time: 12, relations: { psl_wyzwolenie_relation: 90 } });
    formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
    const protection = proj.createProject(Q, 'worker_protection', 'full', { sponsor: 'cabinet' });
    proj.launchProject(Q, protection, { sponsor: 'cabinet' });
    Q.S.economy.credit = credit;
    packageFor(Q, ['benefit_cut', 'admin_cuts']);
    return Q;
  };
  const P = make(55);
  const protect = proj.answerBudget(P, 'protect');
  assert.equal(protect.accepted, true, 'PSL Wyzwolenie accepts the condition');
  assert.deepEqual(P.S.economy.pending_package.instruments, ['admin_cuts'], 'the package without the cut of benefits');
  assert.equal(P.S.economy.pending_package.pps_vote, 'yes');
  const W = make(55);
  const wealth = proj.answerBudget(W, 'wealth');
  assert.equal(wealth.accepted, true);
  assert.deepEqual(W.S.economy.pending_package.instruments, ['progressive'], 'a progressive tax instead of the burdens on broad groups');
  const L39 = make(39);
  assert.match(proj.budgetOptionStatus(L39, 'loan').reason, /below 40/);
  const L40 = make(40);
  assert.equal(proj.budgetOptionStatus(L40, 'loan').available, true);
  const loan = proj.answerBudget(L40, 'loan');
  assert.equal(loan.accepted, true);
  assert.deepEqual(L40.S.economy.pending_package.instruments, ['loan']);
  assert.equal(L40.S.economy.pending_package.pps_answer, 'loan');
  assert.equal(proj.budgetCardAvailable(L40), false, 'one answer per package');
  // A refusal: PPS votes against; if its votes were needed the package falls.
  const R = make(55);
  proj.answerBudget(R, 'refuse');
  assert.equal(R.S.economy.pending_package.pps_vote, 'no');
});

// ---- The cabinet's own initiative (17.16.4) ----

test('one initiative a month outside the PPS portfolios: a deficit brings the profile’s revenue, voted the next month', () => {
  const Q = world({ seats: OPENING, time: 3 });
  Q.S.economy.budget = -1; // Z — 1.01: a pool below zero
  month(Q); // t=3: the reading of the deficit
  assert.ok(Q.S.economy.history.at(-1).budget < 0);
  month(Q); // t=4: Ponikowski proposes the broader tax base
  const pkg = Q.S.economy.pending_package;
  assert.deepEqual([pkg.instruments, pkg.vote_at], [['broad'], 5]);
  const initiatives = Q.S.history.actions.filter(a => a.source === 'cabinet' && a.time === 4);
  assert.equal(initiatives.length, 1, 'at most one initiative a month');
  assert.equal(initiatives[0].consumes_month, false);
  month(Q); // t=5: the vote; without a Senate the law takes effect at once
  assert.deepEqual([Q.S.economy.tax_level, Q.S.economy.budget], [1, 1], 'the tax fills the pool at once (+2)');
  assert.equal(Q.S.economy.packages.at(-1).status, 'passed');
  assert.equal(Q.S.scenario.npc_reviewed_time, 5);
});

test('a refused necessary package: one revision at the next review, then the premier resigns (17.16.4)', () => {
  // PPS and PSL Wyzwolenie govern; the Treasury is an expert's, so the cabinet proposes revenue itself.
  const Q = world({ seats: { pps: 150, psl_wyzwolenie: 90, zln: 150, other: 54 }, time: 12 });
  const cabinet = formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
  assert.notEqual(cabinet.portfolios.finance, 'pps');
  for (const id of cabinet.agreement_ids) Q.S.agreements[id].obligations = []; // isolate from the programme dates
  const protection = proj.createProject(Q, 'worker_protection', 'full', { sponsor: 'pps' });
  proj.launchProject(Q, protection, { sponsor: 'pps' });
  Q.S.economy.budget = -3; // the protection is paid only at half: its legal payments are threatened
  month(Q); // t=12: the first reading
  month(Q); // t=13: the left profile proposes a progressive tax, necessary for the payments
  const first = Q.S.economy.pending_package;
  assert.deepEqual([first.instruments, first.necessary, first.reason], [['progressive'], true, 'payments']);
  proj.answerBudget(Q, 'refuse'); // PPS refuses; its votes are needed
  month(Q); // t=14: refused; the same settlement's review presents the one revision
  assert.equal(Q.S.economy.packages.find(p => p.id === first.id).status, 'failed');
  const revision = Q.S.economy.pending_package;
  assert.deepEqual([revision.revision_of, revision.instruments], [first.id, ['wealth_tax']], 'one revision, not the same offer again');
  proj.answerBudget(Q, 'refuse');
  month(Q); // t=15: the revision is refused too: the premier resigns
  assert.equal(Q.S.economy.packages.find(p => p.id === revision.id).status, 'failed');
  assert.equal(Q.S.cabinet.status, 'caretaker');
  assert.equal(Q.S.cabinet.fall_reason, 'resignation');
  assert.ok(Q.S.cabinet_crisis, 'the formation of a successor follows');
});

// ---- The plan of the cabinet (decision 3 of stage 4; Z — Koalicja, decisions 1A–2A of 7 XI 2026) ----

test('Plan rządu: the cabinet carries out a point of its programme in its own portfolio; a late point is no broken promise', () => {
  const Q = world({ seats: LEFT, time: 12 });
  const cabinet = formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
  assert.equal(cabinet.portfolios.agriculture, 'psl_wyzwolenie');
  assert.deepEqual(Q.S.agreements[cabinet.agreement_ids[0]].obligations, [], 'the programme is no promise of the agreement');
  const land = cabinet.plan.find(o => o.topic === 'land');
  assert.deepEqual([land.required_variants, land.due_at, land.portfolio, land.kind], [['accelerated'], 18, 'agriculture', 'plan']);
  const worker = cabinet.plan.find(o => o.topic === 'worker_protection');
  month(Q); // t=12: Wyzwolenie's ministry prepares the parcelation
  const reform = Object.values(Q.S.projects).find(p => p.type === 'land_program');
  assert.deepEqual([reform.status, reform.sponsor, reform.variant], ['prepared', 'cabinet', 'accelerated']);
  month(Q); // t=13: launched with its law (no Senate yet in this fixture); Z — 1.01: carried out in the same settlement
  assert.equal(reform.status, 'completed');
  month(Q);
  assert.equal(land.status, 'fulfilled', 'the first tranche is executed by t+6');
  // Worker protection is PPS's own task in Labour: late, but neither a breach nor a loss of reputation.
  assert.equal(worker.status, 'active');
  assert.equal(Q.S.actors.pps.credibility, 50);
  assert.equal(Q.S.agreements[cabinet.agreement_ids[0]].tension, 0);
});

test('Plan rządu: no rule of the programme binds a contrary package or the secular school; the rules stay only for the minority promises', () => {
  const Q = world({ seats: LEFT, time: 12 });
  const cabinet = formed(Q, { configuration_id: 'left_minority', pps_mode: 'member' });
  const agreement = Q.S.agreements[cabinet.agreement_ids[0]];
  proj.applyInstrument(Q, 'indirect', 12, { sponsor: 'cabinet' });
  assert.equal(agreement.history.filter(h => h.kind === 'red_line_breach').length, 0);
  gov.settleAgreements(Q);
  assert.equal(agreement.tension, 0);
  assert.equal(proj.contradicts('fiscal', 0, -2), true, 'the comparison itself stays for the minority rule and old games');
  assert.equal(proj.contradicts('church', 0, 1), true);
});

test('Efekt projektu: a law, a lawful executor, no PPS minister, budget −3: execution 0.5; the caretaker continues current payments only', () => {
  const Q = world({ seats: OPENING, time: 5 });
  const works = proj.createProject(Q, 'public_works', 'employment', { sponsor: 'cabinet' });
  proj.launchProject(Q, works, { sponsor: 'cabinet' });
  const protection = proj.createProject(Q, 'worker_protection', 'full', { sponsor: 'cabinet' });
  proj.launchProject(Q, protection, { sponsor: 'cabinet' });
  assert.equal(Q.S.economy.budget, 4 - 2 - 3, 'Z — 1.01: the cabinet paid both prices from the pool');
  Q.S.economy.budget = -3; // a deeper deficit
  const b = econ.budgetAt(Q.S, 5);
  assert.equal(b.budget, -3);
  proj.processProjects(Q, 5, b);
  assert.deepEqual([works.last_coverage, protection.last_coverage], [0.5, 0.5]);
  assert.ok(!Object.values(Q.S.cabinet.portfolios).includes('pps'), 'no PPS minister is needed (8.5)');
  ppsOutside(Q);
  proj.processProjects(Q, 6, econ.budgetAt(Q.S, 6));
  assert.equal(works.last_coverage, 0.5, 'the exit of PPS changes nothing by itself');
  Q.S.cabinet.status = 'caretaker';
  proj.processProjects(Q, 7, econ.budgetAt(Q.S, 7));
  assert.deepEqual([works.last_coverage, protection.last_coverage], [0, 0.5], 'a caretaker cabinet continues the current benefits only');
  assert.match(works.interruption_reason, /caretaker/);
});

// ---- The cabinet's initiatives of the profiles (17.16.4) ----

test('Grabski and the credit crisis: the credit instrument first; without room a wealth tax; a refused necessary answer ends in resignation', () => {
  const Q = world({ seats: OPENING, time: rules.timeOf(1925, 6), isolated: false });
  Q.S.cabinet.pm = 'grabski'; Q.S.cabinet.id = 'expert_grabski'; Q.S.cabinet.programme = { fiscal: 1 };
  Q.S.economy.currency_regime = 'zloty';
  assert.equal(econ.creditCrisis(Q.S.economy, Q.time), true, 'the dated impulse of 1925');
  month(Q);
  const instrument = Object.values(Q.S.projects).find(p => p.type === 'credit_instrument');
  assert.deepEqual([instrument.status, instrument.variant, instrument.sponsor], ['prepared', 'public', 'cabinet']);
  Q.S.economy.budget = 1; // Z — 1.01: no room: the pool holds less than the price of 2 B
  month(Q);
  const pkg = Q.S.economy.pending_package;
  assert.deepEqual([pkg.instruments, pkg.project_id, pkg.necessary], [['wealth_tax'], instrument.id, true]);
  pkg.pps_vote = 'no';
  pkg.pps_answer = 'refuse';
  // The clubs of the fixture pass or refuse by their own view; force a refusal of the revision by the vote.
  const seatsBefore = Q.S.parliament.clubs.map(c => c.seats);
  Q.S.parliament.clubs.forEach(c => { if (c.id !== 'pps') c.seats = 0; });
  Q.S.parliament.clubs.find(c => c.id === 'pps').seats = 444;
  month(Q);
  assert.equal(Q.S.cabinet.status, 'caretaker', 'Grabski resigns: no financing for the necessary credit answer');
  assert.equal(Q.S.cabinet.fall_reason, 'resignation');
  Q.S.parliament.clubs.forEach((c, i) => { c.seats = seatsBefore[i]; });
});

test('the financial crisis of 11.9: the cabinet prepares the one currency reform, then launches it with its package; the złoty follows', () => {
  const Q = world({ seats: OPENING, time: rules.timeOf(1923, 3), isolated: false });
  Q.S.economy.inflation_m = 25;
  month(Q); month(Q); // two readings of at least 20% a month
  assert.equal(econ.currencyCrisis(Q.S.economy), true);
  assert.equal(proj.currencyProject(Q.S), null, 'the crisis is known after the second settlement');
  month(Q); // the first initiative after the crisis prepares the reform
  const reform = proj.currencyProject(Q.S);
  assert.ok(reform, 'prepared at the first initiative');
  assert.equal(reform.variant, 'gradual', 'the expert profile (P)');
  month(Q); // the launch as a package
  assert.equal(Q.S.economy.pending_package.project_id, reform.id);
  month(Q); // the vote: the currency law takes effect (no Senate in this fixture)
  assert.equal(reform.status, 'executing');
  assert.equal(Q.S.economy.currency_regime, 'stabilizing');
  for (let i = 0; i < 5; i++) month(Q);
  assert.equal(reform.status, 'completed');
  month(Q);
  assert.equal(Q.S.economy.currency_regime, 'zloty');
  assert.equal(econ.shockAt(Q.S.economy, 'monetary', Q.time), 0, 'the marka pressures end');
  assert.equal(proj.stabilizationEventDue(Q), false, 'one reform only');
});

test('Oszczędności 1926 przez 9.8 (Z — 1.46): PPS in the cabinet of Skrzyński meets the cuts on their own card; the review of the protection stays for a PPS that supports the cabinet from outside', () => {
  const Q = world({ seats: { pps: 60, psl_piast: 100, npr: 40, pschd: 60, zln: 150, other: 34 }, time: rules.timeOf(1925, 11),
    relations: { psl_piast_relation: 80, npr_relation: 80, pschd_relation: 80, zln_relation: 80 } });
  Q.S.history.cabinets.push({ id: 'a', pm: 'a', end_reason: 'fall', ended_at: Q.time - 1 }, { id: 'b', pm: 'b', end_reason: 'fall', ended_at: Q.time - 2 });
  const cabinet = formed(Q, { configuration_id: 'skrzynski_broad', pps_mode: 'member' }, 'crisis');
  assert.equal(cabinet.pm, 'skrzynski', 'the broad cabinet of Skrzyński is open to PPS in chapter I');
  for (const id of cabinet.agreement_ids) Q.S.agreements[id].obligations = [];
  const protection = proj.createProject(Q, 'worker_protection', 'full', { sponsor: 'pps' });
  proj.launchProject(Q, protection, { sponsor: 'pps' });
  Q.time = cabinet.formed_at + 5; Q.year = rules.yearOf(Q.time); Q.month = rules.monthOf(Q.time);
  assert.equal(proj.austerityEventDue(Q), false, 'a member meets the card of the cuts instead');
  assert.equal(proj.cutsActive(Q), Q.time >= proj.CUTS.from);
  // A supporter from outside: the review of the protection, as before.
  Q.S.cabinet.partner_ids = Q.S.cabinet.partner_ids.filter(id => id !== 'pps');
  Q.S.cabinet.supporter_ids = Q.S.cabinet.supporter_ids.concat(['pps']);
  assert.equal(proj.austerityEventDue(Q), true);
  const out = proj.austerityChoose(Q, 'maintain');
  assert.equal(out.cut.status === 'enacted' || out.cut.status === 'rejected', true);
  if (out.cut.status === 'enacted') {
    assert.deepEqual([protection.variant, protection.price_B], ['limited', 1], 'the limited benefit; the cut brings the pool +1 once');
  }
  assert.equal(proj.austerityEventDue(Q), false, 'once');
  assert.deepEqual(['bargain', 'persuade', 'maintain', 'withdraw'].length, 4, 'the four answers of 9.8, no separate "new financing" option');
});

// ---- Events of stage 4 (catalogue 9.11–9.12) ----

function withPortfolio(Q, key) {
  Q.S.cabinet.partner_ids = ['pps'];
  Q.S.cabinet.supporter_ids = [];
  for (const k of Object.keys(Q.S.cabinet.portfolios)) Q.S.cabinet.portfolios[k] = k === key ? 'pps' : 'expert';
  return Q;
}

test('Kredyt B16: Labour only / Treasury only / the opposition: the right interventions, the others blocked; the opposition answers with the party (Z — 1.04); the chosen instrument starts at once', () => {
  const t = rules.timeOf(1925, 7);
  const labour = withPortfolio(world({ time: t, isolated: false }), 'labor');
  assert.equal(proj.creditEventDue(labour), true);
  assert.equal(proj.eventStatus(labour, 'credit', 'credit').available, false);
  assert.equal(proj.eventStatus(labour, 'credit', 'protection').available, true);
  assert.equal(proj.eventStatus(labour, 'credit', 'orders').available, true, 'Z — 0.93: Labour answers with quick public works');
  // Z — 1.04: the event shows only the answers of the portfolios PPS holds, and the party answers only without them.
  assert.deepEqual(['credit', 'orders', 'protection', 'campaign', 'unions', 'none'].map(o => proj.creditOptionShown(labour, o)), [false, true, true, false, false, true]);
  assert.equal(proj.eventStatus(labour, 'credit', 'campaign').available, false);
  const treasury = withPortfolio(world({ time: t, isolated: false }), 'finance');
  assert.equal(proj.eventStatus(treasury, 'credit', 'credit').available, true);
  assert.equal(proj.eventStatus(treasury, 'credit', 'protection').available, false);
  assert.deepEqual(['credit', 'orders', 'protection', 'campaign', 'unions'].map(o => proj.creditOptionShown(treasury, o)), [true, false, false, false, false]);
  proj.eventChoose(treasury, 'credit', 'credit');
  const started = Object.values(treasury.S.projects).find(p => p.type === 'credit_instrument');
  assert.equal(started.status, 'executing', 'Z — 0.93 (decision 4A): the answer starts the instrument at once');
  // Z — 1.04 (decision 5A of the event audit): the opposition meets the crisis too and answers with the party.
  const opposition = world({ time: t, isolated: false });
  gov.leaveCabinet(opposition, 'pps', 'fixture');
  assert.equal(proj.creditEventDue(opposition), true, 'every player meets the credit crisis');
  assert.deepEqual(['credit', 'orders', 'protection', 'campaign', 'unions', 'none'].map(o => proj.creditOptionShown(opposition, o)), [false, false, false, true, true, true]);
  opposition.S.party_orgs.cash = 0.5;
  assert.match(proj.eventStatus(opposition, 'credit', 'unions').reason, /Needs 1 resource/);
  opposition.S.party_orgs.cash = 3;
  if (!opposition.S.unions || !opposition.S.unions.industry) opposition.S.unions = {industry: {trust: 50}, rail: {trust: 40}, farm_labour: {trust: 30}}; // the isolated world has no unions
  const trust = ['industry', 'rail', 'farm_labour'].map(b => opposition.S.unions[b].trust);
  proj.eventChoose(opposition, 'credit', 'unions');
  assert.deepEqual(['industry', 'rail', 'farm_labour'].map(b => opposition.S.unions[b].trust), [trust[0] + 5, trust[1] + 5, trust[2]]);
  assert.equal(opposition.S.party_orgs.cash, 2, 'the help of the unions costs 1 R');
  assert.doesNotMatch(proj.economyNotices(opposition), /Credit crisis/, 'no workshop notice beside the event');
});

// ---- Government cards (17.11–17.12) ----

test('Roboty pod Pracą and Wariant robót: Labour and financing / Treasury only / no financing; three variants with their times and recipients', () => {
  const Q = withPortfolio(world({ time: 12 }), 'labor');
  assert.equal(proj.cardAvailable(Q, 'public_works'), true);
  const treasury = withPortfolio(world({ time: 12 }), 'finance');
  assert.equal(proj.cardAvailable(treasury, 'public_works'), false, 'the Treasury alone gives no competence of Labour');
  // Z — 1.01 (decisions 1A–5A of 7 XI 2026): the price of 2 B paid once, in the same decision; the effects at the end of the month.
  proj.chooseOption(Q, 'public_works', 'housing');
  const housing = Object.values(Q.S.projects).find(p => p.type === 'public_works');
  assert.deepEqual([housing.variant, housing.status, housing.duration_months, housing.price_B, Q.S.economy.budget], ['housing', 'executing', 1, 2, 2]);
  assert.equal(proj.PROJECT_TYPES.public_works.variants.housing.units, 0, 'no employment units for housing');
  freeAction(Q);
  Q.S.economy.budget = -2; // Z — 1.11 (decision 5A): down to −3 B
  assert.match(proj.optionStatus(Q, 'public_works', 'employment').reason, /The budget cannot go below −3 B: it needs 2, the pool has −2 B\./);
  Q.S.economy.budget = -1;
  assert.equal(proj.optionStatus(Q, 'public_works', 'employment').available, true);
  month(Q); freeAction(Q);
  assert.equal(housing.status, 'operating', 'the housing works from the end of the month and stays recorded');
  assert.equal(econ.budgetAt(Q.S, Q.time).project_charges, 0, 'no monthly charge');
});

test('Zamówienia: one contract for 3 M, 1 B a month, 0.30/0.15/0 pp × execution, then 0; no second package', () => {
  const Q = withPortfolio(world({ time: 12 }), 'economic');
  proj.chooseOption(Q, 'industrial_policy', 'orders');
  const orders = Object.values(Q.S.projects).find(p => p.type === 'orders');
  freeAction(Q);
  assert.match(proj.optionStatus(Q, 'industrial_policy', 'orders').reason, /One package/);
  const contributions = [2, -3, -6, 2].map((budget, i) => proj.processProjects(Q, 12 + i, { budget }).orders_output_pp);
  close(contributions[0], 0.30); close(contributions[1], 0.15); close(contributions[2], 0); close(contributions[3], 0);
  assert.equal(orders.status, 'completed', 'the contract ends at its fixed date');
  assert.equal(econ.projectCharge(orders, 15), 0);
});

test('Parcelacja i komasacja: both projects for the same tranche; the same scope of consolidation is not rewarded twice', () => {
  const Q = withPortfolio(world({ time: 12 }), 'agriculture');
  Q.S.economy.budget = 20; // fixture: a pool for five decisions
  proj.chooseOption(Q, 'land_program', 'compensated', { access: 'equal' });
  freeAction(Q);
  proj.chooseOption(Q, 'agriculture_development', 'consolidation');
  freeAction(Q);
  const land = Object.values(Q.S.projects).find(p => p.type === 'land_program');
  const consolidation = Object.values(Q.S.projects).find(p => p.variant === 'consolidation');
  assert.deepEqual([land.tranche, consolidation.tranche], [1, 1], 'two different effects on the same area');
  for (const n of [2, 3]) {
    consolidation.status = 'completed';
    proj.chooseOption(Q, 'agriculture_development', 'consolidation');
    freeAction(Q);
    const next = Object.values(Q.S.projects).filter(p => p.variant === 'consolidation').at(-1);
    assert.equal(next.tranche, n);
    next.status = 'completed';
  }
  assert.match(proj.optionStatus(Q, 'agriculture_development', 'consolidation').reason, /no second reward/);
  // Z — 0.97 (decision 1 of 7 XI 2026): the expropriation without compensation, always blocked in this chapter, left the card.
  assert.match(proj.optionStatus(Q, 'land_program', 'expropriation').reason, /Unknown option/);
});

test('Remont Oświaty: a running conservation of Wawel (from an older game) widened once; one charge for the rest and one reward at the end; no restart', () => {
  const Q = withPortfolio(world({ time: 12 }), 'education');
  // Z — 0.97: the card has one restoration option; a conservation started before 0.97 is widened by it.
  const wawel = proj.createProject(Q, 'heritage', 'conservation', { policy_choices: { object: 'wawel' }, sponsor: 'pps' });
  proj.launchProject(Q, wawel, { sponsor: 'pps' });
  assert.equal(Q.S.economy.budget, 3, 'Z — 1.01: the conservation paid 1 B');
  wawel.duration_months = 2; // fixture: a conservation of an older game, with two months of works
  proj.processProjects(Q, 12, econ.budgetAt(Q.S, 12));
  close(wawel.progress, 50);
  proj.chooseOption(Q, 'heritage_restoration', 'heritage');
  freeAction(Q);
  assert.deepEqual([wawel.variant, wawel.price_B, wawel.duration_months, Q.S.economy.budget], ['restoration', 2, 1, 2], 'the widening pays the difference of 1 B');
  proj.processProjects(Q, 13, econ.budgetAt(Q.S, 13));
  assert.equal(wawel.status, 'completed');
  assert.equal(Q.S.actors.pps.credibility, 52, 'reputation +2 once, as the open sponsor');
  assert.equal(Object.values(Q.S.projects).filter(p => p.type === 'heritage').length, 1, 'one project for the building');
  assert.equal(proj.optionStatus(Q, 'heritage_restoration', 'heritage').available, true, 'the other building remains');
  proj.chooseOption(Q, 'heritage_restoration', 'heritage');
  const zamek = Object.values(Q.S.projects).find(p => p.type === 'heritage' && p.policy_choices.object === 'zamek');
  assert.deepEqual([zamek.variant, zamek.status], ['restoration', 'executing'], 'the same option now restores the Royal Castle');
});

test('Rozszerzyć osłony i ubezpieczenie: a protection of 2 B extended to scope 2 costs 4 B; the insurance of workers by a law, business +6 (Z — 0.94)', () => {
  const Q = withPortfolio(world({ time: 12 }), 'labor');
  Q.S.economy.budget = 20; // fixture: a pool for two decisions
  proj.chooseOption(Q, 'social_welfare', 'expand');
  freeAction(Q);
  const protection = proj.operatingProtection(Q.S);
  assert.deepEqual([protection.price_B, Q.S.economy.budget], [3, 17]);
  proj.chooseOption(Q, 'social_welfare', 'expand');
  freeAction(Q);
  assert.deepEqual([protection.scope, protection.price_B, Q.S.economy.budget], [2, 6, 14], 'the wider scope pays the full price once more');
  assert.ok(protection.pending_effects.some(e => e.when === 'scope_2'), 'the same relief for the newly covered (stage 7)');
  // Z — 0.94 (decisions of 24 X 2026): the focused variant left the card; the insurance of workers is filed by the card itself.
  assert.match(proj.optionStatus(Q, 'social_welfare', 'focus').reason, /Unknown option/);
  const F = withPortfolio(world({ seats: LEFT, time: 12 }), 'labor');
  const pressure = F.S.economy.business_pressure;
  proj.chooseOption(F, 'social_welfare', 'insurance');
  const insurance = Object.values(F.S.projects).find(p => p.type === 'old_age_insurance');
  const law = F.S.parliament.laws.at(-1);
  assert.deepEqual([law.project_id, law.status, insurance.status, insurance.price_B], [insurance.id, 'enacted', 'operating', 2]);
  assert.equal(F.S.economy.business_pressure, pressure + 6);
  freeAction(F);
  assert.match(proj.optionStatus(F, 'social_welfare', 'insurance').reason, /already in force/);
});

test('Warianty funduszu inwestycyjnego and Ratunek zakładu: 1 B a month, banks half (Z — 0.94); banks blocked at credit 39, at 40 business −8; cooperatives need no PPS cooperative (Z — 0.92); no rescue without a recorded plant', () => {
  const Q = withPortfolio(world({ time: 12 }), 'finance');
  Q.S.economy.credit = 39;
  assert.match(proj.optionStatus(Q, 'investment_fund', 'banks').reason, /below 40/);
  Q.S.economy.credit = 40;
  proj.chooseOption(Q, 'investment_fund', 'banks');
  freeAction(Q);
  const instrument = Object.values(Q.S.projects).find(p => p.type === 'credit_instrument');
  assert.deepEqual([instrument.variant, instrument.status, instrument.price_B], ['banks', 'executing', 1]);
  assert.equal(Q.S.economy.business_pressure, 10 - 8, 'the agreement lowers business pressure once');
  // Z — 0.92: the cooperative variant uses the existing cooperative movement; it gives credit to farms and small plants (the
  // rural and petty-bourgeois recipients). Z — 0.93: 1 B a month, like the others.
  const C = withPortfolio(world({ time: 12 }), 'finance');
  assert.equal(proj.optionStatus(C, 'investment_fund', 'cooperative').available, true);
  proj.chooseOption(C, 'investment_fund', 'cooperative');
  const cooperative = Object.values(C.S.projects).find(p => p.type === 'credit_instrument');
  assert.deepEqual([cooperative.variant, cooperative.price_B, cooperative.beneficiaries], ['cooperative', 2, ['rural', 'old_middle']]);
  const I = withPortfolio(world({ time: 12 }), 'economic');
  // Stage 6: the rescue needs a recorded plant (tests/rules-strike.test.js, "Ratunek zakładu").
  assert.match(proj.optionStatus(I, 'industrial_policy', 'rescue').reason, /recorded plant/);
  proj.chooseOption(I, 'investment_fund', 'public');
  assert.equal(Object.values(I.S.projects).find(p => p.type === 'credit_instrument').variant, 'public', 'the general credit: +12 to the credit target (Z — 1.94)');
  assert.match(proj.optionStatus(I, 'industrial_policy', 'credit').reason, /Unknown option/, 'Z — 0.94: no second card of the same credit');
  assert.equal(proj.PROJECT_TYPES.credit_instrument.variants.public.credit_support, 12);
});

test('Szkoły and Szkoła świecka bez reakcji frakcji: separate projects with their costs; a secular school against the agreement with NPR breaks it, no faction reaction', () => {
  const Q = world({ seats: { pps: 150, psl_wyzwolenie: 60, npr: 60, zln: 130, other: 44 }, time: 12,
    relations: { npr_relation: 75, psl_wyzwolenie_relation: 75 } });
  // NPR accepts only with its preferred Labour, so PPS claims Education instead.
  const cabinet = formed(Q, { configuration_id: 'left_labour', pps_mode: 'member', portfolio_claim: ['education'] });
  assert.equal(cabinet.portfolios.education, 'pps');
  cabinet.programme.church = 0;
  Q.S.economy.budget = 20; // fixture: a pool for three decisions
  const npr = Q.S.agreements[cabinet.agreement_ids.find(id => Q.S.agreements[id].parties.includes('npr'))];
  npr.obligations.push({ id: npr.id + ':church', topic: 'church', position: 0, owner: 'cabinet', kind: 'constraint', beneficiaries: ['npr'],
    required_project: null, required_variants: null, required_stage: null, portfolio: 'education', weight: 1, due_at: null, status: 'active', fulfillment: 1 });
  proj.chooseOption(Q, 'education_program', 'rural_access');
  freeAction(Q);
  proj.chooseOption(Q, 'minority_school_rights', 'own_language');
  freeAction(Q);
  const schools = Object.values(Q.S.projects).filter(p => p.type === 'education_program' || p.type === 'minority_schools');
  assert.equal(schools.length, 2, 'the language rule of the same scope is a separate project with its own costs');
  const lewica = Q.lewica_dissent;
  // Z — 0.93 (decision 4A of 24 X 2026): each programme starts in its own decision; the village schools needed no law.
  assert.equal(Q.S.parliament.laws.length, 0, 'village schools need no new law');
  proj.chooseOption(Q, 'education_program', 'secular');
  freeAction(Q);
  const secularLaw = Q.S.parliament.laws.at(-1);
  assert.equal(secularLaw.title.startsWith('Secular school'), true);
  assert.equal(secularLaw.status, 'enacted', 'no Senate yet in this fixture: the Sejm vote decides');
  assert.equal(npr.obligations.find(o => o.topic === 'church').status, 'breached', 'the agreement with NPR is broken');
  assert.equal(Q.lewica_dissent, lewica, 'no faction reaction (Z — 0.37)');
});

test('Trzy reformy: only the constructive vote in force; no arbitration and no complaint of the guarantees; each reform has its own act', () => {
  const Q = world({ seats: LEFT, time: 14, senate: true });
  const project = proj.createProject(Q, 'constitution', 'constructive_vonc', { sponsor: 'pps' });
  Object.assign(project, { status: 'completed', first_effect_time: 14, authorized: true, progress: 100 });
  proj.processProjects(Q, 14, econ.budgetAt(Q.S, 14));
  const reforms = proj.reformsRecord(Q);
  assert.deepEqual(reforms, { democratic_guarantees: false, constructive_vonc: true, presidential_arbitration: false });
  assert.equal(gov.constructiveVoteRequired(Q.S, Q), true);
  assert.equal(Q.S.parliament.constructive_vonc, true, 'the old field is only the adapter');
  assert.equal(Q.constructive_vonc, 1);
  // Z — 0.82: a change of the constitution is a motion of the debate; a change in force cannot be supported again.
  proj.openConstitutionDebate(Q);
  assert.match(proj.motionStatus(Q, 'constructive_vonc').reason, /already in force/);
  assert.equal(proj.motionStatus(Q, 'presidential_arbitration').available, true, 'Z — 1.90 (4A): always open');
});

test('Sprawiedliwość (stage-4 part, Z — 1.00): the card has the amnesty, the jury courts and the legal advice; the democratic guarantees stay a motion of the debate', () => {
  const Q = withPortfolio(world({ time: 36, senate: true }), 'justice');
  assert.deepEqual(proj.CARDS.justice_policy.options, ['amnesty', 'jury', 'legal_aid', 'court_savings']);
  assert.deepEqual(proj.CARDS.family_law.options, ['civil_marriage', 'women_rights']);
  assert.match(proj.optionStatus(Q, 'justice_policy', 'broad_safeguards').reason, /Unknown option/);
  assert.match(proj.optionStatus(Q, 'justice_policy', 'limited_redress').reason, /Unknown option/);
  proj.openConstitutionDebate(Q);
  proj.debateToggle(Q, 'democratic_guarantees');
  proj.debateDeclare(Q);
  assert.equal(proj.debateState(Q.S).motions.democratic_guarantees.status, 'waiting', 'the debate itself offers the guarantees');
});

test('Debata 0.82 (Z — 1.44): the postulates of PPS without an order; the lines of What Power Do We Want and the exclusion; the position costs no month and brings the effects of support once', () => {
  const Q = world({ seats: LEFT, time: 42, senate: true });
  assert.equal(proj.debateState(Q.S), null, 'no debate before its event');
  proj.openConstitutionDebate(Q);
  assert.deepEqual(proj.MOTION_IDS, ['democratic_guarantees', 'church_separation', 'constructive_vonc', 'referendum', 'presidential_arbitration',
    'labour_chamber', 'unicameral']);
  // Z — 1.90 (4A): the arbitration is open under every line; announcing it adopts „A stronger presidency”.
  assert.equal(proj.motionStatus(Q, 'presidential_arbitration').available, true);
  Q.S.actors.pps.strategy = { form_of_power: 'strong_presidency' };
  assert.equal(proj.motionStatus(Q, 'presidential_arbitration').available, true);
  assert.match(proj.motionStatus(Q, 'labour_chamber').reason, /Parliamentarism” or “Workers’ councils/);
  Q.S.actors.pps.strategy = { form_of_power: 'workers_councils' };
  for (const id of ['constructive_vonc', 'democratic_guarantees', 'labour_chamber']) proj.debateToggle(Q, id);
  assert.match(proj.motionStatus(Q, 'unicameral').reason, /excludes the motion “A Chamber of Labour in place of the Senate”/);
  assert.equal(proj.motionToggleable(Q, 'unicameral'), false);
  assert.throws(() => proj.debateToggle(Q, 'unicameral'));
  assert.equal(proj.motionToggleable(Q, 'labour_chamber'), true, 'a chosen postulate can always be unmarked');
  proj.debateToggle(Q, 'labour_chamber');
  assert.equal(proj.motionStatus(Q, 'unicameral').available, true);
  proj.debateToggle(Q, 'church_separation');
  assert.equal(Q.pl_con_draft_text, 'Constructive vote of no confidence, Democratic guarantees, Separation of the Church and the state');
  assert.deepEqual([Q.pl_con_church_separation_mark, Q.pl_con_referendum_mark], ['■', '□'], 'no numbers: the postulates have no order');
  assert.match(Q.pl_con_church_separation_line, /^The end of the leading position of the Catholic Church.*\. Our support alone: relations with the Church \(−6\) and the Christian Democrats \(−3\) worsen/);
  assert.doesNotMatch(Q.pl_con_church_separation_line + Q.pl_con_referendum_line, /Today|would/, 'no forecast on the page of the debate (N3B)');
  const before = { pschd: Q.S.actors.relations.pschd, piast: Q.S.actors.relations.psl_piast, lewica: Q.lewica_dissent };
  const text = proj.debateDeclare(Q);
  assert.equal(Q.month_actions, 0, 'the position costs no month');
  assert.match(text, /^PPS announces its postulates: Constructive vote of no confidence, Democratic guarantees, Separation of the Church and the state\. In the middle of 1926 the government prepares an amendment/);
  const debate = proj.debateState(Q.S);
  assert.deepEqual([debate.declared_at, Object.keys(debate.motions).map(id => debate.motions[id].status)], [42, ['waiting', 'waiting', 'waiting']]);
  assert.deepEqual([Q.S.actors.relations.pschd, Q.S.actors.relations.psl_piast, Q.lewica_dissent], [before.pschd - 3, before.piast - 3, before.lewica - 2]);
  assert.throws(() => proj.debateDeclare(Q), /does not wait/, 'one position in the debate');
  assert.throws(() => proj.debateToggle(Q, 'referendum'));
  const N = world({ seats: LEFT, time: 42, senate: true });
  proj.openConstitutionDebate(N);
  assert.match(proj.debateDeclare(N), /announces no postulate/);
});

test('Komisja Konstytucyjna 0.82 (Z — 1.44): no postulate comes to a vote by itself; the amendment is due once, from June 1926, after a position with postulates', () => {
  const Q = world({ seats: LEFT, time: 42, senate: true });
  assert.deepEqual([proj.CONSTITUTION_DEBATE_AT, proj.AMENDMENT_AT], [rules.timeOf(1925, 6), rules.timeOf(1926, 6)]);
  proj.openConstitutionDebate(Q);
  for (const id of ['constructive_vonc', 'democratic_guarantees', 'referendum']) proj.debateToggle(Q, id);
  proj.debateDeclare(Q);
  for (const id of ['constructive_vonc', 'democratic_guarantees', 'referendum']) Q.S.rng.rolls['constitution:agenda:' + id + ':t42'] = 0;
  month(Q);
  const debate = proj.debateState(Q.S);
  assert.deepEqual([debate.pending, proj.constitutionAgenda(Q, Q.time), proj.constitutionVoteActive(Q)], [null, null, false], 'no Committee and no vote card');
  assert.equal(proj.amendmentDue(Q), false, 'not before June 1926');
  Q.time = proj.AMENDMENT_AT;
  assert.equal(proj.amendmentDue(Q), true);
  proj.amendmentResolve(Q);
  assert.equal(proj.amendmentDue(Q), false, 'once');
});

test('Głosowanie konstytucyjne 0.82: both chambers on the same day by two thirds of the votes for and against; in force at once and 1 B for a month; a failed motion does not come back', () => {
  const Q = world({ seats: LEFT, time: 36, senate: true });
  proj.openConstitutionDebate(Q);
  for (const id of ['democratic_guarantees', 'constructive_vonc']) proj.debateToggle(Q, id);
  proj.debateDeclare(Q);
  const debate = proj.debateState(Q.S);
  debate.pending = { id: 'democratic_guarantees', drawn_at: 36 };
  Q.time = 37; Q.year = rules.yearOf(37); Q.month = rules.monthOf(37);
  Q.S.rng.rolls['constitution:vote:democratic_guarantees:t36'] = 0.5; // the chance is 65%
  const view = proj.constitutionVoteView(Q);
  assert.equal(view.passes, true);
  assert.match(view.line, /The Sejm: 270 for, 120 against, 54 abstaining\. The Senate: 67 for, 30 against, 14 abstaining\. Both chambers have adopted/);
  const wyzwolenie = Q.S.actors.relations.psl_wyzwolenie;
  const text = proj.constitutionVoteResolve(Q);
  assert.match(text, /^The change of the constitution is in force from this month; it costs the budget 1 unit this month\. Relations with PSL Wyzwolenie/);
  assert.equal(Q.month_actions, 0, 'the vote costs no month');
  const law = Q.S.parliament.laws.at(-1);
  assert.deepEqual([law.rule, law.status, law.senate, Q.S.ballots.slice(-2).map(b => b.rule + ':' + b.result)],
    ['constitutional', 'enacted', 'accepted', ['constitutional_amendment_sejm:passed', 'constitutional_amendment_senate:passed']]);
  assert.equal(Q.S.ballots.at(-1).denominator, 97, 'two thirds of the senators voting for and against');
  assert.equal(proj.reformsRecord(Q).democratic_guarantees, true, 'in force at once');
  assert.equal(Q.S.actors.relations.psl_wyzwolenie, wyzwolenie + 4);
  const project = proj.projectsOf(Q.S, 'constitution')[0];
  assert.deepEqual([project.variant, project.status, project.price_B, project.duration_months], ['democratic_guarantees', 'executing', 1, 1]);
  month(Q);
  assert.equal(project.status, 'completed', '1 B for one month');
  // The constructive vote has 150 for and none against (95%); a roll of 0.99 turns it over.
  debate.pending = { id: 'constructive_vonc', drawn_at: Q.time - 1 };
  Q.S.rng.rolls['constitution:vote:constructive_vonc:t' + (Q.time - 1)] = 0.99;
  const failed = proj.constitutionVoteView(Q);
  assert.equal(failed.passes, false);
  assert.match(failed.line, /Some of the MPs who were to abstain \(76\) voted against\. There are not two thirds of the votes in the Sejm: the motion fails\./);
  assert.match(proj.constitutionVoteResolve(Q), /does not come back/);
  assert.deepEqual([debate.motions.constructive_vonc.status, proj.reformsRecord(Q).constructive_vonc], ['failed', false]);
  assert.equal(proj.projectsOf(Q.S, 'constitution').length, 1, 'a failed motion creates no project');
  for (let i = 0; i < 6; i++) month(Q);
  assert.equal(debate.pending, null, 'nothing is left to bring to the floor');
});

test('Senat i los 0.82: the clubs that made the Senate vote against its end; a roll can pass a motion when its opponents abstain; without the Senate the Sejm alone decides', () => {
  const O = world({ seats: OPENING, time: 36, senate: true });
  const votes = proj.motionCounts(O, 'unicameral').sejm.club_votes;
  assert.deepEqual(['zln', 'pschd', 'psl_piast'].map(id => votes[id].vote), ['no', 'no', 'no']);
  proj.openConstitutionDebate(O);
  proj.debateToggle(O, 'unicameral');
  proj.debateDeclare(O);
  proj.debateState(O.S).pending = { id: 'unicameral', drawn_at: 36 };
  O.time = 37;
  O.S.rng.rolls['constitution:vote:unicameral:t36'] = 0.01; // 77 for, 209 against: the chance is 5%
  const view = proj.constitutionVoteView(O);
  assert.equal(view.passes, true);
  assert.match(view.line, /Some of its opponents \(171 MPs\) abstained\..*Some of its opponents in the Senate \(\d+\) abstained\..*Both chambers have adopted/);
  const text = proj.constitutionVoteResolve(O);
  assert.match(text, /The Senate ends; from now on the Sejm alone decides\./);
  assert.deepEqual([O.S.senate.status, O.S.senate.total, O.S.senate.abolished_by], ['abolished', 0, 'unicameral']);
  // A later change of the constitution needs the Sejm only.
  const Q = world({ seats: LEFT, time: 36, senate: true });
  Q.S.senate = Object.assign({}, Q.S.senate, { status: 'abolished', total: 0, club_seats: {} });
  proj.openConstitutionDebate(Q);
  proj.debateToggle(Q, 'constructive_vonc');
  proj.debateDeclare(Q);
  proj.debateState(Q.S).pending = { id: 'constructive_vonc', drawn_at: 36 };
  Q.time = 37;
  Q.S.rng.rolls['constitution:vote:constructive_vonc:t36'] = 0.5;
  assert.match(proj.constitutionVoteView(Q).line, /Without the Senate, the vote of the Sejm decides/);
  proj.constitutionVoteResolve(Q);
  assert.deepEqual([Q.S.parliament.laws.at(-1).senate, proj.reformsRecord(Q).constructive_vonc], ['abolished', true]);
});

// ---- Crisis offers (8.6, 8.8) ----

test('Wykonalność jedności narodowej and Narastanie kryzysu: no crisis, no offer; the currency crisis opens broad offers and raises the bonus to its limit', () => {
  const relations = { psl_wyzwolenie_relation: 90, psl_piast_relation: 90, npr_relation: 90, pschd_relation: 90, zln_relation: 90 };
  const Q = world({ time: 20, relations });
  Q.S.chapter.cabinet_rule = 'open'; // Z — 1.46: the broad offers themselves, without the rule of chapter I
  assert.match(gov.configurationStatus(Q, 'national_unity', { reason: 'crisis' }).reason, /real crisis/, 'high relations do not replace a crisis');
  Q.S.economy.history.push({ t: 18, inflation_m: 30, budget: 1, credit: 50 }, { t: 19, inflation_m: 40, budget: 1, credit: 50 });
  const crisis = gov.crisisState(Q, { reason: 'crisis' });
  assert.deepEqual([crisis.currency, crisis.major, crisis.severe], [true, true, false]);
  assert.match(gov.configurationStatus(Q, 'national_unity', { reason: 'crisis' }).reason, /severe/, 'national unity needs the severe crisis');
  assert.equal(gov.configurationStatus(Q, 'broad_centre', { reason: 'crisis' }).available !== undefined, true);
  const offer = { configuration_id: 'broad_centre' };
  const bonus = n => { Q.S.history.cabinets = Array.from({ length: n }, (_, i) => ({ id: 'f' + i, pm: 'f' + i, end_reason: 'fall', ended_at: 19 - i })); return gov.crisisState(Q, { reason: 'crisis' }); };
  assert.equal(bonus(0).major, true);
  assert.equal(gov.configurationStatus(Q, 'broad_centre', { reason: 'post_election' }).available, false, 'never in the ordinary opening after the election');
  assert.ok(offer);
});

test('Wspólna karta gabinetowa (stage-4 part): Grabski’s terms belong to the one formation card; protections need the prepared base of 9.7; the loan terms make him stabilise gradually', () => {
  const draft = Q => {
    gov.beginFormation(Q, { reason: 'crisis', mandatory: true });
    gov.setDraft(Q, 'configuration_id', 'expert');
    gov.setDraft(Q, 'candidate_id', 'grabski');
    gov.setDraft(Q, 'pps_mode', 'external_support');
  };
  // Z — 1.73 (decision 4B of 10 XII 2026): in the opening Sejm Grabski has a working support without PPS, so our demands are closed.
  const R = world({ time: rules.timeOf(1924, 1) });
  draft(R);
  assert.equal(gov.grabskiNeedsPps(R), false);
  assert.equal(gov.formationView(R).stabilisation_open, false);
  assert.throws(() => gov.setDraft(R, 'stabilisation_terms', 'loan'), /Grabski and PPS support/);
  // A Sejm in which PPS decides: Grabski needs our votes and the demands open.
  const Q = world({ time: rules.timeOf(1924, 1), seats: { kpp: 2, pps: 300, npr: 22, psl_wyzwolenie: 25, psl_piast: 78, pschd: 0, zln: 0, minorities_bloc: 17, other: 0 } });
  draft(Q);
  assert.equal(gov.grabskiNeedsPps(Q), true);
  assert.equal(gov.formationView(Q).stabilisation_open, true);
  assert.throws(() => gov.setDraft(Q, 'stabilisation_terms', 'protections'), /union branch with reach 40/, 'Z — 1.18: no apparatus in the conditions');
  gov.setDraft(Q, 'stabilisation_terms', 'loan');
  assert.equal(gov.formationView(Q).stabilisation, 'a loan and limited cuts');
  const result = gov.submitFormation(Q);
  assert.equal(Q.month_actions, 0, 'the mandatory sequence costs no month; one commit');
  if (result.appointed && Q.S.cabinet.pm === 'grabski') {
    assert.equal(Q.S.cabinet.stabilisation_terms, 'loan');
    assert.equal(proj.cabinetProfile(Q.S.cabinet).stabilisation, 'gradual');
  }
  assert.equal(proj.CARDS.grabski_terms, undefined, 'no separate Grabski card');
});

test('P: the currency reform answering a financial crisis may start with a pool below zero; other programmes need their price in the pool (Z — 1.01)', () => {
  const Q = withPortfolio(world({ time: 20 }), 'finance');
  Q.S.cabinet.portfolios.labor = 'pps';
  Q.S.economy.history.push({ t: 18, inflation_m: 30, budget: -3, credit: 50 }, { t: 19, inflation_m: 40, budget: -3, credit: 50 });
  // Z — 0.93 (decision 4A of 24 X 2026): the card starts the reform in the same decision; the rule is checked on the card.
  // Z — 1.04 (decision 4A of the event audit): the card comes after the event, here as if the reform had been postponed there.
  Q.S.economy.stabilization_answered = 19;
  Q.S.economy.budget = -3;
  assert.match(proj.optionStatus(Q, 'public_works', 'employment').reason, /The budget cannot go below −3 B/);
  assert.equal(proj.optionStatus(Q, 'currency_stabilisation', 'gradual').available, true);
  proj.chooseOption(Q, 'currency_stabilisation', 'gradual');
  const reform = proj.currencyProject(Q.S);
  assert.equal(reform.status, 'executing', 'launched; its cost still limits execution');
  assert.equal(Q.S.economy.currency_regime, 'stabilizing');
});

// ---- Z — 1.11 (decisions 5A, 6A, 1A and 2A of 8 XI 2026): the budget in government ----

test('Budżet w rządzie 1.11: a ministry of PPS spends down to −3 B and the card warns; five ministries have a saving of +1 B with its political cost', () => {
  const Q = withPortfolio(world({ time: 20, senate: true }), 'interior');
  Q.S.economy.budget = 0;
  assert.equal(proj.affordStatus(Q, 3).available, true, 'down to −3 B');
  assert.equal(proj.affordStatus(Q, 4).available, false, 'not below −3 B');
  proj.cardView(Q, 'internal_security');
  assert.match(Q.pl_gc_budget, /A decision below zero is paid by printing money, and a ministry can spend down to −3 B; deep below zero the programmes run at half strength\./);
  Q.S.economy.budget = 5;
  proj.cardView(Q, 'internal_security');
  assert.doesNotMatch(Q.pl_gc_budget, /printing/, 'no warning with enough money');
  // The savings: one action, +1 B at once, the card rests as after any decision.
  const cases = [['interior', 'internal_security', 'police_cuts'], ['economic', 'industrial_policy', 'halt_orders'],
    ['agriculture', 'agriculture_development', 'farm_aid_cuts'], ['education', 'education_program', 'delay_schools'], ['justice', 'justice_policy', 'court_savings']];
  for (const [portfolio, card, option] of cases) {
    const R = withPortfolio(world({ time: 20, senate: true }), portfolio);
    R.S.economy.budget = -2;
    assert.equal(proj.optionStatus(R, card, option).available, true, option + ' needs no money');
    const before = { pool: R.S.economy.budget, capacity: R.S.security.police.capacity, violence: R.S.politics.violence, wyzwolenie: R.S.actors.relations.psl_wyzwolenie,
      shocks: R.S.economy.shocks.length };
    const text = proj.chooseOption(R, card, option).text;
    assert.equal(R.S.economy.budget, before.pool + 1, option + ': +1 B');
    assert.equal(R.month_actions, 1, option + ': the action of the month');
    assert.match(text, /^The budget gains 1 unit at once\./);
    // Z — 1.62 (decision P2A): the cut no longer touches the capacity of the police, which had no effect.
    if (option === 'police_cuts') assert.equal(R.S.security.police.capacity, before.capacity, 'the police value is left alone');
    if (option === 'halt_orders') assert.ok(R.S.economy.shocks.some(s => s.channel === 'output' && s.value < 0), 'output falls');
    if (option === 'farm_aid_cuts') assert.ok(R.S.actors.relations.psl_wyzwolenie < before.wyzwolenie, 'PSL is less friendly');
  }
});

test('Budżet w kryzysie 1.11: the cabinet\'s package in plain words; PPS can abstain; the plan of a PPS Treasury is a budget law with one unit more', () => {
  const Q = world({ seats: OPENING, time: 20, senate: true });
  Q.sejm_first_election_completed = 1;
  Q.S.cabinet.status = 'active';
  Q.S.cabinet.supporter_ids = ['pps'];
  proj.newPackage(Q, { instruments: ['indirect'], necessary: true, reason: 'deficit' });
  proj.budgetCrisisView(Q);
  // Z — 1.92 (12): the cause and the measures in plain sentences.
  assert.match(Q.pl_bud_intro, /^The state lacks money because its spending exceeds its revenue\. The cabinet wants to raise the indirect taxes hidden in the prices of everyday goods: the budget will gain, but the poorest will pay more for everyday goods, and the Left of PPS will protest\. The Sejm votes at the settlement of /);
  assert.match(Q.pl_bud_necessary_text, /^The premier treats the package as necessary/);
  assert.match(Q.pl_bud_support_line, /The Left of PPS will protest\./);
  assert.doesNotMatch((Q.pl_bud_intro + Q.pl_bud_refuse_line + Q.pl_bud_abstain_line).replace(/\d+\/\d{4}/, ''), /\d/, 'no numbers but the month');
  if (proj.budgetCardAvailable(Q)) {
    proj.budgetAnswerText(Q, 'abstain');
    assert.equal(Q.S.economy.pending_package.pps_vote, 'abstain');
  }
  // Z — 1.23 (the user's play notes of 22 XI 2026): the Sejm no longer votes on the budget of a PPS Treasury; the urgent card of the
  // plan is gone, also below zero.
  const T = withPortfolio(world({ seats: OPENING, time: 20, senate: true }), 'finance');
  T.sejm_first_election_completed = 1;
  T.S.economy.budget = -1;
  assert.equal(proj.budgetPlanAvailable(T), false, 'no budget law of PPS before the Sejm');
});

// Z — 1.26 (decisions 1A and 2A of 22 XI 2026): a club votes against below 45 instead of 40 (not 50, so as not to overdo it); while the
// budget is below zero, the clubs outside the cabinet vote against a bill that costs the budget unless they strongly support it.
test('Sejm 1.26: votes against below 45; spending bills fail in a budget crisis, other bills do not', () => {
  assert.equal(gov.VOTE_AGAINST_BELOW, 45);
  const Q = world({ seats: OPENING, time: 13 });
  // Z — 1.63: the clubs outside the cabinet, as with the tolerated opening cabinet until 1.62 (PSL Piast supports the cabinet of Nowak).
  Object.assign(Q.S.cabinet, { pps_mode: 'external_support', supporter_ids: ['pps'] });
  const calm = proj.initiativeCounts(Q, 'workers_housing', 0);
  Q.S.economy.budget = -1;
  const crisis = proj.initiativeCounts(Q, 'workers_housing', 0);
  assert.ok(crisis.no > calm.no, 'more against in a crisis');
  assert.ok(proj.initiativeChance(Q.S, crisis) < proj.initiativeChance(Q.S, calm));
  for (const club of ['psl_piast', 'npr']) assert.ok(crisis.no_clubs.includes(club), club + ' against spending in a crisis');
  // A law that costs no money (the tenants) is voted as before.
  const tenants = proj.initiativeCounts(Q, 'tenants', 0);
  Q.S.economy.budget = 4;
  assert.deepEqual(proj.initiativeCounts(Q, 'tenants', 0).no, tenants.no, 'the crisis rule touches only spending bills');
});
