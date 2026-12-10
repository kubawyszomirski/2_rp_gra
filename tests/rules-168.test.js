'use strict';

// Z — 1.68 (the user's decisions of 5 XII 2026 on the fifth set of screenshots): no threat against a cabinet that has a majority without
// PPS (1A, also in rules-negotiation); the texts of the card of the army and „Stoimy z Marszałkiem” (2, 2A, also in notes-110); no card
// „Groźba zamachu” (3, in rules-coup); the crisis cabinet with fewer names (5A); the grudge of a union with its month and a year at most
// (6A, also in rules-165); the three answers on the Hromada (7); „Kogo reprezentujemy” (8A); the support of a cabinet the game appointed
// itself and the month on the card of support (9A); half a step of dues (10, also in rules-party); „Nie rób nic” on the bills of the right
// (11A, in rules-chapter2l155); and the name Akcja Socjalistyczna after the reorganisation of the Milicja (12B).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const gamePl = () => fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'game_pl.json'), 'utf8');
const others = S => S.parliament.clubs.map(c => c.id).filter(id => id !== 'pps');

test('1.68 (1A): groźba jest wyszarzona, gdy rząd ma większość bez PPS, a karta przeglądu mówi to prostym zdaniem', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  S.cabinet.pps_mode = 'external_support';
  S.cabinet.supporter_ids = ['pps'];
  assert.equal(PolishGovernment.majorityWithoutPPS(S), false, 'without other backers there is no majority without PPS');
  S.cabinet.supporter_ids = others(S).concat(['pps']);
  assert.equal(PolishGovernment.majorityWithoutPPS(S), true);
  assert.equal(PolishGovernment.governmentNeed(Q, others(S)[0], {}), 0);
  const status = PolishGovernment.supportOptionStatus(Q, 'bargain', 'ordinary', 'worker_protection');
  assert.deepEqual([status.available, status.reason], [false, 'Rząd ma większość także bez naszych głosów, więc groźba nic nie znaczy.']);
  assert.equal(PolishGovernment.supportOptionStatus(Q, 'persuade', 'ordinary', 'worker_protection').available, true, 'a request without a threat stays');
  const game = gamePl();
  // Z — 1.74 (decision 3B): the review card is one simple card; its text is built by PolishProjects.tolerationReviewText (tests/rules-174.test.js).
  assert.ok(!game.includes('Rząd ma większość także bez naszych głosów, więc nie możemy mu grozić'), 'the old review sentence is gone');
}));

test('1.68 (2, 2A): „Stoimy z Marszałkiem” poprawia stosunki z Piłsudskim i nie zmienia presji na zamach', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, factions = S.actors.pps.factions;
  Q.time = PolishRules.timeOf(1925, 11);
  S.coup.pressure = 42;
  S.coup.history.push({ t: Q.time - 1, pressure: 42, delta: 3.7, parts: { military_case: 1.7, authority: 2, no_cabinet: 0 } });
  PolishSecurity.settleArmyMood(Q, Q.time - 1);
  assert.equal(PolishSecurity.armyMoodDue(Q), true);
  engine.goToScene('polish_event_army_mood');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Głównym zapalnikiem sporu jest odsunięcie Piłsudskiego od przewodzenia wojsku\./);
  assert.match(text, /Słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego\./);
  const choice = engine.getCurrentChoices().find(c => c.id === 'polish_event_army_mood.stand_with');
  assert.equal(flat(choice.title), 'Stoimy z Marszałkiem');
  assert.match(flat(choice.subtitle), /^Koszt: 0 jednostek środków\. PPS publicznie staje po stronie Piłsudskiego/);
  const before = { relation: S.actors.relations.pilsudski, pressure: S.coup.pressure,
    dissent: ['pilsudczycy', 'centrum', 'lewica'].map(f => factions[f].dissent) };
  dendry.choose(engine, 'polish_event_army_mood.stand_with');
  assert.equal(S.actors.relations.pilsudski, before.relation + 6);
  assert.equal(S.coup.pressure, before.pressure, 'the pressure towards a coup does not change');
  const after = ['pilsudczycy', 'centrum', 'lewica'].map(f => factions[f].dissent);
  assert.ok(after[0] < before.dissent[0] && after[1] > before.dissent[1] && after[2] > before.dissent[2], JSON.stringify([before.dissent, after]));
  assert.match(flat(engine.ui.paragraphs), /PPS publicznie staje po stronie Marszałka w jego sporze z rządem i Sejmem\./);
}));

test('1.68 (3): karta „Groźba zamachu” nie przychodzi', () => {
  const Q = dendry.startGame(1922).state.qualities;
  Q.S.coup.pressure = 80;
  assert.equal(PolishSecurity.coupWarningDue(Q), false);
});

test('1.68 (5A): rząd kryzysowy po zamachu, bez nazwiska prezydenta i obalonego premiera', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  S.chapter_two = Object.assign({}, S.chapter_two, { legal: { member: false, attacked_pm: 'Wincenty Witos', decisive: false } });
  PolishSecurity.legalGovernmentView(Q);
  assert.equal(Q.pl_c2_lg_intro, 'Rząd, przeciw któremu wystąpili żołnierze Piłsudskiego, podał się do dymisji. Prezydent powołał ponadpartyjny rząd kryzysowy, ' +
    'który ma rządzić do wyborów; na jego czele stanął Aleksander Skrzyński. Popierają go partie, które nie stanęły po stronie Piłsudskiego.');
  assert.doesNotMatch(Q.pl_c2_lg_intro, /Wojciechowski|Witos|jedności narodowej/);
  S.chapter_two.legal.member = true;
  PolishSecurity.legalGovernmentView(Q);
  assert.equal(Q.pl_c2_lg_intro, 'Legalny rząd, w którym zasiada PPS, przetrwał zamach. Prezydent pozostaje na urzędzie.');
  S.cabinet.crisis = true;
  assert.match(PolishGovernment.governmentDisplay(Q).prime_minister, / — Rząd kryzysowy$/);
  const game = gamePl();
  for (const t of ['Wezwij do powołania rządu kryzysowego', 'Poprzyj rząd kryzysowy z zewnątrz']) assert.ok(game.includes(t), t);
}));

test('1.68 (6A): żal związku podaje miesiąc i wygasa po roku, a karta znika', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, rail = S.unions.rail, t = Q.time;
  rail.dissent = 20;
  rail.dissent_causes.push({ id: 'order:s9', amount: 10, status: 'open', at: t });
  assert.equal(PolishUnions.disputeCardAvailable(Q), true);
  engine.goToScene('polish_union_agenda');
  assert.match(flat(engine.ui.paragraphs), /Związek kolejarzy ma żal do kierownictwa PPS o to, że w lipcu 1922 wezwało do zakończenia strajku bez wywalczonych warunków\. Dopóki spór trwa, najdłużej rok, robotnicy tej branży niechętnie idą za wezwaniami partii/);
  PolishUnions.beginMonth(Q, { t: t + 11 });
  assert.equal(rail.dissent_causes[0].status, 'open', 'eleven months on, the grudge lasts');
  PolishUnions.beginMonth(Q, { t: t + 12 });
  assert.deepEqual([rail.dissent_causes[0].status, rail.dissent_causes[0].expired_at], ['expired', t + 12]);
  assert.equal(rail.dissent, 20, 'the dissent stays; only the dispute with the leadership ends');
  // An older cause without `at` reads its month from the id.
  rail.dissent_causes.push({ id: 'underfunded:s9:t' + (t + 2), amount: 3, status: 'open' });
  PolishUnions.beginMonth(Q, { t: t + 13 });
  assert.equal(rail.dissent_causes[1].status, 'open');
  PolishUnions.beginMonth(Q, { t: t + 14 });
  assert.equal(rail.dissent_causes[1].status, 'expired');
  Q.month_actions = 0;
  assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'without an open grudge the card leaves the hand');
}));

test('1.68 (7): Hromada — bez zdania o gorącym uczynku i trzy odpowiedzi użytkownika', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  PolishSecurity.hromadaView(Q);
  assert.equal(Q.pl_c2_h_intro, 'Białoruska Włościańsko-Robotnicza Hromada to masowy ruch chłopów i robotników białoruskich, który ściśle współpracuje z komunistami. ' +
    'Policja aresztowała setki jej działaczy, w tym posłów, a minister spraw wewnętrznych zapowiada jej rozwiązanie.');
  const titles = ['legality', 'hromada', 'silent', 'l_legality', 'l_hromada', 'l_silent'].map(id => flat(engine.game.scenes['polish_event_hromada.' + id].title));
  assert.deepEqual(titles, ['Bronimy posłów Hromady przed nielegalnym odebraniem immunitetu', 'Bronimy Hromady jako ruchu ludowego', 'Nic nie robimy',
    'Bronimy posłów Hromady przed nielegalnym odebraniem immunitetu', 'Bronimy Hromady jako ruchu ludowego', 'Nic nie robimy']);
  assert.ok(!gamePl().includes('gorącym uczynku'), 'no sentence on the question of the Marshal');
}));

test('1.68 (8A): karta nazywa się „Kogo reprezentujemy”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  assert.equal(flat(engine.game.scenes.polish_party_electoral_base.title), 'Kogo reprezentujemy');
  assert.ok(!gamePl().includes('Na kogo stawiamy'));
}));

test('1.68 (9A): poparcie rządu powołanego bez głosowania to suma posłów, a karta poparcia mówi, kiedy zdecydowaliśmy', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S, cabinet = S.cabinet;
  cabinet.support_seats = null;
  cabinet.pps_mode = 'external_support';
  cabinet.supporter_ids = others(S).concat(['pps']);
  const seats = S.parliament.clubs.reduce((sum, c) => sum + c.seats, 0);
  assert.equal(PolishGovernment.governmentDisplay(Q).support, seats + ' posłów popiera gabinet (większość)');
  assert.doesNotMatch(PolishGovernment.governmentDisplay(Q).support, /null/);
  cabinet.formed_at = PolishRules.timeOf(1922, 7);
  assert.equal(PolishGovernment.supportReason(Q), 'W lipcu 1922 poparliśmy ten rząd z zewnątrz. Minęło pół roku, więc możemy utrzymać poparcie bez zmian, postawić warunek albo je wycofać.');
  S.history.reasons.push({ t: PolishRules.timeOf(1922, 9), kind: 'chapter_two_government', choice: 'crisis_support', cabinet_id: cabinet.id });
  assert.match(PolishGovernment.supportReason(Q), /^W wrześniu 1922 poparliśmy ten rząd z zewnątrz\./);
  cabinet.support_reviewed_at = PolishRules.timeOf(1923, 3);
  assert.equal(PolishGovernment.supportReason(Q), 'W marcu 1923 ostatni raz zdecydowaliśmy o poparciu tego rządu. Minęło pół roku, więc możemy je utrzymać bez zmian, postawić warunek albo je wycofać.');
}));

test('1.68 (10): poziom składek zmienia zbiórkę o pół kroku', () => {
  // The save of January 1922 has no bonus of the unions to the collection, so the weight of the dues is seen alone.
  const raise = dendry.startJanuaryGame().state.qualities, lower = dendry.startJanuaryGame().state.qualities;
  for (const Q of [raise, lower]) { Q.S.economy.real_wage = 100; Q.S.economy.unemployment = 3; }
  const [r0, l0] = [raise.S.party_orgs.cash, lower.S.party_orgs.cash];
  PolishParty.duesChoose(raise, 'raise');
  PolishParty.duesChoose(lower, 'lower');
  const members = Q => Q.S.party_orgs.apparatus.member_index;
  assert.ok(Math.abs(raise.S.party_orgs.cash - r0 - Math.round(25 * members(raise) / 100) / 10) < 1e-9, 'dues 3 weigh 2.5, not 3');
  assert.ok(Math.abs(lower.S.party_orgs.cash - l0 - Math.round(15 * members(lower) / 100) / 10) < 1e-9, 'dues 1 weigh 1.5, not 1');
});

test('1.68 (12B): po przekształceniu Milicja nazywa się wszędzie Akcją Socjalistyczną', () => {
  const engine = dendry.startGame(1922);
  const Q = engine.state.qualities, S = Q.S, words = t => PolishRules.militiaWords(t, S);
  S.militia.stage = 1;
  assert.equal(words('Milicja PPS przerywa nabożeństwa.'), 'Milicja PPS przerywa nabożeństwa.', 'before the reorganisation nothing changes');
  S.militia.stage = 2;
  pl(() => {
    PolishRules.setLanguage('pl');
    assert.equal(words('Milicja PPS przerywa nabożeństwa.'), 'Akcja Socjalistyczna przerywa nabożeństwa.');
    assert.equal(words('siła Milicji, wysłać Milicję, z Milicją, nasza Milicja'), 'siła Akcji Socjalistycznej, wysłać Akcję Socjalistyczną, z Akcją Socjalistyczną, nasza Akcja Socjalistyczna');
    assert.equal(words('Milicjanci idą.'), 'Milicjanci idą.', 'only the name of the organisation');
    assert.equal(words('Milicja staje się Akcją Socjalistyczną.'), 'Milicja staje się Akcją Socjalistyczną.', 'a text that names AS stays');
  });
  assert.equal(words('The Milicja of PPS marches; our Milicja grows.'), 'Akcja Socjalistyczna of PPS marches; our Akcja Socjalistyczna grows.');
  engine.state.currentHands.main.push({ id: 'polish_party_militia', title: 'Milicja PPS', deck: 'main.party' });
  const card = PolishEngineHooks.deckView(engine, 'main.party').cards.find(c => c.id === 'polish_party_militia');
  assert.equal(card.title, 'Akcja Socjalistyczna', 'the card in the hand');
  assert.ok(/R\.militiaWords\(text, engine\.state\.qualities\.S\)/.test(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'game.js'), 'utf8')), 'every text on the screen passes the filter');
});
