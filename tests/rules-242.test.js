'use strict';

// Z — 2.42 (the user's approval of 1 I 2027, PL-CARDS-2.42): the spring of 1926 (the broad coalition of Skrzyński breaks, no coup before May), the
// election of 1930 (larger abuses, a fifth of our voters), the second vote on the constitution (the card „Sanacja szuka głosów” and a page with one
// option), the rule of the sanacja on the bills of the opposition and the new reasons for the Government of National Defence.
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
const copy = x => JSON.parse(JSON.stringify(x));
const saved = {};
const load = (file, name) => {
  if (!saved[file]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[file] = box.window[name];
  }
  return saved[file];
};
const PL_WORDS = text => assert.doesNotMatch(text, /\bobóz\b|\bobozu sanacji\b|undefined|NaN|\[object|\s\s|\.[A-ZŻŁŚĆÓ]/, text);

// ---- The spring of 1926 ---------------------------------------------------------------------------------------------------------------------
// The historical strategy to March 1926, with PPS in the broad cabinet of Skrzyński, which holds until then.
let MARCH = null;
function march1926(lang = 'pl') {
  if (!MARCH) MARCH = quietly(() => H.runCampaign('N_H', 1922, {stopWhen: Q => Q.time >= T(1926, 3)}).engine.getExportableState());
  const engine = dendry.restoreState(copy(MARCH), lang), Q = engine.state.qualities;
  assert.deepEqual([Q.time, Q.S.cabinet.pm, Q.S.cabinet.pps_mode, Q.S.cabinet.status], [T(1926, 3), 'skrzynski', 'member', 'active']);
  return {engine, Q, S: Q.S};
}

test('2.42 (1A): from March 1926 the right may break the broad coalition of Skrzyński, less readily after our vote for the cuts, and does not come back to it', () => {
  const G = () => PolishGovernment;
  {
    const {engine, Q, S} = march1926();
    assert.equal(G().broadBreaks(S, T(1926, 2)), false, 'not before March');
    assert.equal(G().broadBreaks(S, T(1926, 3)), true);
    assert.deepEqual([G().BROAD_BREAK.chance, G().BROAD_BREAK.after_cuts], [0.35, 0.10]);
    S.rng.rolls['skrzynski_falls:t' + Q.time] = 0.34;
    const id = S.cabinet.id;
    assert.equal(G().settleBroadCoalition(Q, Q.time), true);
    assert.notEqual(S.cabinet.status, 'active');
    assert.deepEqual(S.politics.broad_over, {t: Q.time, cabinet_id: id, by: 'right'});
    S.cabinet_crisis = S.cabinet_crisis || {fallen_cabinet_id: id};
    assert.equal(S.cabinet_crisis.fallen_cabinet_id, id);
    assert.equal(PolishPolitics.crisisNote(Q), 'Endecja, chadecja i PSL „Piast” zerwały koalicję z PPS. Rząd Aleksandra Skrzyńskiego podał się do dymisji.');
    assert.equal(S.history.reasons.some(r => r.kind === 'broad_coalition_broken' && r.cabinet_id === id && r.after_cuts === false), true);
    // The card of the formation shows it, with the one answer of a PPS left in opposition.
    engine.goToScene('polish_cabinet_formation');
    assert.match(page(engine), /^Tworzenie gabinetu\n\s*Endecja, chadecja i PSL „Piast” zerwały koalicję z PPS\. Rząd Aleksandra Skrzyńskiego podał się do dymisji\. Prezydent powoła wtedy bez nas rząd Chjeno-Piasta Wincentego Witosa\./);
    assert.deepEqual(titles(engine).map(t => t.trim()), ['Zostajemy w opozycji']);
  }
  {
    const {Q, S} = march1926();
    S.rng.rolls['skrzynski_falls:t' + Q.time] = 0.36;
    assert.equal(G().settleBroadCoalition(Q, Q.time), false);
    S.politics.cuts_1926 = {status: 'stayed', history: [], rounds: 1, next_at: null};
    S.rng.rolls['skrzynski_falls:t' + Q.time] = 0.11;
    assert.equal(G().settleBroadCoalition(Q, Q.time), false, 'after our vote for the cuts only 10%');
    S.rng.rolls['skrzynski_falls:t' + Q.time] = 0.09;
    assert.equal(G().settleBroadCoalition(Q, Q.time), true);
  }
  {
    // Without a majority of its own the right keeps the coalition.
    const {Q, S} = march1926();
    const club = id => S.parliament.clubs.find(c => c.id === id);
    club('psl_wyzwolenie').seats += club('psl_piast').seats;
    club('psl_piast').seats = 0;
    S.rng.rolls['skrzynski_falls:t' + Q.time] = 0;
    assert.equal(G().broadBreaks(S, Q.time), false);
    assert.equal(G().settleBroadCoalition(Q, Q.time), false);
    assert.equal(S.cabinet.status, 'active');
  }
});

test('2.42 (1A): in the spring of 1926 PPS that leaves fells the cabinet of Skrzyński, and the card of the cuts says what the right may do', () => {
  {
    const {engine, Q, S} = march1926();
    Q.time = T(1926, 4);
    S.party_orgs.cash = 6;
    assert.equal(PolishProjects.cutsActive(Q), true);
    engine.goToScene('polish_gov_budget_cuts');
    const text = page(engine), lines = subs(engine);
    assert.match(text, /Endecja, chadecja i PSL „Piast” mają w Sejmie większość bez nas i mogą zerwać koalicję, żeby utworzyć własny rząd\./);
    assert.ok(lines.some(l => /^Koszt: 0 jednostek środków\. Budżet zyskuje 1 jednostkę, a prawica ma mniej powodów, żeby zerwać koalicję\. Część robotników/.test(l)), lines.join(' | '));
    assert.ok(lines.some(l => /Prawica może w tym czasie zerwać koalicję\./.test(l)), lines.join(' | '));
    assert.ok(lines.some(l => /Rząd poda się do dymisji, a prawica i PSL „Piast” najpewniej utworzą własny\./.test(l)), lines.join(' | '));
    [text].concat(lines).forEach(PL_WORDS);
  }
  {
    const {Q, S} = march1926('en');
    Q.time = T(1926, 4);
    const id = S.cabinet.id;
    PolishProjects.cutsChoose(Q, 'leave');
    assert.notEqual(S.cabinet.status, 'active', 'the right does not keep it without us');
    assert.deepEqual([S.politics.broad_over.by, S.politics.broad_over.cabinet_id], ['pps', id]);
  }
});

test('2.42: no coup of chapter I comes before May 1926; a cabinet of Chjeno-Piast formed during the preparations brings it forward', () => {
  const {Q, S} = march1926('en');
  S.coup.pressure = 100;
  S.coup.phase = 'dormant';
  S.coup.countdown = null;
  PolishSecurity.checkCoupGates(Q, T(1926, 5));
  assert.deepEqual([S.coup.countdown.trigger, S.coup.countdown.due_at], ['pressure', T(1926, 9)]);
  S.cabinet.configuration_id = 'chjeno_piast';
  PolishSecurity.checkCoupGates(Q, T(1926, 6));
  assert.deepEqual([S.coup.countdown.trigger, S.coup.countdown.due_at, S.coup.phase], ['right_coalition', T(1926, 7), 'attempt_declared']);
});

// ---- The election of 1930 -------------------------------------------------------------------------------------------------------------------
// The historical start of chapter II with PPS in opposition, moved to August 1930.
const OPPOSITION = ['opposition', 'own', 'right', 'reject', 'condemn', 'counter', 'expel', 'hromada', 'refuse', 'daszynski_c2', 'protest', 'alone', 'against', 'motion'];
let AUGUST = null;
function august1930(lang = 'pl') {
  if (!AUGUST) {
    const engine = dendry.restoreState(copy(load('html/chapter2_start.js', 'PL_CHAPTER2_START'))), Q = engine.state.qualities;
    quietly(() => {
      engine.goToScene('polish_chapter_two');
      for (let n = 0; n < 5000 && Q.time < T(1930, 8); n++) {
        if (engine.state.sceneId === 'main') { assert.ok(H.runPath(engine, H.P.organize('industry'))); continue; }
        const open = (engine.getCurrentChoices() || []).map((c, i) => ({i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
        const c = OPPOSITION.map(p => open.find(o => o.id && o.id.endsWith('.' + p))).find(Boolean) || open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
        engine.choose(c.i);
      }
    });
    AUGUST = engine.getExportableState();
  }
  const engine = dendry.restoreState(copy(AUGUST), lang), Q = engine.state.qualities;
  assert.deepEqual([Q.time, Q.S.cabinet.pps_mode], [T(1930, 8), 'opposition']);
  return {engine, Q, S: Q.S};
}
const pollOf = (S, id) => 100 * (PolishElectorate.poll(S)[id] || 0);

test('2.42 (2): in 1930 the BBWR takes a fifth of the voters of a PPS in opposition, the abuses reach 16 points, and a won strike halves both', () => {
  const {engine, Q, S} = august1930();
  const before = pollOf(S, 'pps');
  PolishSecurity.dissolveSejm(Q, T(1930, 8));
  const wave = S.chapter_two.events.wave, after = pollOf(S, 'pps');
  assert.ok(wave.factor > 0);
  // A fifth under a strong sanacja, less under a weaker one.
  const share = 0.20 * wave.factor;
  assert.ok(Math.abs((before - after) / before - share) < 0.005, 'lost ' + (before - after) / before + ', expected ' + share);
  const notice = S.chapter_two.notices.filter(n => /Administracja/.test(n.text[1]));
  assert.deepEqual(notice.map(n => n.text[1]), ['Administracja wspiera kampanię BBWR i zastrasza wyborców opozycji, więc część z nich odwraca się od PPS.']);
  Q.time = T(1930, 9);
  delete S.chapter_two.centrolew;
  assert.ok(PolishSecurity.arrestsRoll(Q, T(1930, 9)).happened);
  const votes = {bbwr: 30, pps: 15, zln: 15, other: 40};
  const arrested = copy(S);
  const points = PolishSecurity.electionAbuse(Q, Object.assign({}, votes));
  assert.ok(points > 10 && points <= 16, 'the abuses after the arrests: ' + points);
  // A won strike.
  Q.S = copy(arrested);
  engine.goToScene('polish_event_brest');
  assert.match(page(engine), /Władze unieważniają listy opozycji i naciskają na wyborców\./);
  assert.ok(subs(engine).some(l => /nadużycia przy wyborach będą o połowę mniejsze/.test(l)), subs(engine).join(' | '));
  subs(engine).forEach(PL_WORDS);
  Q.S.rng.rolls['chapter_two:brest_strike'] = 0;
  const low = pollOf(Q.S, 'pps');
  choose(engine, '@strike');
  assert.match(page(engine), /Wraca do nas część zastraszonych wyborców\./);
  const back = pollOf(Q.S, 'pps');
  assert.ok(back > low, 'voters come back');
  assert.ok(back < before, 'only a part of them');
  const halved = PolishSecurity.electionAbuse(Q, Object.assign({}, votes));
  assert.ok(halved <= points / 2 + 1 && halved < points, halved + ' of ' + points);
  // Once.
  assert.equal(Q.S.chapter_two.events.wave.returned, Q.time);
});

test('2.42 (7): forty-five deputies and relations of 80 are enough for a place in the cabinet of Bartel', () => {
  const engine = dendry.restoreState(copy(load('html/chapter2_start.js', 'PL_CHAPTER2_START'))), Q = engine.state.qualities, S = Q.S;
  const club = S.parliament.clubs.find(c => c.id === 'pps');
  S.actors.relations.pilsudski = 80;
  club.seats = 44;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false);
  club.seats = 45;
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), true);
});

// ---- The second vote on the constitution ------------------------------------------------------------------------------------------------------
// Chapter III with the constitution rejected in I 1934, PPS in opposition.
function after1934(y, m, set, lang = 'pl') {
  const engine = dendry.restoreState(copy(load('chapter3_start.js', 'PL_CHAPTER3_START')), lang), Q = engine.state.qualities, S = Q.S;
  quietly(() => { engine.goToScene('polish_chapter_three'); engine.choose(0); });
  Q.time = T(y, m);
  S.chapter_three.constitution = {status: 'rejected', tries: 1, t: T(1934, 1), choice: 'walkout', yes: 210, no: 0, staying: []};
  const seats = (id, n) => {
    const club = S.parliament.clubs.find(c => c.id === id), rest = S.parliament.clubs.find(c => c.id === 'zln');
    rest.seats += club.seats - n;
    club.seats = n;
  };
  seats('bbwr', 210);
  if (set) set(S, seats);
  return {engine, Q, S};
}
const VOTES = 'polish_event_constitution_votes', SECOND = 'polish_event_constitution_second';

test('2.42 (3): „Sanacja szuka głosów” comes in XII 1934 – II 1935, once, when the sanacja with our deputies has half of the Sejm and PPS in opposition did not vote for', () => {
  const due = (y, m, set) => PolishSecurity.constitutionVotesDue(after1934(y, m, set).Q);
  assert.equal(due(1934, 11), false);
  assert.equal(due(1934, 12), true);
  assert.equal(due(1935, 2), true);
  assert.equal(due(1935, 3), false);
  assert.equal(due(1934, 12, (S, seats) => seats('bbwr', 190)), false, 'too few deputies also with ours');
  assert.equal(due(1934, 12, S => { S.chapter_three.constitution.choice = 'for'; }), false);
  assert.equal(due(1934, 12, S => { S.chapter_three.constitution.status = 'passed'; }), false);
  assert.equal(due(1934, 12, S => { delete S.chapter_three.constitution; }), false);
  assert.equal(due(1934, 12, S => { S.cabinet.pps_mode = 'external_support'; }), false);
});

test('2.42 (3): with fair relations a deal frees the prisoners and „Robotnik” for a year; with worse ones a threat', () => {
  {
    const {engine, Q, S} = after1934(1934, 12, s => { s.actors.relations.bbwr = 40; });
    engine.goToScene(VOTES);
    assert.match(page(engine), /^Sanacja szuka głosów\nW styczniu konstytucja sanacji upadła w Sejmie\. Przed drugim głosowaniem rząd proponuje PPS ugodę: zwolni więźniów politycznych i przestanie konfiskować „Robotnika”/);
    assert.deepEqual(titles(engine).map(t => t.trim()), ['Przyjmujemy ugodę', 'Odrzucamy ugodę']);
    assert.ok(subs(engine).every(l => /^Koszt: 0 jednostek środków\. /.test(l)));
    [page(engine)].concat(subs(engine)).forEach(PL_WORDS);
    S.turn.last_settled_time = Q.time - 1; // the press reads the month after the last settled one
    const reach = PolishParty.pressEffective(S).reach, camp = S.actors.relations.bbwr, lewica = S.actors.pps.factions.lewica.dissent;
    choose(engine, '@accept');
    assert.equal(S.actors.relations.bbwr, camp + 8);
    assert.ok(S.actors.pps.factions.lewica.dissent > lewica);
    assert.ok(PolishParty.pressEffective(S).reach >= reach + 10);
    assert.deepEqual(S.party_orgs.press.relief, {reach: 10, until: Q.time + 12}, 'for a year');
    S.turn.last_settled_time = Q.time + 11;
    const later = PolishParty.pressEffective(S).reach, relief = S.party_orgs.press.relief;
    delete S.party_orgs.press.relief;
    assert.equal(PolishParty.pressEffective(S).reach, later, 'no longer after it');
    S.party_orgs.press.relief = relief;
    S.turn.last_settled_time = Q.time - 1;
    assert.deepEqual(S.chapter_three.constitution.talks, {t: Q.time, tone: 'deal', choice: 'accept'});
    assert.equal(PolishSecurity.constitutionVotesDue(Q), false, 'once');
    assert.deepEqual(PolishRules.validateState(S), []);
  }
  for (const [bereza, place, went] of [[true, 'obozem w Berezie Kartuskiej', 'do Berezy'], [false, 'więzieniem', 'do więzienia']]) {
    const {engine, Q, S} = after1934(1935, 1, s => { s.actors.relations.bbwr = 39; if (bereza) s.chapter_three.bereza = {t: T(1934, 6)}; else delete s.chapter_three.bereza; });
    engine.goToScene(VOTES);
    assert.ok(page(engine).includes('władze grożą naszym działaczom ' + place + '. Represje mogą ustać, jeśli nasi posłowie zostaną na sali i wstrzymają się od głosu.'), page(engine));
    assert.deepEqual(titles(engine).map(t => t.trim()), ['Ustępujemy', 'Nie ustępujemy']);
    [page(engine)].concat(subs(engine)).forEach(PL_WORDS);
    S.turn.last_settled_time = Q.time - 1;
    const members = S.party_orgs.apparatus.member_index, reach = PolishParty.pressEffective(S).reach;
    choose(engine, '@refuse');
    assert.ok(page(engine).includes(went), page(engine));
    assert.ok(S.party_orgs.apparatus.member_index < members);
    assert.ok(PolishParty.pressEffective(S).reach < reach);
    assert.deepEqual(PolishRules.validateState(S), []);
  }
});

test('2.42 (3): the second vote is a page with one option, which says why the constitution passed or fell', () => {
  const marshal = club => ({person_id: 'x', name: 'X', club_id: club, since_t: 108, acting: false});
  const cases = {
    alone: [(S, seats) => seats('bbwr', 230), true, -4, 0, /Opozycja wyszła z sali, ale sanacja miała wymaganą połowę posłów i sama uchwaliła nową konstytucję\. Wejdzie w życie w kwietniu 1935 roku\./],
    marshal: [S => { S.parliament.speaker = marshal('bbwr'); }, true, -8, 3, /Marszałek Sejmu, człowiek sanacji, nie policzył jednak obecnych i ogłosił, że nowa konstytucja została uchwalona\./],
    void: [S => { S.parliament.speaker = marshal('psl_piast'); }, false, 0, 3, /Marszałek Sejmu policzył obecnych, zabrakło wymaganej połowy posłów i głosowanie było nieważne\. Konstytucja z 1921 roku zostaje w mocy\./],
    agreed: [S => { S.chapter_three.constitution.talks = {t: T(1934, 12), tone: 'deal', choice: 'accept'}; }, true, -4, 0, /Nasi posłowie zostali na sali i wstrzymali się od głosu, a Sejm uchwalił nową konstytucję\./],
    outvoted: [(S, seats) => { seats('bbwr', 230); S.chapter_three.constitution.choice = 'against'; }, true, -4, 0, /naszych głosów przeciw nie wystarczyło/],
    blocked: [(S, seats) => { seats('bbwr', 225); seats('pps', 120); S.chapter_three.constitution.choice = 'against'; }, false, 0, 3, /naszych głosów przeciw wystarczyło, żeby konstytucja znów upadła\./],
    backed: [(S, seats) => { seats('bbwr', 230); S.cabinet.pps_mode = 'external_support'; }, true, -4, 0, /Nasi posłowie głosowali razem z rządem, a Sejm uchwalił nową konstytucję\./],
  };
  for (const [kind, [set, passed, democracy, credibility, text]] of Object.entries(cases)) {
    const {engine, Q, S} = after1934(1935, 3, set);
    assert.equal(PolishSecurity.constitutionSecondDue(Q), true, kind);
    engine.goToScene(SECOND);
    assert.match(page(engine), /^Drugie głosowanie nad konstytucją\nSejm po raz drugi głosował nad konstytucją sanacji\. /);
    assert.match(page(engine), text, kind);
    assert.deepEqual(titles(engine).map(t => t.trim()), ['Przyjmujemy to do wiadomości']);
    [page(engine)].concat(subs(engine)).forEach(PL_WORDS);
    const before = S.politics.democracy;
    choose(engine, '@accept');
    const record = S.chapter_three.constitution;
    assert.deepEqual([record.second, record.status, record.tries, record.kept_1921], [kind, passed ? 'passed' : 'rejected', 2, !passed], kind);
    assert.equal(record.in_force, passed ? T(1935, 4) : null, kind);
    assert.ok(Math.abs(S.politics.democracy - before - democracy) < 1e-6, kind + ': ' + (S.politics.democracy - before));
    assert.equal(PolishSecurity.constitutionSecondDue(Q), false, kind);
    assert.deepEqual(PolishRules.validateState(S), []);
    assert.equal(credibility > 0, /wiarygodność rośnie \(\+3\)/.test(Q.pl_c3w2_line), kind);
  }
});

// ---- The bills of a PPS in opposition under the sanacja ------------------------------------------------------------------------------------------
test('2.42 (4): the sanacja rejects the bills of a PPS in opposition and the page says so; with relations of 65 it judges them by its own view', () => {
  const line = (relation, mode) => {
    const {Q, S} = after1934(1932, 3);
    S.party_orgs.cash = 6;
    S.economy.budget = 3;
    S.actors.relations.bbwr = relation;
    const card = PolishProjects.lawCardRecord(S, 'labor_inspection');
    card.window_from = Q.time;
    card.window_until = Q.time + 3;
    PolishProjects.billFile(Q, 'labor_inspection', 'file');
    S.turn.pending = null;
    Q.month_actions = 0;
    Q.time += 1;
    if (mode) { S.cabinet.pps_mode = mode; S.cabinet.supporter_ids = ['pps']; }
    const text = PolishProjects.initiativeVoteView(Q).line;
    PL_WORDS(text);
    return text;
  };
  assert.match(line(64), /, a przeciw chadecja, endecja i BBWR\. Sanacja z zasady odrzuca projekty opozycji\. Gdyby Sejm głosował dziś/);
  const good = line(65);
  assert.match(good, /BBWR i posłowie mniejszości narodowych, a przeciw chadecja i endecja\. Gdyby Sejm głosował dziś/);
  assert.doesNotMatch(good, /Sanacja z zasady/);
  assert.doesNotMatch(line(40, 'external_support'), /Sanacja z zasady/, 'not the opposition');
});

// ---- The Government of National Defence -----------------------------------------------------------------------------------------------------------
test('2.42 (5): the sanacja takes PPS into the Government of National Defence with good relations, or fair ones and a strong PPS, or when it is weak itself', () => {
  const engine = dendry.restoreState(copy(load('chapter4_start.js', 'PL_CHAPTER4_START')), 'pl'), Q = engine.state.qualities, S = Q.S;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  Q.time = T(1939, 3);
  delete S.chapter_four.turnout_1938;
  const club = S.parliament.clubs.find(c => c.id === 'bbwr'), unions = reach => { for (const u of Object.values(S.unions)) u.reach = reach; };
  const reason = (relation, reach, seats) => { S.actors.relations.bbwr = relation; unions(reach); club.seats = seats; return PolishSecurity.rodReason(S); };
  const poll = pollOf(S, 'pps');
  assert.ok(poll < 20, 'a weak PPS in the polls: ' + poll);
  assert.equal(reason(60, 10, 200), 'good');
  assert.equal(reason(59, 39, 200), null, 'fair relations alone are not enough');
  assert.equal(reason(40, 40, 200), 'strong');
  assert.equal(reason(39, 90, 200), null);
  assert.equal(reason(20, 10, 79), 'weak');
  assert.equal(reason(20, 10, 80), null);
  assert.equal(reason(19, 90, 40), null, 'hostile relations');
  const line = (relation, reach, seats) => { reason(relation, reach, seats); PolishSecurity.rod4View(Q); PL_WORDS(Q.pl_c4o_appeal_line); return Q.pl_c4o_appeal_line; };
  assert.match(line(60, 10, 200), /^Koszt: 0 jednostek środków\. Rząd jest gotów się poszerzyć, bo ma z nami dobre stosunki: wchodzimy do Rządu Obrony Narodowej z ministerstwem pracy i jeszcze jednym resortem do wyboru\./);
  assert.match(line(40, 40, 200), /Rząd jest gotów się poszerzyć, bo potrzebuje naszych wyborców i związków: /);
  assert.match(line(20, 10, 79), /Rząd jest gotów się poszerzyć, bo ma w Sejmie zbyt mało posłów: /);
  assert.match(line(39, 90, 200), /Rząd odrzuci nasze żądanie, bo uważa, że poradzi sobie bez nas\./);
});

// ---- The start states of chapters III and IV against the whole game ------------------------------------------------------------------------------
// The tests of chapters III and IV stand on the built start states (tools/scenarios/chapter3.cjs, chapter4.cjs), which a player never sees. Three
// whole games of the historical line reach the same openings; the middle of the three must be close to the start states in the sanacja, the Sejm,
// democracy and the economy. Known differences, left until the numbers of the releases 2.43–2.46 settle: the start states have a weaker PPS in the
// Sejm and in the polls, stronger unions and more money than a whole game.
test('2.42 (8): the start states of chapters III and IV stay close to the whole game in the sanacja, the Sejm, democracy and unemployment', () => {
  const player = require('./helpers/player');
  const view = state => {
    const S = state.qualities.S, seats = id => (S.parliament.clubs.find(c => c.id === id) || {}).seats || 0;
    return {pm: S.cabinet.pm_name, mode: S.cabinet.pps_mode, marshal: S.parliament.speaker.name, constitution: ((S.chapter_three || {}).constitution || {}).status || null,
      bbwr: seats('bbwr'), democracy: S.politics.democracy, unemployment: S.economy.unemployment, relation: S.actors.relations.bbwr};
  };
  const games = [10003, 10004, 10014].map(seed => {
    let engine = null;
    const met = {};
    const run = quietly(() => player.runGame('historical+none', seed, {setup: e => { engine = e; }, stopWhen: Q => {
      for (const [n, scene] of [[3, 'polish_chapter_three.opening'], [4, 'polish_chapter_four.opening']]) if (engine.state.sceneId === scene && !met[n]) met[n] = view(engine.getExportableState());
      return !!met[4] || Q.time > T(1935, 6);
    }}));
    assert.equal(run.record.error, null, 'seed ' + seed);
    return met;
  });
  const starts = {3: view(load('chapter3_start.js', 'PL_CHAPTER3_START')), 4: view(load('chapter4_start.js', 'PL_CHAPTER4_START'))};
  const NEAR = {bbwr: 25, democracy: 10, unemployment: 3, relation: 15};
  for (const n of [3, 4]) {
    const met = games.map(g => g[n]);
    assert.ok(met.every(Boolean), 'every game reaches chapter ' + n);
    for (const key of ['pm', 'mode', 'marshal', 'constitution']) assert.ok(met.filter(g => g[key] === starts[n][key]).length >= 2, n + ' ' + key + ': ' + met.map(g => g[key]).join(', '));
    for (const key of Object.keys(NEAR)) {
      const middle = met.map(g => g[key]).sort((a, b) => a - b)[1];
      assert.ok(Math.abs(middle - starts[n][key]) <= NEAR[key], n + ' ' + key + ': ' + middle + ' in the games, ' + starts[n][key] + ' at the start');
    }
  }
});
