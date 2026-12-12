'use strict';

// Z — 1.59 (decisions of 4 XII 2026): 3A — the bill on the civilian oversight of the army comes in chapter II on the paths L and C without
// an open military case, and not on the path S; the second coup on the path C; the pairs of the new poles of the scales.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

test('1.59 (3A): ustawa o nadzorze nad wojskiem w rozdziale II na ścieżkach L i C bez sporu o wojsko, nie na ścieżce S', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities, S = Q.S;
  const reason = () => PolishProjects.initiativeStatus(Q, 'army_oversight').reason || '';
  // Chapter I: without an open dispute about the army the bill does not come (as before).
  assert.equal(PolishPolitics.openMilitaryCase(S), null);
  assert.match(reason(), /no open dispute about the army/);
  S.chapter.number = 2;
  for (const path of ['L', 'C']) {
    S.chapter_two = { path };
    assert.doesNotMatch(reason(), /army/, path + ': the coup, or Piłsudski waiting, is the dispute about the army');
  }
  S.chapter_two = { path: 'S' };
  assert.match(reason(), /camp of Piłsudski commands the army/);
});

// Z — 1.59 (decision 2): in the coup in the Sejm of chapter II a PPS that defends the government brings the workers of Warsaw beside the
// defenders of the Sejm (×1.3 for the government); Piłsudski then wins about three times in five over the hidden turnouts of the 44 games
// of the path C, against nine in ten without it. Without the defence of PPS (neutral, for Piłsudski, or the counterfactual) nothing changes.
test('1.59 (2): drugi zamach na ścieżce C — obrona PPS wzmacnia rząd, Piłsudski wygrywa około 3 razy na 5', () => {
  const cfg = over => Object.assign({ strength: 157, readiness: 0.8, command: 1, loyalty: { pils: 0.44, legal: 0.347 }, turnout: { pils: 1, legal: 1 },
    stance: 'legal', militia_F: 0, rail_base: 0, settlement: false, offers: [], objective: { pils: true, legal: true }, sejm_defence: PolishSecurity.SEJM_DEFENCE }, over);
  const res = PolishSecurity.resolveCoup(cfg());
  assert.equal(PolishSecurity.SEJM_DEFENCE, 1.3);
  assert.equal(res.outcome, 'legal_victory', 'loyalty 0.44 against 0.347 (1.27) and an equal turnout: the defence of PPS turns it');
  assert.equal(PolishSecurity.resolveCoup(cfg({ no_pps: true })).outcome, 'pils_victory', 'the same draw without PPS: Piłsudski wins');
  assert.equal(PolishSecurity.resolveCoup(cfg({ stance: 'neutral' })).outcome, 'pils_victory', 'a neutral PPS adds nothing');
  assert.equal(PolishSecurity.resolveCoup(cfg({ sejm_defence: 1 })).outcome, 'pils_victory', 'chapter I: no defence of the Sejm');
  // Over the turnouts (0.70–1.30 each) and the loyalties of the 44 games, Piłsudski wins about 3 in 5 with the defence of PPS.
  const loyalties = [[0.44, 0.347], [0.5322, 0.317], [0.478, 0.37], [0.527, 0.332], [0.483, 0.37], [0.39, 0.395]];
  let pils = 0, without = 0, n = 0;
  for (const [p, l] of loyalties) for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
    const c = cfg({ loyalty: { pils: p, legal: l }, turnout: { pils: 0.7 + 0.6 * (i + 0.5) / 20, legal: 0.7 + 0.6 * (j + 0.5) / 20 } });
    n++;
    if (PolishSecurity.resolveCoup(c).outcome === 'pils_victory') pils++;
    if (PolishSecurity.resolveCoup(Object.assign(c, { no_pps: true })).outcome === 'pils_victory') without++;
  }
  assert.ok(pils / n > 0.5 && pils / n < 0.68, 'with the defence: ' + (pils / n).toFixed(2));
  assert.ok(without / n > 0.8, 'without it: ' + (without / n).toFixed(2));
});

test('1.59 (2): strona organizacji w zamachu w Sejmie mówi o robotnikach Warszawy tylko przy obronie rządu', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities, S = Q.S;
  S.chapter.number = 2;
  S.coup.attempt = { id: 'x', rolls: {} };
  S.coup.stance = 'defend_legal';
  PolishSecurity.coupView(Q);
  assert.match(Q.pl_coup_f5_note, /workers of Warsaw/);
  S.coup.stance = 'mediate';
  PolishSecurity.coupView(Q);
  assert.doesNotMatch(Q.pl_coup_f5_note, /Warsaw/);
});

// Z — 1.59 (decision 1A and three more pairs): twelve pairs of the new poles of the scales. Each opens one option on a card that already
// exists (or works by itself on the bills); without both characteristics the option is hidden and cannot be chosen.
const freeMonth = Q => { if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; } Q.month_actions = 0; };
const adopt = (Q, ...ids) => { for (const id of ids) { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); } };
const withPortfolios = (Q, ...portfolios) => {
  const cabinet = Q.S.cabinet;
  if (!cabinet.partner_ids.includes('pps')) cabinet.partner_ids.push('pps');
  for (const key of portfolios) cabinet.portfolios[key] = 'pps';
  return Q;
};
const fresh = () => dendry.startGame().state.qualities;

test('1.59 (1A): opcje par na kartach resortów są ukryte i zamknięte bez obu charakterystyk', () => {
  assert.deepEqual(Object.keys(PolishProjects.PAIR_OPTIONS).sort(), ['land_program.bank_credit', 'land_program.german_estates',
    'military_policy.arms_factories', 'public_works.gdynia', 'social_welfare.state_insurance']);
  for (const [key, poles] of Object.entries(PolishProjects.PAIR_OPTIONS)) {
    const [card, option] = key.split('.');
    const Q = withPortfolios(fresh(), 'labor', 'agriculture', 'reichswehr');
    assert.ok(PolishProjects.CARDS[card].options.includes(option), key);
    assert.equal(PolishProjects.pairOptionShown(Q, card, option), false, key + ': hidden');
    assert.match(PolishProjects.optionStatus(Q, card, option).reason || '', /Only with the characteristics/, key);
    adopt(Q, poles[0]);
    assert.equal(PolishProjects.pairOptionShown(Q, card, option), false, key + ': one pole is not enough');
    adopt(Q, poles[1]);
    assert.equal(PolishProjects.pairOptionShown(Q, card, option), true, key + ': shown with the pair');
    assert.doesNotMatch(PolishProjects.optionStatus(Q, card, option).reason || '', /characteristics/, key);
  }
});

test('1.59 (1A): Gdynia raz, endecja i chadecja bliżej; zakłady zbrojeniowe raz, wojsko bliżej legalnych władz', () => {
  const Q = withPortfolios(fresh(), 'labor', 'reichswehr'), S = Q.S;
  adopt(Q, 'nationalism', 'etatism');
  const [zln, pschd] = [S.actors.relations.zln, S.actors.relations.pschd];
  assert.equal(PolishProjects.optionStatus(Q, 'public_works', 'gdynia').available, true);
  PolishProjects.chooseOption(Q, 'public_works', 'gdynia');
  assert.deepEqual([S.actors.relations.zln, S.actors.relations.pschd], [zln + 4, pschd + 4]);
  assert.match(Q.pl_gc_result, /National Democrats and the Christian Democrats come closer to us \(\+4\)/);
  freeMonth(Q);
  assert.match(PolishProjects.optionStatus(Q, 'public_works', 'gdynia').reason, /already being built/);
  // The pair of etatism and militarism (nationalism stays: it is another scale).
  adopt(Q, 'militarism');
  const army = PolishSecurity.forceOf(S, PolishSecurity.ARMY), legal = army.loyalty_legal;
  S.economy.budget = Math.max(S.economy.budget, 10);
  assert.equal(PolishProjects.optionStatus(Q, 'military_policy', 'arms_factories').available, true);
  PolishProjects.chooseOption(Q, 'military_policy', 'arms_factories');
  assert.ok(army.loyalty_legal > legal, 'the army leans more to the legal authorities');
  freeMonth(Q);
  assert.match(PolishProjects.optionStatus(Q, 'military_policy', 'arms_factories').reason, /already work/);
});

test('1.59 (1A): jedna państwowa instytucja ubezpieczeń zastępuje zwykłe ubezpieczenie; parcelacje par są wariantami reformy rolnej', () => {
  const Q = withPortfolios(fresh(), 'labor', 'agriculture'), S = Q.S;
  adopt(Q, 'etatism', 'reformism');
  assert.equal(PolishProjects.optionStatus(Q, 'social_welfare', 'state_insurance').available, true);
  PolishProjects.chooseOption(Q, 'social_welfare', 'state_insurance');
  const projects = PolishProjects.projectsOf(S, 'old_age_insurance');
  assert.deepEqual(projects.map(p => p.variant), ['pension_state']);
  freeMonth(Q);
  for (const option of ['insurance', 'state_insurance']) assert.equal(PolishProjects.optionStatus(Q, 'social_welfare', option).available, false, option + ': in force');
  // The coalition plan and the stance of the partners treat it as the insurance of workers.
  assert.deepEqual(PolishGovernment.REFORM_STANCES['social_welfare.state_insurance'], { topic: 'fiscal', position: 2 });
  for (const variant of ['bank_credit', 'german_estates']) {
    const v = PolishProjects.PROJECT_TYPES.land_program.variants[variant];
    assert.deepEqual(v.programme, { land: 0 }, variant + ': a parcellation with compensation');
    assert.ok(v.price < PolishProjects.PROJECT_TYPES.land_program.variants.compensated.price, variant + ': cheaper');
  }
});

test('1.59 (1A): pary partyjne — Strzelec, kurs dla pracowników umysłowych, Bund, front z Hromadą, kasy chorych', () => {
  // The Milicja with Związek Strzelecki (nationalism and militarism): one level of training more, once.
  let Q = fresh(), S = Q.S;
  assert.equal(PolishParty.militiaStatus(Q, 'strzelec').available, false);
  adopt(Q, 'nationalism', 'militarism');
  S.party_orgs.cash = 5;
  const [militancy, pils] = [S.militia.militancy, S.actors.relations.pilsudski];
  PolishParty.militiaChoose(Q, 'strzelec');
  assert.ok(S.militia.militancy > militancy);
  assert.equal(S.actors.relations.pilsudski, pils + 3);
  freeMonth(Q);
  assert.equal(PolishParty.pairMilitiaShown(Q, 'strzelec'), false, 'once');
  // The three actions of the party cards: hidden without the pair, 1 resource and the month's action, once.
  for (const [id, poles] of Object.entries(PolishParty.PAIR_ACTIONS).map(([id, a]) => [id, a.poles])) {
    Q = fresh(); S = Q.S;
    S.party_orgs.cash = 5;
    assert.equal(PolishParty.pairActionShown(Q, id), false, id);
    assert.match(PolishParty.pairActionStatus(Q, id).reason, /Only with the characteristics/, id);
    adopt(Q, ...poles);
    assert.equal(PolishParty.pairActionShown(Q, id), true, id);
    assert.equal(PolishParty.pairActionStatus(Q, id).available, true, id);
    PolishParty.pairActionChoose(Q, id);
    assert.equal(S.party_orgs.cash, 4, id + ': 1 resource');
    freeMonth(Q);
    assert.equal(PolishParty.pairActionShown(Q, id), false, id + ': once');
    assert.match(PolishParty.pairActionStatus(Q, id).reason, /Done already/, id);
  }
  // The TUR course for white-collar workers (the party of the towns and reformism) goes to the intelligentsia.
  Q = fresh();
  assert.equal(PolishParty.turCourseShown(Q, 'white_collar'), false);
  adopt(Q, 'urban', 'reformism');
  assert.equal(PolishParty.turCourseShown(Q, 'white_collar'), true);
  assert.equal(PolishParty.courseTarget(Q, 'white_collar'), 'new_middle');
});

test('1.59 (1A): pary bierne przy ustawach — polska większość i ludowcy za ustawami', () => {
  const bill = { sponsor: 'pps', initiative_bill: true, law_id: 'progressive_tax' }, land = { sponsor: 'pps', initiative_bill: true, law_id: 'land_reform' };
  const Q = fresh(), S = Q.S;
  const bonus = (club, b = bill) => PolishProjects.pairStanceBonus(S, club, b);
  assert.equal(bonus('npr'), 0);
  assert.equal(PolishProjects.billPairsLine(S), '');
  adopt(Q, 'nationalism', 'parliamentarism');
  // Z — 1.78: parliamentarism alone adds 6 to every club's view of our bills.
  assert.deepEqual(['psl_piast', 'npr', 'pschd', 'jewish_rep', 'other_minorities_rep'].map(c => bonus(c)), [16, 16, 16, -4, -4]);
  assert.match(PolishProjects.billPairsLine(S), /nationalism and parliamentarism/);
  const P = fresh();
  adopt(P, 'parliamentarism', 'worker_peasant');
  assert.deepEqual(['psl_piast', 'psl_wyzwolenie', 'npr'].map(c => PolishProjects.pairStanceBonus(P.S, c, bill)), [16, 16, 6]);
  assert.equal(PolishProjects.pairStanceBonus(P.S, 'psl_piast', land), 26, 'the land reform most of all');
});

// Z — 1.59 (the user's answer of 4 XII 2026): „Majątki niemieckie” — A with our ministry of agriculture (the card „Reforma rolna”),
// B without it: the third variant of the bill on land reform, in our club's bill or proposed to the partners.
test('1.59: majątki niemieckie — przy naszym Rolnictwie opcja resortu, bez niego trzeci wariant ustawy o reformie rolnej', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    Q.sejm_first_election_completed = 1;
    Q.time = PolishRules.timeOf(1925, 11); Q.year = 1925; Q.month = 11;
    S.party_orgs.cash = 5;
    PolishProjects.billWindows(Q, Q.time - 1);
    assert.equal(PolishProjects.billMode(Q, 'land_reform'), 'club');
    PolishProjects.billCardView(Q, 'land_reform');
    assert.equal(Q.pl_bill_pair_show, 0, 'hidden without the pair');
    assert.equal(PolishProjects.billFileStatus(Q, 'land_reform', 'german_estates').available, false);
    adopt(Q, 'radicalism', 'nationalism');
    PolishProjects.billCardView(Q, 'land_reform');
    assert.equal(Q.pl_bill_pair_show, 1);
    assert.equal(Q.pl_bill_pair_title, 'Wnosimy projekt: najpierw majątki niemieckie');
    assert.match(Q.pl_bill_pair_line, /^Koszt: 1 jednostka środków\. Parcelacja z odszkodowaniem zaczyna się od majątków niemieckich .* Opcja dostępna dzięki radykalizmowi i nacjonalizmowi\.$/);
    // With our ministry of agriculture the bill card waits and the option is on the card of the ministry.
    withPortfolios(Q, 'agriculture');
    assert.equal(PolishProjects.billMode(Q, 'land_reform'), 'ministry');
    assert.equal(PolishProjects.billCardAvailable(Q, 'land_reform'), false);
    assert.equal(PolishProjects.pairOptionShown(Q, 'land_program', 'german_estates'), true);
    // Without it (opposition): the club files the third variant; when the Sejm passes it, the parcellation of the German estates starts.
    S.cabinet.partner_ids = S.cabinet.partner_ids.filter(p => p !== 'pps');
    S.cabinet.portfolios.agriculture = 'expert';
    assert.equal(PolishProjects.billFileStatus(Q, 'land_reform', 'german_estates').available, true);
    const [piast, zln] = [S.actors.relations.psl_piast, S.actors.relations.zln];
    assert.match(PolishProjects.billFile(Q, 'land_reform', 'german_estates'), /„Reforma rolna \(reforma zaczynająca się od majątków niemieckich\)”/);
    const pending = PolishProjects.initiativeState(S).pending;
    assert.equal(pending.index, 2);
    S.rng.rolls['initiative:land_reform:t' + pending.filed_at + ':limited'] = 0;
    freeMonth(Q);
    Q.time += 1;
    const view = PolishProjects.initiativeVoteView(Q);
    assert.deepEqual(view.deals, [], 'no compromise on the bill of a pair');
    PolishProjects.initiativeResolve(Q, view.forced ? 'vote' : 'plain');
    assert.deepEqual(PolishProjects.projectsOf(S, 'land_program').map(p => p.variant), ['german_estates']);
    assert.equal(S.actors.relations.psl_piast, piast + 4);
    assert.equal(S.actors.relations.zln, zln - 5 + 4, 'the filing (−5) and the law (+4)');
    assert.equal(PolishProjects.lawCardRecord(S, 'land_reform').level, 'limited', 'the full reform may still come');
  } finally {
    PolishRules.setLanguage('en');
  }
});
