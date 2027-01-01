'use strict';

// Z — 2.36 (stage 9 of foreign policy, alternate history): the strong West. The talks of the staffs in Paris (May 1939) and the passage of the Red Army
// (August 1939), the coup of the military that may answer the consent, the page „Ostatnie dni pokoju”, the epilogue „Październik 1939” with the new sentences
// of the usual epilogue, and the achievement.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const page = c => tidy(c.engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const options = c => (c.engine.getCurrentChoices() || []).map(x => local(x.id));
const find = (c, id) => (c.engine.getCurrentChoices() || []).find(x => local(x.id) === id);
const sub = (c, id) => tidy(flat(find(c, id).subtitle));
const title = (c, id) => tidy(flat(find(c, id).title));
const show = c => { c.engine.goToScene('status'); c.engine.goToScene('polish_event_' + c.id); return c; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + options(c).join(', '));
  c.engine.choose(index);
  return c;
};
const answer = (c, choice) => choose(show(c), choice);

let start = null;
const load = () => {
  if (!start) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    start = box.window.PL_CHAPTER4_START;
  }
  return start;
};
const WHEN = {paris_talks: [1939, 5], passage: [1939, 8], last_days: [1939, 8]};
const API = {paris_talks: 'paris', passage: 'passage', last_days: 'last'};
// `cabinet`: 'pps' (our premier with partners), 'alone' (PPS alone with a majority), 'member' (our ministers under PSL „Piast”), 'national' (under a premier of
// the national democrats), 'sanacja' (under the sanacja); outside: 'out' (the sanacja), 'right', 'support'.
const INSIDE = ['pps', 'alone', 'member', 'national', 'sanacja'], OURS = ['pps', 'alone'], ALL = INSIDE.concat(['out', 'right', 'support']);
const SEATS = {bbwr: 120, pps: 110, psl_wyzwolenie: 60, psl_piast: 50, npr: 20, pschd: 20, zln: 40, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
function at(id, {cabinet = 'pps', lang = 'pl', when = WHEN[id], left = true, centre = true, foreign = {}} = {}) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  S.chapter_four.opening_seen = Q.time;
  Q.time = T(when[0], when[1]);
  Q.year = when[0];
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.economy.budget = 5;
  const inside = INSIDE.includes(cabinet), camp = cabinet === 'out' || cabinet === 'sanacja';
  Object.assign(S.cabinet, {status: 'active', pps_mode: inside ? 'member' : cabinet === 'support' ? 'external_support' : 'opposition', sanacja: camp, imposed: null, dismissal_motion: null,
    party: {pps: 'pps', alone: 'pps', member: 'psl_piast', support: 'psl_piast', right: 'zln', national: 'zln'}[cabinet] || null,
    pm: {pps: 'daszynski', alone: 'daszynski', member: 'witos', support: 'witos', right: 'national', national: 'national'}[cabinet] || 'slawek',
    partner_ids: camp ? (inside ? ['pps'] : []) : {alone: ['pps'], national: ['zln', 'pps'], right: ['zln'], support: ['psl_piast']}[cabinet] || ['pps', 'psl_piast', 'npr'],
    supporter_ids: cabinet === 'support' ? ['pps'] : [], agreement_ids: [], pps_threat_discounted: false, formed_at: Q.time});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; if (cabinet === 'alone' && c.id === 'pps') c.seats = 260; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  if (!left) Object.assign(S.actors.pps.factions.lewica, {spent: true, dissent: 0});
  if (!centre) Object.assign(S.actors.pps.factions.centrum, {spent: true, dissent: 0});
  Object.assign(S.militia, {strength: 200, stage: 1, armed: false, banned: false});
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  // The start of the chapter carries the election of 1936; here the next one falls after the end of the game.
  Object.assign(Q.S.parliament.next_election, {time: T(1940, 3), vote_date: '1940-03-10'});
  Object.assign(Q, {next_election_time: T(1940, 3), next_election_year: 1940, next_election_month: 3});
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), foreign);
  // No concession and no other plot of the military by chance.
  Object.assign(S.rng.rolls, {'foreign:concede:1939': 0.999, 'foreign:ally:1939': 0.999});
  for (let t = T(1937, 5); t <= T(1939, 8); t += 1) S.rng.rolls['chapter_four:army_coup:t' + t] = 0.999;
  const c = {engine, Q, S, F: S.foreign, id, rel: S.actors.relations};
  c.start = snapshot(c);
  return c;
}
function snapshot(c) {
  const S = c.S, f = S.actors.pps.factions;
  return {west: c.F.west, army: c.F.army, shift: c.F.army_shift || 0, left: f.lewica.dissent, centre: f.centrum.dissent, right: PolishPolitics.rightState(S).mobilisation,
    credibility: S.actors.pps.credibility, cash: S.party_orgs.cash, budget: S.economy.budget, premier: S.actors.relations.psl_piast};
}
function moved(c) {
  const now = snapshot(c), out = {};
  for (const key of Object.keys(now)) if (Math.abs(now[key] - c.start[key]) > 1e-3) out[key] = Math.round((now[key] - c.start[key]) * 10) / 10;
  return out;
}
const due = c => PolishForeign[API[c.id] + 'Due'](c.Q);
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls[key] = value; return c; };
const PENDING = {kind: 'cabinet', phase: 'draft', mandatory: true};
const conceding = c => { c.F.concession = {by: c.S.cabinet.id, pps: null, t1: T(1939, 1), t2: null, active: true, ended: null}; return c; };
const once = c => {
  assert.equal(c.Q.month_actions, 0);
  assert.equal(due(c), false, 'once');
  assert.equal(c.S.history.actions.at(-1).cost_t, 0);
  assert.deepEqual(PolishRules.validateState(c.S), []);
};
const earned = (c, id) => PolishTopbar.ACHIEVEMENTS.find(a => a.id === id).test(c.Q, c.S);

// ---- „Rozmowy sztabów w Paryżu” ------------------------------------------------------------------------------------------------------------------------------

const PARIS_NEWS = 'Francuski sztab obiecał w Paryżu, że dwa tygodnie po wybuchu wojny Francja uderzy na Niemcy od zachodu.';
test('2.36, Paryż: only our premier in May 1939, after the guarantee; everyone else reads one sentence', () => {
  for (const cabinet of ALL) {
    const c = at('paris_talks', {cabinet});
    assert.equal(due(c), OURS.includes(cabinet), cabinet);
    c.F.done.hitler_breaks = {};
    settle(c);
    assert.deepEqual(c.F.notes, OURS.includes(cabinet) ? [] : ['paris'], cabinet);
    assert.deepEqual([moved(c), c.F.paris], [{}, null]);
    c.Q.time += 1;
    assert.equal(PolishForeign.notice(c.Q), OURS.includes(cabinet) ? '' : PARIS_NEWS);
    assert.equal(due(c), OURS.includes(cabinet));
  }
  assert.equal(due(at('paris_talks', {when: [1939, 4]})), false);
  assert.equal(due(at('paris_talks', {foreign: {guarantee: null}})), false, 'without the guarantee');
  assert.equal(due(conceding(at('paris_talks'))), false, 'a cabinet that gave way to Hitler');
  for (const c of [conceding(at('paris_talks', {cabinet: 'right'})), at('paris_talks', {cabinet: 'out', foreign: {guarantee: null, done: {spring_1939: {}, hitler_breaks: {}}}})]) {
    settle(c);
    assert.ok(!c.F.notes.includes('paris'));
    assert.equal(c.F.done.paris_talks.choice, 'none');
  }
  const war = at('paris_talks');
  war.S.chapter_three.revolution = {status: 'war'};
  assert.equal(due(war), false, 'a civil war');
});

test('2.36, Paryż: a cabinet still being formed in May gets the card in June; after June the event is closed', () => {
  const c = at('paris_talks');
  c.F.done.hitler_breaks = {};
  c.S.negotiation = Object.assign({}, PENDING);
  assert.equal(due(c), false);
  settle(c);
  assert.deepEqual([c.F.done.paris_talks, c.F.notes], [undefined, []]);
  c.Q.time += 1;
  c.S.negotiation = null;
  assert.equal(due(c), true, 'June');
  c.S.negotiation = Object.assign({}, PENDING);
  c.F.done.pomerania_demand = {};
  settle(c);
  assert.deepEqual([c.F.done.paris_talks, c.F.notes, c.F.paris, moved(c)], [{t: T(1939, 6), choice: 'cabinet'}, ['paris'], null, {}]);
  const late = at('paris_talks', {when: [1939, 7]});
  delete late.F.done.paris_talks;
  assert.equal(due(late), false);
  settle(late);
  assert.ok(!late.F.notes.includes('paris'), 'no news after the window');
});

test('2.36, Paryż: the page, the chance and the two answers', () => {
  const c = show(at('paris_talks', {foreign: {west: 60}}));
  assert.equal(page(c), 'Rozmowy sztabów w Paryżu Francuski sztab obiecał w Paryżu naszym generałom, że jeśli Niemcy napadną na Polskę, Francja dwa tygodnie po wybuchu wojny uderzy na Niemcy od zachodu. Nie określił jednak, jak wielkie siły wezmą udział w tym uderzeniu, a francuski rząd odkłada podpisanie umowy, bez której ta obietnica go nie wiąże.');
  assert.deepEqual(options(c), ['accept', 'condition']);
  assert.equal(title(c, 'accept'), 'Przyjmij obietnicę bez warunków');
  assert.equal(sub(c, 'accept'), 'Koszt: 0 jednostek budżetu. Sojusz z Francją pozostaje taki, jaki jest. Nadal nie wiemy, czy francuskie uderzenie będzie dość silne, żeby odciągnąć Niemców od Polski.');
  assert.equal(title(c, 'condition'), 'Postaw warunek: umowa, która określa liczbę dywizji');
  const base = 'Koszt: 0 jednostek budżetu. Jeśli Francja się zgodzi, zobowiąże się na piśmie, ile dywizji uderzy na Niemcy, i sojusz stanie się znacznie pewniejszy; jeśli odmówi, uzna warunek za dowód nieufności i sojusz osłabnie. ';
  // Z — 2.39 (D1 A): the span of the chance is 80 instead of 40.
  const LINES = {44: [0.10, 'Francja unika dziś zobowiązań wobec Polski, więc najpewniej odmówi.'], 76: [0.45, 'Francja może się zgodzić, ale równie dobrze może odmówić.'], 96: [0.7, 'Francji zależy dziś na sojuszu z Polską, więc najpewniej się zgodzi.']};
  for (const [west, [chance, line]] of Object.entries(LINES)) {
    const x = at('paris_talks', {foreign: {west: Number(west)}});
    assert.equal(PolishForeign.parisChance(x.F), chance);
    assert.equal(sub(show(x), 'condition'), base + line);
  }
  assert.deepEqual([0, 67, 68, 92, 93, 100].map(west => { const x = at('paris_talks', {foreign: {west}}); show(x); return [PolishForeign.parisChance(x.F), Object.values(LINES).findIndex(l => l[1] === x.Q.pl_fr_paris_line)]; }),
    [[0.1, 0], [0.3375, 0], [0.35, 1], [0.65, 1], [0.6625, 2], [0.75, 2]]);
  const a = answer(at('paris_talks'), 'accept');
  assert.deepEqual([a.F.paris, moved(a), page(a)], ['accepted', {}, 'Rozmowy sztabów w Paryżu Rząd przyjmuje obietnicę Francji bez warunków.']);
  once(a);
  const won = answer(roll(at('paris_talks', {foreign: {west: 60}}), 'foreign:paris:condition', 0.249), 'condition');
  assert.deepEqual([won.F.paris, moved(won), won.F.done.paris_talks.won], ['binding', {west: 10}, true]);
  assert.equal(page(won), 'Rozmowy sztabów w Paryżu Francja przyjmuje nasz warunek. Oba rządy podpisują umowę, która określa, ile francuskich dywizji uderzy na Niemcy i którego dnia wojny.');
  once(won);
  const lost = answer(roll(at('paris_talks', {foreign: {west: 60}}), 'foreign:paris:condition', 0.5), 'condition');
  assert.deepEqual([lost.F.paris, moved(lost)], ['refused', {west: -5}]);
  assert.equal(page(lost), 'Rozmowy sztabów w Paryżu Francja odrzuca nasz warunek: nie zobowiąże się do niczego ponad to, co już obiecała. Rząd przyjmuje obietnicę w dotychczasowym brzmieniu.');
  once(lost);
});

// ---- „Przemarsz Armii Czerwonej” ------------------------------------------------------------------------------------------------------------------------------

const REFUSED = 'Rząd odpowiada sojusznikom, że obce wojsko nie wejdzie do Polski. Rozmowy w Moskwie zostają przerwane.';
const SIGNED = 'Francuska delegacja przedstawia w Moskwie polską zgodę i jej warunki. Po kilku dniach trzy mocarstwa podpisują układ wojskowy: w razie niemieckiej napaści Armia Czerwona wejdzie do Polski wyznaczonymi drogami.';
const BROKEN = 'Francuska delegacja przedstawia w Moskwie polską zgodę, ale rząd sowiecki przerywa rozmowy. Polska odmowa nie była powodem, tylko pretekstem.';
const PLOT = 'Na wiadomość o zgodzie wojskowi skupieni wokół generalnego inspektora sił zbrojnych postanawiają obalić rząd.';
const HEAD = 'Przemarsz Armii Czerwonej ';
const passage = (o = {}, moscow = 0.999, coup = 0.999) => roll(roll(at('passage', o), 'foreign:passage:moscow', moscow), 'foreign:passage:coup', coup);

test('2.36, przemarsz: PPS in a cabinet that did not give way to Hitler, in August 1939; a cabinet without us refuses', () => {
  for (const cabinet of ALL) {
    const c = at('passage', {cabinet});
    assert.equal(due(c), INSIDE.includes(cabinet), cabinet);
    c.F.done.last_days = {};
    settle(c);
    assert.deepEqual([c.F.passage, c.F.convention, c.F.done.passage, moved(c), c.F.notes], ['refused', false, {t: T(1939, 8), choice: 'cabinet'}, {}, []], cabinet);
  }
  assert.equal(due(at('passage', {when: [1939, 7]})), false);
  const x = conceding(at('passage'));
  assert.equal(due(x), false);
  settle(x);
  assert.deepEqual([x.F.passage, x.F.done.passage.choice], [null, 'none']);
});

test('2.36, przemarsz: our premier refuses', () => {
  const c = show(at('passage'));
  assert.equal(page(c), HEAD + 'W Moskwie Francja i Anglia rozmawiają ze Związkiem Sowieckim o wspólnej wojnie przeciw Niemcom. Rząd sowiecki żąda, żeby Armia Czerwona mogła w razie wojny wejść na Wileńszczyznę i do Małopolski Wschodniej, i od naszej zgody uzależnia podpisanie układu. Ambasadorowie Francji i Anglii nalegają, żebyśmy się zgodzili; Sztab Główny ostrzega, że wojsk sowieckich, raz wpuszczonych, nikt nie zmusi do odejścia.');
  assert.deepEqual(options(c), ['refuse', 'agree']);
  assert.equal(title(c, 'refuse'), 'Odmów: obce wojsko nie wejdzie do Polski');
  assert.equal(title(c, 'agree'), 'Zgódź się pod warunkami: dopiero po napaści Niemiec i tylko wyznaczonymi drogami');
  assert.equal(sub(c, 'refuse'), 'Koszt: 0 jednostek budżetu. Francja i Anglia nie mają w Moskwie czego zaproponować i rozmowy trzech mocarstw utkną. W kraju nikt nie zarzuci rządowi, że wpuścił obce wojsko: wzburzenie prawicy spada (−2).');
  choose(c, 'refuse');
  assert.deepEqual([page(c), moved(c), c.F.passage, c.F.convention], [HEAD + REFUSED, {right: -2}, 'refused', false]);
  once(c);
});

test('2.36, przemarsz: the text of the consent with and without each faction and a possible coup', () => {
  const text = o => sub(show(at('passage', o)), 'agree'), open = 'Koszt: 0 jednostek budżetu. Rząd sowiecki podpisze układ z Francją i Anglią tylko wtedy, gdy uzna zachodni sojusz za pewny; ';
  const west = w => ({foreign: {west: w}}), tail = '; wojsko uzna zgodę za zdradę i może odpowiedzieć przewrotem.';
  const both = '. Wzburzenie prawicy wzrasta (+8), niezadowolenie Centrum PPS wzrasta (+6), a Lewicy PPS spada (−3)' + tail;
  assert.equal(text(west(84)), open + 'dziś jest to prawdopodobne' + both);
  assert.equal(text(west(64)), open + 'dziś jest to możliwe, ale niepewne' + both);
  assert.equal(text(west(44)), open + 'dziś trudno na to liczyć' + both);
  const hard = open + 'dziś trudno na to liczyć. Wzburzenie prawicy wzrasta (+8)';
  assert.equal(text({left: false}), hard + ', niezadowolenie Centrum PPS wzrasta (+6)' + tail);
  assert.equal(text({centre: false}), hard + ', niezadowolenie Lewicy PPS spada (−3)' + tail);
  assert.equal(text({left: false, centre: false}), hard + tail);
  const c = at('passage');
  c.S.chapter_four.army_coup = {case: 'ours', closed: true, outcome: 'government'};
  assert.equal(sub(show(c), 'agree'), hard + ', niezadowolenie Centrum PPS wzrasta (+6), a Lewicy PPS spada (−3); wojsko uzna zgodę za zdradę.');
});

test('2.36, przemarsz: the chance of the agreement — the trust of the West, the eastern pact and the non-aggression pact', () => {
  const chance = (west, done = {choice: 'refuse'}, moscow = 1) => { const c = at('passage', {foreign: {west, moscow}}); c.F.done.eastern_pact = done; return PolishForeign.moscowChance(c.F); };
  assert.deepEqual([0, 44, 45, 64, 65, 84, 85, 100].map(w => chance(w)), [0.15, 0.15, 0.35, 0.35, 0.60, 0.60, 0.85, 0.85]);
  for (const done of [{choice: 'join'}, {choice: 'persuade', won: true}, {choice: 'threat', won: true}]) assert.deepEqual([44, 85].map(w => chance(w, done)), [0.25, 0.95]);
  for (const done of [{choice: 'persuade', won: false}, {choice: 'threat', won: false}, {choice: 'leave'}, {choice: 'cabinet'}, undefined]) assert.equal(chance(44, done), 0.15);
  assert.deepEqual([44, 64, 84, 85].map(w => chance(w, {choice: 'refuse'}, 0)), [0.05, 0.15, 0.40, 0.65]);
  assert.equal(chance(65, {choice: 'join'}, 0), 0.5);
});

test('2.36, przemarsz: our premier agrees — the agreement is signed or the talks are broken off', () => {
  const effect = {right: 8, centre: 6, left: -3, shift: -20};
  for (const [value, text, convention] of [[0.599, SIGNED, true], [0.6, BROKEN, false]]) {
    const c = passage({foreign: {west: 70}}, value), before = PolishSecurity.armyRelation(c.S);
    answer(c, 'agree');
    assert.deepEqual([page(c), moved(c), c.F.passage, c.F.convention], [HEAD + text, effect, 'agreed', convention]);
    assert.equal(PolishSecurity.armyRelation(c.S), before - 20);
    assert.equal(c.S.chapter_four.army_coup || null, null, 'no coup');
    once(c);
    settle(c);
    assert.deepEqual([c.F.passage, c.F.convention], ['agreed', convention], 'the settlement leaves the answer');
  }
  const twice = answer(passage({foreign: {army_shift: -10}}), 'agree');
  assert.equal(twice.F.army_shift, -30, 'earlier shifts stay');
});

test('2.36, przemarsz: the chance of the coup by the relation of the army before the consent, once in a game', () => {
  const chance = goodwill => { const c = at('passage', {foreign: {army_goodwill: goodwill}}); return [PolishSecurity.armyRelation(c.S), PolishForeign.passageCoupChance(c.Q)]; };
  const base = chance(0)[0];
  const with_ = rel => { const [r, p] = chance(rel - base); assert.equal(r, rel); return p; };
  assert.deepEqual([10, 25, 40, 60, 70, 90].map(with_), [0.5, 0.5, 0.35, 0.15, 0.05, 0.05]);
  // The roll between the chance before and after the fall of the relation: no coup.
  const c = passage({foreign: {army_goodwill: 60 - base}}, 0.999, 0.2);
  answer(c, 'agree');
  assert.equal(c.S.chapter_four.army_coup || null, null);
  const hit = passage({foreign: {army_goodwill: 60 - base}}, 0.999, 0.149);
  answer(hit, 'agree');
  assert.equal(page(hit), HEAD + BROKEN + ' ' + PLOT);
  const had = passage({}, 0.999, 0);
  had.S.chapter_four.army_coup = {case: 'ours', closed: true, outcome: 'government'};
  assert.equal(PolishForeign.passageCoupChance(had.Q), 0);
  answer(had, 'agree');
  assert.deepEqual([page(had), had.S.chapter_four.army_coup.passage, PolishSecurity.armyCoupDue(had.Q)], [HEAD + BROKEN, undefined, false], 'no second coup');
  assert.throws(() => PolishSecurity.passagePlot(had.Q), /no coup can follow/);
});

test('2.36, przemarsz: the coup comes in the same month without the warning card; the consent falls with the cabinet and stands when it wins', () => {
  for (const wins of [true, false]) {
    const c = passage({foreign: {west: 90}}, 0, 0);
    Object.assign(c.S.rng.rolls, {'army_coup:1:pils:turnout': wins ? 0.999 : 0, 'army_coup:1:legal:turnout': wins ? 0 : 0.999});
    if (wins) for (const u of Object.values(c.S.unions)) Object.assign(u, {reach: 0, readiness: 0});
    answer(c, 'agree');
    assert.equal(page(c), HEAD + SIGNED + ' ' + PLOT);
    assert.deepEqual([PolishSecurity.armyCoupDue(c.Q), PolishSecurity.armyWarningDue(c.Q)], [true, false]);
    assert.deepEqual(c.S.history.reasons.filter(r => r.kind === 'army_coup_warning'), [{t: T(1939, 8), kind: 'army_coup_warning', case: 'ours', passage: true}]);
    // Through the queue of events: the confrontation comes before the page of the last days.
    choose(c, 'root');
    assert.equal(c.engine.state.sceneId, 'polish_event_c4_army_coup');
    assert.match(page(c), /^Zamach wojskowych Wojskowi skupieni wokół generalnego inspektora sił zbrojnych uważają zgodę na wejście Armii Czerwonej za zdradę i chcą obalić rząd, który jej udzielił\. Oddziały wierne generalnemu inspektorowi/);
    choose(c, 'auto');
    assert.equal(c.S.chapter_four.army_coup.outcome, wins ? 'military' : 'government');
    assert.equal(page(c).includes('Rząd wojskowy cofa zgodę na wejście Armii Czerwonej do Polski.'), wins);
    assert.deepEqual([c.F.passage, c.F.convention, c.S.cabinet.imposed || null], wins ? ['withdrawn', false, 'army_coup'] : ['agreed', true, null]);
    choose(c, 'close');
    assert.equal(PolishSecurity.armyCoupDue(c.Q), false);
    assert.equal(c.engine.state.sceneId, 'polish_event_last_days');
    assert.match(page(c), wins ? /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy\./ : /^Ostatnie dni pokoju Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją już przy naszej granicy\. Generałowie/);
    assert.deepEqual(PolishRules.validateState(c.S), []);
  }
  // A coup prepared in the usual way keeps its usual text.
  const usual = at('passage');
  usual.S.chapter_four.army_coup = {case: 'ours', warned_at: T(1939, 7), n: 1, stance: null, commitment: null, resolution: null, outcome: null, closed: false};
  PolishSecurity.armyCoupView(usual.Q);
  assert.match(usual.Q.pl_c4m_intro, /^Oddziały wierne/);
});

test('2.36, przemarsz: the fighting of the coup of August 1939 is never told as weeks long', () => {
  let long = 0;
  for (const rebels of [0, 0.25, 0.5, 0.75, 0.999]) for (const loyal of [0, 0.25, 0.5, 0.75, 0.999]) {
    const c = passage({foreign: {west: 90}}, 0, 0);
    Object.assign(c.S.rng.rolls, {'army_coup:1:pils:turnout': rebels, 'army_coup:1:legal:turnout': loyal});
    answer(c, 'agree');
    choose(c, 'root');
    choose(c, 'auto');
    const C = c.S.chapter_four.army_coup;
    if (C.resolution.long) long += 1;
    assert.ok(!C.story.includes('kilka tygodni') && C.story.startsWith('Walki trwały kilka dni'), C.story);
  }
  assert.ok(long > 0, 'no long fight among the cases');
});

test('2.36, przemarsz: our ministers under another premier', () => {
  const c = show(at('passage', {cabinet: 'member'}));
  assert.equal(page(c), HEAD + 'W Moskwie Francja i Anglia rozmawiają ze Związkiem Sowieckim o wspólnej wojnie przeciw Niemcom. Rząd sowiecki żąda, żeby Armia Czerwona mogła w razie wojny wejść na Wileńszczyznę i do Małopolski Wschodniej, i od zgody Polski uzależnia podpisanie układu. Ambasadorowie Francji i Anglii nalegają na zgodę, ale rząd zamierza odmówić.');
  assert.deepEqual(options(c), ['leave', 'persuade']);
  assert.equal(sub(c, 'leave'), 'Koszt: 0 jednostek środków. Rząd odmówi, a rozmowy trzech mocarstw utkną.');
  assert.equal(title(c, 'persuade'), 'Przekonaj rząd, żeby zgodził się pod warunkami');
  const head = 'Koszt: 2 jednostki środków. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi. Jeśli rząd się zgodzi, o układzie rozstrzygnie rząd sowiecki, ';
  assert.equal(sub(c, 'persuade'), head + 'wzburzenie prawicy wzrośnie (+8), niezadowolenie Centrum PPS wzrośnie (+6), a Lewicy PPS spadnie (−3).');
  const text = o => sub(show(at('passage', Object.assign({cabinet: 'member'}, o))), 'persuade');
  assert.equal(text({left: false}), head + 'wzburzenie prawicy wzrośnie (+8), a niezadowolenie Centrum PPS wzrośnie (+6).');
  assert.equal(text({centre: false}), head + 'wzburzenie prawicy wzrośnie (+8), a niezadowolenie Lewicy PPS spadnie (−3).');
  assert.equal(text({left: false, centre: false}), head + 'a wzburzenie prawicy wzrośnie (+8).');
  choose(c, 'leave');
  assert.deepEqual([page(c), moved(c), c.F.passage], [HEAD + REFUSED, {}, 'refused']);
  once(c);
  for (const [value, signed] of [[0, true], [0.999, false]]) {
    const won = answer(roll(passage({cabinet: 'member'}, value, 0), 'foreign:passage:persuade', 0.499), 'persuade');
    assert.deepEqual([page(won), moved(won), won.F.passage, won.F.convention], [HEAD + 'Premier daje się przekonać. ' + (signed ? SIGNED : BROKEN), {right: 8, centre: 6, left: -3, cash: -2}, 'agreed', signed]);
    assert.equal(won.S.chapter_four.army_coup || null, null, 'no coup');
    once(won);
  }
  const lost = answer(roll(passage({cabinet: 'member'}, 0, 0), 'foreign:passage:persuade', 0.5), 'persuade');
  assert.deepEqual([page(lost), moved(lost), lost.F.passage, lost.F.convention], [HEAD + 'Premier nie daje się przekonać. ' + REFUSED, {cash: -2}, 'refused', false]);
  for (const cabinet of ['sanacja', 'national']) {
    const x = show(at('passage', {cabinet}));
    assert.deepEqual([find(x, 'persuade').canChoose, sub(x, 'persuade')], [false, 'Ten rząd nie zgodzi się na to pod żadnym warunkiem.'], cabinet);
    // The description of the greyed option does not promise a chance of persuading (a correction of the review).
    assert.match(x.Q.pl_fr_passage_after, /^Jeśli rząd się zgodzi, o układzie rozstrzygnie rząd sowiecki, /, cabinet);
  }
  assert.match(show(at('passage', {cabinet: 'member'})).Q.pl_fr_passage_after, /^Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi\. Jeśli rząd się zgodzi, /);
  const poor = at('passage', {cabinet: 'member'});
  poor.S.party_orgs.cash = 1;
  show(poor);
  assert.deepEqual([find(poor, 'persuade').canChoose, sub(poor, 'persuade')], [false, PolishProjects.partyCashStatus(poor.S, 2).reason]);
});

// ---- „Ostatnie dni pokoju” --------------------------------------------------------------------------------------------------------------------------------------

test('2.36, ostatnie dni: after the card on the passage; the first sentence', () => {
  for (const cabinet of INSIDE) {
    const c = at('last_days', {cabinet});
    assert.equal(due(c), false, cabinet + ': the passage first');
    PolishForeign.passageChoose(c.Q, OURS.includes(cabinet) ? 'refuse' : 'leave');
    assert.equal(due(c), true, cabinet);
    assert.match(page(show(c)), OURS.includes(cabinet) ? /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją już przy naszej granicy\. Generałowie/ :
      /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/, 'the answered card has told of the refusal');
  }
  for (const cabinet of ['out', 'right', 'support']) {
    assert.match(page(show(at('last_days', {cabinet}))), /^Ostatnie dni pokoju Rozmowy Francji i Anglii z rządem sowieckim zostały przerwane, gdy Polska odmówiła zgody na wejście Armii Czerwonej\. Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/);
  }
  const signed = {passage: 'agreed', convention: true}, done = c => { c.F.done.passage = {t: c.Q.time, choice: 'agree'}; return c; };
  assert.match(page(show(done(at('last_days', {foreign: signed})))), /^Ostatnie dni pokoju Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją już przy naszej granicy\. Generałowie/);
  assert.match(page(show(done(at('last_days', {cabinet: 'member', foreign: signed})))), /^Ostatnie dni pokoju Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/);
});

// ---- The epilogue ------------------------------------------------------------------------------------------------------------------------------------------------

const SURE = {west: 85, army: 70, passage: 'agreed', convention: true};
const ending = (foreign, cabinet = 'pps', change = () => {}) => { const c = at('last_days', {cabinet, when: [1939, 9], foreign}); change(c); c.end = PolishSecurity.septemberView(c.Q); return c; };
const paragraphs = c => ['pl_epi_date', 'pl_epi_1', 'pl_epi_2', 'pl_epi_3', 'pl_epi_allies', 'pl_epi_4', 'pl_epi_5'].map(k => c.Q[k]);
const ATTACK = '1 września 1939 roku o świcie wojska niemieckie bez wypowiedzenia wojny przekraczają granice Polski od zachodu, północy i południa.';

test('2.36, epilog „Październik 1939”: the front holds — each version of its paragraphs', () => {
  const HOLD = 'Polskie wojsko cofa się w walce, ale nie daje się rozbić, a działa przeciwlotnicze i myśliwce bronią miast. Armie wycofują się za Narew, Wisłę i San i tam przechodzą do obrony. W trzecim tygodniu wojny niemieckie natarcie zatrzymuje się na linii tych rzek.';
  const FRANCE = 'Francja i Anglia wypowiadają Niemcom wojnę trzeciego dnia. W połowie września francuskie dywizje uderzają na niemieckie umocnienia nad Saarą, a Hitler musi odesłać na zachód część wojsk i samolotów, które miały zdobywać Warszawę.';
  const CONVENTION = 'Związek Sowiecki, związany układem z Francją i Anglią, nie uderza na Polskę. Armia Czerwona wchodzi drogami wyznaczonymi w sierpniowej umowie i zajmuje stanowiska na północnym i południowym skrzydle frontu. Nikt nie wie, czy po wojnie odejdzie tymi samymi drogami.';
  const WAITS = 'Związek Sowiecki, który w sierpniu podpisał pakt z Hitlerem, czeka. Dopóki polski front się trzyma, a Francuzi nacierają, Armia Czerwona nie przekracza granicy.';
  const END = 'W październiku polski front stoi na Wiśle, a francuskie dywizje walczą między Saarą a Renem. Wojna nie jest wygrana i nikt nie wie, jak długo potrwa. Polska jej jednak nie przegrała: ma rząd w stolicy, wojsko w polu i sojuszników, którzy walczą.';
  const c = ending(SURE);
  assert.equal(c.end, 'west');
  assert.deepEqual(paragraphs(c), ['Październik 1939', ATTACK, HOLD, FRANCE, CONVENTION,
    'Nasz rząd zostaje w Warszawie i stamtąd kieruje państwem i wojną, a robotnicy z PPS i związków tworzą ochotnicze bataliony, które bronią przepraw na Wiśle.', END]);
  const w = ending({west: 95, army: 70, paris: 'binding', war_plan: 'rivers', battalions: true, berlin: 1}, 'member');
  assert.equal(w.end, 'west');
  assert.deepEqual(paragraphs(w), ['Październik 1939', ATTACK + ' Gdańsk, oddany im zimą, od miesięcy służy im za bazę.',
    'Niemieckie wojska w kilka dni zajmują Pomorze, Poznańskie i Śląsk, których bronią tylko oddziały osłonowe. Dopiero nad Narwią, Wisłą i Sanem zatrzymują je główne siły polskie.',
    'Francja i Anglia wypowiadają Niemcom wojnę trzeciego dnia. W połowie września, w dniu zapisanym w umowie, francuskie dywizje uderzają na niemieckie umocnienia nad Saarą, a Hitler musi odesłać na zachód część wojsk i samolotów, które miały zdobywać Warszawę.',
    WAITS, 'Rząd, w którym zasiadają nasi ministrowie, zostaje w Warszawie i stamtąd kieruje państwem i wojną, a robotnicze bataliony, szkolone od zeszłego roku, bronią przepraw na Wiśle razem z wojskiem.', END]);
  assert.equal(ending(Object.assign({battalions: true}, SURE)).Q.pl_epi_4, 'Nasz rząd zostaje w Warszawie i stamtąd kieruje państwem i wojną, a robotnicze bataliony, szkolone od zeszłego roku, bronią przepraw na Wiśle razem z wojskiem.');
  assert.equal(ending(SURE, 'member').Q.pl_epi_4, 'Rząd, w którym zasiadają nasi ministrowie, zostaje w Warszawie i stamtąd kieruje państwem i wojną, a robotnicy z PPS i związków tworzą ochotnicze bataliony, które bronią przepraw na Wiśle.');
  // On the page itself, in order.
  Object.assign(w.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  w.engine.goToScene('polish_chapter_four');
  const text = page(w), places = paragraphs(w).map(p => text.indexOf(tidy(p)));
  assert.ok(places.every((p, i) => p >= 0 && (!i || p > places[i - 1])), places.join() + text);
});

test('2.36, epilog: when the front does not hold — the conditions and the two new versions of the usual epilogue', () => {
  const X = PolishSecurity.SEPTEMBER, sure = {west: 90, army: 75};
  const SIGNED_RED = ' Związek Sowiecki, związany układem z Francją i Anglią, nie uderza na Polskę. W drugiej połowie września Armia Czerwona wchodzi drogami wyznaczonymi w sierpniowej umowie i zajmuje wschodnie województwa. O tym, czy z nich odejdzie, rozstrzygnie już rząd sowiecki.';
  for (const weak of [{west: 79}, {army: 54}]) { // 2.46: from 80 and 55
    const c = ending(Object.assign({}, SURE, weak));
    assert.deepEqual([c.end, c.Q.pl_epi_date, c.Q.pl_epi_5, PolishSecurity.westEnd(c.S)], ['pps', 'Wrzesień 1939', '', false]);
    assert.equal(c.Q.pl_epi_allies, X.allies.strong[1] + SIGNED_RED);
  }
  assert.equal(ending(Object.assign({}, SURE, {west: 50})).Q.pl_epi_allies, X.allies.passive[1] + SIGNED_RED);
  const STRONG = 'Francja i Anglia wypowiadają Niemcom wojnę, a francuskie wojsko uderza na zachodzie całą siłą. Polskie armie zatrzymują Niemców na linii Wisły, ale w drugiej połowie września od wschodu wkracza Armia Czerwona i front, zaatakowany od tyłu, załamuje się w ciągu kilku dni.';
  for (const foreign of [sure, {west: 94, army: 55}, {west: 80, army: 100}]) {
    const c = ending(foreign);
    assert.deepEqual([c.end, c.Q.pl_epi_allies, c.Q.pl_epi_5], ['pps', STRONG, '']);
  }
  for (const foreign of [{west: 79, army: 100}, {west: 100, army: 54}]) assert.equal(ending(foreign).Q.pl_epi_allies, X.allies.strong[1] + X.red_army[1]);
  // Not without PPS in the cabinet and not during a civil war.
  for (const cabinet of ['out', 'right', 'support']) assert.notEqual(ending({west: 100, army: 100}, cabinet).end, 'west', cabinet);
  const war = ending(SURE, 'pps', c => { c.S.chapter_three.revolution = {status: 'war'}; });
  assert.deepEqual([war.end, war.Q.pl_epi_5], ['pps', '']);
  // A front that holds on the Vistula is not told during a civil war (a correction of the review).
  assert.equal(ending(sure, 'pps', c => { c.S.chapter_three.revolution = {status: 'war'}; }).Q.pl_epi_allies, X.allies.strong[1] + X.red_army[1]);
  // Nor in the other endings, which leave the last paragraph empty.
  const OTHER = {
    war_1938: c => { Object.assign(c.S.chapter, {status: 'ended', reason: 'war_1938'}); c.F.war38 = {role: 'premier', france: false}; },
    concessions: c => { conceding(c); c.F.berlin = 2; },
    pact: c => { conceding(c); c.F.concession.pact = true; },
    soviet: c => { c.S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true, continues: 'soviet'}; c.S.chapter_three.soviet = {cards: {}}; c.S.cabinet.soviet = true; },
  };
  for (const [id, change] of Object.entries(OTHER)) {
    const c = ending(Object.assign({}, SURE, {west: 100}), 'pps', x => { x.Q.pl_epi_5 = 'old'; change(x); });
    assert.deepEqual([c.end, c.Q.pl_epi_5, PolishSecurity.westEnd(c.S)], [id, '', false], id);
  }
  assert.equal(X.advance_firm[1], 'Polskie wojsko stawia twardy opór, a działa przeciwlotnicze i myśliwce bronią miast przed samolotami. Armie wycofują się nad Wisłę i San, nie dając się rozbić, a niemieckie czołgi stają pod Warszawą dopiero w trzecim tygodniu wojny.');
});

test('2.36: the achievement „Front na Wiśle” only with the front that holds', () => {
  const end = (foreign, cabinet) => ending(foreign, cabinet, c => Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'}));
  const c = end(SURE);
  assert.deepEqual(['front_vistula', 'september', 'premier_september'].map(id => earned(c, id)), [true, true, true]);
  for (const x of [end({west: 90, army: 75}), end(SURE, 'out'), ending(SURE)]) assert.equal(earned(x, 'front_vistula'), false);
  PolishTopbar.achievementsPage(c.Q, 'game');
  assert.match(tidy(c.Q.pl_ach_page), /■ Front na Wiśle\. W październiku 1939 roku polski front trzyma się na Wiśle, a Francja walczy na zachodzie\./);
});


// ---- Next to the alliance with the Soviet Union of 2.35 ---------------------------------------------------------------------------------------------------------
// The pact of mutual assistance on paper changes nothing; the Soviet forces in the country (the air regiments or the garrisons) and a break with the Soviet
// government (a coup prepared, attempted or called off) take the card of the passage away, and the garrisons the talks in Paris too.
// The rules are loaded before each test, so the months are counted only then.
const moscowCases = () => {
  const M_PAPER = {moscow: 2}, M_REGIMENTS = {moscow: 2, air: 'accepted', air_t: T(1939, 2)};
  const M_GARRISONS = {moscow: 3, air: 'accepted', air_t: T(1939, 2), garrisons: 'accepted', garrisons_t: T(1939, 5)};
  const M_BROKEN = {moscow: 1, mutual_closed: true, air: 'accepted', air_t: T(1939, 2), air_gone: T(1939, 7), soviet_coup: {due: T(1939, 7), kind: 'air', outcome: 'held', t: T(1939, 7)}};
  const M_DENOUNCED = {moscow: 1, mutual_closed: true, air: 'accepted', air_t: T(1939, 2), air_gone: T(1939, 6)};
  return {M_PAPER, M_REGIMENTS, M_GARRISONS, M_BROKEN, M_DENOUNCED};
};
const M_NOTE = ' Pakt o wzajemnej pomocy, który łączył Polskę ze Związkiem Sowieckim, okazał się nic niewart.';

test('2.36, obok sojuszu ze Związkiem Sowieckim: the cards come with the pact on paper and not with the Soviet forces in the country', () => {
  const {M_PAPER, M_REGIMENTS, M_GARRISONS, M_BROKEN, M_DENOUNCED} = moscowCases();
  const isDue = (id, cabinet, foreign) => due(at(id, {cabinet, foreign: Object.assign({guarantee: T(1939, 3)}, foreign)}));
  for (const cabinet of ['pps', 'member']) {
    assert.equal(isDue('passage', cabinet, M_PAPER), true, cabinet + ' paper');
    assert.equal(isDue('passage', cabinet, M_DENOUNCED), true, cabinet + ' denounced');
    for (const [name, foreign] of Object.entries({regiments: M_REGIMENTS, garrisons: M_GARRISONS, broken: M_BROKEN})) assert.equal(isDue('passage', cabinet, foreign), false, cabinet + ' ' + name);
  }
  // The page of the last days comes at once, but never with the garrisons (2.35).
  assert.deepEqual([M_REGIMENTS, M_BROKEN, M_GARRISONS].map(foreign => isDue('last_days', 'pps', foreign)), [true, true, false]);
  // The talks in Paris: with the regiments, not with the garrisons, and then without the sentence in the news either.
  assert.deepEqual([M_PAPER, M_REGIMENTS, M_GARRISONS].map(foreign => isDue('paris_talks', 'pps', foreign)), [true, true, false]);
  const quiet = at('paris_talks', {cabinet: 'out', when: [1939, 5], foreign: Object.assign({guarantee: T(1939, 3)}, M_GARRISONS)});
  settle(quiet);
  assert.deepEqual([quiet.F.done.paris_talks.choice, (quiet.F.notes || []).includes('paris'), PolishForeign.notice(quiet.Q).includes(PARIS_NEWS)], ['none', false, false]);
  const told = at('paris_talks', {cabinet: 'out', when: [1939, 5], foreign: Object.assign({guarantee: T(1939, 3)}, M_REGIMENTS)});
  settle(told);
  assert.deepEqual([told.F.done.paris_talks.choice, (told.F.notes || []).includes('paris')], ['cabinet', true]);
  // The settlement of August: the cabinet refuses by itself only where the card could have come.
  for (const [foreign, passage, choice] of [[M_PAPER, 'refused', 'cabinet'], [M_REGIMENTS, null, 'none'], [M_BROKEN, null, 'none'], [M_GARRISONS, null, 'none']]) {
    const c = at('passage', {cabinet: 'out', foreign});
    settle(c);
    assert.deepEqual([c.F.passage, c.F.done.passage.choice], [passage, choice], JSON.stringify(foreign));
  }
});

test('2.36, obok sojuszu ze Związkiem Sowieckim: the first sentence of „Ostatnie dni pokoju”', () => {
  const {M_PAPER, M_REGIMENTS, M_GARRISONS, M_BROKEN, M_DENOUNCED} = moscowCases();
  const open = (cabinet, foreign, answered) => { const c = at('last_days', {cabinet, foreign}); if (answered) c.F.done.passage = {t: c.Q.time, choice: answered}; return page(show(c)); };
  // The agreement of the three powers goes before the pact on paper.
  assert.match(open('pps', Object.assign({passage: 'agreed', convention: true}, M_PAPER), 'agree'), /^Ostatnie dni pokoju Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją już przy naszej granicy\. Generałowie/);
  // The pact on paper after a refusal, and after a consent that the Soviet government left unanswered.
  for (const [passage, choice] of [['refused', 'refuse'], ['agreed', 'agree']]) {
    assert.match(open('pps', Object.assign({passage}, M_PAPER), choice), /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy\. Niemieckie dywizje stoją już przy naszej granicy\. Generałowie/);
  }
  // Without the card there were no talks to break off: the regiments in the country, and a break with the Soviet government.
  assert.match(open('member', M_REGIMENTS), /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy\. Niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/);
  assert.match(open('member', M_BROKEN), /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/);
  assert.match(open('out', M_BROKEN), /^Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy\. Rząd zarządził/);
});

test('2.36, obok sojuszu ze Związkiem Sowieckim: the epilogues', () => {
  const {M_PAPER, M_REGIMENTS, M_GARRISONS, M_BROKEN, M_DENOUNCED} = moscowCases();
  const X = PolishSecurity.SEPTEMBER;
  // The garrisons and the coup of the supporters of the Soviet Union keep their own endings, whatever the West and the army.
  const strong = {west: 100, army: 100, passage: 'agreed', convention: true};
  const garrisons = ending(Object.assign({}, strong, M_GARRISONS), 'pps', c => { c.Q.pl_epi_5 = 'old'; });
  assert.deepEqual([garrisons.end, garrisons.Q.pl_epi_date, garrisons.Q.pl_epi_5, PolishSecurity.westEnd(garrisons.S)], ['garrisons', 'Lato 1941', '', false]);
  const coup = ending(Object.assign({}, strong, {moscow: 2, air: 'accepted', soviet_coup: {due: T(1939, 7), kind: 'garrisons', outcome: 'won', t: T(1939, 7)}}), 'pps',
    c => { c.Q.pl_epi_5 = 'old'; Object.assign(c.S.chapter, {status: 'ended', reason: 'soviet_coup'}); });
  assert.deepEqual([coup.end, coup.Q.pl_epi_5, PolishSecurity.westEnd(coup.S)], ['soviet_coup', '', false]);
  // The front holds while the Soviet Union waits: the pact on paper proved worthless.
  const waits = ending(Object.assign({west: 95, army: 70}, M_PAPER));
  assert.deepEqual([waits.end, waits.Q.pl_epi_allies], ['west', X.west.waits[1] + M_NOTE]);
  // After the agreement of the three powers the Red Army came as agreed, so nothing is said of the pact: in the new ending and in the usual one.
  const signed = ending(Object.assign({}, SURE, M_PAPER));
  assert.deepEqual([signed.end, signed.Q.pl_epi_allies], ['west', X.west.convention[1]]);
  const weaker = ending(Object.assign({}, SURE, M_PAPER, {army: 54}));
  assert.ok(weaker.end === 'pps' && weaker.Q.pl_epi_allies.endsWith('O tym, czy z nich odejdzie, rozstrzygnie już rząd sowiecki.'), weaker.Q.pl_epi_allies);
  // The usual epilogue of a strong West without the agreement: the Red Army breaks the front, and the pact proved worthless.
  const broken = ending(Object.assign({west: 90, army: 75}, M_PAPER));
  assert.ok(broken.end === 'pps' && broken.Q.pl_epi_allies.endsWith('załamuje się w ciągu kilku dni.' + M_NOTE), broken.Q.pl_epi_allies);
});

// ---- Registration, older saves, the game itself -----------------------------------------------------------------------------------------------------------------

const PAIR = ['paris_talks', 'passage'];
test('2.36: the registration, the answers of the bots and the pages in English', () => {
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  assert.ok(source.includes("polish_event_paris_talks: ['accept']") && source.includes("polish_event_passage: ['refuse', 'leave']"));
  for (const id of PAIR) {
    assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
    for (const cabinet of INSIDE) for (const lang of ['pl', 'en']) for (const left of [true, false]) {
      const make = () => at(id, {cabinet, lang, left});
      if (!due(make())) continue;
      const c = show(make()), all = [page(c)].concat(options(c).map(x => title(c, x) + ' ' + sub(c, x)));
      for (const x of options(c)) if (find(c, x).canChoose !== false) all.push(page(answer(make(), x)));
      for (const text of all) {
        assert.doesNotMatch(text, /undefined|null|NaN|\[\+|\?\]| 0 [A-ZŁŻŚ]/, text);
        if (lang === 'en') assert.doesNotMatch(text.replace(/Piłsudski/g, ''), /[ąćęłńóśźż]/, text);
      }
    }
  }
});

test('2.36: a save of an earlier release without the new fields plays on', () => {
  const bare = c => { for (const key of ['paris', 'passage', 'convention', 'army_shift']) delete c.F[key]; return c; };
  for (const choice of ['accept', 'condition']) settle(answer(bare(at('paris_talks')), choice));
  for (const choice of ['refuse', 'agree']) {
    const c = answer(bare(passage()), choice);
    settle(c);
    assert.ok(Number.isFinite(PolishSecurity.armyRelation(c.S)));
    assert.deepEqual(PolishRules.validateState(c.S), []);
  }
  for (const cabinet of ['pps', 'out']) {
    const c = bare(at('last_days', {cabinet}));
    settle(show(c));
    assert.equal(c.F.passage, 'refused');
    assert.notEqual(PolishSecurity.septemberView(bare(c).Q), 'west');
  }
  // A game that meets the module only in September 1939.
  const F = PolishForeign.state({}, T(1939, 9));
  assert.deepEqual([F.passage, F.paris, F.convention, F.done.passage.choice, F.done.paris_talks.choice], ['refused', null, false, 'historical', 'historical']);
  const none = at('last_days', {when: [1939, 9]});
  delete none.S.foreign;
  assert.equal(PolishSecurity.westEnd(none.S), false);
});

// Real months: the chapter played by the engine until the end of the game; returns the scenes met with the month.
function play(c, order) {
  for (let t = T(1935, 6); t <= T(1939, 8); t += 1) c.S.rng.rolls['national_plot:t' + t] = 0.999; // 2.46: the stronger nationalists stay out of the walk
  const log = console.log, Q = c.Q, met = [];
  c.months = {};
  console.log = () => {};
  try {
    c.engine.goToScene('main');
    for (let steps = 0; steps < 20000 && Q.S.chapter.status !== 'ended'; steps += 1) {
      const sid = c.engine.state.sceneId;
      if (sid === 'main') {
        c.months[Q.time] = page(c);
        assert.ok(H.runPath(c.engine, H.P.work('press')) || H.runPath(c.engine, H.P.organize()));
        continue;
      }
      if (/^polish_(event|cabinet)_[a-z0-9_]+$/.test(sid)) met.push(H.ym(Q.time) + ' ' + sid.replace('polish_event_', ''));
      const open = (c.engine.getCurrentChoices() || []).map((x, i) => ({id: local(x.id), i, ok: x.canChoose !== false})).filter(x => x.ok);
      assert.ok(open.length, 'a dead end in ' + sid);
      const best = order.map(id => open.find(x => x.id === id)).find(Boolean) || open[open.length - 1];
      c.engine.choose(best.i);
    }
  } finally { console.log = log; }
  return met;
}
test('2.36: played from April 1939 to the epilogue „Październik 1939” — Paris after the page of Hitler, the passage, the lost coup and the last days', () => {
  const c = at('paris_talks', {cabinet: 'alone', when: [1939, 4], foreign: {west: 80, army: 75, demands: 'told'}});
  Object.assign(c.S.rng.rolls, {'foreign:paris:condition': 0, 'foreign:passage:moscow': 0, 'foreign:passage:coup': 0, 'army_coup:1:pils:turnout': 0, 'army_coup:1:legal:turnout': 0.999});
  const met = play(c, ['condition', 'agree', 'mobilise', 'auto', 'close', 'seen', 'nothing', 'own', 'opposition', 'reject']);
  const order = ['1939-05 hitler_breaks', '1939-05 paris_talks', '1939-08 passage', '1939-08 c4_army_coup', '1939-08 last_days'], places = order.map(x => met.indexOf(x));
  assert.ok(places.every((p, i) => p >= 0 && (!i || p > places[i - 1])), met.join());
  assert.ok(!met.includes('1939-07 c4_army_warning') && !met.includes('1939-08 c4_army_warning'));
  assert.deepEqual([c.S.chapter.reason, c.Q.time, c.S.cabinet.party, c.S.foreign.paris, c.S.foreign.passage, c.S.foreign.convention, c.S.chapter_four.army_coup.outcome],
    ['end_of_august_1939', T(1939, 9), 'pps', 'binding', 'agreed', true, 'government'], met.join());
  assert.equal(PolishSecurity.septemberView(c.Q), 'west', c.S.foreign.west + ' ' + c.S.foreign.army);
  c.engine.goToScene('polish_chapter_four');
  assert.match(page(c), /^Październik 1939 .*wojsko w polu i sojuszników, którzy walczą\.$/);
  assert.ok(PolishTopbar.achievementsReport(c.Q).includes('„Front na Wiśle”'));
  assert.deepEqual(PolishRules.validateState(c.S), []);
});

test('2.36: played in opposition — the sentence on Paris stands on the page of June, and no card comes', () => {
  const c = at('paris_talks', {cabinet: 'out', when: [1939, 4]});
  const met = play(c, ['seen', 'nothing', 'opposition', 'own', 'reject', 'protest', 'refuse']);
  assert.ok(!met.some(x => /paris_talks|passage/.test(x)), met.join());
  assert.ok(met.includes('1939-08 last_days'), met.join());
  assert.deepEqual(Object.keys(c.months).filter(t => c.months[t].includes('Zagranica: ' + PARIS_NEWS)).map(Number), [T(1939, 6)]);
  assert.deepEqual([c.S.foreign.passage, c.S.foreign.paris], ['refused', null]);
});
