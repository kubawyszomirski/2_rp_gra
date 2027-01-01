'use strict';

// Z — 1.92 (the user's decisions of 13 XII 2026 on the twenty-first set of notes): the options of the Press card and of the Milicja in whole
// sentences, the Milicja and AS protect any number of matters at once (1–4); the roads outside the Sejm name what succeeds (5); the
// card „O cześć wam, panowie sarmaci…!” comes whenever Chjeno-Piast brings the cabinet down (6A); the line „Wnosimy projekt do Sejmu” of
// the twelve bill cards in whole sentences (7B); the debate follows the filing at once and the Sejm votes in the same month (8A); a passed
// bill ends the card on its result (9A); after a refused threat the card of the dispute asks at once whether to strike (10A); the options
// that cannot be chosen stand greyed in their places (11A); the card „Budżet w kryzysie” in plain sentences (12); no „Nie teraz” (13A).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === id));
const page = engine => flat(engine.ui.paragraphs);
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const BILLS = ['unemployment', 'labor_inspection', 'progressive_tax', 'public_works', 'workers_housing', 'tenants', 'old_age', 'army_oversight',
  'secular_school', 'autonomy', 'land_reform', 'abortion'];

test('1.92 (1, 2): the Press card says in whole sentences what the popular „Robotnik” and the reportage bring', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  PolishParty.pressView(Q);
  assert.equal(Q.pl_media_format_line, 'Koszt: 1 jednostka środków i decyzja miesiąca. „Robotnik” zdobędzie więcej czytelników (+10), także wśród inteligencji i drobnomieszczaństwa, ' +
    'i sam na siebie zarobi, ale czytelnicy będą mu mniej ufać (−5). Ta decyzja nie spodoba się Centrum PPS (+3).');
  assert.match(PolishParty.pressCampaignPreview(Q), /^Zyskujemy wyborców wśród .*, a połowę z nich traci nasz główny przeciwnik, endecja\.$/);
}));

test('1.92 (3, 4A): „Rozbuduj Milicję” without the two months; AS in one reason line; any number of matters protected at once', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 10;
  engine.goToScene('polish_party_militia');
  const expand = find(engine, 'polish_party_militia.expand');
  assert.equal(expand.subtitle, 'Koszt: 2 jednostki środków i decyzja miesiąca. Do Milicji wstępuje 150 ludzi (w sumie najwyżej 800), a ćwiczenia podnoszą jej ' +
    'wyszkolenie, więc lepiej chroni strajkujących i ma większe szanse w walce. Niezadowolenie Centrum PPS wzrasta (+3), bo partia ' +
    'się militaryzuje.');
  assert.doesNotMatch(expand.subtitle, /dwa miesiące/);
  S.militia.strength = 300;
  assert.match(PolishParty.militiaStatus(Q, 'as').reason, /^Wymaga co najmniej 500 członków i wyszkolenia na poziomie 3; teraz 300 członków i poziom \d\.$/);
  const scene = read('source/i18n/pl/scenes/party_affairs/polish_party_militia.scene.json');
  assert.match(scene, /w razie zamachu stanu może stanąć do walki po stronie, którą wybierze partia/);
  assert.doesNotMatch(scene, /naraz trzy/);
  // No limit: a Milicja with members protects a fourth and a fifth matter too.
  assert.match(read('source/rules/polish_politics.js'), /function militiaFree\(S\) \{\n\s+const m = S\.militia;\n\s+return !\(m\.banned \|\| !\(m\.strength > 0\)\);/);
  assert.deepEqual(PolishParty.allocateProtection(1, 20, 5).map(c => c.force), [4, 4, 4, 4, 4]);
}));

test('1.92 (5): the roads outside the Sejm name what is likely to succeed', () => {
  const source = read('source/rules/polish_projects.js');
  assert.match(source, /'Rząd raczej ustąpi i na dwa miesiące podniesie płace\.'/);
  assert.match(source, /'Właściciele raczej ustąpią i cofną podwyżki\.'/);
  assert.match(source, /'Minister raczej zostawi przepis w kodeksie\.'/);
});

test('1.92 (6A): the card of the coalition says how PPS voted when Chjeno-Piast brought the cabinet down', () => pl(() => {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.negotiation = { kind: 'cabinet', phase: 'draft', mandatory: true, draft: { pps_mode: 'opposition' } };
  const coalition = { configuration_id: 'chjeno_piast', movers: ['zln', 'pschd', 'psl_piast'], fallen_pm: 'nowak', fallen_name: 'Julian Nowak' };
  const text = extra => { S.cabinet_crisis = { status: 'open', coalition: Object.assign({}, coalition, extra) }; return PolishGovernment.onlyOppositionView(Q, ''); };
  assert.match(text({ pps_vote: 'no' }), /^PSL „Piast”, chadecja i endecja zawarły koalicję i uzgodniły skład nowego rządu, a Sejm odwołał rząd .+\. Głosowaliśmy przeciw, ale to nie wystarczyło\.$/);
  assert.equal(Q.pl_form_coalition, 1);
  assert.match(text({ pps_vote: null }), /Nasze głosy niczego by nie zmieniły\.$/);
  assert.match(text({ pps_vote: 'yes' }), /Głosowaliśmy razem z nimi za odwołaniem rządu\.$/);
  assert.match(text({ resigned: true, pps_vote: null }), /zawarły koalicję i uzgodniły skład nowego rządu, a dotychczasowemu wycofały poparcie, więc rząd .+ podał się do dymisji\.$/);
}));

test('1.92 (6A): a cabinet with PPS falls to the motion of Chjeno-Piast and the formation is the card of the coalition (N_B)', () => {
  const H = require('./helpers/strategies');
  let coalition = null;
  const log = console.log;
  console.log = () => {};
  try {
    H.runCampaign('N_B', 1922, { stopWhen: Q => Q.time > 19 || !!coalition, onMonth: engine => {
      const S = engine.state.qualities.S;
      if (S.cabinet_crisis && S.cabinet_crisis.coalition) coalition = S.cabinet_crisis.coalition;
    } });
  } finally { console.log = log; }
  assert.ok(coalition, 'the card of the coalition');
  assert.deepEqual([coalition.configuration_id, coalition.pps_vote], ['chjeno_piast', 'no']);
});

test('1.92 (7B): the line „Wnosimy projekt do Sejmu” of all twelve bill cards is in whole sentences', () => pl(() => {
  const source = read('source/rules/polish_projects.js');
  assert.match(source, /'Najwyższy dowódca będzie podlegał ministrowi spraw wojskowych, który odpowiada przed Sejmem\. Kosztuje to 1 jednostkę budżetu, a część wojska stanie się bardziej lojalna wobec legalnej władzy\.'/);
  const start = source.indexOf('    unemployment: {\n      card:') - 1;
  const files = [...source.slice(start).matchAll(/\n    ([a-z_]+): \{\n      card: \[[\s\S]*?\n      file: \['[^']*',\s+'([^']*)'\]/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(files.map(f => f[0]), BILLS);
  for (const [id, text] of files) {
    assert.doesNotMatch(text, /;|: /, id + ': whole sentences, without semicolons and colons');
    assert.match(text, /^[A-ZŁŚŻŹĆ].*\.$/, id);
  }
}));

test('1.92 (8A, 9A): filing a bill leads at once to its debate; a passed bill ends the card, a rejected one keeps „Poza Sejmem”', () => {
  for (const id of BILLS) {
    const scene = read('source/scenes/polish_bill_' + id + '.scene.dry');
    for (const key of ['file', 'c0', 'c1']) {
      assert.match(scene, new RegExp("PolishProjects\\.billFile\\(Q, '" + id + "', '" + key + "'\\);\\n!\\}\\ngo-to: polish_initiative_vote\\n"), id + '.' + key);
    }
  }
  pl(() => {
    const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
    Q.sejm_first_election_completed = 1;
    const r = PolishProjects.lawCardRecord(S, 'workers_housing'); r.window_from = Q.time; r.window_until = Q.time + 3;
    const t = Q.time;
    dendry.playCard(engine, 'polish_bill_workers_housing');
    choose(engine, 'polish_bill_workers_housing.file');
    assert.equal(engine.state.sceneId.split('.')[0], 'polish_initiative_vote');
    if (engine.state.sceneId === 'polish_initiative_vote') choose(engine, 'polish_initiative_vote.plain');
    assert.equal(Q.time, t, 'the Sejm votes in the month of the filing');
    assert.match(page(engine), /PPS wnosi projekt ustawy „[^”]+”\. Sejm rozpoczyna debatę\./);
    const passed = S.parliament.laws.at(-1).status === 'enacted';
    assert.deepEqual(choices(engine).some(c => c.id === 'polish_initiative_vote.nothing'), !passed);
    assert.deepEqual(choices(engine).some(c => c.id === 'polish_initiative_vote.finish'), passed);
    if (passed) choose(engine, 'polish_initiative_vote.finish');
    else { choose(engine, 'polish_initiative_vote.nothing'); choose(engine, 'root'); }
    assert.equal(Q.time, t + 1, 'the filing was the decision of the month');
    assert.equal(PolishProjects.initiativeVoteActive(Q), false, 'no urgent card of the debate left');
  });
});

test('1.92 (10A): after a refused threat the strike starts at once, within the decision of the threat', () => pl(() => {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 30; S.unions[id].readiness = 70; S.unions[id].trust = 50; }
  S.economy.real_wage = 75;
  for (const t of [1, 2, 3]) PolishUnions.watchWages(Q, t);
  const rec = PolishUnions.disputeRecord(S);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: the government refuses the threat
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_union_agenda');
  assert.match(find(engine, 'polish_union_agenda.threaten').subtitle, /Jeśli odmówi, od razu zdecydujemy, czy zaczynamy strajk\./);
  choose(engine, 'polish_union_agenda.threaten');
  assert.equal(engine.state.sceneId, 'polish_union_agenda.refused');
  assert.match(page(engine), /Rząd odrzuca nasze warunki\./);
  assert.deepEqual(choices(engine).map(c => c.title), ['Rozpoczynamy strajk', 'Nie podejmujemy walki']);
  assert.ok(!choices(engine).some(c => c.id === 'easy_discard'), 'no „Odłóż na rękę”');
  const t = Q.time;
  choose(engine, 'polish_union_agenda.start_now');
  choose(engine, 'polish_union_agenda.launch');
  assert.equal(rec.status, 'active');
  assert.equal(Q.time, t);
  assert.equal(S.turn.pending.action_id, 'union.threaten', 'the decision of the month is the threat');
  assert.deepEqual(S.history.actions.filter(a => a.t === t && a.action_id === 'union.strike').map(a => a.after_threat), [true]);
  assert.equal(Q.month_actions, 1, 'the threat and the strike are one decision of the month');
  assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'the card does not come back for this dispute');
}));

test('1.92 (11A, 13A): no folding of the unavailable options and no „Nie teraz” on the 22 cards', () => {
  assert.doesNotMatch(read('out/html/game.js'), /^\s+foldUnavailable\(/m);
  const scenes = ['polish_government_response', 'polish_budget_package', 'polish_pastoral_letter', 'polish_concordat_parliament',
    'government_affairs/polish_concordat_government', 'government_affairs/polish_gov_customs_war'].concat(['fund_crisis', 'coop_crisis', 'factory_disaster', 'levy', 'women_hell', 'works_offer', 'lwow_rally',
    'stewards', 'inspector', 'town_council', 'sickness_funds', 'second_chance', 'militia_arms', 'cartel', 'winter_evictions', 'farm_labourers']
    .map(k => 'polish_followup_' + k));
  assert.equal(scenes.length, 22);
  for (const s of scenes) {
    const text = read('source/scenes/' + s + '.scene.dry');
    assert.doesNotMatch(text, /^- @later$|^@later$/m, s);
    assert.doesNotMatch(read('source/i18n/pl/scenes/' + s + '.scene.json'), /Nie teraz/, s);
  }
});

test('1.92 (12): the card „Budżet w kryzysie” says why money is short and what the cabinet wants, in plain sentences', () => pl(() => {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities;
  PolishProjects.newPackage(Q, { instruments: ['broad'], necessary: false, reason: 'deficit' });
  PolishProjects.budgetCrisisView(Q);
  assert.match(Q.pl_bud_intro, /^Państwu brakuje pieniędzy, bo wydatki przewyższają dochody\. Rząd chce podnieść podatek obrotowy, który płacą sklepy, warsztaty i fabryki: budżet zyska, ale drobnomieszczaństwo odwróci się od partii, które go poprą\. Sejm głosuje /);
  assert.doesNotMatch(Q.pl_bud_intro, /poniżej zera|—/);
}));
