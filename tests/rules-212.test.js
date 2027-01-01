'use strict';

// Z — 2.12 (the user's answers of 27 XII 2026 on the plan of 2.12): seven common cards of chapter IV, 1936–1939, under the sanacja and the right.
// „Pogromy w miasteczkach” (V 1936 – XII 1937: the strike of the Bund or not our business; our police guard the towns when we hold the Interior),
// „Getto ławkowe” (X 1937 under the sanacja, the first autumn of the right from X 1935; TUR or not our business), „Wielkie budowy” and, under the
// right, „Wielkie inwestycje” (II–IX 1937: the unions keep out of the way or rouse the workers), „Wielki strajk chłopski” (VIII 1937: a solidarity
// strike or aside), „KPP rozwiązana” (VIII 1938: we take them in or close the door, and the KPP is gone), „Wybory 1938” (the election of 1938
// under the law of 1935; the turnout of a boycott depends on our unions and support) and „Rząd Obrony Narodowej” (III 1939).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const titles = engine => (engine.getCurrentChoices() || []).map(c => flat(c.title));
const subs = engine => (engine.getCurrentChoices() || []).map(c => flat(c.subtitle));
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const T = (y, m) => PolishRules.timeOf(y, m);
const saved = {};
const load = (file, name) => {
  if (!saved[file]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[file] = box.window[name];
  }
  return saved[file];
};
const june1935 = (lang = 'en') => dendry.restoreState(load('chapter4_start.js', 'PL_CHAPTER4_START'), lang);
const opened = (lang = 'en') => {
  const engine = june1935(lang), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  return {engine, Q, S: Q.S};
};
const at = (lang, y, m) => {
  const o = opened(lang);
  o.Q.time = T(y, m);
  o.S.party_orgs.cash = 6;
  return o;
};
// A cabinet of the right in chapter IV.
function rightAt(lang, y, m) {
  const o = at(lang, y, m), S = o.S;
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Stanisław Grabski'});
  return o;
}
const noTrace = text => assert.doesNotMatch(text, /\bobóz\b|\bobozu\b|Nie teraz|Przytyk|prawica (buduje|nakazała)/);
const allCost = engine => assert.ok(subs(engine).every(s => /^Koszt: /.test(s)), subs(engine).join(' | '));

test('2.12 „Pogromy w miasteczkach”: once from V 1936, not tied to one incident, the strike of the Bund or not our business (P1C, P2, P3A)', () => {
  const {engine, Q, S} = at('pl', 1936, 4);
  assert.equal(PolishSecurity.pogroms4Due(Q), false, 'not before May 1936');
  Q.time = T(1936, 5);
  assert.equal(PolishSecurity.pogroms4Due(Q), true);
  engine.goToScene('polish_event_c4_pogroms');
  const text = page(engine);
  assert.match(text, /^Pogromy w miasteczkach\nW miasteczkach na prowincji bojówki narodowców napadają na żydowskich mieszkańców i wzywają do bojkotu żydowskich sklepów; są zabici i ranni\. Bund ogłasza strajk protestacyjny i prosi nas o poparcie\.\n/);
  assert.deepEqual(ids(engine), ['@strike', '@aside']);
  assert.deepEqual(titles(engine), ['Popieramy strajk Bundu', 'To nie nasza sprawa']);
  allCost(engine);
  assert.match(subs(engine)[0], /^Koszt: 1 jednostka środków\. Robotnicy PPS przerywają pracę razem z robotnikami żydowskimi\./);
  assert.match(subs(engine)[1], /niezadowolenie Lewicy PPS wzrasta \(\+4\)/);
  noTrace(text + subs(engine).join(' '));
  assert.doesNotMatch(text + subs(engine).join(' '), /Milicj|Robotniku|w Sejmie/, 'no Milicja and no protest in the press (the user\'s notes)');
  const bund = S.actors.bund.trust, jew = S.actors.relations.jewish_rep, zln = S.actors.relations.zln, cash = S.party_orgs.cash;
  choose(engine, '@strike');
  assert.equal(S.party_orgs.cash, cash - 1);
  assert.equal(S.actors.bund.trust, Math.min(100, bund + 10));
  assert.equal(S.actors.relations.jewish_rep, Math.min(100, jew + 3));
  assert.equal(S.actors.relations.zln, Math.max(0, zln - 5));
  assert.match(page(engine), /W całym kraju staje praca w żydowskich warsztatach/);
  assert.equal(PolishSecurity.pogroms4Due(Q), false, 'once');
});

test('2.12 „Pogromy w miasteczkach”: not our business; our police guard the towns when we hold the Interior (P3A); not under a cabinet of PPS', () => {
  {
    const {engine, Q, S} = at('en', 1936, 6);
    const bund = S.actors.bund.trust, lewica = S.actors.pps.factions.lewica.dissent;
    engine.goToScene('polish_event_c4_pogroms');
    choose(engine, '@aside');
    assert.equal(S.actors.bund.trust, Math.max(0, bund - 5));
    assert.ok(S.actors.pps.factions.lewica.dissent > lewica);
  }
  {
    const {engine, Q, S} = at('pl', 1936, 6);
    S.cabinet.pps_mode = 'member';
    S.cabinet.partner_ids = ['pps'];
    S.cabinet.portfolios.interior = 'pps';
    assert.equal(PolishSecurity.pogroms4Due(Q), true, 'PPS in a cabinet of the sanacja');
    engine.goToScene('polish_event_c4_pogroms');
    assert.match(page(engine), /Nasz minister spraw wewnętrznych wysyła do miasteczek policję, więc napaści ustają, ale endecja jest nam bardziej wroga \(−3\)\./);
    const zln = S.actors.relations.zln;
    choose(engine, '@aside');
    assert.equal(S.actors.relations.zln, Math.max(0, zln - 3));
    assert.equal(S.chapter_four.cards.pogroms.police, true);
  }
  {
    const {Q, S} = at('en', 1936, 6);
    Object.assign(S.cabinet, {party: 'pps', sanacja: false, pps_mode: 'member', partner_ids: ['pps']});
    assert.equal(PolishSecurity.pogroms4Due(Q), false, 'V1A: under a cabinet of PPS in 2.13');
  }
  {
    const {engine, Q, S} = at('en', 1936, 6);
    S.actors.pps.strategy = Object.assign({}, S.actors.pps.strategy, {jewish_cooperation: 'none'});
    engine.goToScene('polish_event_c4_pogroms');
    assert.equal(PolishSecurity.pogroms4Status(Q, 'strike').available, false);
  }
});

test('2.12 „Getto ławkowe”: under the sanacja in X 1937 with TUR, under the right from X 1935 by order of the cabinet (P1C, G1A, G2A)', () => {
  {
    const {engine, Q, S} = at('pl', 1937, 9);
    assert.equal(PolishSecurity.benches4Due(Q), false);
    Q.time = T(1937, 10);
    assert.equal(PolishSecurity.benches4Due(Q), true);
    engine.goToScene('polish_event_c4_benches');
    const text = page(engine);
    assert.match(text, /^Getto ławkowe\nRektorzy kolejnych uczelni, za zgodą ministra, wydzielają w salach osobne ławki dla studentów Żydów, a bojówki narodowców biją tych, którzy nie chcą na nich siadać\. Studenci żydowscy i część ich polskich kolegów na znak protestu stoją na wykładach, a kilkudziesięciu profesorów protestuje na piśmie\.\n/);
    assert.deepEqual(titles(engine), ['Młodzież TUR staje w salach razem ze studentami żydowskimi', 'To nie nasza sprawa']);
    allCost(engine);
    noTrace(text + subs(engine).join(' '));
    const bund = S.actors.bund.trust;
    choose(engine, '@tur');
    assert.equal(S.actors.bund.trust, Math.min(100, bund + 8));
    assert.equal(S.chapter_four.cards.benches.regime, 'camp');
  }
  {
    const {engine, Q, S} = at('pl', 1937, 10);
    S.party_orgs.tur.level = 0;
    engine.goToScene('polish_event_c4_benches');
    assert.equal(PolishSecurity.benches4Status(Q, 'tur').available, false);
    assert.equal(PolishSecurity.benches4Status(Q, 'tur').reason, 'Tylko gdy mamy TUR.');
    choose(engine, '@aside');
  }
  {
    const {engine, Q, S} = rightAt('pl', 1935, 9);
    assert.equal(PolishSecurity.benches4Due(Q), false);
    Q.time = T(1935, 10);
    assert.equal(PolishSecurity.benches4Due(Q), true, 'G2A: under the right from X 1935');
    engine.goToScene('polish_event_c4_benches');
    assert.match(page(engine), /^Getto ławkowe\nRząd nakazał uczelniom wydzielić w salach osobne ławki dla studentów Żydów/);
    Q.time = T(1936, 2);
    assert.equal(PolishSecurity.benches4Due(Q), false, 'only in the autumn');
  }
  {
    const {Q, S} = at('en', 1937, 10);
    S.cabinet.pps_mode = 'member';
    S.cabinet.portfolios.education = 'pps';
    assert.equal(PolishSecurity.benches4Due(Q), false, 'not while our minister holds Education');
    PolishSecurity.chapterFourLate(Q, T(1937, 10));
    assert.equal(S.chapter_four.cards.benches.choice, 'minister');
    assert.ok(S.chapter_three.notices.some(n => /our minister of Education did not allow it/.test(n.text[0])));
  }
});

test('2.12 „Wielkie budowy” under the sanacja and „Wielkie inwestycje” under the cabinet of the right, with the options of the user (B2A)', () => {
  {
    const {engine, Q, S} = at('pl', 1937, 1);
    assert.equal(PolishSecurity.builds4Due(Q, 'camp'), false);
    Q.time = T(1937, 2);
    assert.equal(PolishSecurity.builds4Due(Q, 'camp'), true);
    assert.equal(PolishSecurity.builds4Due(Q, 'right'), false);
    engine.goToScene('polish_event_c4_builds');
    const text = page(engine);
    assert.match(text, /^Wielkie budowy\nRząd ogłosił budowę Centralnego Okręgu Przemysłowego: między Wisłą a Sanem powstają huty, fabryki broni i elektrownie, budowane za pieniądze państwa i z pożyczki zagranicznej\. Rząd liczy na spokój na budowach\.\n/);
    assert.deepEqual(titles(engine), ['Budowa COP jest strategiczna dla naszego bezpieczeństwa i rozwoju: nasze związki nie wchodzą rządowi w drogę', 'Związki buntują robotników przeciw budowom']);
    allCost(engine);
    assert.match(subs(engine)[1], /Budowy idą wolniej i dają o połowę mniej pracy, więc bezrobocie spada wolniej\. .*niezadowolenie przemysłowców rośnie/);
    noTrace(text + subs(engine).join(' '));
    assert.doesNotMatch(text, /francusk/);
    const bbwr = S.actors.relations.bbwr;
    choose(engine, '@support');
    assert.equal(S.actors.relations.bbwr, Math.min(100, bbwr + 5));
  }
  {
    const {engine, Q, S} = at('en', 1937, 2);
    engine.goToScene('polish_event_c4_builds');
    choose(engine, '@rebel');
    const inputs = {works_units: 4, works_output_pp: 1.2, orders_output_pp: 0};
    PolishSecurity.buildsInputs(S, T(1937, 3), inputs);
    assert.equal(inputs.works_units, 3, 'half of the works of the district');
  }
  {
    const {engine, Q, S} = rightAt('pl', 1937, 2);
    assert.equal(PolishSecurity.builds4Due(Q, 'right'), true);
    engine.goToScene('polish_event_c4_investments');
    const text = page(engine);
    assert.match(text, /^Wielkie inwestycje\nRząd buduje w centrum kraju huty, fabryki broni i elektrownie, budowane za pieniądze państwa i z pożyczki zagranicznej, a pracę na budowach daje tylko Polakom chrześcijanom\./);
    assert.deepEqual(titles(engine), ['Budowy są strategiczne dla naszego bezpieczeństwa i rozwoju: nasze związki nie wchodzą rządowi w drogę', 'Związki buntują robotników przeciw budowom']);
    assert.match(subs(engine)[0], /Godzimy się też na to, że pracę dostają tylko chrześcijanie, więc Bund mniej nam ufa \(−3\)\./);
    noTrace(text + subs(engine).join(' '));
    choose(engine, '@support');
    const inputs = {works_units: 0, works_output_pp: 0, orders_output_pp: 0};
    PolishSecurity.buildsInputs(S, T(1937, 1), inputs);
    assert.equal(inputs.works_units, 0, 'not before the card');
    PolishSecurity.buildsInputs(S, T(1937, 3), inputs);
    assert.equal(inputs.works_units, 2, 'the investments of the right from the card on');
  }
});

test('2.12 „Wielki strajk chłopski”: a solidarity strike or aside, cheaper with good relations; a sentence of the month page while PPS sits in the cabinet', () => {
  {
    const {engine, Q, S} = at('pl', 1937, 8);
    assert.equal(PolishSecurity.peasants4Due(Q), true);
    for (const id of ['psl_piast', 'psl_wyzwolenie']) if (S.actors.relations[id] !== undefined) S.actors.relations[id] = 40;
    engine.goToScene('polish_event_c4_peasants');
    const text = page(engine);
    assert.match(text, /^Wielki strajk chłopski\n.*dziesięciodniowy strajk: chłopi nie wożą żywności do miast, żądając przywrócenia demokracji i amnestii\. Policja rozbija blokady dróg, a ludowcy proszą robotników o pomoc\.\n/);
    assert.deepEqual(titles(engine), ['Ogłaszamy strajk solidarnościowy w miastach', 'Zostajemy z boku']);
    allCost(engine);
    assert.match(subs(engine)[0], /^Koszt: 2 jednostki środków\./);
    noTrace(text + subs(engine).join(' '));
    const cash = S.party_orgs.cash;
    choose(engine, '@strike');
    assert.equal(S.party_orgs.cash, cash - 2);
    const x = S.chapter_four.cards.peasants;
    assert.equal(typeof x.won, 'boolean');
    assert.equal(PolishSecurity.pactBreach(S, 0), 'political_strike');
  }
  {
    const {engine, Q, S} = at('en', 1937, 8);
    for (const id of ['psl_piast', 'psl_wyzwolenie']) if (S.actors.relations[id] !== undefined) S.actors.relations[id] = 65;
    engine.goToScene('polish_event_c4_peasants');
    assert.match(subs(engine)[0], /^Cost: 1 resource\./);
    const piast = S.actors.relations.psl_piast;
    choose(engine, '@aside');
    assert.equal(S.actors.relations.psl_piast, piast - 5);
  }
  {
    const {Q, S} = at('en', 1937, 8);
    S.cabinet.pps_mode = 'member';
    S.cabinet.partner_ids = ['pps'];
    assert.equal(PolishSecurity.peasants4Due(Q), false);
    PolishSecurity.chapterFourLate(Q, T(1937, 8));
    assert.equal(S.chapter_four.cards.peasants.choice, 'member');
    assert.ok(S.chapter_three.notices.some(n => /The cabinet we sit in sends the police to the blockades of the roads\./.test(n.text[0])));
  }
});

test('2.12 „Wielki strajk chłopski”: like every strike of ours, the solidarity strike may bring the card of the czyn in the next month', () => {
  const {engine, Q, S} = at('pl', 1937, 8);
  S.militia.stage = 2;
  S.militia.strength = 600;
  S.militia.banned = false;
  for (const u of Object.values(S.unions)) Object.assign(u, {reach: 75, readiness: 50});
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  assert.equal(PolishSecurity.revolutionReady(Q, Q.time + 1), true);
  // Z — 2.17 (1C): only after the police break up the strike.
  S.rng.rolls['chapter_four:peasants:strike'] = 0.99;
  engine.goToScene('polish_event_c4_peasants');
  choose(engine, '@strike');
  assert.equal(S.chapter_three.rev_pending.strike_id, 'c4_peasants');
  PolishSecurity.revolutionSettle(Q, Q.time);
  S.turn.pending = null; Q.month_actions = 0; Q.time += 1;
  assert.equal(PolishSecurity.revolutionOfferDue(Q), true);
  engine.goToScene('polish_event_revolution');
  assert.match(page(engine), /Chłopi strajkują, a robotnicy przerwali pracę razem z nimi\. Wielu z nich uważa, że sam strajk nie wystarczy i że czas obalić rząd sanacji/);
});

test('2.12 „KPP rozwiązana”: we take them in (their voters, MPs and the Left grow) or close the door, and the KPP is gone (K1A, K2A)', () => {
  {
    const {engine, Q, S} = at('pl', 1938, 8);
    assert.equal(PolishSecurity.kpp4Due(Q), true);
    const E = PolishElectorate, kppVotes = E.aggregate(S, () => true, 'kpp'), ppsVotes = E.aggregate(S, () => true, 'pps');
    const kppClub = S.parliament.clubs.find(c => c.id === 'kpp').seats, ppsClub = S.parliament.clubs.find(c => c.id === 'pps').seats;
    const lewica = S.actors.pps.factions.lewica.strength;
    engine.goToScene('polish_event_c4_kpp');
    const text = page(engine);
    assert.match(text, /^KPP rozwiązana\nMoskwa rozwiązała Komunistyczną Partię Polski, a jej przywódców, wezwanych wcześniej do Moskwy, aresztowano i wielu z nich rozstrzelano\./);
    assert.deepEqual(titles(engine), ['Przyjmujemy ich do PPS', 'Odmawiamy im przyjęcia']);
    allCost(engine);
    assert.match(subs(engine)[0], /frakcja Lewicy rośnie w siłę/);
    noTrace(text + subs(engine).join(' '));
    choose(engine, '@accept');
    assert.equal(PolishSecurity.kppGone(S), true);
    assert.ok(E.aggregate(S, () => true, 'kpp') < 1e-9);
    assert.ok(Math.abs(E.aggregate(S, () => true, 'pps') - (ppsVotes + kppVotes / 2)) < 0.01);
    assert.equal(S.parliament.clubs.find(c => c.id === 'kpp').seats, 0);
    assert.equal(S.parliament.clubs.find(c => c.id === 'pps').seats, ppsClub + kppClub);
    assert.ok(S.actors.pps.factions.lewica.strength > lewica);
    assert.equal(PolishSecurity.kpp4Due(Q), false);
  }
  {
    const {engine, Q, S} = at('en', 1938, 9);
    S.actors.communist_cooperation.active_agreement = {t: Q.time, front: true};
    const other = S.parliament.clubs.find(c => c.id === 'other').seats, kppClub = S.parliament.clubs.find(c => c.id === 'kpp').seats;
    engine.goToScene('polish_event_c4_kpp');
    assert.match(page(engine), /Our agreement with the KPP ends together with it\./);
    choose(engine, '@close');
    assert.equal(S.actors.communist_cooperation.active_agreement, null);
    assert.equal(S.parliament.clubs.find(c => c.id === 'other').seats, other + kppClub);
    assert.ok(PolishElectorate.aggregate(S, () => true, 'kpp') < 1e-9);
  }
});

// The election of 1938 under the law of 1935, set in IX 1938 while the sanacja governs.
function election38(lang, before) {
  const o = at(lang, 1938, 9), S = o.S;
  S.chapter_four.law = {choice: before, t: T(1935, 7), election_id: 'dissolution_1935-09-08'};
  S.parliament.next_election = {id: 'dissolution_1938-11-06', kind: 'dissolution', vote_date: '1938-11-06', time: T(1938, 11), validated: true, law: 'sanacja'};
  return o;
}

test('2.12 „Wybory 1938”: a card of its own after the boycott of 1935, without the turnout of 1935 (W1A, W2A)', () => {
  const {engine, Q, S} = election38('pl', 'boycott');
  assert.equal(PolishSecurity.law38Due(Q), true);
  assert.equal(PolishSecurity.law4Due(Q), false);
  engine.goToScene('polish_event_c4_election38');
  const text = page(engine);
  assert.match(text, /^Wybory 1938\nPrezydent rozwiązał Sejm i Senat, a wybory odbędą się według ordynacji z 1935 roku\. W 1935 roku je bojkotowaliśmy\.\n/);
  assert.doesNotMatch(text, /do urn poszło|46%|55%/);
  assert.deepEqual(titles(engine), ['Znów bojkotujemy wybory', 'Tym razem wystawiamy kandydatów']);
  allCost(engine);
  assert.doesNotMatch(subs(engine).join(' '), /namawiamy|zostali w domach/);
  assert.match(subs(engine)[0], /Dziś do urn poszłoby około \d+% wyborców; jeśli pójdzie mniej niż 60%, a nasze stosunki z sanacją nie będą wrogie, sanacja nie będzie mogła pominąć PPS, gdy zacznie szukać poparcia opozycji\./);
  const turnout = PolishSecurity.law38Turnout(S, 'boycott');
  assert.ok(turnout <= 0.67 && turnout >= 0.58);
  noTrace(text + subs(engine).join(' '));
  choose(engine, '@run_now');
  assert.equal(S.chapter_four.law.choice, 'run');
  assert.equal(S.chapter_four.law38.before, 'boycott');
  assert.equal(S.chapter_four.law_1935.choice, 'boycott');
  assert.equal(PolishSecurity.law38Due(Q), false);
});

test('2.12 „Wybory 1938”: after standing in 1935 the options say „znów” and „tym razem”; strong unions and support lower the turnout of a boycott', () => {
  const {engine, Q, S} = election38('pl', 'run');
  engine.goToScene('polish_event_c4_election38');
  assert.match(page(engine), /W 1935 roku wystawiliśmy kandydatów\./);
  assert.deepEqual(titles(engine), ['Tym razem bojkotujemy wybory', 'Znów wystawiamy kandydatów']);
  const weak = PolishSecurity.law38Turnout(S, 'boycott');
  for (const u of Object.values(S.unions)) u.reach = 95;
  for (const cell of S.society.cells) { const x = Math.min(cell.propensity.bbwr || 0, 20); cell.propensity.bbwr -= x; cell.propensity.pps += x; }
  const strong = PolishSecurity.law38Turnout(S, 'boycott');
  assert.ok(strong < weak, weak + ' → ' + strong);
  assert.equal(strong, 0.58);
  assert.equal(PolishSecurity.law38Turnout(S, 'run'), 0.76);
  choose(engine, '@boycott_now');
  assert.equal(S.chapter_four.law.choice, 'boycott');
});

test('2.12 „Rząd Obrony Narodowej”: the cabinet refuses unless the boycott of 1938 kept the turnout below 60% and relations are not hostile', () => {
  {
    const {engine, Q, S} = at('pl', 1939, 3);
    assert.equal(PolishSecurity.rod4Due(Q), true);
    engine.goToScene('polish_event_c4_rod');
    const text = page(engine);
    assert.match(text, /^Rząd Obrony Narodowej\nNiemcy zajęły Czechy i żądają od Polski Gdańska\. W środowiskach inteligenckich i robotniczych rośnie presja na poszerzenie rządu o stronnictwa opozycyjne oraz na amnestię polityczną\.\n/);
    assert.deepEqual(titles(engine), ['Dołączamy się do apelu i żądamy Rządu Obrony Narodowej', 'Nie będziemy współpracować z rządem']);
    allCost(engine);
    assert.match(subs(engine)[0], /Rząd odrzuci nasze żądanie, bo uważa, że poradzi sobie bez nas\. Nasza wiarygodność jednak rośnie \(\+3\), bo w kraju widać, kto chce jedności w obliczu zagrożenia\./);
    noTrace(text + subs(engine).join(' '));
    choose(engine, '@appeal');
    assert.equal(S.cabinet.pps_mode, 'opposition');
    assert.match(page(engine), /PPS przyłącza się do apelu o rząd obrony narodowej\. Rząd odpowiada, że kraj ma rząd i innego nie potrzebuje\./);
  }
  {
    const {engine, Q, S} = at('pl', 1939, 3);
    S.chapter_four.turnout_1938 = 0.59;
    S.actors.relations.bbwr = 25;
    assert.equal(PolishSecurity.rodInvited(S), true);
    engine.goToScene('polish_event_c4_rod');
    assert.match(subs(engine)[0], /Rząd jest gotów się poszerzyć: wchodzimy do Rządu Obrony Narodowej z ministerstwem pracy i jeszcze jednym resortem do wyboru\./);
    choose(engine, '@appeal');
    assert.deepEqual(ids(engine), ['@pf_finance', '@pf_economic', '@pf_justice', '@pf_agriculture', '@pf_education']);
    assert.match(page(engine), /Ministerstwo pracy jest nasze\. Który resort bierzemy jeszcze\?/);
    assert.deepEqual(titles(engine), ['Skarb', 'Przemysł i Handel', 'Sprawiedliwość', 'Rolnictwo', 'Oświata']);
    choose(engine, '@pf_finance');
    assert.equal(S.cabinet.pps_mode, 'member');
    assert.equal(S.cabinet.portfolios.labor, 'pps');
    assert.equal(S.cabinet.portfolios.finance, 'pps');
    assert.match(page(engine), /PPS wchodzi do Rządu Obrony Narodowej\. Nasze resorty to/);
    S.actors.relations.bbwr = 10;
    assert.equal(PolishSecurity.rod4Due(Q), false, 'once');
  }
  {
    const {engine, Q, S} = at('en', 1939, 4);
    S.chapter_four.turnout_1938 = 0.59;
    S.actors.relations.bbwr = 15;
    assert.equal(PolishSecurity.rodInvited(S), false, 'hostile relations');
    const bbwr = S.actors.relations.bbwr;
    engine.goToScene('polish_event_c4_rod');
    choose(engine, '@refuse');
    assert.equal(S.actors.relations.bbwr, Math.max(0, bbwr - 5));
  }
  {
    const {Q, S} = rightAt('en', 1939, 3);
    S.actors.relations.zln = 30;
    assert.equal(PolishSecurity.rodInvited(S), true, 'under the right the relations decide');
    S.actors.relations.zln = 15;
    assert.equal(PolishSecurity.rodInvited(S), false, 'not with hostile relations');
  }
});

test('2.12 „Rząd Obrony Narodowej”: good relations with the cabinet are enough even without a low turnout, and the card comes under the right also when PPS backs it from outside (the user\'s note on the report)', () => {
  {
    const {Q, S} = at('en', 1939, 3);
    S.chapter_four.turnout_1938 = 0.65;
    S.actors.relations.bbwr = 39;
    assert.equal(PolishSecurity.rodInvited(S), false, 'neutral relations need the low turnout of 1938');
    S.actors.relations.bbwr = 60;
    assert.equal(PolishSecurity.rodInvited(S), true, 'good relations are enough');
    delete S.chapter_four.turnout_1938;
    assert.equal(PolishSecurity.rodInvited(S), true, 'also after an election in which PPS stood');
  }
  {
    const {engine, Q, S} = rightAt('pl', 1939, 4);
    Object.assign(S.cabinet, {pps_mode: 'external_support', supporter_ids: ['pps']});
    S.actors.relations.zln = 65;
    assert.equal(PolishSecurity.rod4Due(Q), true, 'PPS backs the cabinet of the right from outside and has no ministers');
    engine.goToScene('polish_event_c4_rod');
    assert.match(subs(engine)[0], /Rząd jest gotów się poszerzyć/);
    choose(engine, '@appeal');
    choose(engine, '@pf_agriculture');
    assert.equal(S.cabinet.pps_mode, 'member');
    assert.deepEqual(S.cabinet.supporter_ids, []);
    assert.ok(S.cabinet.partner_ids.includes('pps') && S.cabinet.partner_ids.includes('zln'));
    assert.equal(S.cabinet.portfolios.labor, 'pps');
    assert.equal(S.cabinet.portfolios.agriculture, 'pps');
  }
  {
    const {Q, S} = at('en', 1939, 3);
    Object.assign(S.cabinet, {party: 'pps', sanacja: false, pps_mode: 'member', partner_ids: ['pps']});
    assert.equal(PolishSecurity.rod4Due(Q), false, 'R1A: under a cabinet of PPS in 2.13');
  }
});

// A PPS in opposition plays chapter IV to the end: the press and the organising every month; the answers to the cards from `prefer`.
function play(engine, prefer, until) {
  const Q = engine.state.qualities, S = Q.S, seen = [];
  quietly(() => {
    for (let n = 0; n < 40000; n++) {
      const id = engine.state.sceneId;
      if (until(Q, S, id)) return;
      if (id === 'main') { assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'no main action'); continue; }
      seen.push([PolishRules.yearOf(Q.time) + '-' + PolishRules.monthOf(Q.time), id]);
      const options = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: local(c.id).slice(1), ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(options.length, 'no choice at ' + id);
      const c = id === 'polish_union_agenda.setup' ? options.find(o => o.id === 'launch') :
        ['begin', 'opposition', 'own', 'own_c4', 'reject', 'protest'].concat(prefer).map(p => options.find(o => o.id === p)).find(Boolean) ||
        options.find(o => !/easy_discard|later/.test(o.id)) || options[0];
      engine.choose(c.i);
    }
    assert.fail('the game did not reach the point');
  });
  return seen;
}

test('2.12 a whole chapter IV in opposition under the sanacja: the seven cards come in their months and the chapter ends', () => {
  const {engine, Q, S} = opened('pl');
  const seen = play(engine, ['boycott', 'boycott_again', 'refuse', 'restrain', 'condemn', 'strike', 'tur', 'support', 'aside', 'accept', 'appeal'],
    (Q, S, id) => S.chapter.status !== 'active');
  const when = scene => (seen.find(s => s[1] === scene) || [null])[0];
  assert.ok(when('polish_event_c4_pogroms'), 'pogroms');
  assert.equal(when('polish_event_c4_benches'), '1937-10');
  assert.equal(when('polish_event_c4_builds'), '1937-2');
  assert.ok(/^1937-(8|9)$/.test(when('polish_event_c4_peasants')), 'peasants ' + when('polish_event_c4_peasants'));
  assert.ok(/^1938-(8|9|10)$/.test(when('polish_event_c4_kpp')), 'kpp ' + when('polish_event_c4_kpp'));
  assert.equal(when('polish_event_c4_election38'), '1938-9');
  assert.ok(/^1939-(3|4)$/.test(when('polish_event_c4_rod')), 'rod ' + when('polish_event_c4_rod'));
  assert.equal(PolishSecurity.kppGone(S), true);
  assert.equal(typeof S.chapter_four.turnout_1938, 'number');
});
