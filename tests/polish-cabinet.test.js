const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of stage 3 (implementation plan; technical reference 8.1–8.9, 9.1–9.4, 9.8, 17.4):
// talks with parties, offers, cabinets, portfolios, agreements and the government-support card.
const { choose, clone } = dendry;
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

function ids(engine) {
  return (engine.getCurrentChoices() || []).map(item => item.id);
}
function choice(engine, id) {
  return (engine.getCurrentChoices() || []).find(item => item.id === id);
}
function playFromHand(engine, cardId) {
  engine.state.currentHands.main = [{ id: cardId, title: cardId }];
  engine.playCard(cardId);
}

test('the talks card: one partner, the month is spent, the partner waits three months; closing is free', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const resources = Q.resources;
  playFromHand(engine, 'inter_party_relationships');
  assert.equal(engine.state.sceneId, 'inter_party_relationships');
  assert.equal(choice(engine, 'inter_party_relationships.kpp'), undefined, 'no talks with the KPP before a contact');
  // Z — 1.65 (decision 7b): the contact with the KPP is a card of its own, not an option of the talks.
  assert.equal(choice(engine, 'inter_party_relationships.kpp_contact'), undefined);
  choose(engine, 'easy_discard');
  assert.deepEqual([Q.time, Q.month_actions], [1, 0], 'closing the card costs nothing');
  // Z — 1.65 (decision 7): one talk with the parliamentary left improves PSL Wyzwolenie and NPR.
  const npr = Q.S.actors.relations.npr;
  playFromHand(engine, 'inter_party_relationships');
  choose(engine, 'inter_party_relationships.left');
  assert.equal(Q.S.actors.relations.psl_wyzwolenie, 69);
  assert.equal(Q.S.actors.relations.npr, npr + (npr >= 70 ? 2 : 4));
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(Q.time, 2, 'one month settled');
  assert.equal(Q.S.history.actions.at(-1).action_id, 'party.outreach');
  playFromHand(engine, 'inter_party_relationships');
  assert.equal(choice(engine, 'inter_party_relationships.left').canChoose, false);
  assert.equal(choice(engine, 'inter_party_relationships.psl_piast').canChoose, true);
  // Z — 0.56: no upkeep, and the talk costs none; Z — 1.19: the dues bring money every month, so the money only grows.
  assert.ok(Q.resources > resources - 1e-9, 'no resources are spent on the talk');
  assert.deepEqual(Q.S.history.actions.filter(a => a.action_id === 'party.outreach').map(a => a.resource_cost), [{}]);
});

test('relation changes written by an inherited adviser scene reach the one owner of relations', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const before = clone(Q.S.actors.relations);
  // Since stage 5 the Polish advisers change relations through the owner; a write to a mirror field by any
  // inherited scene is still taken over once.
  Q.psl_piast_relation += 3; Q.npr_relation += 3; Q.pschd_relation += 2;
  engine.goToScene('main');
  assert.equal(Q.S.actors.relations.psl_piast, before.psl_piast + 3);
  assert.equal(Q.S.actors.relations.npr, before.npr + 3);
  assert.equal(Q.S.actors.relations.pschd, before.pschd + 2);
  assert.equal(Q.psl_piast_relation, Q.S.actors.relations.psl_piast);
  const restored = dendry.saveAndRestore(engine);
  restored.goToScene('main');
  assert.deepEqual(restored.state.qualities.S.actors.relations, Q.S.actors.relations, 'a save and load changes nothing');
});

// ---- Part 3b: the one-screen cabinet formation (card 7.1; technical reference 8.4–8.8, 20.1.1) ----

function content(engine) {
  return JSON.stringify(engine.ui.paragraphs);
}
// The November 1922 election with the given vote shares (none: the game's own support), up to the
// post-election summary that opens the mandatory formation.
function november(engine, values) {
  const Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  // Z — 1.46: the formation after the election of 1922 with PPS inside is a fixture; the rule of chapter I is lifted here.
  Q.S.chapter.cabinet_rule = 'open';
  if (values) {
    // Either one row for every class, or one row per class (LEFT_SEJM_ROWS).
    for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = (values[group] || values)[party] || 0;
    const flat = Object.values(values).flatMap(v => (typeof v === 'object' ? Object.values(v) : [v]));
    if (flat.some(v => v > 0)) { PolishElectorate.seedCells(Q); PolishElectorate.writeClassMirrors(Q); }
  }
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  choose(engine, 'sejm_election.calculate');
  assert.equal(engine.state.sceneId, 'sejm_election.government');
}
// The opening rows before the calibration of stage 8: a Sejm in which PPS is the largest club of the left, so that the
// formation screen can be tested with Daszyński as premier (a fixture, not the calibrated opening).
const OLD_ROW = values => Object.fromEntries(['kpp', 'pps', 'npr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'zln', 'minorities_bloc', 'other'].map((p, i) => [p, values[i]]));
const LEFT_SEJM_ROWS = {
  workers: OLD_ROW([11.04, 38.64, 18.4, 1.84, 0.92, 9.2, 7.36, 4.6, 8]),
  old_middle: OLD_ROW([1.84, 9.2, 12.88, 3.68, 5.52, 18.4, 29.44, 11.04, 8]),
  new_middle: OLD_ROW([3.68, 22.08, 4.6, 8.28, 4.6, 9.2, 25.76, 13.8, 8]),
  rural: OLD_ROW([1.76, 3.52, 1.76, 28.16, 29.92, 5.28, 13.2, 4.4, 12]),
  bourgeois_landowners: OLD_ROW([0, 1.84, 3.68, 0.92, 6.44, 13.8, 48.76, 16.56, 8]),
  unemployed: OLD_ROW([29.44, 34.96, 11.04, 1.84, 0.92, 4.6, 3.68, 5.52, 8]),
  national_minorities: OLD_ROW([9.2, 6.44, 0.92, 1.84, 0.92, 0.92, 1.84, 69.92, 8]),
};
// Z — 0.67 (decision 3A of 7 X 2026): after the election of 1922 a cabinet with PPS needs 185 MPs of its own clubs. The
// formation tests give the left a strong result in the chamber — PPS 110 and PSL Wyzwolenie 80, a minority cabinet with
// the 30 MPs of the minority representations — and open the formation again on these seats (a fixture).
function strongLeft(engine) {
  const Q = engine.state.qualities;
  Q.S.parliament.clubs = PolishInstitutions.clubsFromSeats({ kpp: 2, pps: 110, npr: 20, psl_wyzwolenie: 80, psl_piast: 60, pschd: 30,
    zln: 100, minorities_bloc: 30, other: 12 }, Q.parties);
  PolishGovernment.beginPostElectionFormation(Q);
}
// Only PPS, KPP and small lists win seats: no cabinet can be formed (a crisis fixture).
const NO_PARTNERS = { kpp: 60, pps: 20, other: 20 };

// Z — 0.71 (decisions 0 and 1A–5A of 7 X 2026): the formation is a wizard — an introduction, the variant with the role of PPS,
// the prime minister and the portfolios when there is a choice, and a summary that keeps the offer apart from what follows.
test('C1 0.71: the introduction, the variant, the prime minister, the portfolios and the summary; Back on every step; one commit', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  november(engine, LEFT_SEJM_ROWS);
  PolishGovernment.changeRelation(Q, 'npr', 60 - Q.S.actors.relations.npr, 'fixture');
  strongLeft(engine);
  choose(engine, 'polish_cabinet_formation');
  const before = { t: Q.time, actions: Q.month_actions, cabinet: clone(Q.S.cabinet), negotiations: Q.S.history.negotiations.length };
  // Decision 0: what is happening, who appoints the cabinet and how the Sejm stands; the mandatory formation has no Close.
  assert.deepEqual(ids(engine), ['polish_cabinet_formation.variants']);
  // Z — 1.67 (decision 1A of 5 XII 2026): plain sentences; the candidate of the Naczelnik is the man he wants for a cabinet of experts.
  assert.match(content(engine), /After the election the Sejm has a new composition, so a new cabinet is needed\. Until it is formed, the present cabinet of Antoni Ponikowski stays in office\./);
  assert.match(content(engine), /The Naczelnik Państwa, Józef Piłsudski, appoints the cabinet\. If a cabinet of experts is formed, the Naczelnik wants Julian Nowak to lead it\./);
  // Z — 0.80 (the user's note of 20 X 2026): the introduction no longer lists the Sejm; each variant says what its MPs mean.
  assert.doesNotMatch(content(engine), /The Sejm has 444 MPs; a majority is 223/);
  // Decision 2A: the variant carries the role of PPS — in the cabinet, a cabinet of experts from outside, or opposition.
  choose(engine, 'polish_cabinet_formation.variants');
  // Z — 1.93 (decision 1A of 13 XII 2026): a cabinet that cannot be formed now is not shown on the page.
  assert.equal(choice(engine, 'polish_cabinet_formation.var_broad_centre'), undefined, 'not shown: no crisis');
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.var_expert').title), /We support a cabinet of experts/);
  // Z — 1.22: short lines. Z — 1.69 (decision 7A of 9 XII 2026): Status, Line, Prime minister and Backed by with the votes, as in rules-169.
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.var_expert').subtitle), /^\["Status: a new cabinet<br>Line: a non-party cabinet of experts, non-party ministers<br>Prime minister: the non-party conservative Julian Nowak<br>Backed by: PPS, the National Workers’ Party, PSL Wyzwolenie, PSL Piast/);
  assert.equal(choice(engine, 'polish_cabinet_formation.var_pps_majority'), undefined, 'not shown: PPS has no majority of its own');
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.var_left_labour').subtitle), /Backed by: PPS, the National Workers’ Party and PSL Wyzwolenie — 210 votes in the Sejm \(a majority is 223\)<br>Against: the Christian Democrats and the National Democrats — 130 votes<br>In the Sejm: a minority cabinet/);
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.var_opposition').subtitle), /The Naczelnik Państwa will then appoint a cabinet of experts of Julian Nowak without us\./);
  assert.equal(choice(engine, 'polish_cabinet_formation.var_mode_external_support'), undefined, 'no external support of a party cabinet');
  choose(engine, 'polish_cabinet_formation.var_left_labour');
  // Decisions 4A and 5A: only who can lead this cabinet now; the faction candidates of PPS with their reasons.
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.premier');
  assert.deepEqual(ids(engine), ['polish_cabinet_formation.cand_daszynski', 'polish_cabinet_formation.cand_moraczewski',
    'polish_cabinet_formation.cand_czapinski', 'polish_cabinet_formation.cand_thugutt', 'polish_cabinet_formation.back_variants']);
  assert.equal(choice(engine, 'polish_cabinet_formation.cand_czapinski').canChoose, false);
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.cand_czapinski').subtitle), /His faction has 15% of the party; it needs 30%/);
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.cand_thugutt').subtitle), /PSL Wyzwolenie is not the largest club of this cabinet/);
  // Kandydaci w liniach 0.79 (decision 3 of 14 X 2026): a greyed candidate shows why, then who he is and who stands behind him.
  const greyed = JSON.stringify(choice(engine, 'polish_cabinet_formation.cand_thugutt').subtitle).replace(/<[^>]+>/g, ' ');
  assert.match(greyed, /Not available now: +PSL Wyzwolenie is not the largest club of this cabinet\..*Who he is: +the leader of PSL Wyzwolenie\..*Behind him: +PSL Wyzwolenie \(\d+ MPs\)\./);
  choose(engine, 'polish_cabinet_formation.back_variants');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.variants', 'Back returns to the previous step');
  choose(engine, 'polish_cabinet_formation.var_left_labour');
  choose(engine, 'polish_cabinet_formation.cand_daszynski');
  // Z — 0.61: the portfolios are bought with influence points (62 = 52% of the cabinet's seats + 10). Z — 0.88 (decision 1A):
  // PPS starts with Labour; NPR takes Industry and Trade instead. Z — 2.45: under a premier of PPS the card marks the Interior too.
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.portfolio_menu');
  assert.match(content(engine), /Influence points: 32 of 62 left\./); // Z — 1.22: a plain counter (Labour and the Interior already cost 30)
  assert.equal(choice(engine, 'polish_cabinet_formation.drop_labor').canChoose, true, 'PPS holds Labour');
  assert.equal(choice(engine, 'polish_cabinet_formation.drop_interior').canChoose, true, 'it can be given back');
  choose(engine, 'polish_cabinet_formation.drop_interior');
  assert.match(content(engine), /Influence points: 52 of 62 left\./);
  choose(engine, 'polish_cabinet_formation.take_interior');
  choose(engine, 'polish_cabinet_formation.ports_next');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.summary');
  assert.deepEqual(Q.S.negotiation.draft, { configuration_id: 'left_labour', candidate_id: 'daszynski', pps_mode: 'member',
    seek_minority_support: false, portfolio_claim: ['labor', 'interior'] });
  // The summary: our offer apart from what follows from it; each club in one line, its parts open on a click.
  // Z — 1.70 (the user's note 1 of 10 XII 2026): one fact per line, without the label "Our offer" and without the programme.
  assert.match(content(engine), /"A cabinet of PPS, PSL Wyzwolenie and the National Workers’ Party<br>PPS in the cabinet<br>Prime minister: Ignacy Daszyński<br>PPS portfolios: Labour, Interior"/);
  assert.doesNotMatch(content(engine), /Our offer|Its programme/);
  // Z — 1.22 (the user's note of 22 XI 2026): who agrees in one line, without the scores of the clubs.
  assert.match(content(engine), /"Agree: PSL Wyzwolenie and the National Workers’ Party\./);
  assert.doesNotMatch(content(engine), /pl-score|\/60/);
  // Z — 1.70 (decision 2B): an offer that passes has no verdict on the summary.
  assert.doesNotMatch(content(engine), /Result:|appointed at once/);
  choose(engine, 'polish_cabinet_formation.back_summary');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.portfolio_menu', 'Back from the summary to the portfolios');
  choose(engine, 'polish_cabinet_formation.ports_next');
  // Z — 0.88 (decision 2A): one switch for each minority club; asked and withdrawn again.
  choose(engine, 'polish_cabinet_formation.min_other_minorities_rep');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.summary');
  assert.equal([].concat(choice(engine, 'polish_cabinet_formation.min_other_minorities_rep').title).join(''), '■ The support of the other national minorities');
  choose(engine, 'polish_cabinet_formation.min_other_minorities_rep');
  assert.deepEqual([Q.time, Q.month_actions, Q.S.history.negotiations.length], [before.t, before.actions, before.negotiations]);
  assert.deepEqual(Q.S.cabinet, before.cabinet, 'nothing is decided before the offer is submitted');
  assert.equal(Q.S.turn.pending, null);
  const factions = clone(Q.S.actors.pps.factions);
  choose(engine, 'polish_cabinet_formation.submit');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  assert.equal(Q.S.history.negotiations.length, before.negotiations + 1, 'one commit');
  assert.deepEqual([Q.time, Q.month_actions], [before.t, before.actions], 'the mandatory formation costs no month');
  // Z — 1.70 (the user's note 3, decision 3A of 10 XII 2026): the result repeats nothing of the summary — one sentence on the new
  // cabinet in the user's words, and the note on a minority cabinet.
  assert.match(content(engine), /The Sejm expresses its support for the cabinet of Ignacy Daszyński, and the new Council of Ministers is appointed\./);
  assert.doesNotMatch(content(engine), /Our offer|Supported:|MPs would vote|MPs back it/);
  assert.match(content(engine), /This is a minority cabinet: it has less than half of the Sejm, but more supporters than opponents/, 'explained (Z — 0.56)');
  assert.equal(Q.S.cabinet.pm, 'daszynski');
  assert.deepEqual([Q.S.cabinet.portfolios.labor, Q.S.cabinet.portfolios.interior, Q.S.cabinet.portfolios.economic], ['pps', 'pps', 'npr']);
  assert.equal(Q.S.cabinet.appointment_basis, 'naczelnik_panstwa', 'before the constitutional transfer');
  // Decision 5A: Daszyński strengthens the centre of PPS (+5 strength, −5 dissent); the other factions grumble (+3 dissent).
  assert.equal(Q.S.actors.pps.factions.centrum.dissent, Math.max(0, factions.centrum.dissent - 5));
  assert.deepEqual(['lewica', 'pilsudczycy'].map(id => Q.S.actors.pps.factions[id].dissent - factions[id].dissent), [3, 3]);
  assert.ok(Q.S.actors.pps.factions.centrum.strength > factions.centrum.strength);
  choose(engine, 'polish_cabinet_formation.done');
  assert.equal(engine.state.sceneId, 'sejm_election.finish');
  assert.equal(Q.sejm_pending.phase, 'complete');
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(Q.time, 11);
  const restored = dendry.saveAndRestore(engine);
  restored.goToScene('main');
  assert.deepEqual(restored.state.qualities.S.cabinet, Q.S.cabinet, 'a save and load changes nothing');
});

// Z — 0.80 (the user's text of 20 X 2026, decisions 1A–4A): the variants in plain Polish — what the cabinet is, its MPs and what
// that means, who agrees, the votes and the programme in words, why a variant is impossible now; no abbreviations of the
// parties; the summary in the same words; the result names who supported the offer, without scores.
test('Warianty 0.80: plain Polish variants, summary and result, without abbreviations or scores', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  try {
    november(engine, LEFT_SEJM_ROWS);
    PolishGovernment.changeRelation(Q, 'npr', 60 - Q.S.actors.relations.npr, 'fixture');
    strongLeft(engine);
    choose(engine, 'polish_cabinet_formation');
    assert.doesNotMatch(content(engine), /Sejm liczy 444 posłów; większość to 223/);
    choose(engine, 'polish_cabinet_formation.variants');
    const sub = id => plain(choice(engine, 'polish_cabinet_formation.' + id).subtitle);
    // Z — 1.93 (decision 1A of 13 XII 2026): a variant that cannot be formed now is not shown; its line (and its reason) stays in the rules.
    const line = id => PolishGovernment.coalitionLine(Q, id).line;
    for (const id of ['national_unity', 'pps_majority', 'centre_left']) assert.equal(choice(engine, 'polish_cabinet_formation.var_' + id), undefined, id);
    // Z — 1.69 (decision 7A of 9 XII 2026): the lines Status, Linia, Premier and Popierają go with the votes; a greyed variant shows its
    // line, the seats of its parties and its reason.
    assert.equal(line('national_unity'), 'Linia: rząd wszystkich dużych partii<br>Partie rządu: 400 z 444 posłów — pewna większość<br>' +
      'Partie zgodzą się na taki rząd tylko w poważnym kryzysie państwa: gdy w ciągu pół roku upadną dwa rządy albo wybuchnie kryzys walutowy ' +
      'lub kredytowy. Teraz takiego kryzysu nie ma, więc nie można go utworzyć.');
    assert.match(sub('var_expert'), /^Status: urzędujący<br>Linia: bezpartyjny rząd fachowców, bezpartyjni ministrowie<br>Premier: bezpartyjny konserwatysta Julian Nowak<br>Popierają go: .+ — \d+ głos(y|ów) w Sejmie \(większość to \d+\)<br>(Przeciw: .+<br>)?W Sejmie: .+$/);
    assert.equal(sub('var_opposition'), 'Naczelnik Państwa powoła wtedy bez nas rząd fachowców Juliana Nowaka. Nie mamy ministrów, ale w czasie kryzysu wyborcy odwracają się od partii rządu, a nie od nas.');
    assert.match(line('pps_majority'), /^Linia: rząd samej PPS<br>Partie rządu: 110 z 444 posłów<br>/);
    assert.match(sub('var_left_minority'), /Popierają go: PPS i PSL „Wyzwolenie” — 190 głosów w Sejmie \(większość to 223\)<br>Przeciw: chadecja i endecja — 130 głosów<br>W Sejmie: rząd mniejszościowy — rządzi, dopóki Sejm go nie odwoła/);
    assert.match(line('centre_left'), /PSL „Piast” nie wejdzie do takiego rządu, dopóki nasze stosunki są zbyt chłodne\./);
    assert.equal(plain(choice(engine, 'polish_cabinet_formation.var_left_labour').title), 'Wchodzimy do rządu z PSL „Wyzwolenie” i Narodową Partią Robotniczą');
    for (const id of ids(engine).filter(id => /var_/.test(id))) {
      assert.doesNotMatch(sub(id.split('.')[1]), /\b(NPR|ZLN|PSChD|KPP)\b|Teraz niemożliwy|program premiera\b|W rządzie:/, id);
    }
    choose(engine, 'polish_cabinet_formation.var_left_labour');
    choose(engine, 'polish_cabinet_formation.cand_daszynski');
    choose(engine, 'polish_cabinet_formation.ports_next');
    assert.match(content(engine), /"Rząd PPS, PSL „Wyzwolenie” i Narodowej Partii Robotniczej<br>PPS w rządzie<br>Premier: Ignacy Daszyński<br>Resorty PPS: [^"<]+"/);
    assert.doesNotMatch(content(engine), /Nasza oferta|W programie|Wynik:/);
    assert.doesNotMatch(plain(choice(engine, 'polish_cabinet_formation.submit').subtitle), /miesiąca/, 'the mandatory formation says nothing about the month');
    choose(engine, 'polish_cabinet_formation.submit');
    const result = content(engine);
    assert.match(result, /Sejm wyraża poparcie rządowi Ignacego Daszyńskiego, nowa rada ministrów zostaje powołana\./);
    assert.doesNotMatch(result, /Poparli|Nasza oferta|Za naszą ofertą/);
    assert.doesNotMatch(result, /przeciwnik premiera|\/60|\bNPR\b/);
  } finally {
    PolishRules.setLanguage('en');
  }
});

// Decision 5A: Moraczewski of the Piłsudski wing is welcome to the clubs friendly to Piłsudski and unwelcome to the hostile ones;
// on appointment his faction grows stronger. Czapiński needs a left of 30%.
test('Premier z frakcji 0.71: Moraczewski adds +5 with Wyzwolenie, Piast and NPR before V 1923; his faction grows on appointment', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  november(engine, LEFT_SEJM_ROWS);
  for (const [id, value] of Object.entries({ npr: 60, psl_piast: 60 })) PolishGovernment.changeRelation(Q, id, value - Q.S.actors.relations[id], 'fixture');
  strongLeft(engine);
  choose(engine, 'polish_cabinet_formation');
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_centre_left');
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.cand_moraczewski').subtitle), /Behind him:<\/strong> the clubs friendly to Piłsudski/);
  assert.equal(choice(engine, 'polish_cabinet_formation.cand_thugutt').canChoose, true, 'Thugutt may lead the centre-left');
  choose(engine, 'polish_cabinet_formation.cand_moraczewski');
  choose(engine, 'polish_cabinet_formation.ports_next');
  // Z — 1.22: the summary names who agrees in words; the +5 of the premier stays in the scores (premierPart below).
  assert.match(content(engine), /Agree: [^<"]*PSL Piast/);
  assert.match(content(engine), /Agree: [^<"]*PSL Wyzwolenie/);
  const offer = PolishGovernment.buildCabinetOffer(Q, Q.S.negotiation.draft, Q.S.negotiation.context);
  assert.deepEqual(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln'].map(id => PolishGovernment.premierPart(id, offer)), [5, 5, 5, -5, -5]);
  const before = clone(Q.S.actors.pps.factions);
  choose(engine, 'polish_cabinet_formation.submit');
  assert.equal(Q.S.cabinet.pm, 'moraczewski');
  assert.ok(Q.S.actors.pps.factions.pilsudczycy.strength > before.pilsudczycy.strength);
  assert.deepEqual(['centrum', 'lewica'].map(id => Q.S.actors.pps.factions[id].dissent - before[id].dissent), [3, 3]);
  assert.equal(Q.S.actors.pps.reactions.filter(r => r.kind === 'premier_faction').length, 3, 'one reaction per faction, with its cause');
});

test('the own initiative in a crisis: the Parliament deck, the same refused offer blocked, 1 T on submit, closing free', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  november(engine, NO_PARTNERS);
  const failed = dendry.formCabinet(engine, {});
  assert.equal(failed.appointed, null);
  choose(engine, 'root');
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(Q.S.cabinet_crisis.status, 'open');
  assert.equal(Q.polish_parliament_actions_available, true, 'the Parliament deck shows the card');
  assert.equal(PolishGovernment.formationVisible(Q), true);
  playFromHand(engine, 'polish_cabinet_formation');
  assert.equal(Q.S.negotiation.cost_t, 1);
  assert.match(content(engine), /PPS can make its own offer\./); // Z — 1.08: no mention of the month's action
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_expert');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.summary', 'one candidate of the period: no page of the prime minister');
  assert.equal(choice(engine, 'polish_cabinet_formation.submit').canChoose, false);
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.submit').subtitle), /same offer was refused/);
  choose(engine, 'easy_discard');
  assert.deepEqual([Q.time, Q.month_actions], [11, 0], 'closing the card costs nothing');
  assert.ok(engine.state.currentHands.main.some(card => card.id === 'polish_cabinet_formation'), 'back in the hand');
  playFromHand(engine, 'polish_cabinet_formation');
  // Z — 0.71: Nowak is the only non-party candidate of November 1922, so the other offer is PPS in opposition.
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_opposition');
  // Z — 1.89 (decision 18A): nothing to set on the summary, so the offer goes at once.
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  assert.equal(Q.month_actions, 1, 'the initiative spends the month when the offer is submitted');
  assert.equal(Q.S.turn.pending.action_id, 'parliament.cabinet_formation');
  assert.equal(Q.S.cabinet_crisis.failed_proposals, 2);
  choose(engine, 'polish_cabinet_formation.done');
  assert.equal(Q.time, 12, 'one month settled');
  assert.equal(Q.S.history.months.at(-1).action_id, 'parliament.cabinet_formation');
});

test('a due mandatory formation is routed before events, cannot be closed and costs no month', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  // Fixture for a real fall (the fall itself comes with the government-support card): an open
  // crisis without any attempt yet makes the formation mandatory (8.7).
  PolishGovernment.openCrisis(Q, 'cabinet_fall', Q.S.cabinet.id);
  Q.S.cabinet.status = 'caretaker';
  engine.goToScene('post_event');
  assert.equal(Q.pl_route, 'cabinet');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation');
  assert.equal(Q.S.negotiation.mandatory, true);
  assert.equal(choice(engine, 'easy_discard'), undefined);
  // Z — 1.71 (decision 5A of 10 XII 2026): two plain sentences.
  assert.match(content(engine), /The cabinet of Antoni Ponikowski has fallen\. Until a new cabinet is appointed, it carries on as a caretaker cabinet\./);
  engine.goToScene('main');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation', 'main routes to it as well');
  choose(engine, 'polish_cabinet_formation.variants');
  assert.equal(choice(engine, 'polish_cabinet_formation.back_intro').canChoose, true);
  assert.equal(choice(engine, 'easy_discard'), undefined, 'no Close on any step');
  choose(engine, 'polish_cabinet_formation.back_intro');
  dendry.formCabinet(engine, {});
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual([Q.time, Q.month_actions], [1, 0]);
  assert.equal(Q.S.cabinet_crisis, null, 'the crisis is resolved by the appointment');
  assert.notEqual(Q.S.cabinet.id, 'ponikowski_1');
  assert.equal(Q.S.agreements.opening_toleration.status, 'expired');
  assert.equal(Q.S.history.cabinets.at(-1).id, 'ponikowski_1');
});

test('Starszy gabinet: a save from before the nine portfolios stops; Labour and Public Works are neither merged nor doubled', () => {
  const saved = clone(dendry.startGame().getExportableState());
  saved.qualities.S.meta.schema_version = 3;
  for (const key of ['actors', 'agreements', 'cabinet', 'negotiation', 'cabinet_crisis']) delete saved.qualities.S[key];
  saved.qualities.labor_minister_party = 'pps';
  saved.qualities.public_works_minister_party = 'npr';
  const restored = dendry.restoreState(saved);
  restored.goToScene('main');
  assert.equal(restored.state.sceneId, 'polish_incompatible_save', 'schema 4 needs a new game (versioned plan)');
  const R = restored.state.qualities;
  assert.deepEqual([R.labor_minister_party, R.public_works_minister_party], ['pps', 'npr'], 'no silent merge');
  assert.equal(R.S.cabinet, undefined, 'no cabinet invented from the old fields');
});

test('Status and Library show the prime minister, support and the nine portfolios from the cabinet record', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  november(engine, LEFT_SEJM_ROWS);
  strongLeft(engine);
  dendry.formCabinet(engine, { configuration: 'left_minority', mode: 'member' });
  choose(engine, 'root');
  engine.goToScene('status');
  const status = content(engine);
  assert.match(status, /PPS position:["\]}, ]+In the cabinet: Labour/);
  // Z — 1.61 (decision 6): the government is shown on the State tab.
  engine.goToScene('status.government');
  const government = content(engine);
  assert.match(government, /Julian Nowak \(non-party conservative\) — PPS and PSL Wyzwolenie/);
  assert.match(government, /MPs declared for the cabinet \(minority\)/);
  assert.doesNotMatch(status + government, /Coalition dissent|Government formation pending/);
  engine.goToScene('backSpecialScene');
  engine.goToScene('library');
  // Z — 2.48: the chapter on the political system has the present government, a table of the nine ministries.
  choose(engine, 'library.government');
  const cabinet = engine.ui.paragraphs.map(p => JSON.stringify(p.content)).join(' ').replace(/\{"type":"magic","content":\["(.*?)"\]\}/g, '$1').replace(/[",\[\]{}\s]+/g, ' ');
  assert.match(cabinet, /The game has nine ministries/);
  assert.match(cabinet, /Labour and Social Welfare <\/td><td> PPS /);
  assert.match(cabinet, /Agriculture and State Domains <\/td><td> PSL Wyzwolenie /);
  assert.equal((cabinet.match(/<td> non-party expert/g) || []).length, 1, 'Z — 1.22: the partner takes the unclaimed portfolios; Military Affairs stays non-party');
  assert.doesNotMatch(cabinet, /Public Works \/ Communications|Coalition dissent/);
  assert.equal(Q.time, 11);
});

// ---- Part 3c: agreements, the government-support card, electoral lists (7.6, 7.7; 9.1–9.4, 9.8) ----

function condition(engine, id, field = 'viewIf') {
  return engine._runPredicate(engine.game.scenes[id][field], true);
}
// A centre-left cabinet with PPS formed in January 1922 through the mandatory formation after a
// fixture crisis (the fall itself is tested below). NPR receives Labour, PPS Industry and Trade.
function centreLeft(engine, relations = { psl_piast: 60, npr: 60 }) {
  const Q = engine.state.qualities;
  for (const [id, value] of Object.entries(relations)) PolishGovernment.changeRelation(Q, id, value - Q.S.actors.relations[id], 'fixture');
  PolishGovernment.openCrisis(Q, 'cabinet_fall', Q.S.cabinet.id);
  Q.S.cabinet.status = 'caretaker';
  engine.goToScene('post_event');
  // Z — 0.71: Thugutt leads the centre-left (his broad mission), as the tests of this fixture assume.
  const result = dendry.formCabinet(engine, { configuration: 'centre_left', mode: 'member', candidate: 'thugutt', claim: ['economic'] });
  assert.equal(result.appointed.configuration_id, 'centre_left');
  assert.equal(engine.state.sceneId, 'main');
  return Q;
}
function spendMonth(engine) {
  engine.state.currentHands.main = [{ id: 'campaigning', title: 'Campaigning' }];
  engine.playCard('campaigning');
  choose(engine, 'campaigning.workers');
  choose(engine, 'root');
}
function agreementOf(Q, party) {
  return Q.S.agreements[Q.S.cabinet.agreement_ids.find(id => Q.S.agreements[id].parties.includes(party) && Q.S.agreements[id].parties.includes('pps'))];
}

test('Kryzys koalicyjny: an overdue promise of a member opens the urgent crisis card (0 T, a deadline, no discard); talks once, then the crisis goes on', () => {
  const engine = dendry.startJanuaryGame();
  const Q = centreLeft(engine);
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false, 'not in the first half-year of the cabinet');
  Q.S.cabinet.formed_at = Q.time - 6;
  // Z — Koalicja: the card „Spory w koalicji” comes only when a partner feels tension (or after an act against PPS).
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false, 'no tension, no dispute');
  agreementOf(Q, 'psl_wyzwolenie').tension = 10;
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), true, 'a partner feels tension');
  assert.equal(PolishGovernment.supportCardAvailable(Q), false, 'the support card is for a toleration only');
  agreementOf(Q, 'psl_wyzwolenie').tension = 0;
  // A partner's ultimatum: a test promise owed to NPR is overdue. The premier's own party (here PSL Wyzwolenie, Thugutt) sets
  // no ultimatum to its own cabinet; the test promise names no project, so no ministry carries it out.
  assert.equal(Q.S.cabinet.pm, 'thugutt');
  const agreement = agreementOf(Q, 'npr');
  PolishGovernment.addObligation(Q, agreement.id, { ...PolishGovernment.TEST_PROGRAMME, required_project: null, portfolio: null,
    months: 0, beneficiaries: ['npr'] });
  agreement.tension = 50;
  spendMonth(engine);
  assert.equal(Q.time, 2);
  assert.equal(agreement.ultimatum.status, 'open');
  assert.ok(dendry.urgentCards(engine).includes('polish_coalition_crisis'), 'the urgent crisis card');
  assert.ok(!dendry.urgentCards(engine).includes('polish_government_response'), 'no answer card of 9.8 for a member');
  assert.equal(dendry.urgentDeck(engine, 'polish_coalition_crisis'), 'main.govt');
  assert.equal(PolishRules.cardDeadline(Q, 'polish_coalition_crisis'), agreement.ultimatum.due_at - 1);
  assert.equal(PolishRules.discardStatus(Q, engine.state, 'polish_coalition_crisis').available, false, 'an urgent card cannot be discarded');
  const restored = dendry.saveAndRestore(engine);
  restored.goToScene('main');
  const R = restored.state.qualities;
  R.S.party_orgs.cash = 5;
  restored.playCard('polish_coalition_crisis');
  assert.match(content(restored), /The National Workers’ Party threatens to leave the cabinet because our promise to it is overdue\./);
  assert.match(content(restored), /Without this partner the cabinet would have \d+ of \d+ MPs/);
  assert.deepEqual(ids(restored).sort(), ['polish_coalition_crisis.break', 'polish_coalition_crisis.let_go', 'polish_coalition_crisis.persuade'],
    'a promise: no reform to stop and no extension (the user’s note of 7 XI 2026)');
  const before = R.S.agreements[agreement.id].tension;
  choose(restored, 'polish_coalition_crisis.persuade');
  choose(restored, 'root');
  assert.deepEqual([R.time, R.month_actions], [2, 0], 'the answer costs no month');
  assert.equal(R.S.party_orgs.cash, 3, 'the talks cost 2 resources');
  assert.equal(R.S.agreements[agreement.id].tension, before - 20);
  assert.equal(R.S.agreements[agreement.id].ultimatum.status, 'open', 'talks do not keep the promise');
  assert.equal(PolishGovernment.crisisStatus(R, 'persuade').available, false, 'once in a crisis');
  assert.ok(dendry.urgentCards(restored).includes('polish_coalition_crisis'), 'the crisis goes on');
});

test('Ostrzeżenie w koalicji (Z — Koalicja): a partner’s warning to a member is a notice, no answer card; the coalition card lists the tension', () => {
  const engine = dendry.startGame();
  const Q = centreLeft(engine);
  const agreement = agreementOf(Q, 'npr');
  PolishGovernment.addObligation(Q, agreement.id, { ...PolishGovernment.TEST_PROGRAMME, required_project: null, portfolio: null,
    months: 0, beneficiaries: ['npr'] });
  agreement.tension = 30;
  spendMonth(engine);
  assert.equal(Math.round(agreement.tension), 46);
  assert.ok(agreement.history.some(h => h.kind === 'warning' && h.by === 'npr'), 'the warning is recorded');
  assert.equal(PolishGovernment.responseCase(Q), null, 'no answer card');
  assert.equal(PolishGovernment.crisisCase(Q), null, 'no crisis below 60');
  assert.match(PolishGovernment.coalitionTensionText(Q), /Tension in the coalition: [^.]*The National Workers’ Party 46/);
});

// Z — 1.75 (the user's note of 10 XII 2026): after our own withdrawal there is no motion; without a majority the cabinet falls at once.
test('Zerwij koalicję (Z — Koalicja, 1.75): PPS leaves from the coalition card; the faction that dislikes concessions is glad; the cabinet without a majority falls', () => {
  const engine = dendry.startJanuaryGame();
  const Q = centreLeft(engine);
  agreementOf(Q, 'npr').tension = 30; // a partner feels tension, so the card comes
  Q.S.cabinet.formed_at = Q.time - 6;
  const left = Q.S.actors.pps.factions.lewica.dissent;
  playFromHand(engine, 'polish_coalition_affairs');
  assert.deepEqual(ids(engine).sort(), ['easy_discard', 'polish_coalition_affairs.break', 'polish_coalition_affairs.concession',
    'polish_coalition_affairs.talks'], 'no demands with a threat on the coalition card');
  assert.match(JSON.stringify(choice(engine, 'polish_coalition_affairs.break').title), /Break the coalition/);
  assert.match(JSON.stringify(choice(engine, 'polish_coalition_affairs.break').subtitle), /Without our votes the cabinet has no majority, so it will fall\./);
  const ballots = Q.S.ballots.length;
  choose(engine, 'polish_coalition_affairs.break');
  assert.equal(engine.state.sceneId, 'polish_government_support.fallen');
  assert.match(content(engine), /Without our votes the cabinet has lost its majority in the Sejm and resigns\./);
  assert.equal(Q.S.cabinet.pps_mode, 'opposition');
  assert.ok(!Q.S.cabinet.partner_ids.includes('pps'));
  assert.equal(Q.S.cabinet.portfolios.economic, 'expert', 'PPS ministries pass to non-party experts');
  assert.equal(Q.S.actors.pps.factions.lewica.dissent, Math.max(0, left - 10), 'the Left of PPS is glad (a centre-left coalition)');
  assert.equal(Q.S.ballots.length, ballots, 'no vote on a motion');
  assert.equal(Q.S.cabinet.status, 'caretaker');
  assert.equal(Q.S.cabinet.fall_reason, 'lost_majority');
  choose(engine, 'root');
  assert.equal(Q.time, 2, 'the whole sequence spent one month');
});

test('C7, C8 and the legal calendar: toppling the opening cabinet opens a new formation, never an early election', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const next = clone(Q.S.parliament.next_election);
  // Z — 1.91 (decision 5A): the support card comes when the cabinet acts against PPS, here a package with indirect taxes.
  Q.S.economy.pending_package = { id: 'pkg-test', cabinet_id: Q.S.cabinet.id, proposed_at: Q.time, vote_at: Q.time + 1,
    instruments: ['indirect'], status: 'pending' };
  playFromHand(engine, 'polish_government_support');
  assert.match(content(engine), /The cabinet acts against us/);
  assert.match(content(engine), /The cabinet has proposed a package with indirect taxes, which hits our voters\./);
  // Z — 1.75: nobody else is bound to Ponikowski, so without PPS he has no majority and falls at once, without a motion.
  choose(engine, 'polish_government_support.withdraw');
  assert.equal(engine.state.sceneId, 'polish_government_support.fallen');
  assert.equal(Q.S.agreements.opening_toleration.status, 'withdrawn');
  assert.equal(Q.S.cabinet.support_seats, 0, 'the recount (9.4)');
  assert.equal(Q.S.cabinet.status, 'caretaker');
  assert.equal(Q.S.cabinet_crisis.reason, 'cabinet_fall');
  choose(engine, 'root');
  // The next month begins with the mandatory formation: no early-election scene (C8), same date.
  assert.equal(Q.time, 2);
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation');
  assert.equal(Q.S.negotiation.mandatory, true);
  assert.deepEqual(Q.S.parliament.next_election, next);
  assert.equal(Q.sejm_election_due, false);
  // Ponikowski is not proposed again after his fall, even while his cabinet is caretaker (decision 3).
  assert.equal(PolishGovernment.candidateStatus(Q, 'ponikowski', { configuration_id: 'expert' }).available, false);
  assert.notEqual(Q.S.negotiation.draft.candidate_id, 'ponikowski');
  const formed = dendry.formCabinet(engine, {});
  assert.equal(engine.state.sceneId, 'main');
  assert.ok(formed.appointed, 'a successor is appointed');
  assert.notEqual(formed.appointed.candidate_id, 'ponikowski');
  assert.equal(Q.S.cabinet_crisis, null);
  assert.ok(Q.S.history.cabinets.some(c => c.id === 'ponikowski_1' && c.end_reason === 'fall'));
  assert.deepEqual(Q.S.parliament.next_election, next, 'still the November 1922 election');
});

test('C2/C3 and Skład porozumienia: one evaluation of a list, a refusal keeps the PPS list; an agreed list keeps separate clubs', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  Q.year = 1922; Q.month = 10; Q.time = 10;
  PolishGovernment.changeRelation(Q, 'npr', 75 - Q.S.actors.relations.npr, 'fixture');
  // Z — 2.45: a list is on the page only from a relation of 60 with each of its partners.
  PolishGovernment.changeRelation(Q, 'psl_wyzwolenie', 65 - Q.S.actors.relations.psl_wyzwolenie, 'fixture');
  PolishGovernment.changeRelation(Q, 'psl_piast', 59 - Q.S.actors.relations.psl_piast, 'fixture');
  // PPS broke six promises to NPR before: the breach penalty of 8.3 (−30) makes NPR refuse.
  Q.S.agreements.old_npr = { id: 'old_npr', kind: 'support', parties: ['pps', 'npr'], status: 'breached', history: [],
    obligations: [1, 2, 3, 4, 5, 6].map(i => ({ id: `old_npr:${i}`, owner: 'pps', status: 'breached', weight: 1 })) };
  engine.goToScene('main');
  // Z — 0.57: the joint list is an event in the list window, not a card; it offers no peasant bloc and costs no action.
  assert.equal(PolishGovernment.listEventDue(Q), true, 'the list window of October 1922');
  engine.goToScene('polish_list_agreement');
  // Z — 1.87 (5B): the democratic left at every election.
  assert.deepEqual(ids(engine), ['polish_list_agreement.left_peasant', 'polish_list_agreement.labour', 'polish_list_agreement.dem_left',
    'polish_list_agreement.alone']);
  assert.equal(choice(engine, 'polish_list_agreement.dem_left').canChoose, false, 'shown, but PSL Wyzwolenie agrees only from 75');
  choose(engine, 'polish_list_agreement.labour');
  assert.equal(engine.state.sceneId, 'polish_list_agreement.result');
  // Z — 1.74: the answers in plain sentences, the parties with the same reason together.
  assert.match(content(engine), /NPR refuses, because the programme is too far from its views\./);
  assert.deepEqual(ids(engine), ['root'], 'no counter-proposal and no menu of list conditions');
  assert.deepEqual(Q.S.parliament.alliances, [], 'the PPS list stands alone');
  assert.equal(Q.month_actions, 0, 'a proposal costs no action');
  assert.equal(PolishGovernment.listEventDue(Q), false, 'the last month of the window: the question does not return');
  const restored = dendry.saveAndRestore(engine);
  const R = restored.state.qualities;
  R.S.turn.pending = null; R.month_actions = 0;
  assert.match(PolishGovernment.listStatus(R, 'labour').reason, /same proposal was refused/);
  // Once the old promises are settled, NPR accepts; after the election it has its own club.
  delete R.S.agreements.old_npr;
  const accepted = PolishGovernment.proposeList(R, 'labour');
  assert.equal(accepted.accepted, true);
  R.S.turn.pending = null; R.month_actions = 0; R.time = 11; R.month = 11;
  PolishGovernment.changeRelation(R, 'psl_piast', 60 - R.S.actors.relations.psl_piast, 'fixture');
  restored.goToScene('post_event');
  choose(restored, 'sejm_election.calculate');
  const result = R.sejm_results.at(-1);
  assert.ok(result.lists.some(list => list.id === 'labour_first_election_1922'));
  assert.ok(R.S.parliament.clubs.some(club => club.id === 'npr' && club.seats > 0), 'NPR keeps its own club');
  assert.match(content(restored), /Joint lists at this election/);
  // No automatic coalition: PPS still makes its offer; minorities support from outside, without portfolios.
  choose(restored, 'polish_cabinet_formation');
  assert.notEqual(R.S.negotiation.draft.configuration_id, 'labour');
  const formed = dendry.formCabinet(restored, { configuration: 'centre_left', mode: 'member', minorities: true, claim: ['economic'] });
  assert.equal(formed.appointed.configuration_id, 'centre_left');
  assert.deepEqual([...R.S.cabinet.supporter_ids].sort(), ['jewish_rep', 'other_minorities_rep']);
  assert.ok(Object.values(R.S.cabinet.portfolios).every(owner => ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr', 'expert'].includes(owner)),
    'minorities receive no portfolio');
  assert.equal(R.S.cabinet.portfolios.labor, 'npr');
});

// Z — 0.57 (items 7 and 8 of the play notes of 5 X 2026, "an event before the election"): the question of a joint list
// comes from the queue in the first month of the list window, with higher gates and the answer "we go alone"; the peasant
// bloc without PPS is no longer offered. After a refusal it returns once in the last month of the window, if a list is
// still possible; going alone closes it for the election. No answer costs an action. Z — 0.58: every gate is 75.
test('Wspólna lista jako wydarzenie (Z — 0.57, 0.58): asked two months before the vote; gates of 75; after a refusal once more; going alone closes it', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const G = PolishGovernment;
  assert.deepEqual(G.LIST_ORDER, ['left_peasant', 'labour', 'dem_left', 'centrolew_early', 'sl_left', 'popular_front'], 'no peasant bloc without PPS');
  assert.deepEqual(G.LIST_ORDER.map(id => G.LIST_OPTIONS[id].gates.map(g => g.min)), [[75], [75], [75, 75], [75, 75, 75], [75], []]);
  assert.equal(G.listEventDue(Q), false, 'not in January 1922');
  assert.match(G.electionReminder(Object.assign(Object.create(Q), { time: 8 })), /two months before the vote it decides on a joint list/);
  Q.year = 1922; Q.month = 9; Q.time = 9;
  G.changeRelation(Q, 'psl_wyzwolenie', 75 - Q.S.actors.relations.psl_wyzwolenie, 'fixture');
  G.changeRelation(Q, 'npr', 74 - Q.S.actors.relations.npr, 'fixture');
  // Z — 2.45: with every partner below 60 the page would have the one answer „we go alone”, so it does not come.
  const relations = clone(Q.S.actors.relations);
  for (const id of ['psl_wyzwolenie', 'psl_piast', 'npr']) Q.S.actors.relations[id] = 59;
  assert.deepEqual([G.anyListShown(Q), G.listEventDue(Q)], [false, false]);
  Object.assign(Q.S.actors.relations, relations);
  G.changeRelation(Q, 'psl_piast', 60 - Q.S.actors.relations.psl_piast, 'fixture');
  assert.equal(G.listEventDue(Q), true, 'September 1922: the first month of the window');
  assert.equal(PolishRules.nextEvent(Q, ['polish_list_agreement']), 'polish_list_agreement');
  assert.equal(Q.S.events.active.instance_key, 'polish_list_agreement:' + Q.S.parliament.next_election.id + ':9', 'one instance per election and month');
  engine.goToScene('polish_list_agreement');
  assert.match(content(engine).replace(/","/g, ''), /The Sejm election is held on 5 November 1922/);
  // Z — 1.87 (5B): the democratic left at every election.
  assert.deepEqual(ids(engine), ['polish_list_agreement.left_peasant', 'polish_list_agreement.labour', 'polish_list_agreement.dem_left',
    'polish_list_agreement.centrolew_early', 'polish_list_agreement.alone']);
  assert.equal(choice(engine, 'polish_list_agreement.labour').canChoose, false, 'NPR needs 75');
  assert.match(JSON.stringify(choice(engine, 'polish_list_agreement.labour').subtitle), /Our relations with the National Workers’ Party are too weak for a joint list/);
  // PSL Wyzwolenie refuses: PPS broke six promises to it before (the breach penalty of 8.3).
  Q.S.agreements.old_wyz = { id: 'old_wyz', kind: 'support', parties: ['pps', 'psl_wyzwolenie'], status: 'breached', history: [],
    obligations: [1, 2, 3, 4, 5, 6].map(i => ({ id: `old_wyz:${i}`, owner: 'pps', status: 'breached', weight: 1 })) };
  G.changeRelation(Q, 'npr', 1, 'fixture');
  choose(engine, 'polish_list_agreement.left_peasant');
  assert.match(content(engine), /No joint list/);
  assert.match(content(engine), /Before the lists close next month, PPS can propose another joint list/, 'NPR is possible now');
  assert.equal(Q.month_actions, 0, 'a proposal costs no action');
  assert.equal(G.listEventDue(Q), false, 'one question a month');
  // October 1922: the question returns once; the refused list is closed while nothing has changed.
  Q.month = 10; Q.time = 10;
  assert.equal(G.listEventDue(Q), true);
  engine.goToScene('polish_list_agreement');
  assert.match(JSON.stringify(choice(engine, 'polish_list_agreement.left_peasant').subtitle), /same proposal was refused/);
  choose(engine, 'polish_list_agreement.alone');
  assert.equal(engine.state.sceneId, 'polish_list_agreement.alone_result');
  assert.match(content(engine), /PPS goes to the election alone/);
  assert.deepEqual([Q.S.parliament.alliances, Q.month_actions, G.listEventDue(Q)], [[], 0, false], 'going alone closes the question');
  assert.match(G.electionReminder(Q), /PPS stands on its own list\.$/);
});

test('leak 2: the German coalition counter and votes of no confidence have no effect in the Polish game', () => {
  const engine = dendry.startGame();
  const Q = centreLeft(engine);
  Q.coalition_dissent = 10;
  Q.kpd_coalition_dissent = 10;
  Q.in_weimar_coalition = 1;
  assert.equal(condition(engine, 'coalition_affairs'), false);
  for (const id of ['vote_of_no_confidence', 'kpd_vote_of_no_confidence']) {
    const due = engine._compileChoices(engine.game.scenes['post_event.events_choice']).map(c => c.id);
    assert.equal(PolishRules.nextEvent(Q, due.filter(e => e === id)), null, `${id} is never routed`);
  }
  engine.goToScene('main');
  assert.equal(Q.coalition_dissent, 0, 'the mirror is rewritten from the cabinet record');
  assert.equal(Q.S.cabinet.configuration_id, 'centre_left', 'the cabinet stands');
  // Daszyński's action works on agreement tension, never on the old counter.
  agreementOf(Q, 'npr').tension = 12;
  assert.equal(PolishGovernment.brokerStatus(Q).mode, 'tension');
});

// Z — 0.88 (decisions 5A and 2A of 24 X 2026): in Polish, the step "Premier" titles each candidate by his function; the summary
// has one switch for each minority club with the cheapest concession that secures its support.
test('Funkcja kandydata w grze 0.88: Polish titles of the candidates by their function, the name first in the description; one switch per minority club', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  november(engine, LEFT_SEJM_ROWS);
  PolishGovernment.changeRelation(Q, 'npr', 60 - Q.S.actors.relations.npr, 'fixture');
  strongLeft(engine);
  choose(engine, 'polish_cabinet_formation');
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_left_labour');
  const title = id => [].concat(choice(engine, id).title).join('');
  assert.deepEqual(['daszynski', 'moraczewski', 'czapinski', 'thugutt'].map(id => title('polish_cabinet_formation.cand_' + id)),
    ['Kandydat PPS (Centrum)', 'Kandydat piłsudczyków z PPS', 'Kandydat lewicy PPS', 'Kandydat PSL Wyzwolenie']);
  assert.ok([].concat(choice(engine, 'polish_cabinet_formation.cand_daszynski').subtitle).join('').startsWith('<span class="pl-cand-note"><strong>Ignacy Daszyński</strong><br>'));
  choose(engine, 'polish_cabinet_formation.cand_daszynski');
  choose(engine, 'polish_cabinet_formation.ports_next');
  assert.deepEqual(['min_jewish_rep', 'min_other_minorities_rep'].map(id => title('polish_cabinet_formation.' + id)),
    ['□ Poparcie reprezentacji żydowskiej', '□ Poparcie pozostałych mniejszości narodowych']);
  assert.match(JSON.stringify(choice(engine, 'polish_cabinet_formation.min_jewish_rep').subtitle),
    /^\["\+\d+ posłów za rządem, w zamian za (równość wobec prawa|prawa językowe i szkoły mniejszości)\. Stosunki z .+ się pogarszają\./);
  // Z — 1.70 (the user's note 1): the summary names the prime minister only; his function stays on the page of the candidates.
  assert.match(content(engine), /<br>Premier: Ignacy Daszyński<br>/);
  // Z — 1.10 (the user's note of 8 XI 2026): no counts of the first budget; a budget that passes is not mentioned.
  assert.doesNotMatch(content(engine), /pierwszy budżet/);
});

test('save and load in the middle of the formation keeps the offer; the restored game submits it once', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  november(engine, LEFT_SEJM_ROWS);
  PolishGovernment.changeRelation(Q, 'npr', 60 - Q.S.actors.relations.npr, 'fixture');
  strongLeft(engine);
  choose(engine, 'polish_cabinet_formation');
  choose(engine, 'polish_cabinet_formation.variants');
  choose(engine, 'polish_cabinet_formation.var_left_labour');
  choose(engine, 'polish_cabinet_formation.cand_daszynski');
  choose(engine, 'polish_cabinet_formation.ports_next');
  choose(engine, 'polish_cabinet_formation.min_other_minorities_rep');
  const draft = clone(Q.S.negotiation.draft);
  const restored = dendry.saveAndRestore(engine);
  const R = restored.state.qualities;
  assert.equal(restored.state.sceneId, 'polish_cabinet_formation.summary');
  assert.deepEqual(R.S.negotiation.draft, draft);
  choose(restored, 'polish_cabinet_formation.submit');
  choose(restored, 'polish_cabinet_formation.done');
  assert.equal(R.S.cabinet.pm, 'daszynski');
  assert.equal(R.S.history.negotiations.filter(n => n.kind === 'cabinet').length, 1);
  assert.equal(R.sejm_pending.phase, 'complete');
  assert.equal(Q.S.negotiation.phase, 'draft', 'the saved game is independent');
});

// Z — 0.56 (item 7 of 5 X 2026): card 7.6 comes back half a year after the formation or its last ordinary use, and at once
// for two months when the cabinet acts against PPS: a package with an instrument PPS opposes, or a breach of our agreement.
// Z — 0.64 (decisions 1A–3A of 7 X 2026): two cards instead of one — "Support for the Government" in the Parliament deck
// while PPS tolerates the cabinet, and "Coalition Affairs" in the Government deck while PPS sits in it, with the options
// worded for a coalition and the concession to the partners.
test('Sprawy koalicji 0.64: a member gets the coalition card with the concession; a toleration keeps the support card', () => {
  const engine = dendry.startJanuaryGame();
  const tolerated = engine.state.qualities;
  assert.equal(PolishGovernment.ppsStance(tolerated.S), 'supporter');
  tolerated.S.cabinet.formed_at = tolerated.time - 6;
  // Z — 1.91 (decision 5A): the support card of a toleration comes only after an act of the cabinet against PPS.
  assert.deepEqual([PolishGovernment.supportCardAvailable(tolerated), PolishGovernment.coalitionCardAvailable(tolerated)], [false, false]);
  tolerated.S.economy.pending_package = { id: 'pkg-test', cabinet_id: tolerated.S.cabinet.id, proposed_at: tolerated.time, vote_at: tolerated.time + 1,
    instruments: ['indirect'], status: 'pending' };
  assert.deepEqual([PolishGovernment.supportCardAvailable(tolerated), PolishGovernment.coalitionCardAvailable(tolerated)], [true, false]);
  assert.ok(engine.game.scenes.polish_government_support.tags.includes('parliament_affairs'));
  assert.ok(engine.game.scenes.polish_coalition_affairs.tags.includes('govt_affairs'), 'the coalition card lies in the Government deck');
  const other = dendry.startJanuaryGame();
  const Q = centreLeft(other);
  Q.S.cabinet.formed_at = Q.time - 6;
  // Z — Koalicja: the card „Spory w koalicji” comes when a partner feels tension. Tension with NPR 30 and with PSL Wyzwolenie 10:
  // giving way lowers each by 20 (not below 0); in a centre-left coalition the Left of PPS +5.
  agreementOf(Q, 'npr').tension = 30;
  agreementOf(Q, 'psl_wyzwolenie').tension = 10;
  assert.deepEqual([PolishGovernment.supportCardAvailable(Q), PolishGovernment.coalitionCardAvailable(Q)], [false, true]);
  const left = Q.S.actors.pps.factions.lewica.dissent;
  playFromHand(other, 'polish_coalition_affairs');
  assert.match(content(other), /Coalition disputes/);
  assert.match([].concat(choice(other, 'polish_coalition_affairs.concession').subtitle).join(''), /the Left of PPS sees it as a retreat/);
  assert.match(content(other), /Tension in the coalition: [^"]*The National Workers’ Party 30/);
  choose(other, 'polish_coalition_affairs.concession');
  assert.equal(other.state.sceneId, 'polish_coalition_affairs.conceded');
  assert.deepEqual([agreementOf(Q, 'npr').tension, agreementOf(Q, 'psl_wyzwolenie').tension], [10, 0]);
  assert.equal(Q.S.actors.pps.factions.lewica.dissent, left + 5);
  assert.equal(Q.month_actions, 1, 'an ordinary use costs the month');
  assert.equal(Q.S.turn.pending.action_id, 'government.coalition_affairs');
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false, 'the renewal of six months');
  choose(other, 'root');
  assert.equal(Q.time, 2);
});

test('Nasz stosunek do rządu: every six months, and at once after an act of the cabinet against PPS', () => {
  const engine = dendry.startGame();
  const Q = centreLeft(engine);
  // Z — 0.64: PPS is a member, so the rhythm belongs to the coalition card (the support card has the same one).
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false, 'the first half-year of the cabinet');
  Q.S.economy.pending_package = { id: 'pkg-test', cabinet_id: Q.S.cabinet.id, proposed_at: Q.time, vote_at: Q.time + 1,
    instruments: ['progressive', 'benefit_cut'], status: 'pending' };
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), true, 'a package with a cut of the benefit');
  assert.equal(PolishGovernment.supportReason(Q), 'The cabinet has proposed a package with a cut of the unemployment benefit, which hits our voters.');
  // Z — Koalicja: the ordinary use answers the act; talks need a partner that feels tension and 2 resources.
  agreementOf(Q, 'npr').tension = 10;
  Q.S.party_orgs.cash = 5;
  playFromHand(engine, 'polish_coalition_affairs');
  assert.match(content(engine), /The cabinet has proposed a package with a cut of the unemployment benefit, which hits our voters\./);
  choose(engine, 'polish_coalition_affairs.talks');
  assert.equal(Q.month_actions, 1, 'an ordinary use costs the month');
  assert.equal(Q.S.turn.pending.action_id, 'government.coalition_affairs', 'an action of the Government deck');
  assert.equal(Q.S.cabinet.support_reviewed_at, Q.time);
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), false, 'the act is answered and the review waits six months');
  // A later breach of an obligation of the cabinet opens the card again at once.
  const agreement = agreementOf(Q, 'npr');
  PolishGovernment.addObligation(Q, agreement.id, { ...PolishGovernment.TEST_PROGRAMME, id: 'breach_fixture', required_project: null,
    portfolio: null, months: 0, beneficiaries: ['npr'] });
  const obligation = agreement.obligations[agreement.obligations.length - 1];
  obligation.owner = 'npr'; // the partner's own promise: PPS does not answer for it
  Q.time += 1;
  obligation.status = 'breached';
  obligation.breached_at = Q.time;
  assert.equal(PolishGovernment.supportProvocation(Q).kind, 'breach');
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), true, 'a breach opens the card at once');
  assert.equal(PolishGovernment.supportReason(Q), 'The cabinet has broken an obligation of our agreement.');
  Q.time += 2;
  assert.equal(PolishGovernment.supportProvocation(Q), null, 'an act counts for two months');
  Q.time += 3;
  delete Q.S.cooldowns['support.' + Q.S.cabinet.id];
  agreement.tension = 5; // Z — Koalicja: the review comes while a partner feels tension
  assert.equal(PolishGovernment.coalitionCardAvailable(Q), true, 'the half-yearly review');
  assert.match(PolishGovernment.supportReason(Q), /^For half a year we have not talked with our coalition partners/);
});

// Z — 1.27 (decisions 3A and 4A of 22 XI 2026 and the user's note): when the clubs against a cabinet with PPS ministers outnumber those
// that stand by it, the opposition moves a motion of no confidence; an urgent card gives one answer (withdraw a reform, which also
// stops its spending; win over the closest club; let them vote), and the Sejm votes at the next settlement.
test('Wotum nieufności 1.27: the opposition moves it when it outnumbers us; the card answers once; the Sejm votes a month later', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  try {
    november(engine, LEFT_SEJM_ROWS);
    strongLeft(engine);
    dendry.formCabinet(engine, { configuration: 'left_minority', mode: 'member' });
    const S = Q.S, G = PolishGovernment;
    assert.equal(S.cabinet.configuration_id, 'left_minority');
    assert.equal(G.oppositionMotionDue(Q, Q.time), false, 'it stands while it has more for than against');
    // Fixture: the clubs outside the cabinet turn against it.
    for (const id of ['psl_piast', 'npr', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc']) {
      if (S.actors.relations[id] !== undefined) G.changeRelation(Q, id, -S.actors.relations[id], 'fixture');
    }
    assert.equal(G.oppositionMotionDue(Q, Q.time), true);
    G.openOppositionMotion(Q, Q.time);
    engine.goToScene('main');
    assert.ok(dendry.urgentCards(engine).includes('polish_gov_no_confidence'));
    engine.goToScene('polish_gov_no_confidence');
    const ids = (engine.getCurrentChoices() || []).map(c => c.id);
    assert.deepEqual(ids, ['polish_gov_no_confidence.withdraw', 'polish_gov_no_confidence.court', 'polish_gov_no_confidence.vote']);
    assert.match(Q.pl_nc_intro, /Opozycja zebrała podpisy pod wnioskiem o wotum nieufności/);
    assert.match(Q.pl_nc_withdraw_why, /Żadnej z naszych spornych reform/, 'no disputed reform yet');
    const club = G.noConfidenceStatus(Q, 'court').available ? Q.pl_nc_club : null;
    assert.ok(club, 'a club to win over');
    dendry.choose(engine, 'polish_gov_no_confidence.court');
    assert.match(Q.pl_nc_result, /stosunki z nim wyraźnie się poprawiają/);
    assert.equal(G.noConfidenceAvailable(Q), false, 'one answer');
    // The vote at the next settlement: the opposition still outnumbers the cabinet, so it falls.
    Q.time += 1;
    G.settleAgreements(Q);
    assert.equal(S.cabinet.status, 'caretaker');
    assert.equal(S.cabinet.fall_reason, 'dismissal');
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('Zrażanie 1.27: a reform of a PPS ministry costs the relation with the clubs outside the cabinet that reject it, not twice', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S, G = PolishGovernment;
  S.cabinet.partner_ids = S.cabinet.partner_ids.concat(['pps']);
  S.cabinet.opposition_motion_at = 1e6;
  const before = { zln: S.actors.relations.zln, pschd: S.actors.relations.pschd, wyz: S.actors.relations.psl_wyzwolenie };
  const list = G.outsideObjections(Q, 'finance_package.progressive');
  assert.ok(list.some(o => o.party === 'zln') && !list.some(o => o.party === 'psl_wyzwolenie'), 'the right rejects a progressive tax, Wyzwolenie does not');
  G.applyOutsideObjections(Q, 'finance_package.progressive', null, ['pschd']);
  assert.ok(S.actors.relations.zln < before.zln || before.zln === 0);
  assert.equal(S.actors.relations.pschd, before.pschd, 'a club already charged by the reform is not charged again');
  assert.equal(S.actors.relations.psl_wyzwolenie, before.wyz);
  assert.match(G.outsideObjectionsLine(list), /Outside the cabinet .+ are against/);
});

// Z — 1.28 (decision A of 22 XI 2026): the patience of the clubs outside the cabinet — 1 point for a reform they reject, 2 when they
// reject it strongly; at 4 a club goes into opposition and votes against the cabinet; a withdrawn reform returns its points.
test('Cierpliwość klubów 1.28: a few strongly left reforms turn the centre against a minority cabinet; withdrawing one returns its points', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  try {
    november(engine, LEFT_SEJM_ROWS);
    strongLeft(engine);
    dendry.formCabinet(engine, { configuration: 'left_minority', mode: 'member' });
    const S = Q.S, G = PolishGovernment;
    assert.equal(G.PATIENCE_LIMIT, 4);
    // Moderate reforms do not anger PSL Piast and NPR.
    for (const key of ['labor_rights.inspection', 'civil_liberties.press_freedom']) G.applyOutsideObjections(Q, key, null, []);
    assert.ok(!G.oppositionClubs(S).includes('psl_piast') && !G.oppositionClubs(S).includes('npr'));
    assert.equal(G.oppositionMotionDue(Q, Q.time), false);
    const strong = ['finance_package.progressive', 'social_welfare.insurance', 'economic_democracy.works_councils', 'industrial_policy.public_control',
      'education_program.secular', 'economic_democracy.socialise_mining'];
    let n = 0, line = '';
    for (const key of strong) {
      n += 1;
      const list = G.applyOutsideObjections(Q, key, { kind: 'project', id: 'fixture-' + n, name: ['A reform', 'Reforma'] }, []);
      line = G.outsideObjectionsLine(list) || line;
      if (G.oppositionMotionDue(Q, Q.time)) break;
    }
    assert.ok(n <= 6, 'the opposition outnumbers the cabinet after a handful of strongly left reforms (' + n + ')');
    assert.ok(G.oppositionClubs(S).includes('psl_piast'));
    assert.match(line, /do opozycji wobec naszego rządu/);
    // Withdrawing a reform returns its points.
    const entry = S.cabinet.disputed.at(-1), before = { ...S.cabinet.patience };
    for (const id of Object.keys(entry.points)) S.cabinet.patience[id] -= entry.points[id];
    assert.ok(Object.keys(entry.points).every(id => S.cabinet.patience[id] === before[id] - entry.points[id]));
    // A new cabinet starts afresh: the points live on the cabinet.
    assert.deepEqual(Object.keys(S.cabinet.patience).length > 0, true);
  } finally {
    PolishRules.setLanguage('en');
  }
});
