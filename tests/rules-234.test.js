'use strict';

// Z — 2.34 (stage 5 of foreign policy): the army in chapter IV. Four cards on its readiness for war — the extra money (November of 1936, 1937 and 1938), the
// command (January 1938), the arming of the people (June 1938) and the plan of war (March 1939) — the card „Sprawy wojskowe”, the industrial district, the
// Government of National Defence and the civil war as sources of the hidden readiness, the relation of the army with PPS and the four levels of the epilogue.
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
const open = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c; };
const show = c => open(c, 'polish_event_' + c.id);
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + options(c).join(', '));
  c.engine.choose(index);
  return c;
};
const answer = (c, choice) => choose(show(c), choice);
const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-3, (why || '') + ' ' + a + ' ≠ ' + b);

let start = null;
const load = () => {
  if (!start) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    start = box.window.PL_CHAPTER4_START;
  }
  return start;
};
const WHEN = {army_money: [1936, 11], army_command: [1938, 1], army_people: [1938, 6], army_plan: [1939, 3]};
const API = {army_money: 'armyMoney', army_command: 'armyCommand', army_people: 'armyPeople', army_plan: 'armyPlan'};
const NEW = ['army_orders', 'army_raise_years', 'army_cut_years', 'army_early', 'army_money', 'army_cuts', 'army_goodwill', 'army_command', 'battalions', 'war_plan', 'army_note_t'];
// `cabinet`: 'pps' (our premier), 'minister' (our minister of military affairs under PSL „Piast”), 'member' (our ministers without that portfolio, no majority
// without PPS), 'expert' (the same under a premier without a party), 'sanacja' (our ministers under the sanacja, with the portfolio), 'out', 'right', 'support'.
const INSIDE = ['pps', 'minister', 'member', 'expert', 'sanacja'], OURS = ['pps', 'minister'], ALL = INSIDE.concat(['out', 'right', 'support']);
const SEATS = {bbwr: 120, pps: 110, psl_wyzwolenie: 60, psl_piast: 50, npr: 20, pschd: 20, zln: 40, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
function at(id, {cabinet = 'pps', lang = 'pl', when = WHEN[id], left = true, foreign = {}} = {}) {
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
  Object.assign(S.cabinet, {status: 'active', pps_mode: inside ? 'member' : cabinet === 'support' ? 'external_support' : 'opposition', sanacja: camp, imposed: null,
    party: {pps: 'pps', minister: 'psl_piast', member: 'psl_piast', support: 'psl_piast', right: 'zln'}[cabinet] || null,
    pm: {pps: 'daszynski', minister: 'witos', member: 'witos', support: 'witos', expert: 'skrzynski', right: 'national'}[cabinet] || 'slawek',
    partner_ids: camp ? (inside ? ['pps'] : []) : inside ? ['pps', 'psl_piast', 'npr'] : cabinet === 'right' ? ['zln'] : ['psl_piast'],
    supporter_ids: cabinet === 'support' ? ['pps'] : [], agreement_ids: [], pps_threat_discounted: false});
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {reichswehr: ['pps', 'minister', 'sanacja'].includes(cabinet) ? 'pps' : 'expert'});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  if (!left) Object.assign(S.actors.pps.factions.lewica, {spent: true, dissent: 0});
  for (const u of Object.values(S.unions)) u.trust = 50;
  Object.assign(S.militia, {strength: 200, stage: 1, armed: false, banned: false});
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), foreign);
  const c = {engine, Q, S, F: S.foreign, id, rel: S.actors.relations};
  c.start = snapshot(c);
  return c;
}
const votes = S => S.society.cells.reduce((n, c) => n + c.mass * (c.propensity.pps || 0), 0) / S.society.cells.reduce((n, c) => n + c.mass, 0);
function snapshot(c) {
  const S = c.S;
  return {west: c.F.west, army: c.F.army, goodwill: c.F.army_goodwill || 0, left: S.actors.pps.factions.lewica.dissent, right: PolishPolitics.rightState(S).mobilisation, cash: S.party_orgs.cash,
    budget: S.economy.budget, militia: S.militia.strength, unions: Object.values(S.unions).reduce((n, u) => n + u.trust, 0) / Object.keys(S.unions).length, votes: votes(S), premier: S.actors.relations.psl_piast};
}
function moved(c) {
  const now = snapshot(c), out = {};
  for (const key of Object.keys(now)) if (Math.abs(now[key] - c.start[key]) > 1e-3) out[key] = Math.round((now[key] - c.start[key]) * 10) / 10;
  return out;
}
const due = c => PolishForeign[API[c.id] + 'Due'](c.Q);
const status = (c, choice) => PolishForeign[API[c.id] + 'Status'](c.Q, choice);
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls[key] = value; return c; };
const next = c => { c.Q.time += 1; c.Q.year = PolishRules.yearOf(c.Q.time); return c; };
// The answer left the month's action free, the record stands and the state is valid.
const once = (c, id = c.id) => {
  assert.equal(c.Q.month_actions, 0);
  assert.equal(due(c), false, 'once');
  assert.equal(c.S.history.actions.at(-1).cost_t, 0);
  assert.deepEqual(PolishRules.validateState(c.S), []);
  return c.F.done[id];
};
const noEmpty = text => assert.doesNotMatch(text, /undefined|null|NaN|\[\+|\?\]| 0 [A-ZŁŻŚ]/, text);

// ---- The card „Dodatkowe pieniądze dla wojska” -------------------------------------------------------------------------------------------------------------

test('2.34, pieniądze: when the card comes', () => {
  for (const year of [1936, 1937, 1938]) {
    for (const cabinet of ALL) assert.equal(due(at('army_money', {cabinet, when: [year, 11]})), OURS.concat(['member', 'expert']).includes(cabinet), year + ' ' + cabinet); // 2.46: also our ministers under another premier
    assert.equal(due(at('army_money', {when: [year, 12]})), true);
    for (const when of [[year, 10], [year + 1, 1]]) assert.equal(due(at('army_money', {when})), false, when.join());
  }
  assert.equal(due(at('army_money', {when: [1935, 11]})), false);
  const c = at('army_money');
  c.S.chapter_three.revolution = {status: 'war'};
  assert.equal(due(c), false, 'a civil war');
  const f = at('army_money');
  f.S.negotiation = {kind: 'cabinet', phase: 'draft', mandatory: true};
  assert.equal(due(f), false, 'a cabinet being formed');
});

test('2.34, pieniądze: the page of 1936 and its three answers', () => {
  const c = show(at('army_money'));
  assert.equal(page(c), 'Dodatkowe pieniądze dla wojska Rząd układa budżet na przyszły rok. Wojsko rozpoczęło sześcioletni plan rozbudowy, ale ze zwykłego budżetu otrzymuje mniej, niż ten plan wymaga, więc nowa broń trafia do pułków powoli. Możemy przyznać mu dodatkowe pieniądze na jeden z dwóch celów.');
  assert.deepEqual(options(c), ['air', 'tanks', 'none']);
  assert.equal(sub(c, 'air'), 'Koszt: 2 jednostki budżetu. Miasta i fabryki otrzymują obronę przed bombowcami: baterie dział przeciwlotniczych i nowe samoloty myśliwskie. To zamówienie najszybciej poprawia przygotowanie wojska do wojny; niezadowolenie Lewicy PPS wzrasta (+3).');
  assert.equal(sub(c, 'tanks'), 'Koszt: 3 jednostki budżetu. Wojsko otrzymuje czołgi, a część piechoty ciężarówki, więc jest lepiej przygotowane do wojny i szybciej zmienia pozycje. Fabryki mają zamówienia na rok i produkcja rośnie; niezadowolenie Lewicy PPS wzrasta (+5).');
  assert.equal(sub(c, 'none'), 'Koszt: 0 jednostek budżetu. Wojsko wykonuje plan w dotychczasowym tempie, a pieniądze pozostają na roboty publiczne i zasiłki. Niezadowolenie Lewicy PPS spada (−3).');
  choose(c, 'air');
  assert.equal(page(c), 'Dodatkowe pieniądze dla wojska Rząd zamawia baterie dział przeciwlotniczych i samoloty myśliwskie do obrony miast i fabryk.');
  assert.deepEqual(moved(c), {army: 5, budget: -2, left: 3});
  assert.deepEqual([c.F.army_orders, c.F.army_money], [[{t: T(1936, 11), year: 1936, kind: 'air'}], [1936]]);
  assert.equal(once(c, 'army_money_36').choice, 'air');
  assert.equal(c.S.economy.pool_log.at(-1).pl, 'Działa przeciwlotnicze i myśliwce');

  const k = answer(at('army_money', {cabinet: 'minister'}), 'tanks');
  assert.deepEqual(moved(k), {army: 4, budget: -3, left: 5});
  const shock = k.S.economy.shocks.find(s => s.id === 'foreign_army_tanks:1936:output');
  assert.deepEqual([shock.channel, shock.value, shock.starts_at, shock.ends_at], ['output', 0.1, T(1936, 11), T(1937, 11)]);
  assert.match(page(k), /Rząd zamawia w krajowych fabrykach czołgi i ciężarówki dla wojska\. Zakłady mają zamówienia na rok\.$/);

  const n = answer(at('army_money'), 'none');
  assert.deepEqual([moved(n), n.F.army_orders, n.F.army_money], [{left: -3}, [], []]);
  assert.match(page(n), /Wojsko nie otrzymuje dodatkowych pieniędzy i wykonuje plan rozbudowy w dotychczasowym tempie\.$/);
});

test('2.34, pieniądze: 1937 and 1938, an order repeated, the Left silent after the Sudetenland and after its split', () => {
  const c = answer(at('army_money'), 'tanks');
  c.Q.time = T(1937, 11); c.Q.year = 1937; c.S.economy.budget = 5; c.start = snapshot(c);
  assert.equal(due(c), true, 'again in the next year');
  show(c);
  assert.equal(page(c), 'Dodatkowe pieniądze dla wojska Rząd ponownie układa budżet, a wojsku nadal brakuje pieniędzy na plan rozbudowy. Możemy przyznać mu dodatkowe pieniądze na jeden z dwóch celów.');
  choose(c, 'tanks');
  assert.deepEqual(moved(c), {army: 4, budget: -3, left: 5});
  c.Q.time = T(1938, 11); c.Q.year = 1938; c.S.economy.budget = 5; c.start = snapshot(c);
  show(c);
  assert.match(page(c), /na jeden z dwóch celów\. Po zajęciu Sudetów przez Niemcy nikt w partii nie sprzeciwia się już zbrojeniom\.$/);
  for (const id of options(c)) assert.doesNotMatch(sub(c, id), /Lewic/);
  choose(c, 'air');
  assert.deepEqual([moved(c), c.F.army_money, c.F.army_orders.map(o => o.kind)], [{army: 5, budget: -2}, [1936, 1937, 1938], ['tanks', 'tanks', 'air']]);
  assert.equal(new Set(c.S.economy.shocks.filter(s => /^foreign_army_tanks/.test(s.id)).map(s => s.id)).size, 2);
  assert.deepEqual(moved(answer(at('army_money', {when: [1938, 11]}), 'none')), {});
  const split = show(at('army_money', {left: false}));
  assert.ok(sub(split, 'air').endsWith('To zamówienie najszybciej poprawia przygotowanie wojska do wojny.'));
  assert.ok(sub(split, 'tanks').endsWith('Fabryki mają zamówienia na rok i produkcja rośnie.'));
  assert.ok(sub(split, 'none').endsWith('na roboty publiczne i zasiłki.'));
  // A raise on „Sprawy wojskowe” of the same year has already entered the year.
  assert.deepEqual(answer(at('army_money', {foreign: {army_money: [1936]}}), 'air').F.army_money, [1936]);
});

test('2.34, pieniądze: the queue of events lets the card through every year, and the money must cover the whole price', () => {
  const c = at('army_money');
  const enter = () => { const id = PolishRules.nextEvent(c.Q, ['polish_event_army_money']); if (id) c.S.events.active.phase = 'entered'; return id; };
  assert.equal(enter(), 'polish_event_army_money');
  assert.equal(enter(), null, 'once in 1936');
  for (const year of [1937, 1938]) { c.Q.year = year; c.Q.time = T(year, 11); assert.equal(enter(), 'polish_event_army_money', String(year)); }
  const p = at('army_money');
  p.S.economy.budget = -1;
  assert.deepEqual([status(p, 'air').available, status(p, 'tanks').available, status(p, 'none').available], [true, false, true]);
  // Reformism makes the programmes of the ministries cheaper, but not these orders.
  PolishRules.profileState(p.S).seeds.reformism = 20;
  PolishRules.profileState(p.S).adopted.push({id: 'reformism', t: p.Q.time - 12});
  assert.equal(status(p, 'tanks').available, false);
  show(p);
  assert.deepEqual([find(p, 'air').canChoose !== false, find(p, 'tanks').canChoose], [true, false]);
  assert.equal(sub(p, 'tanks'), 'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.');
  assert.throws(() => PolishForeign.armyMoneyChoose(p.Q, 'tanks'), /deficyt budżetu byłby zbyt duży/);
});

test('2.34: the line „Wojsko” of a cabinet without us, in December 1936 only', () => {
  const TEXT = 'Rząd rozpoczyna sześcioletni plan rozbudowy armii; pieniądze otrzymują przede wszystkim nowe fabryki broni, lotnictwo i obrona przeciwlotnicza.';
  for (const cabinet of ['out', 'right', 'sanacja']) {
    const c = at('army_money', {cabinet});
    settle(c);
    assert.deepEqual([c.F.army_note_t, c.F.done.army_money_36], [T(1936, 11), {t: T(1936, 11), choice: 'none'}], cabinet);
    assert.equal(PolishForeign.armyNotice(c.Q), '');
    assert.equal(PolishForeign.armyNotice(next(c).Q), TEXT);
    assert.equal(PolishForeign.armyNotice(next(c).Q), '');
  }
  const ours = answer(at('army_money'), 'none');
  settle(ours);
  assert.deepEqual([ours.F.army_note_t, PolishForeign.armyNotice(next(ours).Q)], [null, '']);
  const silent = at('army_money');
  settle(silent);
  assert.equal(silent.F.done.army_money_36, undefined, 'still open in December');
  settle(next(silent));
  assert.deepEqual([silent.F.done.army_money_36.choice, silent.F.army_note_t, silent.F.army - silent.start.army], ['none', null, 0]);
  const war = at('army_money', {cabinet: 'out'});
  war.S.chapter_three.revolution = {status: 'war'};
  settle(war);
  assert.deepEqual([war.F.done.army_money_36.choice, war.F.army_note_t], ['none', null]);
});

// ---- The card „Kto dowodzi” ----------------------------------------------------------------------------------------------------------------------------------

test('2.34, dowodzenie: when the card comes, and the variant of our cabinet', () => {
  for (const cabinet of ALL) assert.equal(due(at('army_command', {cabinet})), INSIDE.includes(cabinet), cabinet);
  assert.deepEqual([[1937, 12], [1938, 2], [1938, 3]].map(when => due(at('army_command', {when}))), [false, true, false]);
  const c = show(at('army_command', {cabinet: 'minister'}));
  assert.equal(page(c), 'Kto dowodzi W razie wojny wszystkimi armiami ma dowodzić osobiście jeden człowiek: generalny inspektor sił zbrojnych, który zostanie wtedy naczelnym wodzem. Część wyższych oficerów ostrzega, że nikt nie zdoła sam kierować tyloma armiami naraz, a ich dowódcy nie są przygotowani do samodzielnego działania. Rząd może zażądać zmian albo pozostawić tę sprawę wojsku.');
  assert.deepEqual(options(c), ['fronts', 'staffs', 'leave']);
  assert.equal(title(c, 'leave'), 'Pozostaw dowodzenie generalnemu inspektorowi');
  assert.equal(sub(c, 'leave'), 'Koszt: 0 jednostek budżetu. Rząd niczego nie zmienia w dowodzeniu. Oficerowie widzą, że nie ingerujemy w sprawy wojska, i odnoszą się do nas życzliwiej.');
  choose(c, 'fronts');
  assert.deepEqual([moved(c), c.F.army_command], [{army: 8, budget: -2, goodwill: -5}, 'fronts']);
  assert.match(page(c), /Rząd tworzy dowództwa dwóch frontów z własnymi sztabami i radiostacjami\. Generalny inspektor uznaje to za ingerencję rządu w dowodzenie\.$/);
  once(c);
  const s = answer(at('army_command'), 'staffs');
  assert.deepEqual([moved(s), s.F.army_command], [{army: 3, budget: -1}, 'staffs']);
  assert.match(page(s), /Każdy dowódca armii otrzymuje sztab i wytyczne na wypadek wojny\. Generalny inspektor przyjmuje tę zmianę bez sprzeciwu\.$/);
  const l = answer(at('army_command'), 'leave');
  assert.deepEqual([moved(l), l.F.army_command], [{goodwill: 5}, null]);
  assert.match(page(l), /Rząd pozostawia dowodzenie generalnemu inspektorowi\.$/);
  const poor = at('army_command'); poor.S.economy.budget = -1.5;
  assert.deepEqual(['fronts', 'staffs', 'leave', 'persuade'].map(x => status(poor, x).available), [false, true, true, false]);
});

test('2.34, dowodzenie: our ministers under another premier', () => {
  const c = show(at('army_command', {cabinet: 'member'}));
  assert.match(page(c), /do samodzielnego działania\. Rząd nie zamierza niczego zmieniać w dowodzeniu\.$/);
  assert.deepEqual(options(c), ['leave', 'persuade', 'threat']);
  assert.equal(title(c, 'leave'), 'Zostaw decyzję rządowi');
  assert.equal(sub(c, 'leave'), 'Koszt: 0 jednostek środków. Dowodzenie pozostanie bez zmian: naczelny wódz będzie kierował wszystkimi armiami sam.');
  assert.equal(sub(c, 'persuade'), 'Koszt: 2 jednostki środków. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi. Jeśli się zgodzi, każdy dowódca armii już w czasie pokoju otrzyma sztab i wytyczne na wypadek wojny, a wojsko będzie nieco lepiej przygotowane.');
  assert.equal(sub(c, 'threat'), 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, więc premier ustąpi, ale jego partia będzie miała nam to za złe (−3). Każdy dowódca armii już w czasie pokoju otrzyma sztab i wytyczne na wypadek wojny, a wojsko będzie nieco lepiej przygotowane.');
  choose(c, 'leave');
  assert.deepEqual([moved(c), c.F.army_command], [{}, null]);
  assert.match(page(c), /Rząd niczego nie zmienia w dowodzeniu\.$/);
  const won = answer(roll(at('army_command', {cabinet: 'member'}), 'foreign:army_command:persuade', 0), 'persuade');
  assert.deepEqual([moved(won), won.F.army_command, once(won).won], [{army: 3, cash: -2}, 'staffs', true]);
  assert.match(page(won), /Premier daje się przekonać\. Każdy dowódca armii otrzymuje sztab i wytyczne na wypadek wojny\.$/);
  const lost = answer(roll(at('army_command', {cabinet: 'member'}), 'foreign:army_command:persuade', 0.999), 'persuade');
  assert.deepEqual([moved(lost), lost.F.army_command], [{cash: -2}, null]);
  assert.match(page(lost), /Premier nie daje się przekonać\. Rząd niczego nie zmienia w dowodzeniu\.$/);
  const t = answer(at('army_command', {cabinet: 'member'}), 'threat');
  assert.deepEqual([moved(t), t.F.army_command], [{army: 3, premier: -3}, 'staffs']);
  // The threat follows threatStatus: closed when the cabinet has a majority without us.
  const wide = at('army_command', {cabinet: 'member'});
  wide.S.cabinet.partner_ids = ['pps', 'psl_piast', 'npr', 'bbwr', 'psl_wyzwolenie', 'zln'];
  assert.deepEqual(status(wide, 'threat'), PolishForeign.threatStatus(wide.S));
  assert.equal(status(wide, 'threat').available, false);
  assert.throws(() => PolishForeign.armyCommandChoose(wide.Q, 'fronts'), /Nieznana odpowiedź/);
});

// ---- The card „Uzbrojenie ludu” ------------------------------------------------------------------------------------------------------------------------------

test('2.34, uzbrojenie ludu: the variant of our cabinet', () => {
  for (const cabinet of ALL) assert.equal(due(at('army_people', {cabinet})), true, cabinet);
  const c = show(at('army_people'));
  assert.match(page(c), /^Uzbrojenie ludu Po zajęciu Austrii przez Niemcy .* którzy nie odbywają służby\. Trzeba rozstrzygnąć, kto ma szkolić robotników\.$/);
  assert.deepEqual(options(c), ['battalions', 'arm', 'none']);
  assert.equal(sub(c, 'arm'), 'Koszt: 1 jednostka budżetu. Milicja otrzymuje karabiny z magazynów wojska i sama szkoli robotników. Milicja rośnie (+100 ludzi) i jest odtąd uzbrojona, niezadowolenie Lewicy PPS spada (−5), ale oficerowie uznają ją za partyjne wojsko, a wzburzenie prawicy rośnie (+5).');
  assert.ok(sub(c, 'none').endsWith('i odnoszą się do nas życzliwiej; niezadowolenie Lewicy PPS wzrasta (+3).'));
  choose(c, 'battalions');
  assert.deepEqual([moved(c), c.F.battalions], [{army: 3, budget: -1}, true]);
  assert.match(page(c), /Przy wielkich zakładach powstają ochotnicze bataliony robotnicze: ochotników zgłaszają związki zawodowe, a dowodzą nimi oficerowie\.$/);
  once(c);
  const a = at('army_people'), before = PolishSecurity.armyRelation(a.S);
  answer(a, 'arm');
  assert.deepEqual([moved(a), a.S.militia.armed, a.F.battalions], [{army: 3, budget: -1, militia: 100, left: -5, right: 5}, true, false]);
  assert.equal(PolishSecurity.armyRelation(a.S), before - 10, 'an army of the party');
  const n = answer(at('army_people', {cabinet: 'minister'}), 'none');
  assert.deepEqual(moved(n), {goodwill: 3, left: 3});
  const armed = at('army_people'); armed.S.militia.armed = true;
  assert.match(sub(show(armed), 'arm'), /Milicja rośnie \(\+100 ludzi\), niezadowolenie Lewicy PPS spada \(−5\), ale oficerowie/);
  const split = show(at('army_people', {left: false}));
  assert.match(sub(split, 'arm'), /i jest odtąd uzbrojona, ale oficerowie/);
  assert.ok(sub(split, 'none').endsWith('i odnoszą się do nas życzliwiej.'));
  for (const [change, why] of [[{banned: true}, 'Milicja jest zakazana.'], [{strength: 0}, 'Tylko gdy PPS ma Milicję.']]) {
    const m = at('army_people'); Object.assign(m.S.militia, change);
    show(m);
    assert.deepEqual([find(m, 'arm').canChoose, sub(m, 'arm')], [false, why]);
  }
});

test('2.34, uzbrojenie ludu: the party proposes to the army', () => {
  const PROPOSE = 'Koszt: 1 jednostka środków. Zgłaszamy udział partii i związków w zbiórkach na fundusz i proponujemy wojsku szkolenie robotników w ich własnych oddziałach. ';
  const END = 'niezadowolenie Lewicy PPS wzrasta (+3), a zaufanie związków do partii spada (−3).';
  const c = roll(at('army_people', {cabinet: 'out'}), 'foreign:army_people:consent', 0);
  c.rel.bbwr = c.rel.pilsudski = 90;
  show(c);
  assert.match(page(c), /^Uzbrojenie ludu Po zajęciu Austrii .*Fundusz Obrony Narodowej, z którego kupuje broń.*pod kierunkiem oficerów\.$/);
  assert.deepEqual(options(c), ['propose', 'train', 'aside']);
  assert.equal(sub(c, 'propose'), PROPOSE + 'Rząd, który nam nie ufa, pozostawi propozycję bez odpowiedzi, ale oficerowie zapamiętają nasz gest; ' + END);
  choose(c, 'propose');
  assert.deepEqual([moved(c), c.F.battalions, once(c).consent], [{cash: -1, goodwill: 3, left: 3, unions: -3}, false, false], 'the sanacja never agrees');
  assert.match(page(c), /proponujemy wojsku szkolenie robotników\. Rząd pozostawia propozycję bez odpowiedzi\.$/);

  for (const cabinet of ['member', 'support']) {
    const f = () => { const x = at('army_people', {cabinet}); x.rel.psl_piast = 90; x.start = snapshot(x); return x; };
    assert.equal(sub(show(f()), 'propose'), PROPOSE + 'Rząd może się zgodzić, a szansa jest tym większa, im lepsze są nasze stosunki z partią premiera; ' + END);
    const yes = answer(roll(f(), 'foreign:army_people:consent', 0.89), 'propose');
    assert.deepEqual([moved(yes), yes.F.battalions, once(yes).consent], [{army: 3, cash: -1, goodwill: 3, left: 3, unions: -3}, true, true], cabinet);
    assert.match(page(yes), /Rząd przyjmuje propozycję: przy wielkich zakładach powstają ochotnicze bataliony robotnicze pod dowództwem oficerów\.$/);
    const not = answer(roll(f(), 'foreign:army_people:consent', 0.91), 'propose');
    assert.deepEqual([moved(not), not.F.battalions], [{cash: -1, goodwill: 3, left: 3, unions: -3}, false]);
    assert.match(page(not), /Rząd odrzuca propozycję\.$/);
  }
  assert.ok(sub(show(at('army_people', {cabinet: 'expert'})), 'propose').includes('Rząd może się zgodzić, a szanse na to są równe; '));
  assert.ok(sub(show(at('army_people', {cabinet: 'out', left: false})), 'propose').endsWith('zapamiętają nasz gest; zaufanie związków do partii spada (−3).'));
  const hostile = {'the nationalist coup': S => { S.cabinet.imposed = 'national_coup'; }, 'the Military Government': S => { S.cabinet.imposed = 'army_coup'; },
    'an authoritarian right': S => { S.chapter_four.right_law = {choice: 'protest', won: false}; }};
  for (const [name, set] of Object.entries(hostile)) {
    const h = at('army_people', {cabinet: 'right'});
    set(h.S);
    assert.match(sub(show(h), 'propose'), /Rząd, który nam nie ufa/, name);
  }
  const mild = at('army_people', {cabinet: 'right'});
  mild.S.chapter_three.right_precedents = [];
  mild.S.chapter_four.right_law = null;
  assert.match(sub(show(mild), 'propose'), /Rząd może się zgodzić/);
});

test('2.34, uzbrojenie ludu: the Milicja trains the workers, or the party stays aside', () => {
  const c = answer(at('army_people', {cabinet: 'out'}), 'train');
  assert.deepEqual([moved(c), c.S.militia.armed], [{army: 1, cash: -2, goodwill: -3, militia: 100}, false]);
  assert.match(page(c), /Instruktorzy Milicji rozpoczynają szkolenie wojskowe robotników\. Oficerowie uznają Milicję za partyjne wojsko\.$/);
  const a = show(at('army_people', {cabinet: 'support'}));
  assert.equal(sub(a, 'aside'), 'Koszt: 0 jednostek środków. Nie zbieramy pieniędzy i niczego wojsku nie proponujemy: obrona kraju pozostaje sprawą rządu. Niezadowolenie Lewicy PPS spada (−3).');
  choose(a, 'aside');
  assert.deepEqual(moved(a), {left: -3});
  assert.match(page(a), /Partia nie bierze udziału w zbiórkach i niczego wojsku nie proponuje\.$/);
  assert.ok(sub(show(at('army_people', {cabinet: 'out', left: false})), 'aside').endsWith('pozostaje sprawą rządu.'));
  const poor = at('army_people', {cabinet: 'out'}); poor.S.party_orgs.cash = 1;
  assert.deepEqual(['propose', 'train', 'aside', 'battalions'].map(x => status(poor, x).available), [true, false, true, false]);
  const banned = at('army_people', {cabinet: 'out'}); banned.S.militia.banned = true;
  assert.equal(sub(show(banned), 'train'), 'Milicja jest zakazana.');
});

// ---- The card „Plan wojny” -------------------------------------------------------------------------------------------------------------------------------------

test('2.34, plan wojny: when the card comes, and the three plans of our cabinet', () => {
  for (const cabinet of ALL) assert.equal(due(at('army_plan', {cabinet})), INSIDE.includes(cabinet), cabinet);
  const ceded = at('army_plan');
  ceded.F.concession = {by: ceded.S.cabinet.id, active: true};
  assert.equal(due(ceded), false, 'a cabinet that gave way to Hitler');
  settle(ceded);
  assert.equal(ceded.F.done.army_plan.choice, 'none');
  const c = show(at('army_plan'));
  assert.match(page(c), /^Plan wojny Po odrzuceniu żądań Hitlera sztab .*uznają wtedy spór za zakończony\.$/);
  assert.deepEqual(options(c), ['border', 'line', 'rivers']);
  assert.ok(sub(c, 'line').endsWith('po pierwszej bitwie. Sztab ostrzega, że piechota bez samochodów może nie zdążyć z odwrotem przed niemieckimi czołgami.'));
  choose(c, 'border');
  assert.deepEqual([moved(c), c.F.war_plan], [{}, 'border']);
  assert.match(page(c), /Rząd poleca sztabowi bronić całej granicy\. Armie zajmą pozycje wzdłuż granicy z Niemcami\.$/);
  once(c);
  const l = answer(at('army_plan'), 'line');
  assert.deepEqual([moved(l), l.F.war_plan], [{army: 2, budget: -1}, 'line']);
  assert.match(page(l), /Rząd poleca sztabowi stoczyć bitwę przy granicy i przygotować odwrót: saperzy rozpoczynają prace nad Narwią, Wisłą i Sanem\.$/);
  const orders = [{t: T(1936, 11), year: 1936, kind: 'air'}, {t: T(1937, 11), year: 1937, kind: 'tanks'}, {t: T(1938, 11), year: 1938, kind: 'tanks'}];
  const k = show(at('army_plan', {foreign: {army_orders: orders}}));
  assert.ok(sub(k, 'line').endsWith('po pierwszej bitwie. Ciężarówki zamówione w 1937 roku pozwolą piechocie oderwać się od nieprzyjaciela.'));
  assert.deepEqual(moved(choose(k, 'line')), {army: 5, budget: -1});
  const r = answer(at('army_plan'), 'rivers');
  assert.deepEqual([moved(r), r.F.war_plan], [{army: 7, west: -6, budget: -1, right: 8, votes: moved(r).votes}, 'rivers']);
  // About two points of the whole electorate, less (Z — 2.44: 0.9 in this save) where the cells have few voters of PPS (PolishElectorate.shiftPps, as after the concessions of 2.31).
  assert.ok(moved(r).votes <= -0.8 && moved(r).votes >= -2, String(moved(r).votes));
  assert.match(page(r), /ustawić główne siły za Narwią, Wisłą i Sanem\. Z zachodu wyjeżdżają urzędy i składy, a prawica oskarża rząd o oddanie Poznania i Pomorza bez walki\.$/);
});

test('2.34, plan wojny: our ministers under another premier prepare the line without a budget cost', () => {
  const c = show(at('army_plan', {cabinet: 'member'}));
  assert.match(page(c), /Rząd zamierza bronić całej granicy.*odwrotu na tę linię nikt nie przygotowuje\.$/);
  assert.deepEqual(options(c), ['leave', 'persuade', 'threat']);
  choose(c, 'leave');
  assert.deepEqual([moved(c), c.F.war_plan], [{}, 'border']);
  assert.match(page(c), /Rząd poleca sztabowi bronić całej granicy\.$/);
  const won = answer(roll(at('army_plan', {cabinet: 'member'}), 'foreign:army_plan:persuade', 0), 'persuade');
  assert.deepEqual([moved(won), won.F.war_plan], [{army: 2, cash: -2}, 'line']);
  assert.match(page(won), /Premier daje się przekonać\. Saperzy rozpoczynają prace nad Narwią, Wisłą i Sanem\.$/);
  const lost = answer(roll(at('army_plan', {cabinet: 'member'}), 'foreign:army_plan:persuade', 0.999), 'persuade');
  assert.deepEqual([moved(lost), lost.F.war_plan], [{cash: -2}, 'border']);
  assert.match(page(lost), /Rząd poleca sztabowi bronić całej granicy, a linii rzek nikt nie przygotowuje\.$/);
  const t = answer(at('army_plan', {cabinet: 'member', foreign: {army_orders: [{t: T(1936, 11), year: 1936, kind: 'tanks'}]}}), 'threat');
  assert.deepEqual([moved(t), t.F.war_plan], [{army: 5, premier: -3}, 'line']);
});

// ---- The card „Sprawy wojskowe” -------------------------------------------------------------------------------------------------------------------------------

const military = (c, option) => { c.Q.month_actions = 0; c.S.turn.pending = null; c.S.cooldowns = {}; PolishProjects.chooseOption(c.Q, 'military_policy', option); return tidy(String(c.Q.pl_gc_result)); };
const allowed = (c, option) => { c.Q.month_actions = 0; c.S.turn.pending = null; c.S.cooldowns = {}; return PolishProjects.optionStatus(c.Q, 'military_policy', option); };
const view = c => { PolishProjects.cardView(c.Q, 'military_policy'); return [c.Q.pl_gc_army_raise, c.Q.pl_gc_army_cut]; };
const move = (c, y, m) => { c.Q.time = T(y, m); c.Q.year = y; c.S.economy.budget = 5; c.start = snapshot(c); return c; };

test('2.34 „Sprawy wojskowe”, chapters I–II: a raise counts once a year and at most +6, a cut −3 once a year, both stay available', () => {
  for (const number of [1, 2]) {
    const c = at('army_money', {foreign: {army: 20}});
    c.S.chapter.number = number;
    move(c, 1923, 2);
    const plain = ['Oficerowie są zadowoleni i groźba zamachu maleje (−5), ale Lewica PPS protestuje (+5).', 'Budżet od razu zyskuje 2 jednostki. Oficerowie są oburzeni i groźba zamachu rośnie (+5).'];
    const full = ['Oficerowie są zadowoleni i groźba zamachu maleje (−5), a wojsko jest nieco lepiej przygotowane do wojny, ale Lewica PPS protestuje (+5).',
      'Budżet od razu zyskuje 2 jednostki. Oficerowie są oburzeni i groźba zamachu rośnie (+5), a wojsko jest gorzej przygotowane do wojny.'];
    assert.deepEqual(view(c), full);
    assert.match(military(c, 'raise_spending'), /^Wojsko dostaje więcej pieniędzy; .*Lewica PPS protestuje \(\+5\)\.$/, 'the result of chapters I–II is unchanged');
    assert.equal(c.F.army, 22);
    military(c, 'raise_spending');
    assert.equal(c.F.army, 22, 'once a year');
    assert.equal(allowed(c, 'raise_spending').available, true);
    military(c, 'cut_spending'); military(c, 'cut_spending');
    assert.equal(c.F.army, 19);
    assert.deepEqual(view(c), plain);
    for (const y of [1924, 1925, 1926]) { move(c, y, 2); military(c, 'raise_spending'); }
    assert.deepEqual([c.F.army, c.F.army_early, c.F.army_money, c.F.army_cuts], [23, 6, [], []], 'at most six points');
    assert.equal(view(move(c, 1927, 2))[0], plain[0]);
  }
});

test('2.34 „Sprawy wojskowe”, chapter III: once a year, without the relation of the army', () => {
  const c = at('army_money', {foreign: {army: 20}});
  c.S.chapter.number = 3;
  move(c, 1931, 2);
  assert.deepEqual(view(c), ['Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów: wojsko jest nieco lepiej przygotowane do wojny. Niezadowolenie Lewicy PPS wzrasta (+5).',
    'Budżet od razu zyskuje 2 jednostki, ale wojsko jest gorzej przygotowane do wojny.']);
  assert.equal(c.Q.pl_gc_army_late, 0);
  assert.equal(military(c, 'raise_spending'), 'Wojsko otrzymuje więcej pieniędzy na żołd, koszary i ćwiczenia rezerwistów; kosztuje to 2 jednostki budżetu.');
  assert.deepEqual([c.F.army, moved(c).left], [22, 5]);
  assert.equal(allowed(c, 'raise_spending').reason, 'W tym roku wojsko otrzymało już od nas dodatkowe pieniądze.');
  assert.equal(military(c, 'cut_spending'), 'Wojsko otrzymuje mniej pieniędzy; budżet od razu zyskuje 2 jednostki.');
  assert.equal(c.F.army, 19);
  assert.equal(allowed(c, 'cut_spending').reason, 'W tym roku wydatki na wojsko zostały już obcięte.');
  assert.deepEqual([c.F.army_money, c.F.army_cuts, c.F.army_early], [[], [], 0]);
  move(c, 1932, 1);
  assert.deepEqual(['raise_spending', 'cut_spending'].map(x => allowed(c, x).available), [true, true]);
});

test('2.34 „Sprawy wojskowe”, chapter IV: the page, the years of the relation, the calm of November 1938 and the factories', () => {
  const c = open(at('army_money', {foreign: {army: 20}}), 'polish_gov_military');
  assert.match(page(c), /Wojsko podlega ministrowi spraw wojskowych, ale o jego przygotowaniu do wojny decyduje generalny inspektor sił zbrojnych\. Oficerowie odnoszą się do naszej partii (życzliwie|nieufnie|niechętnie|wrogo)\./);
  assert.doesNotMatch(page(c), /Piłsudskiego/);
  assert.equal(sub(c, 'raise_spending'), 'Koszt: 2 jednostki budżetu i decyzja miesiąca. Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów: wojsko jest nieco lepiej przygotowane do wojny, a oficerowie odnoszą się do nas życzliwiej. Niezadowolenie Lewicy PPS wzrasta (+5).');
  assert.equal(sub(c, 'cut_spending'), 'Koszt: decyzja miesiąca. Budżet od razu zyskuje 2 jednostki, ale wojsko jest gorzej przygotowane do wojny, a oficerowie długo nam tego nie zapomną.');
  military(c, 'raise_spending'); military(c, 'cut_spending');
  assert.deepEqual([c.F.army, c.F.army_money, c.F.army_cuts], [19, [1936], [1936]]);
  assert.deepEqual([allowed(c, 'raise_spending').available, allowed(c, 'cut_spending').available], [false, false]);
  const only = 'Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów: wojsko jest nieco lepiej przygotowane do wojny.';
  assert.equal(view(at('army_money', {foreign: {army_money: [1936]}}))[0], only + ' Niezadowolenie Lewicy PPS wzrasta (+5).', 'after an order of the same year');
  assert.equal(view(at('army_money', {foreign: {army_raise_years: [1936]}}))[0], 'Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów, a oficerowie odnoszą się do nas życzliwiej. Niezadowolenie Lewicy PPS wzrasta (+5).');
  move(c, 1938, 11);
  c.F.army_money = [1935, 1936, 1937];
  assert.equal(view(c)[0], only);
  military(c, 'raise_spending');
  assert.deepEqual([moved(c), c.F.army_money], [{army: 2, budget: -2}, [1935, 1936, 1937, 1938]], 'no protest of the Left');
  for (const [start, word] of [[50, 'życzliwie'], [45, 'nieufnie'], [35, 'niechętnie'], [25, 'wrogo']]) {
    const s = at('army_money');
    s.F.army_goodwill = start - PolishSecurity.armyRelation(s.S);
    view(s);
    assert.deepEqual([PolishSecurity.armyRelation(s.S), s.Q.pl_gc_army_stance], [start, word]);
  }
  const f = at('army_money', {foreign: {army: 20}});
  PolishForeign.armySpending(f.Q, 'factories');
  assert.equal(f.F.army, 24);
  // The first paragraph of the earlier chapters stays.
  const early = at('army_money');
  early.S.chapter.number = 3;
  open(early, 'polish_gov_military');
  assert.match(page(early), /ale wielu oficerów słucha przede wszystkim Piłsudskiego\. Nastroje w wojsku: /);
});

// ---- The relation of the army, the other sources and the epilogue ------------------------------------------------------------------------------------------

test('2.34: the relation of the army with PPS — the extra money, the cuts and the goodwill of the cards', () => {
  const c = at('army_money'), base = PolishSecurity.armyRelation(c.S), rel = foreign => { Object.assign(c.F, {army_money: [], army_cuts: [], army_goodwill: 0}, foreign); return PolishSecurity.armyRelation(c.S) - base; };
  assert.deepEqual([[1936], [1936, 1937], [1936, 1937, 1938], [1935, 1936, 1937, 1938]].map(army_money => rel({army_money})), [3, 6, 9, 9]);
  assert.deepEqual([rel({army_cuts: [1936]}), rel({army_cuts: [1936, 1937]}), rel({army_goodwill: 5}), rel({army_goodwill: -5, army_money: [1936]})], [-6, -12, 5, -2]);
  for (const key of NEW) delete c.F[key];
  assert.equal(PolishSecurity.armyRelation(c.S), base);
  delete c.S.foreign;
  assert.equal(PolishSecurity.armyRelation(c.S), base);
});

test('2.34: the industrial district of our cabinet, the Government of National Defence and the start of a civil war', () => {
  for (const choice of ['public', 'private']) {
    const c = open(at('army_money', {when: [1936, 7]}), 'polish_event_c4_cop');
    assert.match(page(c), /strategicznymi gałęziami przemysłu\. Własne fabryki broni z dala od granic lepiej przygotują wojsko do wojny\.$/);
    choose(c, choice);
    assert.equal(c.F.army - c.start.army, 4);
  }
  const WORDS = 'Wspólny rząd sprawniej przygotuje wojsko do wojny.';
  const o = at('army_plan', {cabinet: 'right'});
  o.rel.zln = 90;
  PolishGovernment.syncRelations(o.Q);
  open(o, 'polish_event_c4_rod');
  assert.ok(sub(o, 'appeal').includes(WORDS), sub(o, 'appeal'));
  choose(o, 'appeal');
  assert.equal(o.F.army - o.start.army, 3);
  const refused = at('army_plan', {cabinet: 'right'});
  refused.rel.zln = 5;
  PolishGovernment.syncRelations(refused.Q);
  open(refused, 'polish_event_c4_rod');
  assert.ok(!sub(refused, 'appeal').includes(WORDS));
  choose(refused, 'appeal');
  assert.equal(refused.F.army, refused.start.army);
  for (const [choice, gain] of [['all', 3], ['democrats', 3], ['stay', 0]]) {
    const c = open(at('army_plan'), 'polish_event_c4_rod_ours'), option = options(c).find(x => x.startsWith(choice.slice(0, 3)));
    assert.equal(sub(c, option).endsWith(WORDS), gain > 0, choice);
    choose(c, option);
    assert.equal(c.F.army - c.start.army, gain, choice);
  }
  // A civil war: the czyn that was not crushed in its first days.
  for (const [crush, change] of [[0.999, -5], [0, 0]]) {
    const c = at('army_money', {cabinet: 'out', when: [1937, 6]}), S = c.S;
    Object.assign(S.militia, {stage: 2, strength: 600});
    Object.assign(S.unions.rail, {reach: 80, readiness: 50});
    S.unions.industry.readiness = 40;
    PolishRules.profileState(S).seeds.radicalism = 20;
    PolishRules.profileState(S).adopted.push({id: 'radicalism', t: c.Q.time - 12});
    S.strikes.records['strike-233'] = {id: 'strike-233', kind: 'own', spring_1936: 'wide', status: 'active', branches: ['rail'], participants: {rail: 0.5}, started_at: c.Q.time, offer: null, repression: null, response_phase: 1,
      response_answered: 0, awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
    S.unions.rail.strike = 'strike-233';
    S.actors.pps.strategy.ussr_stance = 'none';
    PolishSecurity.revolutionSettle(c.Q, c.Q.time);
    next(c);
    assert.equal(PolishSecurity.revolutionOfferDue(c.Q), true);
    roll(c, 'revolution:crush', crush);
    PolishSecurity.revolutionChoose(c.Q, 'alone');
    assert.equal(S.chapter_three.revolution.status, crush ? 'war' : 'ended');
    assert.equal(c.F.army - c.start.army, change);
  }
});

test('2.34, epilog: four levels of the readiness, the plan of the rivers and the workers’ battalions', () => {
  const X = PolishSecurity.SEPTEMBER, c = at('army_plan', {cabinet: 'out', when: [1939, 9]});
  const second = foreign => { Object.assign(c.F, {war_plan: null, battalions: false}, foreign); PolishSecurity.septemberView(c.Q); return c.Q.pl_epi_2; };
  assert.deepEqual([29, 30, 39, 40, 54, 55].map(army => second({army})), ['advance_weak', 'advance', 'advance', 'advance_ready', 'advance_ready', 'advance_firm'].map(key => X[key][1]));
  assert.match(X.advance_firm[1], /w trzecim tygodniu wojny\.$/);
  for (const army of [10, 45, 80]) assert.equal(second({army, war_plan: 'rivers'}), X.advance_rivers[1]);
  for (const war_plan of ['border', 'line']) assert.equal(second({army: 36, war_plan}), X.advance[1]);
  assert.equal(c.Q.pl_epi_4, X.warsaw[1]);
  second({battalions: true});
  assert.equal(c.Q.pl_epi_4, 'W Warszawie zostają żołnierze i mieszkańcy, a robotnicze bataliony, szkolone od zeszłego roku, od pierwszego dnia bronią miasta razem z wojskiem. Stolica się broni.');
  const o = at('army_plan', {when: [1939, 9]});
  PolishSecurity.septemberView(o.Q);
  assert.equal(o.Q.pl_epi_4, X.warsaw_ours[1]);
  o.F.battalions = true;
  PolishSecurity.septemberView(o.Q);
  assert.equal(o.Q.pl_epi_4, 'W stolicy zostają nasi ludzie: robotnicze bataliony, szkolone od zeszłego roku, od pierwszego dnia bronią miasta razem z wojskiem.');
});

// ---- The settlement, older saves, registration -----------------------------------------------------------------------------------------------------------------

const SIX = ['army_money_36', 'army_money_37', 'army_money_38', 'army_command', 'army_people', 'army_plan'];
test('2.34: a cabinet without PPS from June 1935 to August 1939 still ends at a readiness of 36, and the six events are closed', () => {
  for (const cabinet of ['out', 'right']) {
    const c = at('army_money', {cabinet, when: [1935, 6]});
    Object.assign(c.S.rng.rolls, {'foreign:concede:1939': 0.999, 'foreign:ally:1939': 0.999});
    for (let t = T(1935, 6); t <= T(1939, 8); t += 1) { c.Q.time = t; settle(c); }
    assert.equal(c.F.army, 36, cabinet);
    assert.deepEqual(SIX.map(id => [c.F.done[id].choice, c.F.done[id].t]), [['none', T(1936, 11)], ['none', T(1937, 11)], ['none', T(1938, 11)], ['none', T(1938, 1)], ['none', T(1938, 7)], ['none', T(1939, 3)]]);
    assert.deepEqual([c.F.war_plan, c.F.battalions, c.F.army_money], [null, false, []]);
  }
  // An unanswered card of ours closes at the end of its window and changes nothing.
  for (const id of ['army_command', 'army_people', 'army_plan']) {
    const c = at(id), army = c.F.army;
    c.F.done.spring_1939 = c.F.done.spring_1939 || {};
    settle(c);
    assert.equal(c.F.done[id], undefined, id);
    settle(next(c));
    assert.deepEqual([c.F.done[id], c.F.army], [{t: c.Q.time, choice: 'none'}, army], id);
  }
});

test('2.34: played month by month — PPS in opposition meets only „Uzbrojenie ludu”, and the line of the army stands on the page of December 1936', () => {
  const engine = dendry.restoreState(load(), 'pl'), Q = engine.state.qualities, met = [], pages = {}, log = console.log;
  const order = ['begin', 'aside', 'opposition', 'own', 'own_c4', 'reject', 'protest', 'refuse', 'condemn', 'run', 'restrain'];
  console.log = () => {};
  try {
    engine.goToScene('polish_chapter_four');
    for (let steps = 0; steps < 20000 && Q.S.chapter.status !== 'ended'; steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') {
        pages[Q.time] = tidy(engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()));
        continue;
      }
      if (/^polish_event_army_[a-z]+$/.test(sid)) met.push(H.ym(Q.time) + ' ' + sid);
      const list = (engine.getCurrentChoices() || []).map((x, i) => ({i, id: x.id || '', ok: x.canChoose !== false})).filter(x => x.ok);
      const best = order.map(p => list.find(x => x.id.endsWith('.' + p))).find(Boolean) || list.find(x => !/easy_discard|later/.test(x.id)) || list[0];
      engine.choose(best.i);
    }
  } finally { console.log = log; }
  assert.equal(Q.S.chapter.status, 'ended');
  assert.deepEqual(met, ['1938-06 polish_event_army_people']);
  assert.deepEqual(Object.keys(pages).filter(t => /Wojsko: Rząd rozpoczyna sześcioletni plan rozbudowy armii/.test(pages[t])).map(Number), [T(1936, 12)]);
  assert.deepEqual([Q.S.foreign.army, SIX.map(id => Q.S.foreign.done[id].choice)], [36, ['none', 'none', 'none', 'none', 'aside', 'none']]);
});

test('2.34: a save of an earlier release — the cards, the settlement, „Sprawy wojskowe” and the epilogue without the new fields', () => {
  const bare = c => { for (const key of NEW) delete c.F[key]; return c; };
  for (const id of Object.keys(WHEN)) {
    for (const choice of {army_money: ['air', 'tanks', 'none'], army_command: ['fronts', 'staffs', 'leave'], army_people: ['battalions', 'arm', 'none'], army_plan: ['border', 'line', 'rivers']}[id]) {
      const c = answer(bare(at(id)), choice);
      settle(c);
      assert.ok(Number.isFinite(c.F.army) && Number.isFinite(PolishSecurity.armyRelation(c.S)), id + '.' + choice);
      assert.deepEqual(PolishRules.validateState(c.S), []);
    }
  }
  const c = bare(at('army_money', {foreign: {army: 25}}));
  settle(c);
  open(c, 'polish_gov_military');
  military(c, 'raise_spending'); military(c, 'cut_spending');
  assert.deepEqual([c.F.army, c.F.army_money, c.F.army_cuts], [24, [1936], [1936]]);
  assert.equal(PolishForeign.armyNotice(bare(at('army_money')).Q), '');
  PolishSecurity.septemberView(bare(at('army_plan', {when: [1939, 9]})).Q);
  const none = at('army_money');
  delete none.S.foreign;
  open(none, 'polish_gov_military');
  military(none, 'raise_spending');
  assert.ok(Number.isFinite(none.S.foreign.army));
  assert.equal(none.S.foreign.done.army_money_36, undefined);
});

test('2.34: the registration of the events, the answers of the bots, and the pages in both languages without an empty insert', () => {
  const BOTS = {army_money: ['none'], army_command: ['leave'], army_people: ['propose', 'aside', 'none'], army_plan: ['border', 'leave']};
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  for (const id of Object.keys(WHEN)) {
    assert.ok(source.includes('polish_event_' + id + ': [' + BOTS[id].map(x => "'" + x + "'").join(', ') + ']'), id);
    const definition = PolishRules.EVENT_DEFINITIONS['polish_event_' + id];
    assert.deepEqual([definition.definition_id, definition.category], ['foreign.' + id, 6]);
    for (const cabinet of ALL) for (const lang of ['pl', 'en']) for (const left of [true, false]) {
      const c = at(id, {cabinet, lang, left});
      if (!due(c)) continue;
      show(c);
      const all = [page(c)].concat(options(c).map(x => title(c, x) + ' ' + sub(c, x)));
      all.forEach(noEmpty);
      for (const x of options(c)) assert.match(sub(c, x), lang === 'pl' ? /^(Koszt: \d|Rząd ma większość|Odkąd)/ : /^(Cost: \d|The cabinet has a majority|Since)/, id + '.' + x);
      if (lang === 'en') all.forEach(text => assert.doesNotMatch(text.replace(/Fundusz Obrony Narodowej|Milicja|Łódź|Poznań|Piłsudski/g, ''), /[ąćęłńóśźż]/, text));
      assert.ok(BOTS[id].some(x => options(c).includes(x)), id + ' ' + cabinet);
    }
  }
});

test('2.34: a cabinet still being formed in the first month of the window gets the card in the second one', () => {
  const pending = {kind: 'cabinet', phase: 'draft', mandatory: true};
  for (const [id, key, cabinet] of [['army_money', 'army_money_36', 'out'], ['army_command', 'army_command', 'out'], ['army_plan', 'army_plan', 'out']]) {
    // The old cabinet without us has fallen and the new one is not agreed yet: the settlement of the first month leaves the event open.
    const c = at(id, {cabinet});
    c.S.negotiation = Object.assign({}, pending);
    settle(c);
    assert.equal(c.F.done[key], undefined, id + ' stays open');
    assert.equal(c.F.army_note_t, null, id + ' no note');
    // The cabinet is formed under our premier before the second month: the card comes.
    const formed = at(id, {cabinet: 'pps', when: [WHEN[id][0], WHEN[id][1] + 1]});
    assert.equal(due(formed), true, id + ' comes in the second month');
    // Still not formed at the end of the window: the event closes without any change.
    next(c);
    settle(c);
    assert.deepEqual(c.F.done[key], {t: c.Q.time, choice: 'none'}, id + ' closes at the end of the window');
    assert.deepEqual([c.F.army_orders, c.F.army_money, c.F.army_command, c.F.war_plan, c.F.army_goodwill], [[], [], null, null, 0]);
  }
  // A cabinet without us that governs in the first month still closes the event at once, with the line of the month page in 1936.
  const out = at('army_money', {cabinet: 'out'});
  settle(out);
  assert.deepEqual(out.F.done.army_money_36, {t: out.Q.time, choice: 'none'});
  assert.equal(out.F.army_note_t, out.Q.time);
});
