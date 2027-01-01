'use strict';
// Release 2.45 (stage 5 of the plan of repairs, approved by the user on 1 I 2027: 1 A, 2 A, 3 A; PL-CARDS-2.45): the taxes once a year and the page
// „Kto zapłaci?”, the cards without an open reform hidden, the strike of capital with its event and its settlement, the countryside, the output above
// 105, the growth of etatism, unionism and parliamentarism, the relations that hold, the joint lists from 60, the ministries of a premier of ours,
// the follow-ups as events (one a month), the third answer on the match monopoly, the card of the assassin's cult without the mass.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const option = (engine, key) => choices(engine).find(c => c.id === key || (c.id || '').endsWith('.' + key));
const choose = (engine, key) => engine.choose(choices(engine).findIndex(c => c.id === key || (c.id || '').endsWith('.' + key)));
const keys = engine => choices(engine).map(c => (c.id || '').split('.').pop());
const page = engine => flat(engine.ui.paragraphs).replace(/\s+/g, ' ').trim();
const pl = fn => { try { return fn(); } finally { PolishRules.setLanguage('en'); } };
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const T = (y, m) => PolishRules.timeOf(y, m);
const clock = (Q, t) => { Q.time = t; Q.year = PolishRules.yearOf(t); Q.month = PolishRules.monthOf(t); Q.S.turn.last_settled_time = t - 1; Q.month_actions = 0; };
const game = (lang = 'pl') => { const engine = dendry.startGame(1922, lang), Q = engine.state.qualities; return {engine, Q, S: Q.S}; };
const member = (c, ports = {}) => {
  Object.assign(c.S.cabinet, {status: 'active', pps_mode: 'member', party: 'psl_wyzwolenie', partner_ids: ['psl_wyzwolenie', 'pps'], supporter_ids: [], sanacja: false, formed_at: c.Q.time - 3});
  for (const key of Object.keys(ports)) c.S.cabinet.portfolios[key] = ports[key];
  return c;
};
const zloty = S => { S.economy.currency_regime = 'zloty'; };

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

// ---- 1. The budget and the taxes

test('2.45 (1): od reformy waluty podatki przychodzą raz w roku, po grudniu; podniesiony podatek wygasa, podatek od bogatych zostaje', () => pl(() => {
  const {Q, S} = member(game()), E = S.economy, econ = PolishEconomy, dec = T(1925, 12);
  const pool = (fields, t = dec) => { Object.assign(E, {pool_log: []}, fields); const before = E.budget; econ.settlePool(S, t); return E.budget - before; };
  // Under the marka the taxes of the year do not exist.
  Object.assign(E, {pool_events_done: econ.POOL_EVENTS ? econ.POOL_EVENTS.map(e => e.id) : ['inflation_1923_summer', 'inflation_1923_crisis', 'credit_1925', 'recovery_1926'], pool_schedule: [], budget: 0, output: 100});
  assert.equal(pool({tax_level: 1}), 0);
  zloty(S);
  assert.equal(pool({tax_level: 1, output: 100}), 3, 'the average taxes 1 and the output 2');
  assert.equal(E.tax_level, 1, 'the average level stays');
  assert.deepEqual(econ.economyNotices(S, dec), ['Podatki za 1925 rok dały państwu 3 jednostki.']);
  assert.deepEqual(econ.economyNotices(S, dec + 1), [], 'told once');
  assert.equal(pool({tax_level: 1, output: 80}), 2);
  assert.equal(pool({tax_level: 1, output: 70}), 1, 'the crisis');
  assert.equal(pool({tax_level: 1}, T(1925, 11)), 0, 'not before December');
  assert.equal(pool({tax_level: 3, output: 100}), 5, 'the highest taxes');
  assert.equal(E.tax_level, 2, 'and a raised tax runs out');
  assert.equal(pool({tax_level: 0, output: 100}), 3, 'a level of a save below the average is the average');
  // The tax on the rich stays for good; a tax only on the highest incomes brings nothing each year.
  E.policies.push({kind: 'progressive', status: 'active', starts_at: 5, ends_at: null});
  assert.equal(econ.taxFloor(E), 2);
  assert.equal(pool({tax_level: 2, output: 100}), 4);
  assert.equal(E.tax_level, 2);
  // The state monopoly of matches adds one.
  E.state_matches = T(1925, 6);
  assert.equal(econ.yearRevenue(E), 5);
}));

test('2.45 (1): rząd bez PPS zostawia w budżecie najwyżej 3 jednostki i gracz czyta o tym na stronie miesiąca', () => pl(() => {
  const {Q, S} = game(), E = S.economy, dec = T(1927, 12);
  zloty(S);
  Object.assign(S.cabinet, {status: 'active', pps_mode: 'opposition'});
  Object.assign(E, {budget: 6, output: 100, tax_level: 1, pool_schedule: []});
  PolishEconomy.settlePool(S, dec);
  assert.equal(E.budget, 3);
  clock(Q, dec + 1);
  const said = PolishParty.supportNotices(Q);
  assert.ok(said.includes('Podatki za 1927 rok dały państwu 3 jednostki.'), JSON.stringify(said));
  assert.ok(said.includes('Rząd wydał nadwyżkę na wojsko i urzędy, a w budżecie zostały 3 jednostki.'), JSON.stringify(said));
  // A cabinet of ours keeps the surplus.
  member({Q, S});
  E.budget = 6;
  PolishEconomy.settlePool(S, T(1928, 12));
  assert.equal(E.budget, 9);
}));

test('2.45 (1): „Podnieś podatki” otwiera stronę „Kto zapłaci?” z czterema podatkami; podatek od bogatych tylko raz', () => pl(() => {
  const c = member(game(), {finance: 'pps'}), {engine, Q, S} = c;
  Q.sejm_first_election_completed = 1;
  zloty(S);
  Object.assign(S.economy, {budget: 0, tax_level: 1, output: 100, credit: 60});
  engine.goToScene('polish_gov_finance');
  assert.deepEqual(keys(engine).slice(0, 4), ['raise_taxes', 'loan', 'emission', 'admin_cuts']);
  assert.match(page(engine), /W styczniu podatki dadzą około 3 jednostek\./);
  choose(engine, 'raise_taxes');
  assert.match(page(engine), /Kto zapłaci\?/);
  assert.deepEqual(keys(engine), ['progressive', 'broad', 'land_tax', 'indirect', 'taxes_back']);
  for (const key of ['progressive', 'broad', 'land_tax', 'indirect']) assert.match(option(engine, key).subtitle, /^Koszt: decyzja miesiąca\. /, key);
  assert.match(option(engine, 'progressive').subtitle.replace(/\s+/g, ' '), /Budżet zyskuje 2 jednostki od razu i 1 w każdym styczniu, a niezadowolenie Lewicy PPS spada \(−3\)/);
  choose(engine, 'taxes_back');
  assert.equal(engine.state.sceneId, 'polish_gov_finance');
  choose(engine, 'raise_taxes');
  const tension = S.society.agrarian_pressure, piast = S.actors.relations.psl_piast, left = S.actors.relations.psl_wyzwolenie;
  choose(engine, 'land_tax');
  assert.match(page(engine), /Od tego miesiąca właściciele ziemi płacą wyższy podatek gruntowy\./);
  assert.deepEqual([S.economy.budget, S.economy.tax_level, S.society.agrarian_pressure, S.actors.relations.psl_piast, S.actors.relations.psl_wyzwolenie],
    [2, 2, tension + 5, piast - 3, left - 3]);
  clock(Q, Q.time + 1);
  S.turn.pending = null;
  PolishProjects.chooseOption(Q, 'finance_package', 'progressive');
  assert.deepEqual([S.economy.budget, S.economy.tax_level], [4, 3]);
  S.economy.tax_level = 2;
  clock(Q, Q.time + 1);
  S.turn.pending = null;
  assert.equal(PolishProjects.optionStatus(Q, 'finance_package', 'progressive').reason, 'Podatek od bogatych już obowiązuje.');
}));

test('2.45 (1): karta resortu nie pojawia się, gdy żadnej jej reformy nie można wybrać', () => pl(() => {
  const c = member(game(), {education: 'pps', finance: 'pps'}), {Q, S} = c, P = PolishProjects;
  Q.sejm_first_election_completed = 1;
  S.economy.budget = 6;
  assert.equal(P.cardAvailable(Q, 'education_program'), true);
  S.economy.budget = -3;
  const open = id => P.CARDS[id].options.filter(o => P.optionStatus(Q, id, o, {adviser: true}).available && P.CUT_OPTIONS.indexOf(o) < 0);
  for (const id of Object.keys(P.CARDS)) {
    if (!P.cardOpen(Q, id) || open(id).length) continue;
    const cuts = P.CARDS[id].options.some(o => P.CUT_OPTIONS.indexOf(o) >= 0 && P.optionStatus(Q, id, o, {adviser: true}).available);
    assert.equal(P.cardAvailable(Q, id), cuts, id + ': with an empty budget only the savings keep a card');
  }
  S.economy.budget = 1;
  for (const id of Object.keys(P.CARDS)) if (P.cardAvailable(Q, id) && !(PolishSecurity.crisisStepDue && PolishSecurity.crisisStepDue(Q, id))) assert.ok(open(id).length, id + ': a reform can be chosen');
}));

// ---- 5. The strike of capital

const halted = (mode = 'member') => {
  const c = member(game()), {Q, S} = c, E = S.economy;
  S.cabinet.pps_mode = mode;
  Object.assign(E, {business_state: 'warning', warning_since: Q.time - 2, business_pressure: 70, budget: 4});
  PolishEconomy.settleEconomy(S, Q.time, E.budget, {});
  clock(Q, Q.time + 1);
  return c;
};

test('2.45 (5): strajk kapitału zaczyna się tylko, gdy PPS rządzi albo popiera rząd; kończy się rok po naszym odejściu', () => pl(() => {
  assert.equal(halted('opposition').S.economy.business_state, 'warning');
  assert.equal(halted('external_support').S.economy.business_state, 'active');
  const {Q, S} = halted(), E = S.economy;
  assert.equal(E.business_state, 'active');
  assert.equal(PolishProjects.capitalDue(Q), true);
  S.cabinet.pps_mode = 'opposition';
  assert.equal(PolishProjects.capitalDue(Q), false, 'nobody asks us outside the cabinet');
  const t0 = Q.time;
  for (let i = 0; i < 11; i++) { E.business_pressure = 70; PolishEconomy.settleEconomy(S, t0 + i, E.budget, {}); }
  assert.equal(E.business_state, 'active');
  E.business_pressure = 70;
  PolishEconomy.settleEconomy(S, t0 + 11, E.budget, {});
  assert.equal(E.business_state, 'quiet');
  assert.deepEqual(PolishEconomy.economyNotices(S, t0 + 11), ['Przemysłowcy wznowili inwestycje, bo od roku PPS ani nie rządzi, ani nie popiera rządu.']);
}));

test('2.45 (5): „Fabryki stają” — ugoda kończy strajk, a podatek od bogatych w ciągu roku ją łamie i drugiej ugody nie będzie od razu', () => pl(() => {
  const {engine, Q, S} = halted(), E = S.economy;
  assert.ok(PolishRules.nextEvent(Q, ['polish_event_factories_halt']), 'the event is registered');
  engine.goToScene('polish_event_factories_halt');
  assert.deepEqual(keys(engine), ['settle', 'state', 'hold']);
  assert.match(page(engine), /Przemysłowcy wstrzymują inwestycje, bo są niezadowoleni z naszej polityki\. Fabryki ograniczają produkcję i zwalniają ludzi, a bezrobocie z każdym miesiącem rośnie\./);
  assert.match(option(engine, 'settle').subtitle, /^Koszt: 0 jednostek środków\. Obiecujemy, że przez rok nie podniesiemy podatków od bogatych i nie przejmiemy żadnej fabryki/);
  assert.match(option(engine, 'state').subtitle, /^Koszt: 2 jednostki budżetu państwa\./);
  const left = S.actors.pps.factions.lewica.dissent;
  choose(engine, 'settle');
  assert.deepEqual([E.business_state, E.business_pressure, S.actors.pps.factions.lewica.dissent], ['quiet', 30, left + 8]);
  assert.equal(PolishProjects.capitalDue(Q), false);
  // A tax on the rich of ours within the year breaks it.
  const t = Q.time;
  E.policies.push({kind: 'progressive', status: 'active', sponsor: 'pps', starts_at: t + 2, ends_at: null});
  assert.equal(PolishProjects.capitalBreach(S, t), true);
  PolishEconomy.breakDeal(S, t + 2);
  assert.equal(E.business_state, 'active');
  assert.deepEqual(PolishEconomy.economyNotices(S, t + 2), ['Złamaliśmy ugodę z przemysłowcami, więc fabryki znów stają.']);
  clock(Q, t + 3);
  assert.equal(PolishProjects.capitalDue(Q), true);
  assert.equal(PolishProjects.capitalStatus(Q, 'settle').reason, 'Przemysłowcy nam nie wierzą, bo złamaliśmy poprzednią ugodę.');
}));

test('2.45 (5): w czasie ugody rząd z nami nie sięga po podatek od bogatych, a jego dawny pakiet jej nie łamie; karty PPS ostrzegają', () => pl(() => {
  const {Q, S} = member(game()), E = S.economy, t = Q.time;
  S.cabinet.configuration_id = 'left_minority';
  for (const key of ['finance', 'economic']) S.cabinet.portfolios[key] = 'psl_wyzwolenie';
  const review = () => { E.packages = []; E.pending_package = null; S.scenario.npc_reviewed_time = null; E.history = [{t: t - 1, budget: -1}];
    PolishProjects.cabinetReview(Q, t); return E.pending_package && E.pending_package.instruments; };
  E.capital_deal = null;
  assert.deepEqual(review(), ['progressive'], 'without a settlement the cabinet of the left taxes the rich');
  E.capital_deal = {t: t, until: t + 12, broken_at: null};
  assert.deepEqual(review(), ['broad'], 'with it, the turnover tax');
  // A tax of the cabinet filed before the settlement is not our breach; our own is.
  E.policies.push({kind: 'wealth_tax', status: 'active', sponsor: 'cabinet', pps: true, starts_at: t, ends_at: t + 6});
  assert.equal(PolishProjects.capitalBreach(S, t), false);
  E.policies.push({kind: 'progressive', status: 'active', sponsor: 'pps', pps: true, starts_at: t, ends_at: null});
  assert.equal(PolishProjects.capitalBreach(S, t), true);
  assert.equal(PolishProjects.dealWarning(S, t), ' To złamie ugodę z przemysłowcami i fabryki znów staną.');
  E.capital_deal = null;
  assert.equal(PolishProjects.dealWarning(S, t), '');
}));

test('2.45 (5): fabryki na koszt państwa — 2 jednostki budżetu, praca przez rok, etatyzm; bez ustępstw sprawa wraca po roku', () => pl(() => {
  const state = halted(), E = state.S.economy;
  PolishProjects.capitalChoose(state.Q, 'state');
  assert.deepEqual([E.budget, E.business_state, E.state_plants_until], [2, 'active', state.Q.time + 12]);
  const hold = halted(), t = hold.Q.time, left = hold.S.actors.pps.factions.lewica.dissent;
  PolishProjects.capitalChoose(hold.Q, 'hold');
  assert.ok(hold.S.actors.pps.factions.lewica.dissent <= left);
  hold.Q.time = t + 11;
  assert.equal(PolishProjects.capitalDue(hold.Q), false);
  hold.Q.time = t + 12;
  assert.equal(PolishProjects.capitalDue(hold.Q), true, 'every year while it lasts');
  // Without our ministers the state does not run the factories for us.
  const outside = halted('external_support');
  outside.engine.goToScene('polish_event_factories_halt');
  assert.deepEqual(keys(outside.engine), ['settle', 'hold']);
  assert.match(page(outside.engine), /bo są niezadowoleni z polityki rządu, który popieramy/);
}));

// ---- 6. The countryside and the output

test('2.45 (6): powyżej 105 produkcja rośnie cztery razy wolniej; po pół roku wzrostu napięcie na wsi spada; początek reformy rolnej uspokaja wieś raz', () => {
  const grow = output => {
    const {Q, S} = game('en'), E = S.economy;
    E.shocks = [];
    Object.assign(E, {output, credit: 80, inflation_m: 0, business_state: 'quiet', business_pressure: 0, currency_regime: 'zloty'});
    PolishEconomy.settleEconomy(S, Q.time, 3, {});
    return {growth: E.last_growth, change: E.output_change};
  };
  const low = grow(90), high = grow(120);
  assert.ok(low.growth > 0 && high.growth > 0, JSON.stringify([low, high]));
  close(low.change, low.growth, 1e-6);
  close(high.change, high.growth * 0.25, 1e-6);
  const {Q, S} = game('en'), E = S.economy;
  E.shocks = [];
  Object.assign(E, {credit: 80, inflation_m: 0, currency_regime: 'zloty', unemployment: 8});
  S.society.agrarian_pressure = 60;
  const seen = [];
  // Good business keeps the output growing for the whole test.
  for (let i = 0; i < 9; i++) { Object.assign(E, {credit: 80, real_wage: 100, unemployment: 8, market_unemployment: 8}); PolishEconomy.settleEconomy(S, Q.time + i, 3, {}); seen.push(S.society.agrarian_pressure); }
  assert.ok(E.good_months >= 6, 'good months: ' + E.good_months);
  assert.ok(seen[8] < seen[4], JSON.stringify(seen));
});

// ---- 3 and 4. The characteristics

test('2.45 (3, 4): duże roboty państwa dają etatyzmowi 4, inne decyzje 3, a co miesiąc w resorcie gospodarczym pół punktu; uzwiązkowienie rośnie raz w roku', () => {
  const P = PolishProjects;
  assert.deepEqual(['public_works.employment', 'social_welfare.expand', 'finance_package.progressive'].map(P.etatismSeed), [4, 4, 3]);
  const seeds = (Q, run) => {
    const log = PolishRules.profileState(Q.S).log, from = log.length;
    run();
    return log.slice(from).map(e => [e.id, e.points]);
  };
  const c = member(game('en'), {labor: 'pps'}), {Q, S} = c;
  assert.deepEqual(seeds(Q, () => P.etatismMonth(Q)), [['etatism', 0.5]]);
  Object.assign(S.cabinet.portfolios, {labor: 'expert', finance: 'expert', economic: 'expert', interior: 'pps'});
  assert.deepEqual(seeds(Q, () => P.etatismMonth(Q)), [], 'only Labour, the Treasury, and Industry and Trade');
  S.cabinet.portfolios.labor = 'pps';
  S.cabinet.pps_mode = 'opposition';
  assert.deepEqual(seeds(Q, () => P.etatismMonth(Q)), []);
});

// ---- 7. The ministries of a premier of ours

test('2.45 (7): przy naszym premierze karta zaznacza Pracę i Sprawy Wewnętrzne, a zmiana premiera zmienia nietknięty wybór', () => {
  const {Q, S} = game('en'), G = PolishGovernment;
  S.parliament.clubs.forEach(k => { k.seats = {pps: 150, psl_wyzwolenie: 90, npr: 30, psl_piast: 60, pschd: 40, zln: 74}[k.id] || 0; });
  const draft = {configuration_id: 'left_labour', candidate_id: 'daszynski', pps_mode: 'member', seek_minority_support: false, portfolio_claim: []};
  assert.deepEqual(G.defaultClaim(Q, draft, null), ['labor', 'interior']);
  assert.deepEqual(G.defaultClaim(Q, Object.assign({}, draft, {candidate_id: 'thugutt'}), null), ['labor']);
});

// ---- 8. The relations and the lists

test('2.45 (8): dobre stosunki nie stygną we wspólnym rządzie ani przez pół roku po tym, jak je poprawiliśmy', () => {
  const {Q, S} = game('en'), G = PolishGovernment, t = T(1924, 2);
  clock(Q, t);
  S.history.reasons = [];
  S.actors.relations.npr = 75;
  G.settleRelations(Q, t);
  assert.equal(S.actors.relations.npr, 74, 'nothing keeps it');
  S.history.reasons.push({t: t - 3, kind: 'relation', actor: 'npr', delta: 5, reason: 'talks'});
  G.settleRelations(Q, t);
  assert.equal(S.actors.relations.npr, 74, 'improved three months ago');
  S.history.reasons.push({t: t - 2, kind: 'relation', actor: 'npr', delta: -5, reason: 'campaign:1924'});
  assert.equal(G.relationHeld(S, 'npr', t), true, 'the campaign of an election does not count');
  S.history.reasons.push({t: t - 1, kind: 'relation', actor: 'npr', delta: -2, reason: 'vote'});
  assert.equal(G.relationHeld(S, 'npr', t), false, 'made worse meanwhile');
  assert.equal(G.relationHeld(S, 'npr', t + 6), false, 'half a year has passed');
  Object.assign(S.cabinet, {pps_mode: 'member', party: 'psl_wyzwolenie', partner_ids: ['psl_wyzwolenie', 'npr', 'pps']});
  assert.equal(G.relationHeld(S, 'npr', t), true, 'in one cabinet');
  // A bad relation still returns to its usual level.
  S.actors.relations.npr = 20;
  G.settleRelations(Q, t);
  assert.equal(S.actors.relations.npr, 21);
});

test('2.45 (8): wspólna lista jest na stronie od stosunków 60 z każdym partnerem; bez żadnej strona nie przychodzi', () => {
  const {Q, S} = game('en'), G = PolishGovernment;
  Object.assign(S.actors.relations, {psl_wyzwolenie: 60, npr: 59, psl_piast: 30});
  assert.deepEqual(G.LIST_ORDER.slice(0, 4).filter(id => G.listShown(Q, id)), ['left_peasant']);
  assert.equal(G.anyListShown(Q), true);
  S.actors.relations.psl_wyzwolenie = 59;
  assert.equal(G.anyListShown(Q), false);
  clock(Q, 9);
  assert.equal(G.listEventDue(Q), false, 'September 1922 without a page of one answer');
});

// ---- 9. The follow-ups as events

const followGame = () => {
  const c = game(), {S} = c;
  c.Q.sejm_first_election_completed = 1;
  S.chapter.initiatives = S.chapter.initiatives || {pending: null, records: {}};
  Object.assign(PolishProjects.followState(S), {done: {match_monopoly: 1}, last: {stewards: 200}});
  return c;
};
const open = (S, kind, t, data = {}) => {
  const F = PolishProjects.followState(S), f = {id: kind + '-t' + t, kind, opened_at: t, from: t + 1, status: 'open', answer: null, answered_at: null, data};
  F.list.push(f);
  return f;
};

test('2.45 (9): dalsze ciągi ustaw są zdarzeniami, jedno w miesiącu, i czekają na odpowiedź', () => pl(() => {
  const {engine, Q, S} = followGame(), P = PolishProjects;
  Object.assign(S.cabinet, {status: 'active', pps_mode: 'opposition'});
  open(S, 'levy', 5);
  open(S, 'lwow_rally', 6);
  clock(Q, 8);
  assert.equal(P.followNext(Q).kind, 'levy', 'the longest waiting first');
  assert.deepEqual(['levy', 'lwow_rally'].map(k => P.followupAvailable(Q, k)), [true, false]);
  P.followScan(Q, 7);
  assert.equal(PolishRules.nextEvent(Q, ['polish_followup_levy', 'polish_followup_lwow_rally']), 'polish_followup_levy');
  engine.goToScene('polish_followup_levy');
  const first = choices(engine).find(c => c.ok);
  assert.match(first.subtitle, /^Koszt: /);
  choose(engine, first.id.split('.').pop());
  assert.equal(Q.month_actions, 0, 'no decision of the month');
  assert.equal(P.followNext(Q), null, 'one a month');
  clock(Q, 9);
  assert.equal(P.followNext(Q).kind, 'lwow_rally');
  // It waits as long as its ground stands, and no answer is taken for us.
  for (let t = 9; t < 16; t++) P.followScan(Q, t);
  clock(Q, 16);
  assert.equal(P.followState(S).list.find(f => f.kind === 'lwow_rally').status, 'open');
  // None of the scenes is a card any more.
  const scenes = fs.readdirSync(path.join(ROOT, 'source/scenes')).filter(f => f.startsWith('polish_followup_'));
  assert.equal(scenes.length, 17);
  for (const file of scenes) {
    const text = fs.readFileSync(path.join(ROOT, 'source/scenes', file), 'utf8');
    assert.match(text, /^tags: pl_event$/m, file);
    assert.doesNotMatch(text, /^is-card: true$/m, file);
  }
}));

test('2.45 (9): trzy pominięte sprawy i katastrofa bez wyboru resortu to zdania na stronie miesiąca', () => pl(() => {
  const {Q, S} = followGame(), P = PolishProjects;
  P.followState(S).silent_t = 20;
  assert.match(P.followNotices(S, 20)[0], /^Nie zajęliśmy się trzema sprawami, z którymi zwrócili się do nas ludzie, więc komuniści piszą, że PPS milczy w Sejmie\./);
  assert.deepEqual(P.followNotices(S, 21), []);
  // The disaster: a majority of the right without us.
  S.parliament.clubs.forEach(k => { k.seats = {pps: 40, psl_piast: 140, pschd: 60, zln: 150, psl_wyzwolenie: 34, npr: 20}[k.id] || 0; });
  Object.assign(S.cabinet, {party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'], supporter_ids: [], pps_mode: 'opposition', status: 'active'});
  S.cabinet.portfolios.labor = 'pschd';
  P.lawCardRecord(S, 'labor_inspection').history.push({t: 5, kind: 'outside', key: 'o0'});
  clock(Q, 30);
  P.followScan(Q, 29);
  assert.match(P.followNotices(S, 29).join(' '), /W katastrofie w fabryce giną robotnicy\. .*rząd ma większość bez nas i niczego nie zmienia, więc robotnicy mniej ufają PPS \(−2\)\./);
  assert.match([].concat(PolishParty.supportNotices(Q)).join(' '), /W katastrofie w fabryce/);
  assert.equal(P.followupAvailable(Q, 'factory_disaster'), false, 'no page with one answer');
}));

test('2.45 (2 A): gdy rząd potrzebuje naszych głosów, możemy zażądać, by zapałki produkowało państwo', () => pl(() => {
  const {engine, Q, S} = followGame(), P = PolishProjects, E = S.economy;
  S.parliament.clubs.forEach(k => { k.seats = {pps: 120, psl_piast: 90, pschd: 60, npr: 30, zln: 90, psl_wyzwolenie: 54}[k.id] || 0; });
  Object.assign(S.cabinet, {party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'npr'], supporter_ids: [], pps_mode: 'opposition', status: 'active'});
  const t = T(1925, 6);
  open(S, 'match_monopoly', t - 1);
  clock(Q, t);
  assert.equal(PolishGovernment.majorityWithoutPPS(S), false);
  engine.goToScene('polish_followup_match_monopoly');
  assert.deepEqual(keys(engine), ['a', 'b', 'c']);
  assert.deepEqual([option(engine, 'c').title, option(engine, 'c').subtitle.startsWith('Koszt: 0 jednostek środków. Rząd potrzebuje naszych głosów, więc ustępuje.')],
    ['Zażądaj, by zapałki produkowało państwo', true]);
  const budget = E.budget, revenue = PolishEconomy.yearRevenue(E);
  choose(engine, 'c');
  assert.match(page(engine), /Rząd ustępuje: państwo wykupuje fabryki zapałek i samo sprzedaje zapałki\./);
  assert.deepEqual([E.budget, E.state_matches, PolishEconomy.yearRevenue(E)], [budget - 1, t, revenue + 1]);
}));

// ---- 10. The cult of the assassin

test('2.45 (10): karta o kulcie zamachowca ma trzy odpowiedzi, bez mszy w obronie demokracji', () => {
  const source = fs.readFileSync(path.join(ROOT, 'source/scenes/polish_event_niewiadomski_cult.scene.dry'), 'utf8');
  assert.deepEqual((source.match(/^- @\w+/gm) || []).slice(0, 3), ['- @condemn', '- @disrupt', '- @stay_out']);
  assert.doesNotMatch(source, /democracy_mass/);
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes/polish_event_niewiadomski_cult.scene.json'), 'utf8'), /Msz[aęy] w obronie demokracji/);
});
