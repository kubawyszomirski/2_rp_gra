'use strict';

// Z — 1.75 (the user's decisions of 10 XII 2026 on the eleventh set of screenshots): after our own withdrawal there is no motion — a
// cabinet without a majority falls at once, one with a majority governs on (1); no sentence on who would count in the fighting of a coup
// (2); the open letter of the KPP once in chapter I, in April 1923 (3A); the outcome of the coup in the user's words (4); a shorter balance
// of the coup (5A); and the two elections of the President as two separate elections, each with our own decision (6).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).replace(/\s+/g, ' ').trim()})); // spaces as the page shows them
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === id));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

// Grabski tolerated by PPS from January 1924, at the review after three months; with `decides` a Sejm in which he has no majority without PPS.
// Z — 1.90 (decision 2A of 13 XII 2026): no review after three months; the card at the end of the term, after six.
function grabskiReview(decides) {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  if (decides) {
    const club = id => S.parliament.clubs.find(c => c.id === id);
    club('pps').seats += 265;
    for (const [id, n] of [['other', 134], ['zln', 83], ['pschd', 27], ['psl_piast', 21]]) club(id).seats -= n;
  }
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  PolishGovernment.beginFormation(Q, {reason: 'crisis', mandatory: true});
  PolishGovernment.setDraft(Q, 'configuration_id', 'expert');
  PolishGovernment.setDraft(Q, 'candidate_id', 'grabski');
  PolishGovernment.setDraft(Q, 'pps_mode', 'external_support');
  PolishGovernment.submitFormation(Q);
  for (let i = 0; i < 6; i++) { Q.time += 1; Q.month += 1; PolishGovernment.settleAgreements(Q); }
  assert.equal(PolishGovernment.responseCase(Q).kind, 'renewal');
  engine.goToScene('polish_government_response');
  return engine;
}

test('1.75 (1): po wycofaniu poparcia rząd z większością rządzi dalej, bez wniosku o odwołanie', () => pl(() => {
  const engine = grabskiReview(false), Q = engine.state.qualities, S = Q.S;
  const withdraw = find(engine, 'polish_government_support.withdraw');
  assert.equal(withdraw.subtitle, 'Koszt: 0 jednostek środków. Nasze porozumienia z gabinetem wygasają od razu. Rząd ma większość także bez naszych głosów, więc będzie rządził dalej.');
  const ballots = S.ballots.length;
  choose(engine, 'polish_government_support.withdraw');
  assert.equal(engine.state.sceneId, 'polish_government_support.governs');
  assert.match(page(engine), /Wycofaliśmy poparcie\s*Rząd ma większość także bez naszych głosów i rządzi dalej\./);
  assert.doesNotMatch(page(engine), /wniosek|odwołanie/);
  assert.deepEqual(choices(engine).map(c => c.id), ['root']);
  assert.deepEqual([S.cabinet.status, S.cabinet.pps_mode, S.ballots.length], ['active', 'opposition', ballots]);
  assert.ok(!S.cabinet.dismissal_motion || S.cabinet.dismissal_motion.status !== 'open', 'no motion is opened');
}));

test('1.75 (1): po wycofaniu poparcia rząd bez większości od razu podaje się do dymisji', () => pl(() => {
  const engine = grabskiReview(true), Q = engine.state.qualities, S = Q.S;
  assert.match(find(engine, 'polish_government_support.withdraw').subtitle, /Bez naszych głosów rząd nie ma większości, więc upadnie\.$/);
  choose(engine, 'polish_government_support.withdraw');
  assert.equal(engine.state.sceneId, 'polish_government_support.fallen');
  assert.match(page(engine), /Bez naszych głosów rząd stracił większość w Sejmie i podaje się do dymisji\. Rządzi tymczasowo, dopóki prezydent nie powoła nowego; zaczyna się tworzenie nowego rządu, a wyborów się nie zarządza\./);
  assert.deepEqual([S.cabinet.status, S.cabinet.fall_reason, S.cabinet_crisis.reason], ['caretaker', 'lost_majority', 'cabinet_fall']);
  assert.ok(S.history.reasons.some(r => r.kind === 'pps_withdrawal_outcome' && r.outcome === 'falls'));
}));

test('1.75 (2, 3A): karta „Niepokój w wojsku” bez zdania o walkach; list otwarty KPP tylko w kwietniu 1923', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  PolishSecurity.armyMoodView(Q);
  assert.equal(Q.pl_army_help, 'Słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego.');
  const at = (y, m) => { Q.time = PolishRules.timeOf(y, m); Q.year = y; Q.month = m; };
  at(1923, 4);
  assert.equal(PolishParty.kppLetterDue(Q), true);
  S.actors.communist_cooperation.letters = {letter_1923: 'refuse'};
  for (const [y, m] of [[1924, 4], [1925, 4], [1926, 4]]) {
    at(y, m);
    assert.equal(PolishParty.kppLetterDue(Q), false, y + '-' + m);
  }
}));

test('1.75 (4): wynik zamachu słowami użytkownika, a potem jedno zdanie o naszych organizacjach', () => pl(() => {
  const story = (resolution, organisations, outcome, contribution) => {
    const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
    S.coup.attempt = {resolution: Object.assign({fighting: true, strike: 0, militia_F: 0, long: false, F: {pils: 2, legal: 1}}, resolution),
      organisations: organisations, effects: null};
    Object.assign(S.coup, {outcome: outcome, pps_contribution: contribution, phase: 'resolved'});
    PolishSecurity.coupView(Q);
    return Q.pl_coup_story;
  };
  // The case of the screenshot: PPS backed Piłsudski with the railway workers and the Milicja, both too weak; Piłsudski won.
  assert.equal(story({stance: 'pils', strike: 0.02}, {rail: {base: 10}, militia: {executing: 30}}, 'pils_victory', 'none'),
    'Demonstracja zwolenników Piłsudskiego zakończyła się kilkudniowymi walkami w Warszawie i okolicach oraz setkami ofiar, zarówno wojskowych, jak i cywilnych. ' +
    'Oddziały wierne Marszałkowi okazały się zwycięskie, a rząd wraz z prezydentem podał się do dymisji. ' +
    'Nasze organizacje okazały się zbyt słabe, żeby skutecznie wesprzeć którąkolwiek ze stron.');
  assert.match(story({stance: 'legal', militia_F: 3}, {militia: {executing: 300}}, 'legal_victory', 'decisive'),
    /Oddziały wierne rządowi okazały się silniejsze, a zamach się załamał\. To nasze organizacje przechyliły szalę na korzyść rządu\.$/);
  assert.match(story({stance: 'pils', strike: 0.15}, {rail: {base: 30}}, 'pils_victory', 'none'), /Nasze organizacje wsparły Marszałka, ale o wyniku przesądziło wojsko\.$/);
  assert.match(story({stance: 'legal'}, {}, 'pils_victory', 'none'), /PPS poparła rząd tylko słowami, bez kolejarzy i Milicji\.$/);
  assert.match(story({stance: 'neutral', fighting: false}, {militia: {executing: 40}}, 'pils_victory', 'none'), /PPS nie poparła żadnej ze stron, a Milicja chroniła naszych ludzi\.$/);
  assert.match(story({stance: 'pils', long: true}, {}, 'pils_victory', 'none'),
    /^Demonstracja zwolenników Piłsudskiego zakończyła się kilkutygodniowymi walkami w Warszawie i okolicach oraz ponad tysiącem ofiar, zarówno wojskowych, jak i cywilnych\. Ugody nie dało się zawrzeć: w końcu zwyciężyły oddziały wierne Marszałkowi/);
  const settled = (() => {
    const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
    S.coup.attempt = {resolution: {stance: 'neutral', fighting: false, strike: 0, militia_F: 0, long: false, F: {pils: 1, legal: 1}}, organisations: {}, effects: null};
    Object.assign(S.coup, {outcome: 'constitutional_compromise', settlement: 'coup.offer.cabinet_change', pps_contribution: 'none', phase: 'resolved'});
    PolishSecurity.coupView(Q);
    return Q.pl_coup_story;
  })();
  // Z — 1.93 (decision 2B of 13 XII 2026): a compromise cabinet with a general of Piłsudski at Military Affairs; the President stays.
  assert.match(settled, /Obie strony zawarły w końcu ugodę\. Siły Piłsudskiego miały przewagę, więc to one dyktowały warunki ugody\. Rząd ustępuje, a jego miejsce zajmie rząd kompromisowy z premierem, którego akceptują obie strony\. Ministerstwo Spraw Wojskowych obejmie w nim jeden z generałów Piłsudskiego, pod nadzorem Sejmu, a sam Marszałek pozostanie bez urzędu\. Prezydent zachował stanowisko\./);
  assert.doesNotMatch(settled, /dwóch dniach/);
}));
