'use strict';

// Z — 1.73 (the user's decisions of 10 XII 2026 on the ninth set of screenshots): the card of a wage dispute says what the situation
// is and what caused it, that the activists of PPS lead the unions, how the communists and the government stand and what we can do
// (1A, with „ponieważ”); the subtitle of the strike says that the communists and the Milicja are choices (2); the government that
// gives way to a threat accepts our demands in a whole sentence (3); our demands on the repair of the currency open only when Grabski
// has no majority without PPS, in plain words (4B); the times that weigh on the cabinet in plain sentences (5).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const page = engine => flat(engine.ui.paragraphs);
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

function dispute() {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 30; S.unions[id].readiness = 70; S.unions[id].trust = 50; }
  S.economy.real_wage = 75;
  for (const t of [1, 2, 3]) PolishUnions.watchWages(Q, t);
  return engine;
}
function playDispute(engine) {
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_union_agenda');
}
function toMain(engine) {
  for (let i = 0; i < 60 && engine.state.sceneId !== 'main'; i++) {
    const all = engine.getCurrentChoices() || [];
    engine.choose(all.indexOf(all.filter(c => c.canChoose !== false)[0]));
  }
}
// A Sejm in which Grabski has no working support without PPS (the fixture of tests/rules-strike.test.js).
function ppsDecides(S) {
  const club = id => S.parliament.clubs.find(c => c.id === id);
  club('pps').seats += 265;
  for (const [id, n] of [['other', 134], ['zln', 83], ['pschd', 27], ['psl_piast', 21]]) club(id).seats -= n;
}
function grabskiSummary(decides) {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  if (decides) ppsDecides(S);
  Q.year = 1924; Q.month = 1; Q.time = PolishRules.timeOf(1924, 1);
  PolishGovernment.openCrisis(Q, 'fixture_fall', S.cabinet.id);
  PolishGovernment.openTolerationOffer(Q);
  engine.goToScene('polish_cabinet_formation');
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_cabinet_formation.variants'));
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_cabinet_formation.var_expert'));
  // Z — 1.89 (decision 18A): with nothing to set, the offer goes at once and the result follows.
  assert.equal(engine.state.sceneId, decides ? 'polish_cabinet_formation.summary' : 'polish_cabinet_formation.result');
  return engine;
}

test('1.73 (1A, 2): karta sporu mówi o sytuacji i jej przyczynie, o działaczach PPS w związkach, o nastawieniu stron i o tym, co możemy zrobić', () => pl(() => {
  const engine = dispute(), Q = engine.state.qualities;
  playDispute(engine);
  // Z — 1.89 (the user's note of 13 XII 2026): two sentences, the cause and who decides; the government and the communists in one
  // sentence; what a strike gives stands on its option (tests/rules-189.test.js).
  assert.equal(Q.pl_dsp_text, 'Ceny rosną szybciej niż zarobki, więc robotnicy w przemyśle i na kolei żądają podwyżek. ' +
    'W ich związkach przewodzą działacze PPS, więc to my decydujemy, czy podjąć walkę.');
  assert.equal(Q.pl_dsp_unions, undefined);
  assert.equal(Q.pl_dsp_note, undefined);
  assert.match(Q.pl_dsp_sides, /^Rząd [A-ZŁŚŻ]\S+ \S+ (łatwo ustąpi przed groźbą strajku|może ustąpić przed groźbą strajku|raczej nie ustąpi bez strajku|nie ustąpi bez strajku), a komuniści mają wśród robotników \S+( \S+)? wpływy\.$/);
  const text = page(engine);
  const order = [Q.pl_dsp_text, 'Przemysł: organizacja', Q.pl_dsp_sides].map(s => text.indexOf(s));
  assert.ok(order.every(i => i >= 0) && order.every((i, k) => k === 0 || i > order[k - 1]), JSON.stringify(order));
  // Z — 1.85 (the user's note of 13 XII 2026): a shorter cost line; the dispute of industry and the railways is in two branches.
  assert.match(find(engine, 'polish_union_agenda.start').subtitle, /^Koszt: \S+ jednostki środków na miesiąc strajku w każdej branży(; [^.]+)?\. Wygrany strajk podnosi płace na dwa miesiące i zjednuje PPS związki i wyborców\. Cel strajku oraz udział komunistów i Milicji wybierzemy na następnej stronie\.$/);
  assert.doesNotMatch(find(engine, 'polish_union_agenda.start').subtitle, /współpracę z komunistami/);
}));

// Z — 1.92 (decision 10A of 13 XII 2026): after the refusal the card asks at once whether to strike, so the dispute does not come back with
// the sentence of the refusal; the card opened again in that month opens on the page of the refusal, and the threat is gone (11A).
test('1.73 (1A), 1.92 (10A): po odrzuconej groźbie karta od razu pyta o strajk, bez opisu związków i bez „Odłóż na rękę”, a groźby już nie ma', () => pl(() => {
  const engine = dispute(), Q = engine.state.qualities, S = Q.S;
  const rec = PolishUnions.disputeRecord(S);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.99; // fixture: the government refuses the threat
  playDispute(engine);
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_union_agenda.threaten'));
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_union_agenda.start_now', 'polish_union_agenda.drop_now']);
  assert.match(page(engine), /Rząd odrzuca nasze warunki\./);
  assert.doesNotMatch(page(engine), /organizacja|gotowość do walki|komuniści/, 'no description of the unions');
  playDispute(engine);
  assert.equal(engine.state.sceneId, 'polish_union_agenda.refused', 'the card opens on the page of the refusal');
  assert.equal(Q.pl_dsp_threat_shown, 0, 'no threat any more');
  assert.equal(find(engine, 'polish_union_agenda.start_now').ok, true);
}));

test('1.73 (3): rząd, który ustępuje przed groźbą, przyjmuje nasze żądania w pełnym zdaniu', () => pl(() => {
  const engine = dispute(), Q = engine.state.qualities, S = Q.S;
  const rec = PolishUnions.disputeRecord(S);
  S.rng.rolls[`strike:${rec.id}:round:1`] = 0.01; // fixture: the government gives way
  playDispute(engine);
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_union_agenda.threaten'));
  assert.match(page(engine), /Rząd ustępuje przed groźbą strajku i przyjmuje nasze żądania: wyższe płace i lepsze warunki pracy\. Strajk nie będzie potrzebny, a porozumienie wejdzie w życie w przyszłym miesiącu\./);
  const source = read('source/rules/polish_unions.js');
  assert.doesNotMatch(source, /'Rząd ustępuje pod groźbą strajku: '/);
  assert.doesNotMatch(source, /'PPS przyjmuje ofertę: '/);
  assert.match(source, /'PPS przyjmuje ofertę rządu: ' \+ won\.won/);
}));

test('1.73 (4B): żądania w sprawie naprawy waluty tylko wtedy, gdy Grabski bez nas nie ma większości, i prostymi słowami', () => pl(() => {
  // The opening Sejm: Grabski has a working support without PPS, so there is nothing to ask for.
  // Z — 1.89 (decision 18A): nothing to set, so the offer went at once without the summary and without demands.
  const alone = grabskiSummary(false), A = alone.state.qualities;
  assert.equal(PolishGovernment.grabskiNeedsPps(A), false);
  assert.equal(alone.state.sceneId, 'polish_cabinet_formation.result');
  assert.equal(find(alone, 'polish_cabinet_formation.terms_menu'), undefined);
  // PPS decides: the demands open, in plain words.
  const engine = grabskiSummary(true), Q = engine.state.qualities;
  assert.equal(PolishGovernment.grabskiNeedsPps(Q), true);
  assert.equal(find(engine, 'polish_cabinet_formation.terms_menu').title, 'Nasze żądania w sprawie naprawy waluty');
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_cabinet_formation.terms_menu'));
  const text = page(engine);
  assert.match(text, /Naprawa waluty/);
  assert.match(text, /Grabski chce naprawić walutę, czyli zatrzymać inflację\. Bez naszych głosów nie ma większości w Sejmie, więc w zamian za nasze poparcie możemy postawić mu żądania, jak ma to zrobić\. Zmiana żądań nic nie kosztuje\./);
  assert.doesNotMatch(text, /stabiliz/i);
  const titles = choices(engine).map(c => c.title);
  assert.deepEqual(titles.slice(0, 3), ['Nie stawiamy żądań', 'Rozłóżmy naprawę w czasie i sfinansujmy ją pożyczką zamiast cięć',
    'Żądamy zasiłków dla bezrobotnych opłaconych podatkiem majątkowym']);
  assert.equal(find(engine, 'polish_cabinet_formation.terms_none').subtitle,
    'Grabski naprawia walutę według własnego planu: szybko tnie wydatki państwa i wprowadza podatek majątkowy.');
  engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === 'polish_cabinet_formation.terms_loan'));
  assert.equal(Q.S.negotiation.draft.stabilisation_terms, 'loan');
  assert.match(page(engine), /Nasze żądania: naprawa waluty rozłożona w czasie, z pożyczką zamiast cięć/);
  // An old save with Grabski's cabinet already tolerated on the loan keeps its gradual repair.
  assert.equal(PolishProjects.cabinetProfile({pm: 'grabski', stabilisation_terms: 'loan'}).stabilisation, 'gradual');
}));

test('1.73 (5): kryzys obciąża rząd i partie, które go popierają — proste zdania, także o PPS', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Object.assign(S.cabinet, {pm: 'grabski', pm_name: 'Władysław Grabski', party: null, partner_ids: [],
    supporter_ids: ['npr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'zln', 'pps'], pps_mode: 'external_support'});
  S.economy.last_growth = -1.5;
  PolishEconomy.settleGovernmentClimate(Q, Q.time);
  Q.time += 1;
  assert.equal(PolishParty.supportNotices(Q), 'Kryzys obciąża rząd Władysława Grabskiego. Wyborców tracą partie, które go popierają: ' +
    'Narodowa Partia Robotnicza, PSL „Wyzwolenie”, PSL „Piast”, chadecja i endecja. Tracimy ich także my, bo też popieramy ten rząd.');
  // PPS in the cabinet: the parties in it lose most, the supporters from outside less, and PPS with them.
  Object.assign(S.cabinet, {pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['pschd', 'pps'], supporter_ids: ['npr'], pps_mode: 'member'});
  PolishEconomy.settleGovernmentClimate(Q, Q.time);
  Q.time += 1;
  assert.equal(PolishParty.supportNotices(Q), 'Kryzys obciąża rząd Wincentego Witosa. Najwięcej wyborców tracą partie, które w nim zasiadają: ' +
    'PSL „Piast” i chadecja; mniej tracą te, które popierają go z zewnątrz: Narodowa Partia Robotnicza. Tracimy ich także my, bo PPS zasiada w tym rządzie.');
  PolishEconomy.settleGovernmentClimate(Q, Q.time);
  Q.time += 1;
  assert.equal(PolishParty.supportNotices(Q), 'Ciężkie czasy obciążają rząd, w którym zasiada PPS, więc tracimy część wyborców.', 'PPS alone in the next month');
  assert.doesNotMatch(read('source/rules/polish_party.js'), /w połowie także popierające|tracą w połowie/);
}));
