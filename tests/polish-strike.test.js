const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of the unions and strikes of stage 6 (implementation plan, stage 6; technical reference 14.1–14.5,
// 17.5; card catalogue 5.10, 7.10, 9.7–9.9): the cards are played through the real Dendry engine and a month is
// settled once through post_event.
const { choose } = dendry;
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

function ids(engine) {
  return (engine.getCurrentChoices() || []).map(item => item.id);
}
function choice(engine, id) {
  return (engine.getCurrentChoices() || []).find(item => item.id === id);
}
// Through a mandatory sequence back to the ordinary turn.
function toMain(engine) {
  for (let i = 0; i < 60 && engine.state.sceneId !== 'main'; i++) {
    const all = engine.getCurrentChoices() || [];
    const open = all.filter(c => c.canChoose !== false);
    engine.choose(all.indexOf(open[0]));
  }
  assert.equal(engine.state.sceneId, 'main');
}
// One month spent on organisational work in the party agenda (0 R); `stop` leaves the engine at the first event.
function spendMonth(engine, stop) {
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_agenda');
  choose(engine, 'polish_party_agenda.organize_unions');
  choose(engine, 'root');
  if (!stop) toMain(engine);
}
// Stage 8 (decision 2A) calibrated the opening so that the KPP has 3.2% among the workers; the communist steps of a
// strike need 5% (14.4). These tests of the communist steps use the earlier opening row of the workers as a fixture.
function kppAmongWorkers(Q) {
  const old = { kpp: 11.04, pps: 38.64, npr: 18.4, psl_wyzwolenie: 1.84, psl_piast: 0.92, pschd: 9.2, zln: 7.36, minorities_bloc: 4.6, other: 8 };
  for (const party of Q.parties) Q['workers_' + party] = old[party];
  PolishElectorate.seedCells(Q);
  PolishElectorate.writeClassMirrors(Q);
}

// Z — 0.87 (the user's decisions of 24 X 2026): the card of a dispute describes the case and offers a strike, a threat or not
// taking up the fight; the strike page sets the goal, the communists and the Milicja; the offer of the government comes on an
// urgent card. A wage case is opened by three readings of real wages below 80.
function wageCase(Q) {
  Q.S.economy.real_wage = 75;
  for (const t of [1, 2, 3]) PolishUnions.watchWages(Q, t);
  return PolishUnions.disputeRecord(Q.S);
}
function playDispute(engine) {
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_union_agenda');
}
// The strike page: the goal, then the strike is announced (no communists, no Milicja unless chosen).
function launch(engine, goal, extra) {
  playDispute(engine);
  choose(engine, 'polish_union_agenda.start');
  assert.equal(engine.state.sceneId, 'polish_union_agenda.setup');
  choose(engine, 'polish_union_agenda.g_' + goal);
  for (const id of extra || []) choose(engine, 'polish_union_agenda.' + id);
  choose(engine, 'polish_union_agenda.launch');
  choose(engine, 'root');
}

test('Karta sporu 0.87: a wage case makes the card of a dispute urgent; it describes the case; the strike page sets the goal; the strike costs the month and half a unit a month for each branch', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 50; S.unions[id].readiness = 40; }
  assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'no dispute, no card');
  const rec = wageCase(Q);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: no offer in the month of the strike
  assert.deepEqual([rec.kind, rec.branches, rec.status], ['wage_case', ['industry', 'rail'], 'negotiating']);
  engine.goToScene('main');
  assert.deepEqual([dendry.urgentCards(engine), dendry.urgentDeck(engine, 'polish_union_agenda')], [['polish_union_agenda'], 'main.party']);
  playDispute(engine);
  assert.deepEqual(ids(engine), ['polish_union_agenda.start', 'polish_union_agenda.threaten', 'polish_union_agenda.drop', 'easy_discard']);
  // Z — 1.89 (the user's note of 13 XII 2026): the cause and who decides in two plain sentences.
  assert.match(JSON.stringify(engine.ui.paragraphs), /A wage dispute in industry and on the railways.*Prices rise faster than earnings, so the workers in industry and on the railways demand a rise\. The activists of PPS lead their unions, so it is for us to decide/);
  assert.doesNotMatch(JSON.stringify(engine.ui.paragraphs), /We can call a strike|Real wages/);
  // Z — 1.10 (the user's note of 8 XI 2026): the state of the branches in words, without numbers.
  // Z — 1.71 (decision 9A of 10 XII 2026): one line for each branch.
  // Z — 1.89: a plain sentence for each branch.
  assert.equal(Q.pl_dsp_numbers, 'Industry: organisation medium, readiness to fight medium, trust in PPS medium.<br>' +
    'Railways: organisation medium, readiness to fight medium, trust in PPS medium.');
  choose(engine, 'polish_union_agenda.start');
  // Z — 1.86 (decision 1A): the Milicja is one option to tick.
  assert.deepEqual(ids(engine), ['polish_union_agenda.g_small', 'polish_union_agenda.g_big', 'polish_union_agenda.g_political',
    'polish_union_agenda.p_yes', 'polish_union_agenda.launch', 'polish_union_agenda'], 'no communists in these branches now');
  const title = id => [].concat(choice(engine, id).title).join('');
  assert.equal(title('polish_union_agenda.g_small'), '■ Wages and working conditions');
  choose(engine, 'polish_union_agenda.g_big');
  assert.deepEqual([title('polish_union_agenda.g_small'), title('polish_union_agenda.g_big')],
    ['□ Wages and working conditions', '■ Wages, working conditions and works councils']);
  const cash = S.party_orgs.cash;
  choose(engine, 'polish_union_agenda.launch');
  choose(engine, 'root');
  toMain(engine);
  assert.equal(Q.time, 2, 'the strike costs the month');
  assert.deepEqual([rec.status, rec.demands.map(d => d.kind), rec.threshold], ['active', ['wages', 'councils'], 60]);
  // Z — 1.19 (decision 2B): the dues of the settled month come in.
  assert.ok(Math.abs(S.party_orgs.cash - (cash - 1 + S.party_orgs.last_ledger.dues)) < 1e-9, 'half a unit for each of the two branches');
  assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'the strike is no longer a waiting dispute');
});

test('Związki zawodowe jako zwykła karta (Z — 0.57; 0.87): the card of a dispute is urgent while a case waits; a dispute of a branch with the leadership makes it an ordinary card with the mediation', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  engine.goToScene('main');
  assert.ok(!dendry.urgentCards(engine).includes('polish_union_agenda'));
  // A dispute of the railway branch with the leadership of PPS over a concrete change.
  S.unions.rail.dissent = 12;
  S.unions.rail.dissent_causes.push({ id: 'fixture', amount: 12, status: 'open' });
  assert.deepEqual([PolishUnions.disputeCardAvailable(Q), PolishUnions.disputeUrgent(Q)], [true, false], 'an ordinary card');
  playDispute(engine);
  // Z — 1.65 (decision 2B): the meeting with the activists, or „Do not give way”; the card names the union and the cause.
  assert.deepEqual(ids(engine), ['polish_union_agenda.mediate', 'polish_union_agenda.firm', 'easy_discard']);
  assert.match(JSON.stringify(engine.ui.paragraphs), /The railwaymen’s union holds a grudge against the leadership of PPS for a decision taken over the heads of the union men\./);
  choose(engine, 'polish_union_agenda.mediate');
  choose(engine, 'root');
  toMain(engine);
  assert.deepEqual([Q.time, S.unions.rail.dissent], [2, 4], 'the mediation costs the month (−8)');
});

test('Groźba i rezygnacja 0.87: a refused threat readies the workers and leaves the strike; a threat that works settles at once; not taking up the fight costs trust and the case can return', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  let rec = wageCase(Q);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: the government refuses the threat
  playDispute(engine);
  choose(engine, 'polish_union_agenda.threaten');
  // Z — 1.92 (decision 10A of 13 XII 2026): the card says at once that the government rejects our demands and asks: a strike or not.
  assert.equal(JSON.stringify(engine.ui.paragraphs).includes('The government rejects our demands.'), true);
  assert.deepEqual(ids(engine), ['polish_union_agenda.start_now', 'polish_union_agenda.drop_now']);
  assert.deepEqual([Q.time, S.unions.industry.readiness, rec.status, rec.pps_answered], [1, 40, 'negotiating', true]);
  const trust = S.unions.industry.trust;
  choose(engine, 'polish_union_agenda.drop_now');
  choose(engine, 'root');
  toMain(engine);
  assert.deepEqual([Q.time, rec.status, rec.outcome, S.unions.industry.trust], [2, 'ended', 'dropped', trust - 3], 'the threat was the decision of the month');
  assert.equal(S.strikes.wage_watch.latched, false, 'the case can come back');
  // A threat the government gives way to: a settlement at once and more support among the workers.
  const other = dendry.startJanuaryGame();
  const R = other.state.qualities;
  rec = wageCase(R);
  R.S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01;
  const before = PolishElectorate.aggregate(R.S, c => c.class_id === 'workers', 'pps');
  playDispute(other);
  choose(other, 'polish_union_agenda.threaten');
  assert.match(JSON.stringify(other.ui.paragraphs), /The government gives way to the threat of a strike and accepts our demands: higher wages and better working conditions\. No strike is needed, and the agreement comes into force next month\./);
  assert.deepEqual([rec.status, rec.outcome, rec.settlements.length], ['ended', 'agreement', 1]);
  assert.ok(PolishElectorate.aggregate(R.S, c => c.class_id === 'workers', 'pps') > before, 'a won dispute raises the support of PPS among the workers');
});

test('Oferta rządu 0.87: the offer is an urgent card of the Party deck answered without a month; accepting ends the strike on the agreed terms and the rise comes the next month', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 45; S.unions[id].readiness = 40; }
  const rec = wageCase(Q);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01; // fixture: the government offers in the first round
  launch(engine, 'small');
  toMain(engine);
  assert.equal(rec.status, 'settlement_pending');
  assert.deepEqual([dendry.urgentCards(engine), dendry.urgentDeck(engine, 'polish_strike_offer')], [['polish_strike_offer'], 'main.party']);
  dendry.playCard(engine, 'polish_strike_offer');
  assert.deepEqual(ids(engine), ['polish_strike_offer.accept', 'polish_strike_offer.continue', 'polish_strike_offer.end']);
  assert.match(JSON.stringify(engine.ui.paragraphs), /The government offers wages and working conditions \(all the demands\)/);
  const t = Q.time;
  choose(engine, 'polish_strike_offer.accept');
  choose(engine, 'root');
  toMain(engine);
  assert.deepEqual([Q.time, rec.status, rec.outcome], [t, 'ended', 'agreement'], 'no month for the answer');
  assert.deepEqual([S.unions.industry.trust, S.unions.rail.trust], [55, 55]);
  // Accepted in month t, the wage clause is due at t+1: executed before the economy of that month reads it.
  spendMonth(engine);
  assert.equal(rec.settlements[0].status, 'active', 'not yet in the month of the signature');
  spendMonth(engine);
  assert.equal(rec.settlements[0].status, 'executed');
  assert.ok(Math.abs(S.strikes.inputs.wage_agreement_pp - 2 * (0.6 + 0.2)) < 1e-9);
  assert.deepEqual(PolishRules.validateState(S), []);
  const restored = dendry.saveAndRestore(engine);
  assert.equal(restored.state.qualities.S.strikes.records[rec.id].settlements[0].status, 'executed', 'the record survives a save');
});

// ---- Stage 6b ------------------------------------------------------------------------------------------------

function chjenoPiast(Q) {
  const c = Q.S.cabinet;
  Object.assign(c, { configuration_id: 'chjeno_piast', pm: 'witos', party: 'psl_piast', status: 'active', partner_ids: ['zln', 'pschd', 'psl_piast'],
    supporter_ids: [] });
  for (const k of Object.keys(c.portfolios)) c.portfolios[k] = 'zln';
}
function freeMonth(Q) {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
}

test('B8+B10 i B11+B12 (Z — 0.87): one dispute with the communists, coercion and an offer: the strike page, the offer card without an offer, then with one; one acceptance', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  kppAmongWorkers(Q);
  PolishGovernment.kppContact(Q);
  freeMonth(Q);
  PolishGovernment.changeRelation(Q, 'kpp', 30 - S.actors.relations.kpp, 'fixture');
  chjenoPiast(Q);
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 60; S.unions[id].readiness = 70; }
  S.party_orgs.cash = 10;
  const rec = wageCase(Q);
  // A refused first round (in the month of the strike): coercion by the police of Chjeno-Piast comes on the offer card,
  // without an offer; the second round brings an offer.
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99;
  S.rng.rolls[`strike:${rec.id}:round:2`] = 0.01;
  S.rng.rolls[`strike:${rec.id}:clash:1`] = 0.99;
  playDispute(engine);
  choose(engine, 'polish_union_agenda.start');
  // Z — 1.86 (decision 1A): one option for the communists, ticked or not.
  assert.ok(ids(engine).includes('polish_union_agenda.c_yes') && !ids(engine).includes('polish_union_agenda.c_no'), 'the communists take part: one option to tick');
  choose(engine, 'polish_union_agenda.c_yes');
  choose(engine, 'polish_union_agenda.launch');
  choose(engine, 'root');
  toMain(engine);
  assert.ok(rec.repression && rec.rail_militarized);
  dendry.playCard(engine, 'polish_strike_offer');
  assert.deepEqual(ids(engine), ['polish_strike_offer.continue', 'polish_strike_offer.end'], 'nothing to accept');
  assert.match(JSON.stringify(engine.ui.paragraphs), /The government makes no offer, and the police act against the strikers/);
  choose(engine, 'polish_strike_offer.continue');
  choose(engine, 'root');
  toMain(engine);
  spendMonth(engine);
  dendry.playCard(engine, 'polish_strike_offer');
  choose(engine, 'polish_strike_offer.accept');
  choose(engine, 'root');
  toMain(engine);
  assert.deepEqual([rec.status, rec.outcome, rec.settlements.length], ['ended', 'agreement', 1]);
  assert.deepEqual(rec.settlements[0].clauses.map(c => c.kind), ['wages', 'repression', 'rail_militarization'],
    'one package: the demands with the end of the coercion added after the refusal');
  assert.equal(PolishUnions.offerCardActive(Q), false, 'no second acceptance');
  assert.equal(rec.communist_cooperation.mode, 'limited');
  assert.equal(S.actors.communist_cooperation.trial_records.filter(r => r.action_id === rec.id).length, 1);
});

test('Ugoda kończy strajk 0.87: a branch that refuses the accepted offer has the end imposed; the strike ends at once and no card E6 comes', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 60; S.unions[id].readiness = 60; }
  S.unions.industry.trust = 0; // fixture: the industrial union will refuse a partial offer
  S.unions.rail.trust = 80; // Z — 1.19: with the monthly dues the money covers more of the strike, so the railwaymen need more trust to accept
  const rec = wageCase(Q);
  launch(engine, 'big');
  toMain(engine);
  const full = PolishUnions.roundChance(S, rec, 60).chance, reduced = PolishUnions.roundChance(S, rec, 40).chance;
  S.rng.rolls[`strike:${rec.id}:round:1`] = (full + reduced) / 2; // only wages and working conditions, without the councils
  spendMonth(engine);
  dendry.playCard(engine, 'polish_strike_offer');
  assert.match(JSON.stringify(engine.ui.paragraphs), /\(part of the demands\).*Industry does not want to end on these terms/);
  choose(engine, 'polish_strike_offer.accept');
  choose(engine, 'root');
  toMain(engine);
  assert.deepEqual([rec.status, rec.outcome, rec.awaiting_rejection, S.unions.industry.dissent], ['ended', 'agreement', null, 10]);
  assert.equal(PolishUnions.rejectionDue(Q), false, 'the card E6 left the game');
  assert.notEqual(engine.state.sceneId, 'polish_event_strike_rejection');
  // An end imposed on every branch is no win: the support of PPS among the workers does not grow.
  const other = dendry.startGame();
  const R = other.state.qualities;
  for (const id of ['industry', 'rail']) { R.S.unions[id].reach = 60; R.S.unions[id].readiness = 60; R.S.unions[id].trust = 0; }
  const lost = wageCase(R);
  launch(other, 'big');
  toMain(other);
  R.S.rng.rolls[`strike:${lost.id}:round:1`] = (PolishUnions.roundChance(R.S, lost, 60).chance + PolishUnions.roundChance(R.S, lost, 40).chance) / 2;
  spendMonth(other);
  const before = PolishElectorate.aggregate(R.S, c => c.class_id === 'workers', 'pps');
  dendry.playCard(other, 'polish_strike_offer');
  assert.match(JSON.stringify(other.ui.paragraphs), /Industry and Railways do not want to end on these terms; if you accept, the end is imposed on them/);
  choose(other, 'polish_strike_offer.accept');
  assert.deepEqual([lost.outcome, PolishElectorate.aggregate(R.S, c => c.class_id === 'workers', 'pps')], ['agreement', before]);
});

// Stage 6c through the engine: the plant cards of 8.1 and 8.6 and the agenda (card catalogue 8.1, 8.6; reference 17.12).
function playFromHand(engine, cardId) {
  engine.state.currentHands.main = [{ id: cardId, title: cardId }];
  engine.playCard(cardId);
}

// Z — 0.94 (decisions of 24 X 2026): no branch submenu — the agreement goes to the branch where our union is strongest; the
// derogation needs no inspection law; Industry has orders, the rescue and public control.
test('the plant cards in the game: Labour signs a collective agreement in its strongest branch for one month; Industry shows the plants and starts a rescue', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  S.cabinet.partner_ids.push('pps');
  S.cabinet.portfolios.labor = 'pps';
  S.cabinet.portfolios.economic = 'pps';
  S.economy.history.push({ t: 0, credit: 30 }, { t: 1, credit: 30 });
  PolishUnions.recordPlants(Q, Q.time);
  playFromHand(engine, 'polish_gov_labor_rights');
  assert.match(JSON.stringify(engine.ui.paragraphs), /industrial plant no\. 1 \(industry\): in difficulty, private owner, capacity 80%/);
  assert.equal(choice(engine, 'polish_gov_labor_rights.derogation').canChoose, true, 'the act on working time of 1919 is enough');
  assert.match([].concat(choice(engine, 'polish_gov_labor_rights.collective').subtitle).join(''), /where our union is strongest \(today: industry\)/);
  choose(engine, 'polish_gov_labor_rights.collective');
  assert.match(JSON.stringify(engine.ui.paragraphs), /collective agreement of industry is signed/);
  choose(engine, 'root');
  toMain(engine);
  assert.equal(Q.time, 2, 'one month');
  assert.equal(S.unions.industry.agreements.length, 1);
  assert.ok(Math.abs(S.economy.history.at(-1).wage_agreement_pp - 1.2) < 1e-9, 'the economy of the month read the agreement once');

  playFromHand(engine, 'polish_gov_industry');
  assert.match(JSON.stringify(engine.ui.paragraphs), /Recorded plants/);
  assert.deepEqual(ids(engine).filter(id => id.startsWith('polish_gov_industry.')), ['polish_gov_industry.orders', 'polish_gov_industry.rescue',
    'polish_gov_industry.public_control', 'polish_gov_industry.halt_orders', 'polish_gov_industry.nothing']);
  choose(engine, 'polish_gov_industry.rescue');
  // Z — 0.93 (decision 4A of 24 X 2026): the rescue starts in the same decision.
  assert.match(JSON.stringify(engine.ui.paragraphs), /rescue of the industrial plant no\. 1 is a conditional credit\.<br>Started: Rescue of a plant/);
  choose(engine, 'root');
  toMain(engine);
  const rescue = Object.values(S.projects).find(p => p.type === 'plant_rescue');
  assert.deepEqual([rescue.status, rescue.authorized, Q.time], ['operating', true, 3], 'Z — 1.01: carried out at the settlement of its month');
});

test('B14 in the game: the toleration offer to Grabski with the protections is made on the formation screen; the stabilisation event no longer opens it (Z — 1.04)', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const S = Q.S;
  S.party_orgs.apparatus.level = 2;
  S.unions.industry.reach = 40;
  // Z — 1.73 (decision 4B of 10 XII 2026): a Sejm in which Grabski has no working support without PPS, so our demands open.
  const club = id => S.parliament.clubs.find(c => c.id === id);
  club('pps').seats += 265;
  for (const [id, n] of [['other', 134], ['zln', 83], ['pschd', 27], ['psl_piast', 21]]) club(id).seats -= n;
  // Z — 0.71 (decision 4A): Grabski stands from XII 1923, so the fixture crisis is in his period.
  Q.year = 1924; Q.month = 1; Q.time = PolishRules.timeOf(1924, 1);
  PolishGovernment.openCrisis(Q, 'fixture_fall', S.cabinet.id);
  engine.goToScene('polish_event_stabilization');
  assert.ok(!ids(engine).includes('polish_event_stabilization.protections_terms'), 'Z — 1.04 (decision 4A of the event audit)');
  // The offer itself stays where it works: on the formation screen during the cabinet crisis, for no month.
  assert.equal(PolishGovernment.tolerationOfferStatus(Q).available, true);
  PolishGovernment.openTolerationOffer(Q);
  engine.goToScene('polish_cabinet_formation');
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_expert');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.summary');
  assert.match(JSON.stringify(engine.ui.paragraphs), /Our demands: benefits for the unemployed, paid for by a wealth tax/);
  assert.equal(Q.month_actions || 0, 0);
});

// Z — 1.12 (decision 7A of 8 XI 2026): while PPS sits in the cabinet, the dispute card does not come; the unions strike on their own,
// and the government answers on an urgent card of the Government deck.
test('Strajk w rządzie 1.12: no dispute card with PPS in the cabinet; the urgent card of the government; meet the demands, arbitration, an order, nothing', () => {
  const answer = (option, prepare) => {
    const engine = dendry.startGame(1922, 'pl');
    const Q = engine.state.qualities, S = Q.S;
    S.cabinet.status = 'active';
    if (!S.cabinet.partner_ids.includes('pps')) S.cabinet.partner_ids.push('pps');
    for (const id of ['industry', 'rail']) { S.unions[id].reach = 50; S.unions[id].readiness = 40; S.unions[id].trust = 50; S.unions[id].dissent = 10; }
    const rec = wageCase(Q);
    if (prepare) prepare(Q);
    engine.goToScene('main');
    return { engine, Q, S, rec };
  };
  try {
    const { engine, Q, S, rec } = answer('meet');
    assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'no dispute card for a governing PPS');
    assert.ok(!dendry.urgentCards(engine).includes('polish_union_agenda'));
    assert.ok(dendry.urgentCards(engine).includes('polish_gov_strike'));
    assert.equal(dendry.urgentDeck(engine, 'polish_gov_strike'), 'main.govt');
    dendry.playCard(engine, 'polish_gov_strike');
    assert.deepEqual(ids(engine), ['polish_gov_strike.meet', 'polish_gov_strike.arbitration', 'polish_gov_strike.order', 'polish_gov_strike.nothing']);
    assert.match(JSON.stringify(engine.ui.paragraphs), /Robotnicy \(przemysł i kolej\) strajkują: płace realne spadły, a związki żądają podwyżek\. PPS jest w rządzie, więc odpowiedzieć musi nasz gabinet\./);
    const pool = S.economy.budget, t = Q.time;
    choose(engine, 'polish_gov_strike.meet');
    assert.match(JSON.stringify(engine.ui.paragraphs), /Rząd spełnia żądania: płace rosną na dwa miesiące/);
    assert.deepEqual([S.economy.budget, rec.status, rec.outcome, S.unions.industry.trust, Q.time], [pool - 1, 'ended', 'government_concession', 55, t]);
    assert.equal(rec.settlements[0].clauses[0].kind, 'wages', 'the wage rise is signed');
    // Arbitration: half the rise, no money.
    const arb = answer('arbitration');
    const pool2 = arb.S.economy.budget;
    PolishUnions.govStrikeChoose(arb.Q, 'arbitration');
    assert.deepEqual([arb.S.economy.budget, arb.rec.outcome, arb.rec.settlements[0].wage_factor, arb.S.unions.rail.trust], [pool2, 'arbitration', 0.5, 52]);
    // An order: an imposed end and the Left protests.
    const ord = answer('order');
    const lewica = ord.S.actors.pps.factions.lewica.dissent;
    PolishUnions.govStrikeChoose(ord.Q, 'order');
    assert.deepEqual([ord.rec.outcome, ord.S.unions.industry.trust, ord.S.unions.industry.dissent], ['ordered_end', 42, 20]);
    assert.ok(ord.S.actors.pps.factions.lewica.dissent > lewica, 'the Left of PPS protests');
    // Nothing: the card waits a month; three months without an answer and the strike collapses.
    const none = answer('nothing');
    PolishUnions.govStrikeChoose(none.Q, 'nothing');
    assert.equal(PolishUnions.govStrikeAvailable(none.Q), false, 'not again this month');
    assert.ok(none.S.economy.shocks.some(s => s.channel === 'output' && s.value < 0));
    none.Q.time += 1;
    assert.equal(PolishUnions.govStrikeAvailable(none.Q), true, 'back next month');
    PolishUnions.endMonth(none.Q, { t: none.rec.case_opened_at + 3 });
    assert.deepEqual([none.rec.status, none.rec.outcome, none.S.unions.industry.trust], ['ended', 'collapsed', 45]);
  } finally {
    PolishRules.setLanguage('en');
  }
});

// Z — 1.14 (the user's request of 8 XI 2026): the union cards in words — the expected participation, the communists, the Milicja,
// the participation of a running strike and the organising card — without numbers of the mechanics.
test('Związki słowami 1.14: no numbers of the mechanics on the union cards', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    for (const id of ['industry', 'rail']) { S.unions[id].reach = 50; S.unions[id].readiness = 40; }
    wageCase(Q);
    engine.goToScene('main');
    playDispute(engine);
    choose(engine, 'polish_union_agenda.start');
    assert.match(Q.pl_su_launch_line, /^Koszt: pół jednostki środków za każdą branżę co miesiąc strajku\. Oczekiwany udział: Przemysł — średni, Kolej — średni; szansa na ofertę rządu w miesiącu: /);
    assert.doesNotMatch(Q.pl_su_launch_line, /\d/);
    PolishParty.unionInvestmentsView(Q);
    for (const id of ['union_organize_industry', 'union_organize_rail', 'union_organize_farm_labour']) {
      assert.match(Q['pl_uni_' + id + '_line'], /^Koszt: 1 jednostka środków\. Obecna siła organizacji: (średnia|bardzo słaba|słaba)\. /);
      assert.doesNotMatch(Q['pl_uni_' + id + '_line'].replace(/^Koszt: 1 jednostka środków\./, ''), /\d|→/);
    }
    assert.doesNotMatch(Q.pl_uni_bonus, /\d|%/);
  } finally {
    PolishRules.setLanguage('en');
  }
});

// Z — 1.15 (the user's request of 8 XI 2026): the reach of the unions on the Party tab in words.
test('Związki w zakładce Partia 1.15: the reach of each branch in a word', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    S.unions.industry.reach = 50; S.unions.rail.reach = 10; S.unions.farm_labour.reach = 85;
    engine.goToScene('status');
    // Z — 1.69: the strength of the organisation, as on the card of the unions.
    assert.deepEqual([Q.pl_party_union_industry, Q.pl_party_union_rail, Q.pl_party_union_farm_labour], ['siła organizacji: średnia', 'siła organizacji: bardzo słaba', 'siła organizacji: bardzo mocna']);
    assert.match(JSON.stringify(engine.ui.paragraphs), /Przemysł:.*siła organizacji: średnia/);
  } finally {
    PolishRules.setLanguage('en');
  }
});
