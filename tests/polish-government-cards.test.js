const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of the state cards of stage 4 (implementation plan; technical reference 12.2, 17.10–17.15;
// card catalogue 7.2–7.4, 8.1–8.11, 8.13, 8.16, 9.11–9.13): the Government deck with PPS portfolios, the
// agenda, the adviser's free step, the unemployment bill, the Budget card, the constitutional card and
// the economic events.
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
function content(engine) {
  return JSON.stringify(engine.ui.paragraphs);
}
function playFromHand(engine, cardId) {
  engine.state.currentHands.main = [{ id: cardId, title: cardId }];
  engine.playCard(cardId);
}
function november(engine, values) {
  const Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  if (values) {
    for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = values[party] || 0;
    if (Object.values(values).some(v => v > 0)) { PolishElectorate.seedCells(Q); PolishElectorate.writeClassMirrors(Q); }
  }
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  choose(engine, 'sejm_election.calculate');
  assert.equal(engine.state.sceneId, 'sejm_election.government');
}
// PPS and PSL Wyzwolenie with minority support after the 1922 election; PPS holds Labour.
function leftCabinet(engine) {
  const Q = engine.state.qualities;
  november(engine, { pps: 35, psl_wyzwolenie: 30, minorities_bloc: 35 });
  const result = dendry.formCabinet(engine, { configuration: 'left_minority', mode: 'member', minorities: true });
  assert.equal(result.appointed.configuration_id, 'left_minority');
  assert.equal(Q.S.cabinet.portfolios.labor, 'pps');
  // Continue to the ordinary December turn after the offices of 1922.
  for (let i = 0; i < 40 && engine.state.sceneId !== 'main'; i++) {
    const open = (engine.getCurrentChoices() || []).filter(c => c.canChoose !== false);
    engine.choose((engine.getCurrentChoices() || []).indexOf(open[0]));
  }
  engine.goToScene('main');
  for (const id of Q.S.cabinet.agreement_ids) Q.S.agreements[id].obligations = []; // isolate from the programme dates
  return Q;
}
// Through a mandatory sequence (the December offices of 1922) back to the ordinary turn.
function toMain(engine) {
  for (let i = 0; i < 60 && engine.state.sceneId !== 'main'; i++) {
    const all = engine.getCurrentChoices() || [];
    const open = all.filter(c => c.canChoose !== false);
    engine.choose(all.indexOf(open[0]));
  }
  assert.equal(engine.state.sceneId, 'main');
}
function offered(engine, deck) {
  return (engine._compileChoices(engine.game.scenes[deck]) || []).filter(c => c.canChoose !== false).map(c => c.id);
}

// Z — 0.93 (decision 4A of 24 X 2026): the programme starts in the decision that chooses it; there is no card of prepared reforms.
test('Roboty pod Pracą in the game: the Government deck offers the Labour cards; the chosen programme starts at once for one month and one cost', () => {
  const engine = dendry.startGame();
  const Q = leftCabinet(engine);
  const deck = offered(engine, 'main.govt');
  for (const id of ['polish_gov_public_works', 'polish_gov_social_welfare', 'polish_gov_labor_rights']) assert.ok(deck.includes(id), id);
  for (const id of ['polish_gov_finance', 'polish_gov_land', 'polish_gov_education']) assert.ok(!deck.includes(id), id + ' needs another portfolio');
  const t = Q.time;
  playFromHand(engine, 'polish_gov_public_works');
  assert.match(content(engine), /Budget: 4 B/);
  choose(engine, 'easy_discard');
  assert.equal(Q.time, t, 'closing the card is free');
  assert.deepEqual(engine.state.currentHands.main.map(c => c.id), ['polish_gov_public_works'], 'the card goes back to the hand');
  engine.playCard('polish_gov_public_works');
  choose(engine, 'polish_gov_public_works.employment');
  assert.match(content(engine), /Started: Public works — costs 2 budget units\./, 'Z — 1.10: no note of the end of the month');
  choose(engine, 'root');
  assert.equal(Q.time, t + 1, 'one decision, one month');
  toMain(engine); // the December offices of 1922 come first
  assert.deepEqual(dendry.urgentCards(engine), [], 'no card of prepared reforms');
  const works = Object.values(Q.S.projects).find(p => p.type === 'public_works');
  assert.equal(works.status, 'operating', 'Z — 1.01: the works run from the settlement of their month');
  assert.ok(Q.S.economy.pool_log.some(e => e.id === 'price:' + works.id && e.delta === -2), 'the price of 2 B once');
  engine.goToScene('status.economy');
  assert.match(content(engine), /Public works \(quick employment of the unemployed\): operating/);
});

// Z — 0.77 (decisions 3A and 4A of 8 X 2026): an ordinary card of the Government deck rests 3 months after use, like a party
// card; the deck says when the first resting card comes back. An urgent card takes a free place of its row, so with one
// ordinary card the row is full and nothing is drawn; urgent cards never rest.
test('Karty rządu 0.77: a used government card rests 3 months; the deck says when the first resting card comes back', () => {
  const engine = dendry.startGame();
  const Q = leftCabinet(engine);
  const drawable = () => PolishEngineHooks.legalDeckCards(engine, 'main.govt').map(c => c.id);
  playFromHand(engine, 'polish_gov_public_works');
  choose(engine, 'polish_gov_public_works.employment');
  assert.equal(PolishRules.cardRest(Q, 'polish_gov_public_works'), 3);
  choose(engine, 'root');
  toMain(engine);
  assert.ok(!drawable().includes('polish_gov_public_works'), 'not drawn while it rests');
  assert.ok(drawable().includes('polish_gov_social_welfare'), 'the other cards of the ministry can be drawn');
  // Z — 0.93: the card of prepared reforms is gone; urgent cards in a full row are tested with the Party deck (polish-turn).
  // When every card that could be drawn rests, the deck says when the first comes back.
  engine.state.currentHands.main = [];
  for (const id of drawable()) Q.S.cooldowns['rest:' + id] = Q.time + 2;
  Q.S.cooldowns['rest:polish_gov_public_works'] = Q.time + 1;
  const empty = PolishEngineHooks.deckView(engine, 'main.govt');
  assert.equal(empty.available, false);
  assert.match(empty.reason, /resting after use; the first comes back in 1 month\./);
});

// Z — 1.42 (decision K2A of 28 XI 2026): the actions of the Central Executive Committee are gone; no portrait opens a ministry card.
test('Jedno przekierowanie (Z — 1.42): no member of the Committee opens a ministry card any more; a portrait offers only the way back', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const portrait = (engine, id) => { engine.goToScene(id); return (engine.getCurrentChoices() || []).map(c => c.id); };
  for (const id of ['moraczewski', 'arciszewski', 'czapinski']) {
    Q[id + '_advisor'] = 1;
    assert.deepEqual(portrait(engine, id), ['root'], id);
  }
});


// Z — 0.81 (decisions of 20 X 2026): the card Legislative Initiative and the urgent card of its vote in the game, in Polish.
test('Inicjatywa w grze 0.81/1.09 (Z — 1.45): the card of a bill in the Parliament deck at its moment, in plain Polish with the cost first, the urgent vote card next month without a month', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  try {
    november(engine, { zln: 30, pschd: 15, psl_piast: 30, pps: 10, other: 15 });
    Q.S.history.cabinets.push({ id: 'nowak_fixture', pm: 'nowak', end_reason: 'fall', ended_at: 5 });
    dendry.formCabinet(engine, { mode: 'opposition' });
    const settle = () => {
      for (let i = 0; i < 40 && engine.state.sceneId !== 'main'; i++) {
        const open = (engine.getCurrentChoices() || []).filter(c => c.canChoose !== false);
        engine.choose((engine.getCurrentChoices() || []).indexOf(open[0]));
      }
    };
    settle();
    Q.S.economy.unemployment = 6;
    PolishProjects.billWindows(Q, Q.time - 1);
    engine.goToScene('main');
    const parliament = () => (engine._compileChoices(engine.game.scenes['main.parliament']) || []).filter(c => c.canChoose !== false).map(c => c.id);
    assert.ok(parliament().includes('polish_bill_unemployment'), 'the bill comes when unemployment passes 5%');
    assert.ok(!parliament().includes('polish_legislative_initiative') && !parliament().includes('polish_legislative_initiative_state'), 'the two old cards left the deck');
    assert.equal(PolishRules.cardDeadline(Q, 'polish_bill_unemployment'), Q.time + 2, 'the badge of the hand: three months');
    const t = Q.time;
    dendry.playCard(engine, 'polish_bill_unemployment');
    // Z — 1.78: the matter — the bill, the roads outside the Sejm and not taking it up.
    assert.match(content(engine), /Ochrona bezrobotnych.*Bezrobocie rośnie, a ludzie bez pracy nie mają stałego prawa do zasiłku\./);
    assert.deepEqual(ids(engine), ['polish_bill_unemployment.file', 'polish_bill_unemployment.o0', 'polish_bill_unemployment.o1', 'polish_bill_unemployment.skip', 'easy_discard']);
    assert.equal(plain(choice(engine, 'polish_bill_unemployment.file').title), 'Wnosimy projekt do Sejmu');
    assert.match(plain(choice(engine, 'polish_bill_unemployment.skip').subtitle), /^Koszt: 0 jednostek środków\. Rząd nie musi szukać pieniędzy na zasiłki\./);
    const line = plain(choice(engine, 'polish_bill_unemployment.file').subtitle);
    // Z — 1.89 (decision 8A of 13 XII 2026): filing a bill costs no resources, only the month's decision.
    // Z — 1.92 (7B): the line says in whole sentences what the law changes and what it costs.
    assert.match(line, /^Koszt: 0 jednostek środków\. Każdy bezrobotny dostanie zasiłek z budżetu państwa, co kosztuje 3 jednostki budżetu\. .* Gdyby Sejm głosował dziś, ustawa (niemal na pewno|raczej|miałaby|prawie na pewno).* Już po wniesieniu projektu niezadowolenie Lewicy PPS spada \(−2\)\.$/);
    assert.doesNotMatch(line, /%/, 'the forecast in words only (1.06)');
    const cash = Q.S.party_orgs.cash;
    choose(engine, 'polish_bill_unemployment.file');
    assert.ok(Math.abs(Q.S.party_orgs.cash - cash) < 1e-9, 'filing costs no resources (1.89)');
    // Z — 1.92 (8A): the debate follows the filing at once, under its sentence, and the Sejm votes in the same month.
    assert.equal(engine.state.sceneId.split('.')[0], 'polish_initiative_vote');
    assert.match(content(engine), /PPS wnosi projekt ustawy „Ochrona bezrobotnych”\. Sejm od razu nad nim debatuje\./);
    assert.match(content(engine), /Debata nad naszym projektem/);
    const outcome = Q.pl_iv_outcome;
    assert.ok(['full', 'rejected'].includes(outcome));
    // Z — 1.86 (5A): a bill with a majority goes to the result at once; one without is voted unchanged here.
    if (!Q.pl_iv_forced) choose(engine, 'polish_initiative_vote.plain');
    assert.equal(Q.time, t, 'the vote comes in the month of the filing');
    // Z — 1.78: after the vote the page „Poza Sejmem” — the roads of the card and „Nie robimy nic więcej”; Z — 1.92 (9A): only after a
    // rejected bill, a passed one ends the card.
    if (Q.S.parliament.laws.at(-1).status === 'enacted') {
      assert.deepEqual(ids(engine), ['polish_initiative_vote.finish']);
      choose(engine, 'polish_initiative_vote.finish');
    } else {
      assert.ok(ids(engine).includes('polish_initiative_vote.nothing'));
      assert.equal(plain(choice(engine, 'polish_initiative_vote.nothing').title), 'Nie robimy nic więcej');
      choose(engine, 'polish_initiative_vote.nothing');
      choose(engine, 'root');
    }
    assert.equal(Q.time, t + 1, 'taking a law up costs one month');
    if (Q.S.parliament.laws.at(-1).status === 'enacted') assert.ok(PolishProjects.operatingProtection(Q.S), 'the protection works');
    assert.ok(!Q.S.parliament.laws.some(l => l.status === 'in_procedure'), 'no Senate stage');
    assert.ok(!parliament().includes('polish_bill_unemployment'), 'once a chapter');
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('the Budget card: a package of the cabinet before the Sejm; PPS as its supporter answers once for 0 T', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  PolishProjects.newPackage(Q, { instruments: ['broad'], necessary: false, reason: 'deficit' });
  engine.goToScene('main');
  // Z — 0.74 (decision 3A of 8 X 2026): an urgent card of the Parliament deck until the vote of the package.
  assert.ok(dendry.urgentCards(engine).includes('polish_budget_package'));
  assert.equal(dendry.urgentDeck(engine, 'polish_budget_package'), 'main.parliament');
  assert.equal(PolishRules.cardDeadline(Q, 'polish_budget_package'), Q.S.economy.pending_package.vote_at);
  assert.match(content(engine), /The cabinet proposes a package/);
  const t = Q.time;
  engine.playCard('polish_budget_package');
  // Z — 1.11 (decision 6A of 8 XI 2026): “Budget in Crisis” in plain words with four answers; the conditions of PPS left the card.
  // Z — 1.92 (13A): three answers, without „Not now”; (12) the cause and the measures in plain sentences.
  assert.deepEqual(ids(engine), ['polish_budget_package.support', 'polish_budget_package.refuse', 'polish_budget_package.abstain']);
  assert.match(content(engine), /The state lacks money because its spending exceeds its revenue\. The cabinet wants to bring more incomes and fortunes, the middle ones too, under the taxes: the budget will gain, but the discontent of the industrialists and the middle class will grow\./);
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  assert.match(plain(choice(engine, 'polish_budget_package.refuse').subtitle), /^Cost: 0 resources\. PPS votes against\. (The package will probably pass all the same|Without our votes the package will probably fail)/);
  choose(engine, 'polish_budget_package.support');
  choose(engine, 'root');
  assert.equal(Q.time, t, 'the answer costs no month');
  assert.equal(Q.S.economy.pending_package.pps_vote, 'yes');
  assert.ok(!dendry.urgentCards(engine).includes('polish_budget_package'), 'one answer per package');
});

test('9.11 in the game: a financial crisis without a reform queues the stabilisation event; without the Treasury PPS leaves it to the cabinet or answers with a campaign (Z — 1.04)', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  Q.S.economy.history.push({ t: 0, inflation_m: 25, budget: 1, credit: 50 });
  Q.S.economy.inflation_m = 30; // the settlement's own reading stays at 20% a month or more
  engine.state.currentHands.main = [{ id: 'inter_party_relationships', title: 'Talks' }];
  engine.playCard('inter_party_relationships');
  choose(engine, 'inter_party_relationships.left');
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'polish_event_stabilization');
  // Z — 1.04 (decision 4A of the event audit): without the Treasury only the party answers are shown, both real choices.
  assert.deepEqual(ids(engine).filter(id => id.startsWith('polish_event_stabilization.')),
    ['polish_event_stabilization.campaign', 'polish_event_stabilization.wait']);
  assert.match(content(engine), /The marka loses value from day to day/);
  assert.doesNotMatch(content(engine), /20%|settlement|project/, 'no threshold and no workshop words on the page');
  assert.equal(Q.S.economy.stabilization_answered, undefined);
  choose(engine, 'polish_event_stabilization.wait');
  assert.equal(Q.S.economy.stabilization_answered, Q.time);
  choose(engine, 'root');
  assert.equal(Q.S.events.resolved.polish_event_stabilization !== undefined || engine.state.sceneId === 'main', true);
});

// Z — 0.56 (item 2 of 5 X 2026) and 0.82 (the user's decisions of 21 X 2026): the constitutional debate opens with its event,
// once; the old card stays out of the deck. Z — 1.44 (D1A, D2A of 28 XI 2026): the debate comes in June 1925 and PPS announces its
// postulates without an order; in June 1926 the government decides on each of them in its amendment, without a vote.
test('Debata o konstytucji 0.82 w grze (Z — 1.44): one page of seven postulates in June 1925 without an order, a free position, the page of the amendment of June 1926 in Polish', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  const P = globalThis.PolishProjects;
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  const page = () => plain(engine.ui.paragraphs.map(p => [p.content, ' '])).replace(/<[^>]*>/g, '');
  try {
    assert.equal(P.CONSTITUTION_DEBATE_AT, globalThis.PolishRules.timeOf(1925, 6));
    assert.equal(P.constitutionDebateDue(Q), false, 'not in 1922');
    Q.time = P.CONSTITUTION_DEBATE_AT;
    assert.equal(P.constitutionDebateDue(Q), true, 'due in June 1925');
    engine.goToScene('polish_event_constitution_debate');
    assert.match(page(), /26 października 1924 r\. Związek Ludowo-Narodowy.*Teraz PPS ogłasza swoje postulaty, a w połowie 1926 roku rząd przygotuje nowelę konstytucji i o każdym z nich zdecyduje osobno\..*Nasze postulaty: na razie żaden\./);
    assert.doesNotMatch(page(), /\d+(,\d+)?\s?%/, 'no percentage on the page of the debate');
    assert.deepEqual([P.constitutionDebateOpen(Q.S), P.constitutionDebateDue(Q)], [true, false], 'once');
    assert.deepEqual(ids(engine), [...P.MOTION_IDS.map(id => 'polish_event_constitution_debate.m_' + id), 'polish_event_constitution_debate.declare']);
    const arbitration = choice(engine, 'polish_event_constitution_debate.m_presidential_arbitration');
    // Z — 1.90 (decision 4A of 13 XII 2026): the arbitration is always open; announcing it adopts the line „Silniejsza prezydentura”.
    assert.deepEqual([arbitration.canChoose, plain(arbitration.subtitle)], [true, 'Po dwóch nieudanych próbach utworzenia rządu w ciągu trzech miesięcy Prezydent mógłby rozwiązać Sejm, na co Lewica PPS by protestowała. Ogłoszenie go oznacza przyjęcie linii „Silniejsza prezydentura” z karty „Jakiej władzy chcemy”.']);
    assert.equal(plain(choice(engine, 'polish_event_constitution_debate.m_referendum').title), '□ Referendum ludowe');
    assert.equal(plain(choice(engine, 'polish_event_constitution_debate.m_church_separation').subtitle),
      'Koniec „naczelnego stanowiska” Kościoła katolickiego i przymusowej nauki religii w szkołach. Samo poparcie: stosunki z Kościołem (−6) i chadecją (−3) się pogarszają, stosunki z PSL „Piast” się pogarszają (−3), niezadowolenie Lewicy PPS spada (−2).');
    choose(engine, 'polish_event_constitution_debate.m_constructive_vonc');
    choose(engine, 'polish_event_constitution_debate.m_labour_chamber');
    assert.equal(engine.state.sceneId, 'polish_event_constitution_debate.menu');
    assert.match(page(), /Nasze postulaty: Konstruktywne wotum nieufności, Izba Pracy w miejsce Senatu\./);
    assert.equal(plain(choice(engine, 'polish_event_constitution_debate.m_constructive_vonc').title), '■ Konstruktywne wotum nieufności');
    const unicameral = choice(engine, 'polish_event_constitution_debate.m_unicameral');
    assert.deepEqual([unicameral.canChoose, plain(unicameral.subtitle)], [false, 'Wyklucza się z wnioskiem „Izba Pracy w miejsce Senatu”: najpierw go odznacz.']);
    assert.equal(plain(choice(engine, 'polish_event_constitution_debate.declare').subtitle), 'Koszt: 0 jednostek środków.');
    const t = Q.time, actions = Q.month_actions || 0;
    choose(engine, 'polish_event_constitution_debate.declare');
    assert.match(page(), /PPS ogłasza swoje postulaty: Konstruktywne wotum nieufności, Izba Pracy w miejsce Senatu\. W połowie 1926 roku rząd przygotuje nowelę konstytucji/);
    assert.deepEqual([Q.time, Q.month_actions || 0], [t, actions], 'the position costs no month');
    choose(engine, 'root');
    assert.ok(!offered(engine, 'main.parliament').includes('polish_constitution_project'), 'the old card stays out of the deck');
    // June 1926: Chjeno-Piast governs (a fixture); it takes the constructive vote and rejects the end of the Senate.
    Object.assign(Q.S.cabinet, { pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['pschd', 'zln'], supporter_ids: [], pps_mode: 'opposition' });
    Q.time = P.AMENDMENT_AT;
    assert.equal(P.amendmentDue(Q), true);
    engine.goToScene('polish_event_constitution_amendment');
    assert.match(page(), /Nowela konstytucji.*Rząd Wincentego Witosa przygotował nowelę konstytucji i o każdym postulacie PPS zdecydował osobno\. Nowela przechodzi bez głosowania z tym, co rząd przyjął\./);
    assert.match(page(), /Konstruktywne wotum nieufności — postulat przyjęty, bo zgadza się z poglądami partii rządu\. Odtąd Sejm może odwołać rząd tylko, wybierając jego następcę\./);
    assert.match(page(), /Izba Pracy w miejsce Senatu — postulat odrzucony: sprzeciwiają się PSL „Piast”, chadecja i endecja\./);
    assert.match(page(), /Każda przyjęta zmiana kosztuje budżet 1 jednostkę w tym miesiącu\./);
    assert.deepEqual([P.reformsRecord(Q).constructive_vonc, Q.S.senate.status !== 'abolished', P.amendmentDue(Q)], [true, true, false]);
    choose(engine, 'root');
    assert.equal(Q.time, P.AMENDMENT_AT, 'the page of the amendment costs no month');
  } finally {
    globalThis.PolishRules.setLanguage('en');
  }
});

// Z — 0.66 (decision 2A of 7 X 2026): every card of a ministry names its ministry, on its page and as a badge in the hand.
// Z — 0.93 (decision 3A of 24 X 2026): one Treasury card, “Taxes and Loans”, with five instruments.
test('Karty resortów 0.93: one Treasury card with five instruments; every government card names its ministry', () => {
  const engine = dendry.startGame();
  const Q = leftCabinet(engine);
  const options = id => Object.keys(engine.game.scenes).filter(s => s.startsWith(id + '.') && !s.endsWith('.result')).map(s => s.slice(id.length + 1)).sort();
  assert.deepEqual(options('polish_gov_finance'), ['admin_cuts', 'crisis_step', 'emission', 'indirect', 'loan', 'nothing', 'progressive'],
    'Z — 1.10: and doing nothing; Z — 1.98: and the step of our plan on the crisis, shown only in chapter III');
  assert.ok(!engine.game.scenes.polish_gov_finance_funding, 'the second Treasury card is gone');
  assert.equal(engine.game.scenes.polish_gov_finance.title, 'Taxes and Loans');
  Q.S.cabinet.portfolios.finance = 'pps';
  assert.ok(offered(engine, 'main.govt').includes('polish_gov_finance'));
  playFromHand(engine, 'polish_gov_finance');
  assert.match(content(engine), /pl-ministry-label\W{1,3}>Treasury ministry</, 'Z — 0.77: a printed label, not a sentence');
  assert.match(content(engine), /Budget: /);
  assert.equal(choice(engine, 'polish_gov_finance.loan').canChoose, Q.S.economy.credit >= 40);
  assert.match(content(engine), /One instrument per decision; each fills the budget at once/);
  assert.doesNotMatch(content(engine), /11\.9|No project of this card yet/, 'no section number and no empty project line on the taxes card');
  choose(engine, 'easy_discard');
  // The badge names the ministry of every government card; of two portfolios, the one PPS holds.
  const P = PolishProjects;
  const expect = { polish_gov_labor_rights: 'Labour', polish_gov_social_welfare: 'Labour', polish_gov_public_works: 'Labour',
    polish_gov_finance: 'Treasury', polish_gov_currency: 'Treasury', polish_gov_investment: 'Treasury',
    polish_gov_industry: 'Industry and Trade', polish_gov_land: 'Agriculture', polish_gov_agriculture: 'Agriculture',
    polish_gov_education: 'Education', polish_gov_minority_schools: 'Education', polish_gov_heritage: 'Education',
    polish_gov_interior: 'Interior', polish_gov_justice: 'Justice', polish_gov_military: 'Military Affairs', polish_gov_pils_agreement: 'Military Affairs' };
  for (const [id, name] of Object.entries(expect)) assert.equal(P.ministryBadge(Q, id), name, id);
  const govScenes = Object.keys(engine.game.scenes).filter(id => !id.includes('.') && (engine.game.scenes[id].tags || []).includes('govt_affairs') && id.startsWith('polish_gov_'));
  assert.deepEqual(govScenes.filter(id => !P.ministryBadge(Q, id)), [], 'every Polish government card has a ministry');
  Q.S.cabinet.portfolios.finance = 'expert';
  Q.S.cabinet.portfolios.economic = 'pps';
  assert.equal(P.ministryBadge(Q, 'polish_gov_investment'), 'Industry and Trade', 'the investment fund under Industry and Trade');
  assert.equal(P.ministryBadge(Q, 'polish_party_dues'), '', 'no badge on a party card');
  PolishRules.setLanguage('pl');
  try {
    assert.equal(P.ministryBadge(Q, 'polish_gov_finance'), 'Skarb');
    assert.equal(P.ministryLine(Q, 'polish_gov_finance'), '<span class="pl-ministry-label">Resort Skarbu</span>');
    assert.equal(P.ministryLine(Q, 'polish_gov_pils_agreement'), '<span class="pl-ministry-label">Resort Spraw Wojskowych</span>');
  } finally {
    PolishRules.setLanguage('en');
  }
});

// Z — 1.04 (decisions 3A and 5A of the event audit, 7 XI 2026): the events tell what happened and offer real choices — no
// thresholds, chances or workshop words in their texts (an effect number in its parenthesis may stay); the credit crisis reaches
// the opposition, which answers with the party.
test('Wydarzenia 1.04: opisy wydarzeń bez progów, szans i słów warsztatowych; kryzys kredytowy w opozycji odpowiada partią', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  dendry.createEngine(1922, 'en');
  const R = globalThis.PolishRules;
  const dir = path.join(__dirname, '..', 'source/i18n/pl/scenes');
  const OFF = /router|strike_1923|strike_response|strike_rejection/;
  const files = fs.readdirSync(dir).filter(f => (/^polish_event_/.test(f) || f === 'polish_list_agreement.scene.json') && !OFF.test(f));
  assert.ok(files.length >= 11, 'the active events and the joint list');
  // Z — 2.27: „premi(a)” is the workshop word, not the premier.
  const WORKSHOP = /%|profil|premi(?!er)|projekt|rozlicze|próg|progu|ścieżk|instrument|scenariusz|ocen[ay]|0,5|\b\d+ T\b|\b\d+ R\b/;
  const problems = [];
  for (const f of files) {
    for (const [en, pl] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).lines)) {
      if (/Q\.|PolishGovernment/.test(en)) continue; // the inline scripts of a scene
      const shown = R.withoutEffectNumbers(pl);
      if (WORKSHOP.test(shown)) problems.push(f + ': ' + shown.slice(0, 120));
    }
  }
  assert.deepEqual(problems, []);

  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  try {
    Q.time = R.timeOf(1925, 7); Q.year = 1925; Q.month = 7;
    assert.equal(['finance', 'economic', 'labor'].some(k => globalThis.PolishProjects.ppsHolds(Q.S, k)), false, 'PPS without the economic ministries');
    assert.equal(globalThis.PolishProjects.creditEventDue(Q), true);
    Q.S.party_orgs.cash = 2;
    engine.goToScene('polish_event_credit_crisis');
    const page = JSON.stringify(engine.ui.paragraphs);
    assert.match(page, /Banki wstrzymują kredyt/);
    assert.deepEqual((engine.getCurrentChoices() || []).map(c => c.id),
      ['polish_event_credit_crisis.campaign', 'polish_event_credit_crisis.unions', 'polish_event_credit_crisis.none']);
    const trust = Q.S.unions.industry.trust;
    choose(engine, 'polish_event_credit_crisis.unions');
    assert.equal(Q.S.unions.industry.trust, Math.min(100, trust + 5));
    assert.equal(Q.S.party_orgs.cash, 1);
    assert.equal(Q.month_actions || 0, 0, 'the answer to the event costs no action');
  } finally {
    R.setLanguage('en');
  }
});

// Z — 1.10 (the user's notes of 8 XI 2026): with PPS in the cabinet there is no initiative of the club; a ministry card can be
// played without doing anything, and it no longer says that it has no project yet.
test('Rząd z PPS 1.10: no legislative initiative; "Do nothing" on a ministry card keeps the month and rests the card; no empty project line', () => {
  const engine = dendry.startGame();
  const Q = leftCabinet(engine);
  Q.S.party_orgs.cash = 5;
  assert.equal(PolishProjects.initiativeCardAvailable(Q), false, 'no initiative in the cabinet');
  assert.deepEqual(PolishProjects.initiativeShown(Q), []);
  dendry.playCard(engine, 'polish_gov_labor_rights');
  assert.doesNotMatch(content(engine), /No project of this card yet/);
  assert.ok(ids(engine).includes('polish_gov_labor_rights.nothing'));
  const t = Q.time;
  choose(engine, 'polish_gov_labor_rights.nothing');
  assert.equal(Q.month_actions || 0, 0, 'the month stays free');
  assert.equal(Q.time, t);
  assert.ok(PolishRules.cardRest(Q, 'polish_gov_labor_rights') > 0, 'the card rests');
});

// Z — 1.23 (the user's play notes of 22 XI 2026): with PPS at the Treasury and the budget below zero there is no urgent card of a budget
// law; the card „Podatki i pożyczki” keeps every decision, the savings in administration included.
test('Bez ustawy budżetowej 1.23: no urgent budget law of PPS below zero; the Treasury card keeps its five decisions', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = leftCabinet(engine);
  try {
    Q.S.cabinet.portfolios.finance = 'pps';
    Q.S.economy.budget = -1;
    engine.goToScene('main');
    assert.ok(!dendry.urgentCards(engine).includes('polish_gov_budget_plan'));
    engine.goToScene('polish_gov_finance');
    for (const id of ['progressive', 'indirect', 'loan', 'emission', 'admin_cuts']) assert.ok(ids(engine).includes('polish_gov_finance.' + id), id);
  } finally {
    PolishRules.setLanguage('en');
  }
});

// Z — 1.13 (decisions 1A, 2B, 3A, 4A and 8A of 8 XI 2026): the right on the streets.
test('Prawica na ulicach 1.13: the reforms raise the right; the word on the Overview; the urgent card with concessions, waiting and force; three months on the streets bring the cabinet down; the promise on the cards', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = leftCabinet(engine);
  const S = Q.S, POL = PolishPolitics;
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  try {
    S.cabinet.portfolios.interior = 'pps';
    S.cabinet.portfolios.education = 'pps';
    // The promise to the minorities of a cabinet with the minority clubs (leftCabinet clears the obligations; one is put back).
    const agreement = S.agreements[S.cabinet.agreement_ids[0]];
    agreement.obligations.push({id: 'fixture:territorial_autonomy', topic: 'territorial_autonomy', kind: 'programme', status: 'active', fulfillment: 0, due_at: Q.time + 6});
    PolishProjects.cardView(Q, 'minorities_kresy');
    assert.match(Q.pl_gc_promise, /^Obiecaliśmy mniejszościom: samorząd na wschodzie do [a-ząćęłńóśźż]+ 19\d\d\.$/);
    agreement.obligations = [];
    // A reform of the minorities raises the right; no budget for the languages.
    const pool = S.economy.budget;
    PolishProjects.chooseOption(Q, 'minorities_kresy', 'official_languages');
    assert.equal(S.economy.budget, pool, 'no budget');
    assert.equal(S.politics.right.mobilisation, 20);
    PolishTopbar.overviewView(Q);
    assert.equal(Q.pl_top_right, 'niska'); // Z — 1.61 (decision 4A): the threat of a right-wing revolt
    POL.rightMobilise(Q, 10, 'test');
    PolishTopbar.overviewView(Q);
    assert.equal(Q.pl_top_right, 'rosnąca');
    // Z — 1.94 (decision 4B of 13 XII 2026): the card comes already at a growing threat; „Przeczekaj” then waits for the streets.
    assert.equal(POL.rightCardAvailable(Q), true, 'already at a growing threat');
    POL.rightView(Q);
    assert.match(Q.pl_right_text, /^Prawica zbiera siły: prasa endecka wzywa do obalenia rządu z socjalistami, a endecja i jej sojusznicy organizują wiece przeciw naszym reformom dla mniejszości i w sprawach Kościoła\./);
    assert.match(POL.rightChoose(Q, 'wait'), /^Rząd nie reaguje\. Prawica dalej zbiera siły; jeśli wyprowadzi tłumy na ulice, karta wróci\.$/);
    S.politics.right.answered_at = null;
    assert.equal(POL.rightCardAvailable(Q), false, 'after waiting at a growing threat the card waits for the streets');
    POL.rightMobilise(Q, 25, 'test');
    PolishTopbar.overviewView(Q);
    assert.equal(Q.pl_top_right, '<span class="pl-army-alarm">wysoka</span>');
    engine.goToScene('main');
    assert.ok(dendry.urgentCards(engine).includes('polish_gov_right_protests'));
    dendry.playCard(engine, 'polish_gov_right_protests');
    assert.deepEqual(ids(engine), ['polish_gov_right_protests.concede', 'polish_gov_right_protests.force', 'polish_gov_right_protests.wait']);
    assert.match(content(engine), /Prawica wyprowadziła tłumy na ulice wielkich miast/);
    assert.equal(plain(choice(engine, 'polish_gov_right_protests.concede').title), 'Idź na ustępstwa');
    choose(engine, 'polish_gov_right_protests.concede');
    assert.match(content(engine), /Rząd idzie na ustępstwa: do .* żadnych nowych reform dla mniejszości ani w sprawach Kościoła/);
    assert.equal(S.politics.right.mobilisation, 20, '55 − 35');
    assert.match(PolishProjects.optionStatus(Q, 'minority_school_rights', 'own_language').reason, /^Rząd obiecał przerwę w takich reformach do /);
    assert.doesNotMatch(PolishProjects.optionStatus(Q, 'minority_school_rights', 'agreed_bilingual').reason || '', /przerwę/, 'the agreed bilingual school angers no one');
    choose(engine, 'root');
    // Force (Z — 2.26: one answer with the confiscation of the press): −35, violence and democracy, the right parties turn against us.
    S.politics.right.answered_at = null;
    POL.rightMobilise(Q, 40, 'test');
    const zln = S.actors.relations.zln, before = S.politics.right.mobilisation;
    assert.ok(before >= 50);
    POL.rightChoose(Q, 'force');
    assert.equal(S.politics.right.mobilisation, before - 35);
    assert.ok(S.politics.violence_episodes.some(e => e.cause === 'right_protests_force' && e.value === 5));
    assert.ok(S.politics.democracy_effects.some(e => e.cause === 'right_protests_force' && e.value === -3));
    assert.equal(S.actors.relations.zln, Math.max(0, zln - 10));
    // Waiting: three months on the streets bring the cabinet down.
    S.politics.right.answered_at = null;
    POL.rightMobilise(Q, 60, 'test');
    POL.rightChoose(Q, 'wait');
    assert.equal(POL.rightCardAvailable(Q), false, 'back next month');
    const cabinet = S.cabinet.id;
    for (let i = 0; i < 3; i++) { S.politics.right.mobilisation = Math.max(S.politics.right.mobilisation, 70); POL.settleRight(Q, Q.time + i); }
    assert.ok(S.cabinet.id !== cabinet || S.cabinet.status !== 'active', 'the cabinet falls');
    assert.ok(S.history.reasons.some(r => r.kind === 'cabinet_falls_over_right_protests'));
  } finally {
    PolishRules.setLanguage('en');
  }
});
