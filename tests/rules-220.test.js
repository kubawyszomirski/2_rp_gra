'use strict';

// Z — 2.20 (stage 10 „Polska radziecka i czystka”; the user's decisions 1A–10A of 28 XII 2026): a win with the communists in the lead, or
// for a republic of councils or the Soviet model, no longer ends the chapter: the Tymczasowy Rząd Ludowy governs without a President and
// without a law-making Sejm (1A, 2A), the election has one list (7A), Moscow puts seven demands to us, one by one, with three answers and
// a limit of refusals (3A, 4A, 5A), the merger of PPS and the KPP gives the PZPR (6A), the kolkhozes bring a peasant strike (8A) and the
// purge comes in August 1937 or after a refusal beyond the limit (9A); the cards of the sanacja, of the right and of the Sejm are off (10A).
// Z — 2.21 (the user's notes of 28 XII 2026): two answers on each demand, no words on the patience of Moscow, the purge from January 1938, and
// handing over our people ends the game; these tests follow the rules of 2.21 (tests/rules-221.test.js for the rest).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const saved = {};
const restore = (file, key, lang) => {
  if (!saved[key]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[key] = box.window[key];
  }
  return dendry.restoreState(saved[key], lang);
};
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const settle = c => { PolishSecurity.revolutionSettle(c.Q, c.Q.time); nextMonth(c.Q); };
const war = S => S.chapter_three.revolution;
const sov = S => PolishSecurity.sovietRec(S);
const fightMonths = (c, rolls) => {
  for (const u of rolls) {
    c.S.rng.rolls['civil_war:' + (war(c.S).month + 1)] = u;
    settle(c);
  }
};

// Chapter III: the camp governs without a majority of its own; a strike of ours in December 1933, the Milicja and the unions ready.
function ready(lang) {
  const engine = restore('chapter3_start.js', 'PL_CHAPTER3_START', lang), Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  Q.time = T(1933, 12);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  Object.assign(S.militia, {stage: 2, strength: 600, banned: false});
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.strikes.records['strike-220'] = {id: 'strike-220', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [],
    steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-220';
  return {engine, Q, S};
}
// The czyn of January 1934 won in three months (May 1934): with the communists, in the lead or not, or alone.
function soviet(lang, {path: way = 'kpp', lead = true, vision = 'people'} = {}) {
  const c = ready(lang);
  settle(c);
  assert.equal(PolishSecurity.revolutionOfferDue(c.Q), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, way);
  settle(c);
  if (lead) war(c.S).influence = 3;
  PolishSecurity.warCardChoose(c.Q, 'vision', vision);
  fightMonths(c, [0.0, 0.0, 0.0]);
  assert.equal(war(c.S).outcome, 'win');
  PolishSecurity.civilWarEndClose(c.Q);
  return c;
}
// Strong unions and a strong Milicja in our hands; unemployment below or above 15%.
function strength(S, {unions = true, militia = true, unemployment = 20} = {}) {
  S.unions.rail.reach = unions ? 75 : 40;
  S.unions.rail.readiness = unions ? 60 : 20;
  S.unions.industry.reach = 40;
  S.unions.industry.readiness = 20;
  Object.assign(S.militia, {stage: 2, strength: militia ? 900 : 100, banned: false});
  S.economy.unemployment = unemployment;
}
// Moves to the month in which the next demand of Moscow is due.
const toNext = c => { c.Q.time = Math.max(c.Q.time, sov(c.S).next_at); };
const club = (S, id) => S.parliament.clubs.filter(x => x.id === id).reduce((n, x) => n + x.seats, 0);

test('2.20 (1A, 2A) a win with the communists in the lead goes on in Soviet Poland: a communist premier, the Interior, the army and Industry for the KPP', () => {
  const c = soviet('pl');
  const {Q, S} = c;
  assert.equal(war(S).continues, 'soviet');
  assert.equal(S.chapter.status, 'active');
  assert.equal(S.cabinet.soviet, true);
  assert.equal(S.cabinet.party, 'kpp');
  assert.equal(S.cabinet.pm_name_pl, 'komunista');
  for (const key of ['interior', 'reichswehr', 'economic']) assert.equal(S.cabinet.portfolios[key], 'kpp', key);
  for (const key of ['labor', 'finance', 'justice', 'education', 'foreign']) assert.equal(S.cabinet.portfolios[key], 'pps', key);
  assert.equal(Q.polish_presidency.current.status, 'trl');
  assert.equal(PolishSecurity.chapterThreeRegime(S), 'soviet');
  assert.equal(sov(S).kpp_leads, true);
  assert.equal(sov(S).next_at, sov(S).since + 2);
  c.engine.goToScene('polish_event_civil_war_end');
  assert.match(page(c.engine), /Prezydenta nie ma, a Sejm nie uchwala już ustaw\. Polską rządzi Tymczasowy Rząd Ludowy, na którego czele stoi komunista\./);
  assert.match(page(c.engine), /Odtąd komuniści i Związek Sowiecki będą naciskać na dalsze zmiany\./);
  c.engine.goToScene('main');
  assert.equal(Q.pl_soviet, 1);
  assert.equal(option(c.engine, '@parliament') && option(c.engine, '@parliament').canChoose, false);
  assert.equal(Q.pl_deck_parliament_why, 'W Polsce radzieckiej Sejm tylko zatwierdza decyzje rządu, więc talia „Parlament” jest zamknięta.');
});

test('2.20 (2A) with PPS in the lead Czapiński is premier and the KPP has Industry and Trade; after a czyn alone it has nothing', () => {
  const c = soviet('en', {lead: false, vision: 'councils'});
  assert.equal(war(c.S).continues, 'soviet');
  assert.equal(c.S.cabinet.party, 'pps');
  assert.equal(c.S.cabinet.pm_name, 'Kazimierz Czapiński');
  assert.equal(c.S.cabinet.portfolios.economic, 'kpp');
  assert.equal(c.S.cabinet.portfolios.interior, 'pps');
  const d = soviet('en', {path: 'alone', lead: false, vision: 'soviet'});
  assert.equal(war(d.S).continues, 'soviet');
  assert.ok(Object.keys(d.S.cabinet.portfolios).every(k => d.S.cabinet.portfolios[k] !== 'kpp'));
  const e = soviet('en', {path: 'alone', lead: false, vision: 'people'});
  assert.equal(war(e.S).continues, 'people', 'a people\'s republic is not Soviet Poland');
  assert.equal(sov(e.S), null);
});

test('2.20 (7A) the election has one list: 60% of the seats to the leading party, the turnout as the measure of belief in us', () => {
  const c = soviet('pl');
  const parties = c.S.parliament.clubs.map(x => x.id);
  const r = PolishSecurity.sovietSeats(c.Q, parties);
  assert.equal(r.law, 'soviet');
  assert.equal(r.lists.length, 1);
  assert.equal(r.lists[0].name_pl, 'Lista Tymczasowego Rządu Ludowego');
  assert.equal(Object.keys(r.party_seats).reduce((n, p) => n + r.party_seats[p], 0), 444);
  assert.equal(r.party_seats.kpp, Math.round(444 * 0.6));
  assert.equal(r.party_seats.pps, 444 - r.party_seats.kpp);
  assert.ok(r.turnout >= 0.35 && r.turnout <= 0.95, String(r.turnout));
  assert.match(PolishSecurity.lawResultText(c.Q, r), /^W wyborach była jedna lista, lista Tymczasowego Rządu Ludowego\. Do urn poszło \d+% uprawnionych; w Polsce radzieckiej frekwencja pokazuje, ilu ludzi jeszcze w nas wierzy\.$/);
  const d = soviet('en', {path: 'alone', lead: false, vision: 'soviet'});
  const s = PolishSecurity.sovietSeats(d.Q, d.S.parliament.clubs.map(x => x.id));
  assert.equal(s.party_seats.kpp, 0, 'the KPP did not rise with us');
});

test('2.20 (3A, 4A) the first demand two months after the win: two options at no cost (2.21); a card delayed in an older save comes back once', () => {
  const c = soviet('pl');
  const {Q, S} = c;
  strength(S, {unions: false, militia: false, unemployment: 20});
  Q.time = sov(S).since + 1;
  assert.equal(PolishSecurity.moscowDue(Q, 'councils'), false);
  toNext(c);
  assert.equal(PolishSecurity.moscowDue(Q, 'councils'), true);
  c.engine.goToScene('polish_event_moscow_councils');
  assert.match(page(c.engine), /^Republika Rad\nObecnie Rzeczpospolita ma charakter republiki socjalistycznej z rządem tymczasowym\. Przekształcenie Polski w republikę rad/);
  assert.match(page(c.engine), /Komuniści sugerują też usunięcie korony z godła RP\./);
  assert.deepEqual(ids(c.engine), ['@yield', '@refuse']);
  assert.deepEqual(['@yield', '@refuse'].map(id => flat(option(c.engine, id).title)),
    ['Pracujemy nad nową konstytucją na wzór sowiecki', 'Zostajemy przy godle i konstytucji Rzeczypospolitej']);
  for (const id of ['@yield', '@refuse']) assert.match(flat(option(c.engine, id).subtitle), /^Koszt: 0 jednostek środków\. /, id);
  assert.equal(flat(option(c.engine, '@refuse').subtitle), 'Koszt: 0 jednostek środków. Stosunki z KPP się pogarszają (−10).');
  assert.doesNotMatch(page(c.engine) + flat(option(c.engine, '@refuse').subtitle), /zniesie|cierpliwo/);
  choose(c.engine, '@yield');
  assert.match(page(c.engine), /Rząd zaczyna prace nad konstytucją republiki rad\./);
  const t = Q.time;
  Q.time = t + 2;
  assert.equal(PolishSecurity.moscowDue(Q, 'advisers'), false);
  Q.time = t + 3;
  assert.equal(PolishSecurity.moscowDue(Q, 'advisers'), true, 'three months after the answer');
  assert.equal(PolishSecurity.moscowStatus(Q, 'advisers', 'delay').available, false, 'no playing for time');
  // A card delayed in a game saved before 2.21 comes back once, with the two answers.
  sov(S).cards.advisers = {choice: 'delay', t: t, back_at: t + 3};
  sov(S).next_at = t + 9;
  assert.equal(PolishSecurity.moscowCurrent(S, Q.time), 'advisers');
  PolishSecurity.moscowChoose(Q, 'advisers', 'refuse');
  assert.equal(sov(S).cards.advisers.again, true);
});

test('2.20 (4A) Moscow bears one refusal, one more for strong unions, a strong Milicja of ours and unemployment below 15%, at most three, one fewer with the communists in the lead', () => {
  const c = soviet('en', {lead: false, vision: 'councils'});
  strength(c.S, {unions: false, militia: false, unemployment: 20});
  assert.equal(PolishSecurity.moscowPatience(c.S), 1);
  strength(c.S, {unions: true, militia: false, unemployment: 20});
  assert.equal(PolishSecurity.moscowPatience(c.S), 2);
  strength(c.S, {unions: true, militia: true, unemployment: 10});
  assert.equal(PolishSecurity.moscowPatience(c.S), 3);
  const d = soviet('en');
  strength(d.S, {unions: true, militia: true, unemployment: 10});
  assert.equal(PolishSecurity.moscowPatience(d.S), 2);
  strength(d.S, {unions: false, militia: false, unemployment: 20});
  assert.equal(PolishSecurity.moscowPatience(d.S), 1, 'at least one');
});

test('2.20 (4A, 9A) a refusal beyond the limit brings the purge in the next month; we cannot resist, and either answer ends the game, here in chapter III (2.21)', () => {
  const c = soviet('pl');
  const {Q, S} = c;
  strength(S, {unions: false, militia: false, unemployment: 20});
  S.militia.strength = 0;
  const kpp = S.actors.relations.kpp;
  toNext(c);
  PolishSecurity.moscowChoose(Q, 'councils', 'refuse');
  assert.equal(S.actors.relations.kpp, kpp - 10);
  assert.equal(sov(S).refusals, 1);
  assert.equal(sov(S).purge_due, undefined);
  assert.equal(Q.pl_mo_result, 'Rząd sowiecki przyjmuje naszą odmowę chłodno.');
  toNext(c);
  assert.equal(PolishSecurity.moscowDue(Q, 'enemies'), true, 'no Milicja to take over: the advisers are skipped');
  c.engine.goToScene('polish_event_moscow_enemies');
  assert.match(page(c.engine), /^Wrogowie ludu\nKomuniści żądają aresztowania przywódców dawnych partii, od endecji po ludowców, jako wrogów ludu\./);
  assert.deepEqual(['@yield', '@refuse'].map(id => flat(option(c.engine, id).title)), ['Przystajemy na aresztowania', 'Nie godzimy się na aresztowania']);
  assert.equal(flat(option(c.engine, '@refuse').subtitle), 'Koszt: 0 jednostek środków. Stosunki z KPP się pogarszają (−10).');
  choose(c.engine, '@refuse');
  assert.match(page(c.engine), /Nasza odmowa spotyka się z milczeniem\./);
  assert.equal(sov(S).purge_due, Q.time + 1);
  assert.equal(PolishSecurity.purgeDue(Q), false);
  nextMonth(Q);
  assert.equal(PolishSecurity.purgeDue(Q), true);
  assert.equal(PolishSecurity.moscowCurrent(S, Q.time), null, 'no demand before the purge');
  strength(S, {unions: true, militia: true, unemployment: 10});
  assert.equal(PolishSecurity.partyStrength(S), 'weak', 'after the refusals we cannot resist');
  c.engine.goToScene('polish_event_soviet_purge');
  assert.match(page(c.engine), /^Wielka czystka\nWładze sowieckie żądają wydania naszych działaczy, których nazywają szpiegami i zdrajcami\. Nie jesteśmy w stanie stawić oporu\./, 'before August 1937 without the NKVD');
  assert.notEqual(option(c.engine, '@defend').canChoose, false, 'never greyed');
  assert.equal(flat(option(c.engine, '@defend').subtitle), 'Koszt: 0 jednostek środków. Przywódcy PPS znikną w Moskwie i to będzie koniec gry.');
  assert.equal(flat(option(c.engine, '@yield').subtitle), 'Koszt: 0 jednostek środków. Nasi działacze trafią do więzień NKWD, a PPS przetrwa tylko z nazwy. To będzie koniec gry.');
  choose(c.engine, '@yield');
  assert.equal(sov(S).purge.outcome, 'name');
  assert.equal(sov(S).purge.forced, true);
  assert.match(page(c.engine), /Nasi działacze znikają w więzieniach NKWD\. PPS istnieje dalej, ale tylko z nazwy\./);
  assert.equal(PolishSecurity.purgeDue(Q), false, 'once');
  assert.equal(S.chapter.number, 3);
  assert.equal(S.chapter.status, 'ended');
  assert.equal(S.chapter.reason, 'purge');
  assert.equal(S.chapter.report.state.soviet.purged, true);
  c.engine.goToScene('polish_chapter_report');
  assert.ok(ids(c.engine).indexOf('@purge_end') >= 0, ids(c.engine).join(', '));
  assert.equal(ids(c.engine).indexOf('@chapter4'), -1, 'no chapter IV after the end of the game');
  choose(c.engine, '@purge_end');
  assert.equal(c.engine.state.sceneId, 'polish_chapter_four.purge');
  assert.equal(S.chapter.number, 3, 'chapter IV is not entered');
  assert.match(page(c.engine), /^Koniec gry\nNasi działacze znikają w więzieniach NKWD\. PPS istnieje dalej, ale tylko z nazwy\. Możesz jeszcze raz przeczytać bilans trzeciego rozdziału/);
});

test('2.20 (5A, 6A) „Jedna partia”: the KPP merges into PPS as the PZPR, with its voters, MPs and portfolios; the Left grows, the International breaks with us', () => {
  const c = soviet('pl');
  const {Q, S} = c;
  for (const id of ['councils', 'advisers', 'enemies']) { toNext(c); PolishSecurity.moscowChoose(Q, id, 'yield'); }
  assert.equal(PolishSecurity.sovietRec(S).advisers, sov(S).cards.advisers.t);
  club(S, 'kpp') || S.parliament.clubs.find(x => x.id === 'kpp').seats++;
  const seats = club(S, 'kpp'), ours = club(S, 'pps'), lewica = S.actors.pps.factions.lewica.strength;
  toNext(c);
  assert.equal(PolishSecurity.moscowDue(Q, 'one_party'), true);
  c.engine.goToScene('polish_event_moscow_one_party');
  assert.match(page(c.engine), /KPP, jak i sojusznicy z ZSRR, naciskają na zjednoczenie PPS i KPP\./);
  assert.equal(flat(option(c.engine, '@yield').title), 'Łączymy się z KPP w Polską Zjednoczoną Partię Robotniczą');
  choose(c.engine, '@yield');
  assert.match(page(c.engine), /PPS i KPP łączą się w Polską Zjednoczoną Partię Robotniczą \(PZPR\)\./);
  assert.equal(club(S, 'kpp'), 0);
  assert.equal(club(S, 'pps'), ours + seats);
  assert.ok(S.actors.pps.factions.lewica.strength > lewica - 0.5);
  assert.equal(S.cabinet.party, 'pps');
  assert.ok(Object.keys(S.cabinet.portfolios).every(k => S.cabinet.portfolios[k] !== 'kpp'));
  assert.equal(Q.kpp_normalized || 0, 0);
  assert.equal(typeof sov(S).merged, 'number');
  // Z — 2.21 (D3A): with the KPP gone a refusal raises the discontent of the Left, where the former communists are.
  toNext(c);
  assert.equal(PolishSecurity.moscowDue(Q, 'kolkhozes'), true);
  c.engine.goToScene('polish_event_moscow_kolkhozes');
  assert.equal(flat(option(c.engine, '@refuse').subtitle), 'Koszt: 0 jednostek środków. Niezadowolenie Lewicy PPS wzrasta (+5).');
  const dissent = S.actors.pps.factions.lewica.dissent, kpp = S.actors.relations.kpp;
  choose(c.engine, '@refuse');
  assert.ok(S.actors.pps.factions.lewica.dissent > dissent, dissent + ' → ' + S.actors.pps.factions.lewica.dissent);
  assert.equal(S.actors.relations.kpp, kpp);
});

test('2.20 (5A, 8A) „Kolektywizacja wsi” costs a third of our rural voters; the peasants strike in August 1937 and giving the land back counts as a refusal', () => {
  const c = soviet('en', {lead: false, vision: 'councils'});
  const {Q, S} = c;
  strength(S, {unions: true, militia: true, unemployment: 10});
  for (const id of ['councils', 'advisers', 'enemies', 'one_party']) { toNext(c); PolishSecurity.moscowChoose(Q, id, 'yield'); }
  const rural = S.society.cells.filter(x => x.class_id === 'rural').reduce((n, x) => n + x.mass * (x.propensity.pps || 0), 0);
  const psl = S.actors.relations.psl_piast;
  toNext(c);
  PolishSecurity.moscowChoose(Q, 'kolkhozes', 'yield');
  const after = S.society.cells.filter(x => x.class_id === 'rural').reduce((n, x) => n + x.mass * (x.propensity.pps || 0), 0);
  assert.ok(Math.abs(after / rural - 2 / 3) < 0.01, rural + ' → ' + after);
  assert.equal(S.actors.relations.psl_piast, Math.max(0, psl - 20));
  assert.equal(PolishSecurity.sovPeasantsDue(Q), false);
  Q.time = T(1937, 8);
  assert.equal(PolishSecurity.sovPeasantsDue(Q), true);
  c.engine.goToScene('polish_event_soviet_peasants');
  assert.deepEqual(['@land', '@army', '@wait'].map(id => flat(option(c.engine, id).title)),
    ['We give the land back to the peasants', 'The army breaks the strike', 'We wait for the strike to die out']);
  assert.equal(flat(option(c.engine, '@land').subtitle), 'Cost: 0 resources. The relations with the ludowcy improve (+10), and the peasants trust us more (+3). The discontent of the Left of PPS rises (+5).');
  const refusals = sov(S).refusals;
  choose(c.engine, '@land');
  assert.equal(sov(S).refusals, refusals + 1);
  assert.equal(PolishSecurity.sovPeasantsDue(Q), false, 'once');
});

// Chapter IV: a czyn alone after the wide strikes of the spring of 1936, for the Soviet model, won in three months.
function c4Soviet(lang) {
  const engine = restore('chapter4_start.js', 'PL_CHAPTER4_START', lang), Q = engine.state.qualities, S = Q.S;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  const c = {engine, Q, S};
  Object.assign(S.militia, {stage: 2, strength: 600, banned: false, trained: null});
  for (const id of ['rail', 'industry']) S.unions[id].reach = 75; // Z — 2.44
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 50;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 30;
  PolishGovernment.syncRelations(Q);
  for (const id of ['psl_piast', 'psl_wyzwolenie']) S.actors.relations[id] = 75;
  PolishGovernment.writeRelationMirrors(Q);
  S.party_orgs.cash = 6;
  Q.time = T(1936, 3);
  S.strikes.records['strike-220'] = {id: 'strike-220', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [],
    steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null, spring_1936: 'wide'};
  S.unions.rail.strike = 'strike-220';
  settle(c);
  assert.equal(PolishSecurity.revolutionOfferDue(Q), true);
  S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(Q, 'alone');
  settle(c);
  PolishSecurity.warCardChoose(Q, 'vision', 'soviet');
  fightMonths(c, [0.0, 0.0, 0.0]);
  assert.equal(war(S).outcome, 'win');
  PolishSecurity.civilWarEndClose(Q);
  return c;
}

test('2.20 (1A, 10A) a czyn won in chapter IV goes on in Soviet Poland to August 1939; the cards of the sanacja and of the Sejm are off', () => {
  const c = c4Soviet('en');
  const {Q, S} = c;
  assert.equal(S.chapter.number, 4);
  assert.equal(S.chapter.status, 'active');
  assert.equal(PolishSecurity.sovietRule(S), true);
  assert.equal(sov(S).chapter, 4);
  assert.equal(PolishSecurity.ndDue(Q), false);
  assert.equal(PolishSecurity.openPresidentDue(Q), false);
  assert.equal(PolishSecurity.nationalClimate(S), false, 'no cards of the right');
  assert.equal(PolishInstitutions.speakerDue(Q), false, 'no Marshal');
  toNext(c);
  assert.equal(PolishSecurity.moscowDue(Q, 'councils'), true);
});

test('2.20 (9A) the purge in January 1938 (2.21): the strength of the party decides; a weak party that defends its people ends the game', () => {
  const c = c4Soviet('pl');
  const {Q, S} = c;
  Q.time = T(1937, 12);
  assert.equal(PolishSecurity.purgeDue(Q), false);
  Q.time = T(1938, 1);
  assert.equal(PolishSecurity.purgeDue(Q), true);
  strength(S, {unions: false, militia: true});
  assert.equal(PolishSecurity.partyStrength(S), 'weak');
  c.engine.goToScene('polish_event_soviet_purge');
  assert.match(page(c.engine), /^Wielka czystka\nW Związku Sowieckim NKWD aresztuje i rozstrzeliwuje Polaków, także komunistów, a teraz władze sowieckie żądają wydania naszych działaczy/);
  assert.match(page(c.engine), /Nie jesteśmy w stanie stawić oporu\./);
  assert.equal(flat(option(c.engine, '@defend').subtitle), 'Koszt: 0 jednostek środków. Przywódcy PPS znikną w Moskwie i to będzie koniec gry.');
  choose(c.engine, '@defend');
  assert.equal(sov(S).purge.outcome, 'end');
  assert.equal(S.chapter.status, 'ended');
  assert.equal(S.chapter.reason, 'purge');
  assert.ok(S.chapter.report.state.soviet);
  c.engine.goToScene('polish_chapter_report');
  assert.ok(ids(c.engine).indexOf('@purge_end') >= 0);
  assert.equal(ids(c.engine).indexOf('@epilog'), -1, 'no epilogue after the end of the game');
  c.engine.goToScene('polish_chapter_four');
  assert.equal(c.engine.state.sceneId, 'polish_chapter_four.purge');
  assert.match(page(c.engine), /^Koniec gry\nPrzywódcy PPS, wezwani do Moskwy, znikają bez śladu\. Partia przestaje istnieć\. Możesz jeszcze raz przeczytać bilans czwartego rozdziału/);
});

test('2.20 (9A) a very strong party that defends its people goes its own way; a strong one loses many leaders but keeps its portfolios; handing them over ends the game (2.21)', () => {
  const c = c4Soviet('pl');
  c.Q.time = T(1938, 1);
  strength(c.S, {unions: true, militia: true});
  const k = PolishSecurity.partyStrength(c.S);
  assert.ok(k === 'strong' || k === 'very', k);
  const kpp = c.S.society.cells.filter(x => x.class_id === 'workers').reduce((n, x) => n + x.mass * (x.propensity.kpp || 0), 0);
  for (const x of c.S.society.cells) if (x.class_id === 'workers') x.propensity.kpp = 0;
  assert.equal(PolishSecurity.partyStrength(c.S), 'very', 'more workers\' voters than the KPP: ' + kpp);
  c.engine.goToScene('polish_event_soviet_purge');
  assert.match(page(c.engine), /Mamy silną pozycję w kraju, możemy próbować stawiać opór\./);
  assert.equal(flat(option(c.engine, '@defend').subtitle), 'Koszt: 0 jednostek środków. Związek Sowiecki się cofnie i przestanie stawiać nam żądania, a nasza wiarygodność wzrośnie (+5). Stosunki z KPP się pogorszą (−20).');
  choose(c.engine, '@defend');
  assert.equal(sov(c.S).purge.outcome, 'own');
  assert.match(page(c.engine), /Moskwa się cofa\. Polska radziecka idzie własną drogą, na razie\./);
  assert.equal(typeof sov(c.S).own_path, 'number');
  assert.equal(c.S.chapter.status, 'active');
  c.Q.time += 6;
  assert.equal(PolishSecurity.moscowCurrent(c.S, c.Q.time), null, 'no more demands');
  const d = c4Soviet('pl');
  d.Q.time = T(1938, 1);
  strength(d.S, {unions: true, militia: true});
  sov(d.S).kolkhozes = d.Q.time - 2;
  assert.equal(PolishSecurity.partyStrength(d.S), 'strong', 'the collectivisation keeps the peasants away');
  const F = d.S.actors.pps.factions;
  const top = Object.keys(F).filter(id => id !== 'lewica' && F[id].strength > 0 && !F[id].spent).sort((a, b) => F[b].strength - F[a].strength)[0];
  const before = F[top].strength, cred = d.S.actors.pps.credibility, rel = d.S.actors.relations.kpp;
  const ours = Object.keys(d.S.cabinet.portfolios).filter(x => d.S.cabinet.portfolios[x] === 'pps').length;
  d.engine.goToScene('polish_event_soviet_purge');
  assert.match(page(d.engine), /Możemy próbować stawić opór\./);
  assert.match(flat(option(d.engine, '@defend').subtitle), /^Koszt: 0 jednostek środków\. Stracimy wielu przywódców i .+ połowę siły, ale resorty zostaną w naszych rękach\. Nasza wiarygodność wzrośnie \(\+5\), a stosunki z KPP się pogorszą \(−10\)\.$/);
  choose(d.engine, '@defend');
  assert.equal(sov(d.S).purge.outcome, 'defended');
  assert.match(page(d.engine), /Wielu z naszych przywódców zostaje aresztowanych i wywiezionych do Moskwy, jednak część udaje się ocalić\. Robotnicy widzą, że PPS nie dała się złamać\./);
  assert.ok(F[top].strength < before, top);
  assert.equal(Object.keys(d.S.cabinet.portfolios).filter(x => d.S.cabinet.portfolios[x] === 'pps').length, ours, 'the portfolios stay ours');
  assert.ok(cred === undefined || d.S.actors.pps.credibility >= cred);
  assert.ok(d.S.actors.relations.kpp < rel);
  assert.equal(d.S.chapter.status, 'active');
  const e = c4Soviet('en');
  e.Q.time = T(1938, 1);
  strength(e.S, {unions: true, militia: true});
  PolishSecurity.purgeChoose(e.Q, 'yield');
  assert.equal(sov(e.S).purge.outcome, 'name', 'a strong party that hands over its people survives only in name');
  assert.equal(e.S.chapter.status, 'ended');
  assert.equal(e.S.chapter.reason, 'purge');
});
