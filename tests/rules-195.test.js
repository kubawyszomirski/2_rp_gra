'use strict';

// Z — 1.95 (the user's decisions of 14 XII 2026 on the twenty-third set of notes): „niezadowolenie X wzrasta” instead of „sprzeciw” on the
// cards, the sidebar and the Library (1A); the vote page of the progressive tax with the bill unchanged and the one-off levy only (2A); no
// „Zbroimy własną Milicję” on the army card (3); the levy card without the match monopoly and the card „Monopol zapałczany” in the summer
// of 1925 (4A); no lone „0” under the debate (5); no tick with the KPP on the campaign card (6); the settlement of the coup in whole
// sentences with the side that dictated its terms (7, 8A); a sentence of its own on the ultimatum (8); no street fighting after the coup in
// the Sejm and „ze stycznia” (9); the sabres card asks the present Marshal (10); no third split and no repeated card (11); the Polish names
// of the joint lists in the results (12). Other tests changed with the release check the texts of the cards that changed.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');
const strategies = require('./helpers/strategies');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId);
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const paragraphs = engine => engine.ui.paragraphs.map(p => flat(p).trim());
const pl = fn => {
  try { dendry.loadRules().setLanguage('pl'); return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const T = (y, m) => PolishRules.timeOf(y, m);
const DIRECTION = { kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism' };
const objects = (Q, faction, dissent) => {
  const f = Q.S.actors.pps.factions[faction];
  PolishGovernment.factionReaction(Q, faction, { dissent: dissent - f.dissent }, { id: `fixture:${faction}:${dissent}:t${Q.time}`, kind: 'stance', reverse: DIRECTION });
  PolishParty.writeMirrors(Q);
};
const billGame = () => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  return { engine, Q, S: Q.S };
};
const openBill = (engine, Q, id) => {
  const r = PolishProjects.lawCardRecord(Q.S, id);
  r.window_from = Q.time; r.window_until = Q.time + 3;
  dendry.playCard(engine, 'polish_bill_' + id);
};

test('1.95 (1A): no „sprzeciw +N” or „sprzeciw X rośnie” is left in the rules and the Polish texts; the cult card says what happens in whole sentences', () => {
  const old = /[Ss]przeciw(u)? (Lewicy|Centrum|[Pp]iłsudczyków|frakcji|każdej|\+|−|rośnie|spada)|: sprzeciw [+−]|(jej|jego|ich) sprzeciw rośnie|'[Ss]przeciw ' \+/;
  for (const file of fs.readdirSync(path.join(__dirname, '..', 'source/rules'))) {
    const lines = read('source/rules/' + file).split('\n').filter(l => !l.trim().startsWith('//'));
    for (const line of lines) assert.doesNotMatch(line, old, file + ': ' + line.trim().slice(0, 120));
  }
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  for (const file of walk(path.join(__dirname, '..', 'source/i18n/pl')).filter(f => f.endsWith('.json'))) {
    for (const value of Object.values(JSON.parse(fs.readFileSync(file, 'utf8')).lines || {})) {
      if (typeof value === 'string') assert.doesNotMatch(value, old, path.basename(file) + ': ' + value.slice(0, 120));
    }
  }
  const source = read('source/rules/polish_politics.js');
  assert.match(source, /'Centrum PPS protestuje przeciw rozbijaniu nabożeństw, więc jego niezadowolenie wzrasta \(\+8\)\.'/);
  assert.match(source, /'Część katolickich chłopów i drobnomieszczan odwraca się od PPS\.'/);
  assert.match(source, /'Milicja przerywa nabożeństwo bez poważnej przemocy: nikt nie zostaje ranny, a prokuratura nie wszczyna śledztwa, ale skandal zostaje\.'/);
  const status = JSON.parse(read('source/i18n/pl/scenes/status.scene.json')).lines;
  assert.equal(status['**Internal dissent:** [+ dissent_percent : dissent +]'], '**Niezadowolenie w partii:** [+ dissent_percent : dissent +]');
});

test('1.95 (2A): the vote page of the progressive tax offers the bill unchanged and the one-off levy, without the tax for cheaper goods and without withdrawing', () => pl(() => {
  const { engine, Q } = billGame();
  openBill(engine, Q, 'progressive_tax');
  choose(engine, 'polish_bill_progressive_tax.file');
  assert.equal(engine.state.sceneId, 'polish_initiative_vote');
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.id), ['polish_initiative_vote.plain', 'polish_initiative_vote.c0']);
  assert.equal(list[1].title, 'Zawieramy kompromis: jednorazowa danina zamiast stałego podatku');
  assert.equal(PolishProjects.initiativeChoiceStatus(Q, 'withdraw').available, false);
  assert.equal(PolishProjects.initiativeChoiceStatus(Q, 'c1').available, false);
  // Another bill keeps its withdrawal.
  const other = billGame();
  openBill(other.engine, other.Q, 'workers_housing');
  choose(other.engine, 'polish_bill_workers_housing.file');
  if (other.engine.state.sceneId === 'polish_initiative_vote') assert.ok(choices(other.engine).some(c => c.id === 'polish_initiative_vote.withdraw'));
}));

test('1.95 (3, 5): the army card has no road outside the Sejm, and the debate page shows no lone „0” when nothing can be done outside it', () => pl(() => {
  const { engine, Q } = billGame();
  openBill(engine, Q, 'army_oversight');
  assert.ok(!choices(engine).some(c => c.title === 'Zbroimy własną Milicję'));
  assert.equal(Q.pl_bill_o0_show, 0);
  assert.doesNotMatch(read('source/rules/polish_projects.js'), /'Zbroimy własną Milicję'/);
  // The debate of a bill: whether it passes or not, the result page has no lone „0”.
  const other = billGame();
  openBill(other.engine, other.Q, 'workers_housing');
  choose(other.engine, 'polish_bill_workers_housing.file');
  if (other.engine.state.sceneId === 'polish_initiative_vote') choose(other.engine, 'polish_initiative_vote.plain');
  assert.equal(other.engine.state.sceneId, 'polish_initiative_vote.result');
  assert.ok(!paragraphs(other.engine).includes('0'), page(other.engine));
  assert.equal(/Poza Sejmem możemy jeszcze działać/.test(page(other.engine)), other.Q.pl_iv_after !== '');
  // Every insert that can be empty is guarded on its page.
  for (const [file, name] of [['polish_initiative_vote', 'pl_iv_after'], ['polish_event_constitution_amendment', 'pl_am_cost'], ['polish_event_coup', 'pl_coup_effects']]) {
    const scene = read('source/scenes/' + file + '.scene.dry');
    assert.match(scene, new RegExp('\\[\\? if ' + name + ' : \\[\\+ ' + name + ' \\+\\] \\?\\]'), file);
    assert.doesNotMatch(scene, new RegExp('^\\[\\+ ' + name + ' \\+\\]$', 'm'), file);
  }
}));

test('1.95 (4A): the levy card keeps two answers; the match monopoly comes in the summer of 1925 and our votes decide only when the cabinet needs them', () => pl(() => {
  const start = () => {
    const { engine, Q, S } = billGame();
    S.chapter.initiatives = S.chapter.initiatives || { pending: null, records: {} };
    S.cabinet.status = 'active';
    S.cabinet.party = 'psl_piast';
    return { engine, Q, S };
  };
  const scan = (Q, t) => { Q.time = t; PolishProjects.followScan(Q, t); Q.time = t + 1; };
  const { Q, S } = start();
  scan(Q, T(1925, 4));
  assert.equal(PolishProjects.followupAvailable(Q, 'match_monopoly'), false, 'not before June 1925');
  scan(Q, T(1925, 5));
  assert.equal(PolishProjects.followupAvailable(Q, 'match_monopoly'), true);
  PolishProjects.followupView(Q, 'match_monopoly');
  // Z — 2.45 (2 A): the third answer, the matches made by the state, only when the cabinet has no majority without us (tests/rules-245.test.js).
  assert.deepEqual([Q.pl_fu_a_show, Q.pl_fu_b_show, Q.pl_fu_c_show], [1, 1, PolishGovernment.majorityWithoutPPS(S) ? 0 : 1]);
  assert.match(Q.pl_fu_intro, /^Skarbowi brakuje pieniędzy\. Rząd proponuje wydzierżawić monopol na wyrób i sprzedaż zapałek szwedzkiemu koncernowi, który w zamian pożyczy państwu 6 mln dolarów, a Sejm głosuje nad ustawą\. /);
  assert.match(Q.pl_fu_a_line, /^Koszt: 0 jednostek środków\. Pożyczka pomoże budżetowi, ale zapałki zdrożeją/);
  const needed = !PolishGovernment.majorityWithoutPPS(S);
  assert.match(Q.pl_fu_b_line, needed ? /Bez naszych głosów dzierżawa upadnie, a budżetowi zabraknie pieniędzy z pożyczki\./ : /Dzierżawa przejdzie bez nas, a zapałki zdrożeją/);
  const budget = S.economy.budget, lewica = S.actors.pps.factions.lewica.dissent;
  const text = PolishProjects.followupChoose(Q, 'match_monopoly', 'a');
  assert.match(text, /^PPS głosuje za dzierżawą, a Sejm ją uchwala\. .*budżet państwa zyskuje \(\+2\), ceny rosną przez 3 miesiące, zaufanie robotników i chłopów do PPS spada \(−1\), a niezadowolenie Lewicy PPS wzrasta \(\+5\)\.$/);
  assert.equal(S.economy.budget, budget + 2);
  assert.ok(S.actors.pps.factions.lewica.dissent > lewica);
  // Once only.
  scan(Q, T(1925, 7));
  assert.equal(PolishProjects.followupAvailable(Q, 'match_monopoly'), false);
  // Z — 2.45: unanswered, the matter waits; when the cabinet that asked us has gone for months, it closes without effects.
  const late = start();
  scan(late.Q, T(1925, 5));
  scan(late.Q, T(1925, 6));
  const prices = late.S.economy.shocks.length;
  assert.equal(PolishProjects.followupAvailable(late.Q, 'match_monopoly'), true);
  scan(late.Q, T(1926, 1));
  const f = late.S.chapter.initiatives.followups.list.find(x => x.kind === 'match_monopoly');
  assert.deepEqual([f.status, f.answer], ['lapsed', null]);
  assert.equal(late.S.economy.shocks.length, prices);
  // Not under a premier of PPS.
  const ours = start();
  ours.S.cabinet.party = 'pps';
  scan(ours.Q, T(1925, 5));
  assert.equal(PolishProjects.followupAvailable(ours.Q, 'match_monopoly'), false);
  const scene = read('source/scenes/polish_followup_levy.scene.dry');
  assert.doesNotMatch(scene, /@b\n/);
  assert.equal(JSON.parse(read('source/i18n/pl/scenes/polish_followup_match_monopoly.scene.json')).lines['title: The Match Monopoly'], 'title: Monopol zapałczany');
}));

test('1.95 (7, 8A): the balance after a settlement is told in whole sentences, with the side that dictated the terms; the outcome page says it too', () => {
  const compromise = quiet(() => strategies.runCampaign('N_A', 7)), engine = compromise.engine, Q = engine.state.qualities, S = Q.S;
  assert.equal(S.coup.outcome, 'constitutional_compromise');
  pl(() => {
    PolishSecurity.chapterTwoBilansView(Q);
    assert.doesNotMatch(Q.pl_c2_b_course, /; gabinet zostaje|ugoda stron/);
    assert.match(Q.pl_c2_b_course, /zakończył się ugodą, którą wynegocjował marszałek Sejmu/);
    assert.match(Q.pl_c2_b_course, /Obie strony przyjęły amnestię i nikt nie poniesie kary za udział w walkach\. Prezydent zachował stanowisko, a wybory do Sejmu odbędą się w terminie\.$/);
    // The government side had the edge: the inspectorate by a law, with the user's sentence.
    const A = S.coup.attempt, F = A.resolution.F, settlement = S.coup.settlement;
    A.resolution.F = { pils: 1, legal: 2 };
    S.coup.settlement = 'coup.offer.inspectorate_law';
    PolishSecurity.chapterTwoBilansView(Q);
    assert.match(Q.pl_c2_b_course, /Siły rządowe były lepiej zorganizowane, więc to one dyktowały warunki ugody\. Rząd pozostał, a Sejm ma w ciągu pół roku uchwalić ustawę, która da Piłsudskiemu niezależny inspektorat armii\./);
    // The camp had the edge: the change of cabinet.
    A.resolution.F = { pils: 2, legal: 1 };
    S.coup.settlement = 'coup.offer.cabinet_change';
    PolishSecurity.chapterTwoBilansView(Q);
    assert.match(Q.pl_c2_b_course, /\. Siły Piłsudskiego miały przewagę, więc to one dyktowały warunki ugody\. Zaatakowany rząd ustąpił, a jego miejsce zajął rząd kompromisowy/);
    // A settlement that could not follow the stronger side names no side.
    S.coup.settlement = 'coup.offer.military_function';
    PolishSecurity.chapterTwoBilansView(Q);
    assert.doesNotMatch(Q.pl_c2_b_course, /dyktowały/);
    assert.match(Q.pl_c2_b_course, /Rząd pozostał, a Piłsudski objął funkcję wojskową pod kontrolą cywilną\./);
    A.resolution.F = F;
    S.coup.settlement = settlement;
  });
});

test('1.95 (8, 9): the ultimatum says what follows a refusal in a sentence of its own; the coup in the Sejm had no street fighting, „ze stycznia”', () => {
  const compromise = quiet(() => strategies.runCampaign('N_A', 7)), Q = compromise.engine.state.qualities, S = Q.S;
  pl(() => {
    PolishSecurity.chapterTwoBilansView(Q);
    PolishSecurity.ultimatumView(Q);
    assert.match(Q.pl_c2_u_intro, /\. Jeśli prezydent odmówi, wierni Marszałkowi oficerowie mogą w ciągu kilku miesięcy spróbować przejąć władzę siłą\.$/);
    assert.doesNotMatch(Q.pl_c2_u_intro, /gotowi uderzyć/);
    PolishSecurity.chapterTwoBilansView(Q);
    const record = S.chapter_two, declared = S.coup.attempt.declared_at, sw = record.switch;
    record.switch = { via: 'coup' };
    S.coup.attempt.declared_at = T(1929, 1);
    PolishSecurity.chapterTwoBilansView(Q);
    assert.match(Q.pl_c2_b_course, /^Zamach w Sejmie ze stycznia 1929 roku /);
    assert.match(Q.pl_c2_b_toll, /^Zamach w Sejmie obył się bez walk ulicznych/);
    assert.doesNotMatch(Q.pl_c2_b_toll, /walkach zginęło|Walki trwały/);
    S.coup.attempt.declared_at = T(1929, 9);
    PolishSecurity.chapterTwoBilansView(Q);
    assert.match(Q.pl_c2_b_course, /^Zamach w Sejmie ze września 1929 roku /);
    S.coup.attempt.declared_at = T(1929, 8);
    PolishSecurity.chapterTwoBilansView(Q);
    assert.match(Q.pl_c2_b_course, /^Zamach w Sejmie z sierpnia 1929 roku /);
    record.switch = sw;
    S.coup.attempt.declared_at = declared;
  });
});

test('1.95 (10): the sabres card asks the Marshal only when the present Marshal is from PPS; otherwise the club of PPS decides', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.chapter_two = S.chapter_two || {};
  S.chapter_two.daszynski_marshal = T(1928, 3);
  Q.time = T(1929, 10);
  S.cabinet.pps_mode = 'opposition';
  S.parliament.speaker = { person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast', since_t: Q.time, acting: false };
  PolishSecurity.sabresView(Q);
  assert.match(Q.pl_c2_sb_intro, /Klub PPS musi zdecydować, jak odpowiedzieć\.$/);
  assert.equal(Q.pl_c2_sb_defend_lead, 'Nasz klub protestuje w Sejmie i w prasie.');
  S.parliament.speaker = { person_id: 'ignacy_daszynski', name: 'Ignacy Daszyński', club_id: 'pps', since_t: Q.time, acting: false };
  PolishSecurity.sabresView(Q);
  assert.match(Q.pl_c2_sb_intro, /Marszałek Daszyński musi zdecydować, czy otworzy posiedzenie\.$/);
  assert.equal(Q.pl_c2_sb_defend_lead, 'Nasz marszałek nie otwiera posiedzenia pod groźbą szabel.');
}));

test('1.95 (11): after two splits a faction gains no discontent, its open case lapses, and refusing never fails nor repeats the card', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  objects(Q, 'pilsudczycy', 65);
  assert.equal(PolishParty.factionSplitDue(Q), true);
  PolishParty.factionSplitRefuse(Q);
  Q.time += 1;
  objects(Q, 'pilsudczycy', 70);
  assert.equal(PolishParty.factionSplitDue(Q), true);
  const pending = S.faction_cases.list.find(c => c.faction === 'pilsudczycy' && c.status === 'open');
  assert.ok(pending, 'a case waits on the card');
  // The second split comes through the coup, while the case of the card is still open.
  assert.ok(PolishParty.factionSplit(Q, 'pilsudczycy', 'coup_split', 'test-coup', null));
  const f = S.actors.pps.factions.pilsudczycy;
  assert.deepEqual([f.spent, f.dissent], [true, 0]);
  PolishGovernment.factionReaction(Q, 'pilsudczycy', { dissent: 80 }, { id: 'fixture:after', kind: 'stance', reverse: DIRECTION });
  assert.equal(f.dissent, 0, 'the discontent no longer grows');
  // A game saved with discontent: the case lapses and no card comes.
  f.dissent = 80;
  assert.equal(PolishParty.factionSplitDue(Q), false);
  assert.equal(pending.status, 'lapsed');
  // Even on a page of the card kept from before, refusing gives a sentence instead of an error.
  pending.status = 'open';
  S.faction_cases.due_case_id = pending.id;
  const text = PolishParty.factionSplitRefuse(Q);
  assert.equal(text, 'Nikt więcej nie odchodzi: to, co zostało z frakcji w PPS, jest zbyt słabe. PPS utrzymuje swoją linię.');
  assert.equal(pending.status, 'lapsed');
  assert.equal(PolishParty.splitCount(S, 'pilsudczycy'), 2);
}));

test('1.95 (12): a joint list keeps its Polish name in the results; the small lists are „Others” in English', () => {
  const out = PolishInstitutions.allocateSeats({ parties: ['pps', 'psl_wyzwolenie', 'zln'], votes: { pps: 40, psl_wyzwolenie: 20, zln: 40 }, total: 100,
    alliances: [{ id: 'dem_left_x', name: 'The Left in Defence of the Republic', name_pl: 'Lewica w obronie Republiki', members: ['pps', 'psl_wyzwolenie'] }],
    party_names: { pps: 'PPS', psl_wyzwolenie: 'PSL Wyzwolenie', zln: 'ZLN' } });
  const joint = out.lists.find(l => l.id === 'dem_left_x');
  assert.deepEqual([joint.name, joint.name_pl], ['The Left in Defence of the Republic', 'Lewica w obronie Republiki']);
  pl(() => assert.equal(PolishGovernment.listNameText('The Left in Defence of the Republic'), 'Lewica w obronie Republiki'));
  const map = JSON.parse(read('source/i18n/pl/scenes/polish_opening_state.scene.json')).lines;
  assert.match(map['return {id: row.id, name: row.name, members: row.members.slice(), parts: parts,'], /name: row\.name_pl \|\| PolishGovernment\.listNameText\(row\.name\)/);
  assert.match(read('source/scenes/polish_opening_state.scene.dry'), /name: 'Others \(separate small lists\)'/);
});

test('1.95 (1A–12): a Polish game walks a year without a lone „0” on any page and without script errors', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const zeros = [];
  dendry.walk(engine, { variant: 1, maxSteps: 900, lastYear: 1923, onStep: current => {
    if (current.ui.paragraphs.some(p => flat(p).trim() === '0')) zeros.push(current.state.sceneId);
    for (const c of current.getCurrentChoices() || []) if (flat(c.subtitle).trim() === '0') zeros.push(c.id);
  } });
  assert.deepEqual(zeros, []);
}));
