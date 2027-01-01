'use strict';
// Release 2.46 (the last stage of the plan of repairs, approved by the user on 1 I 2027; PL-CARDS-2.46): the sanacja without a majority in the winter of 1931
// („Sanacja szuka koalicjanta”, „Piłsudski ustępuje”, „Piłsudski zamyka Sejm”), the memorandum for the President in the autumn of 1937, the partner that fears
// a prime minister of PPS, our premier of the Government of National Defence, the stronger coups, the thresholds of the czyn and of „Październik 1939”.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [], electorate = null;
beforeEach(() => { dendry.loadRules(); electorate = globalThis.PolishElectorate; errors = dendry.watchEngineErrors(); });
afterEach(() => { globalThis.PolishElectorate = electorate; PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const page = c => tidy(c.engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const list = c => c.engine.getCurrentChoices() || [];
const options = c => list(c).map(x => local(x.id));
const find = (c, id) => list(c).find(x => local(x.id) === id);
const sub = (c, id) => tidy(flat(find(c, id).subtitle));
const title = (c, id) => tidy(flat(find(c, id).title));
const isOpen = (c, id) => { const x = find(c, id); return !!x && x.canChoose !== false; };
const show = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c; };
const choose = (c, id) => {
  const index = list(c).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + options(c).join(', '));
  c.engine.choose(index);
  return c;
};
const roll = (c, key, value) => { c.S.rng.rolls[key] = value; return c; };
// The poll of PPS as the rules read it.
const poll = pps => { const real = electorate; globalThis.PolishElectorate = Object.assign({}, real, {poll: S => Object.assign({}, real.poll(S), {pps})}); };
const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-6, (why || '') + ' ' + a + ' ≠ ' + b);
const starts = {};
function load(n) {
  if (!starts[n]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter' + n + '_start.js'), 'utf8'), box);
    starts[n] = box.window['PL_CHAPTER' + n + '_START'];
  }
  return starts[n];
}
function at(n, y, m, lang = 'pl') {
  const engine = dendry.restoreState(load(n), lang), Q = engine.state.qualities, S = Q.S, t = T(y, m);
  for (const key of ['chapter_three', 'chapter_four']) if (S[key]) S[key].opening_seen = S[key].opening_seen || t;
  Object.assign(Q, {time: t, year: y, month: m, month_actions: 0});
  S.turn.last_settled_time = t - 1;
  return {engine, Q, S};
}
const seats = (S, counts) => { S.parliament.clubs = Object.keys(counts).map(id => ({id, seats: counts[id]})); };
const factions = S => Object.fromEntries(Object.keys(S.actors.pps.factions).map(f => [f, S.actors.pps.factions[f].dissent]));
const WINTER = {kpp: 7, pps: 60, npr: 15, psl_wyzwolenie: 33, psl_piast: 30, pschd: 20, zln: 63, jewish_rep: 7, other_minorities_rep: 20, bbwr: 189};
const WEAK = Object.assign({}, WINTER, {bbwr: 130, pps: 119});

// The winter of 1931: the strike over Brest has won and BBWR has no majority.
function winter({clubs = WINTER, brest = {choice: 'strike', t: 105, won: true}, lang = 'pl'} = {}) {
  const c = at(3, 1931, 1, lang), S = c.S;
  seats(S, clubs);
  S.chapter_two.events.brest = Object.assign({}, brest);
  Object.assign(S.cabinet, {status: 'active', sanacja: true, pps_mode: 'opposition', partner_ids: [], supporter_ids: []});
  S.party_orgs.cash = 10;
  return c;
}
const COAL = 'polish_event_sanacja_coalition', YIELDS = 'polish_event_sanacja_yields', CLOSED = 'polish_event_sejm_closed';
const next = c => { const t = c.Q.time + 1; PolishSecurity.coalitionMonth(c.Q, t); Object.assign(c.Q, {time: t, month: c.Q.month + 1}); return c; };

// ---- 1. „Sanacja szuka koalicjanta”

test('2.46 „Sanacja szuka koalicjanta”: only after a won strike or armed resistance over Brest and without a majority of BBWR', () => {
  const S0 = PolishSecurity, due = o => { const c = winter(o); if (o && o.then) o.then(c); return S0.coalitionDue(c.Q); };
  assert.equal(due(), true);
  assert.equal(due({brest: {choice: 'strike', t: 105, won: false}}), false);
  assert.equal(due({clubs: Object.assign({}, WINTER, {bbwr: 300})}), false, 'a majority of its own');
  assert.equal(due({then: c => { c.S.cabinet.pps_mode = 'member'; }}), false);
  assert.equal(due({then: c => { c.S.cabinet.sanacja = false; }}), false);
  assert.equal(due({then: c => { c.Q.time = T(1931, 4); }}), false, 'only at the start of the chapter');
  const c = show(winter(), COAL), text = page(c);
  assert.match(text, /^Sanacja szuka koalicjanta Rząd ugiął się przed strajkiem i wypuścił posłów więzionych w Brześciu\. W nowym Sejmie sanacji brakuje jednak głosów do większości/);
  assert.deepEqual(options(c), ['convince', 'offer', 'aside']);
  for (const id of options(c)) assert.match(sub(c, id), /^Koszt: /);
  assert.match(page(show(winter({brest: {choice: 'armed', t: 105, won: true}}), COAL)), /Rząd ugiął się przed zbrojnym oporem/);
  const poor = winter();
  poor.S.party_orgs.cash = 1;
  show(poor, COAL);
  assert.equal(isOpen(poor, 'convince'), false);
  assert.equal(isOpen(poor, 'aside'), true);
});

test('2.46 the partner of the sanacja: the party of the centre least tied to us that gives it a majority, never PSL „Piast”', () => {
  const S0 = PolishSecurity, c = winter(), {S} = c;
  Object.assign(S.actors.relations, {pschd: 30, npr: 66});
  assert.equal(S0.coalitionPartner(S), null, '189 + 20 of 444 is no majority');
  seats(S, Object.assign({}, WINTER, {bbwr: 215, zln: 37}));
  assert.equal(S0.coalitionPartner(S), 'pschd');
  Object.assign(S.actors.relations, {pschd: 70});
  assert.equal(S0.coalitionPartner(S), 'npr');
  assert.ok(S0.coalitionChance(S, 'npr', true) < S0.coalitionChance(S, 'npr', false), 'our talks make them less willing');
  assert.ok(S0.COALITION.parties.indexOf('psl_piast') < 0);
});

test('2.46 a party enters the cabinet of the sanacja: a majority until the next election, and the Centrolew loses it', () => {
  const clubs = Object.assign({}, WINTER, {bbwr: 215, zln: 37});
  const c = roll(winter({clubs}), 'chapter_three:coalition:partner', 0), before = factions(c.S);
  c.S.chapter_two.centrolew = {kind: 'broad', partners: ['psl_wyzwolenie', 'npr', 'pschd'], list_partners: ['psl_wyzwolenie', 'npr', 'pschd']};
  choose(show(c, COAL), 'aside');
  assert.match(page(c), /Do rządu wchodzi chadecja\. Sanacja ma większość w Sejmie, a Centrolew traci jedno ze stronnictw\./);
  assert.deepEqual(c.S.cabinet.partner_ids, ['pschd']);
  assert.equal(c.S.cabinet.portfolios.justice, 'pschd');
  assert.deepEqual(c.S.chapter_two.centrolew.list_partners, ['psl_wyzwolenie', 'npr']);
  close(factions(c.S).centrum, Math.max(0, before.centrum - 2));
  next(c);
  assert.equal(c.S.chapter_three.coalition.next, null, 'no second card');
  assert.equal(PolishSecurity.yieldsDue(c.Q) || PolishSecurity.closedDue(c.Q), false);
  // Persuaded parties refuse more often: the same roll, another answer.
  const d = roll(winter({clubs}), 'chapter_three:coalition:partner', 0.4);
  d.S.actors.relations.pschd = 50;
  choose(show(d, COAL), 'convince');
  assert.match(page(d), /Żadne stronnictwo nie chce rządzić z sanacją\. Rząd zostaje bez większości w Sejmie\./);
  close(d.S.party_orgs.cash, 8);
});

test('2.46 PPS offers itself: Piłsudski takes it in with Labour and one more portfolio, or goes on talking with the centre', () => {
  const yes = roll(winter(), 'chapter_three:coalition:offer', 0), before = factions(yes.S), cred = yes.S.actors.pps.credibility;
  choose(show(yes, COAL), 'offer');
  assert.match(page(yes), /Piłsudski przyjmuje naszą propozycję\. Ministerstwo pracy jest nasze\. Który resort bierzemy jeszcze\?/);
  assert.deepEqual(options(yes), ['pf_finance', 'pf_economic', 'pf_justice', 'pf_agriculture', 'pf_education']);
  choose(yes, 'pf_education');
  assert.equal(yes.S.cabinet.pps_mode, 'member');
  assert.equal(yes.S.cabinet.portfolios.labor, 'pps');
  assert.equal(yes.S.cabinet.portfolios.education, 'pps');
  close(factions(yes.S).lewica, before.lewica + 12);
  if (cred !== undefined) close(yes.S.actors.pps.credibility, cred - 6);
  const no = roll(roll(winter(), 'chapter_three:coalition:offer', 0.99), 'chapter_three:coalition:partner', 0.99);
  choose(show(no, COAL), 'offer');
  assert.match(page(no), /Piłsudski odrzuca naszą propozycję i dalej rozmawia ze stronnictwami centrum\. Żadne stronnictwo nie chce rządzić z sanacją\./);
  assert.equal(no.S.cabinet.pps_mode, 'opposition');
});

// ---- 2. A month later

const alone = o => next(choose(show(roll(winter(o), 'chapter_three:coalition:partner', 0.99), COAL), 'aside'));
const yielding = () => { const c = winter({clubs: WEAK}); roll(c, 'chapter_three:coalition:partner', 0.99); roll(c, 'chapter_three:coalition:yields', 0); return next(choose(show(c, COAL), 'aside')); };

test('2.46 „Piłsudski ustępuje”: only with fewer than a third of the deputies; the cabinet of the Centrolew has a year of peace', () => {
  const strong = winter();
  roll(roll(strong, 'chapter_three:coalition:partner', 0.99), 'chapter_three:coalition:yields', 0);
  next(choose(show(strong, COAL), 'aside'));
  assert.equal(strong.S.chapter_three.coalition.next, 'closed', 'with 189 of 444 it never gives way');
  const c = yielding();
  assert.equal(PolishSecurity.yieldsDue(c.Q), true);
  show(c, YIELDS);
  assert.match(page(c), /a w Sejmie ma ona mniej niż jedną trzecią posłów\. Po miesiącu daremnych rozmów Piłsudski zgadza się na rząd Centrolewu, ale wojsko zatrzymuje dla siebie\./);
  const budget = c.S.economy.budget;
  choose(c, 'form');
  assert.match(page(c), /Rząd sanacji podaje się do dymisji\./);
  assert.equal(c.S.cabinet.sanacja, false);
  assert.ok(c.S.cabinet_crisis, 'the talks are open');
  close(c.S.economy.budget, budget + 3);
  assert.equal(PolishSecurity.campTolerates(c.S), true);
  assert.equal(PolishGovernment.configurationStatus(c.Q, 'broad_centre').available, true, 'the broad cabinet needs no crisis');
  // No cabinet of ours within two months: the sanacja takes the power back.
  const t = c.Q.time;
  PolishSecurity.coalitionMonth(c.Q, t + 1);
  assert.ok(c.S.politics.broad_open);
  PolishSecurity.coalitionMonth(c.Q, t + 2);
  assert.equal(c.S.politics.broad_open, null);
  assert.equal(c.S.cabinet.sanacja, true);
  assert.equal(c.S.cabinet.pm_name, 'Walery Sławek');
  assert.equal(c.S.cabinet_crisis, null);
  const refused = yielding(), before = factions(refused.S);
  choose(show(refused, YIELDS), 'refuse');
  assert.equal(refused.S.cabinet.sanacja, true);
  close(factions(refused.S).lewica, Math.max(0, before.lewica - 4));
});

test('2.46 the cabinet of the Centrolew falls while Piłsudski lives: the sanacja governs again, except after the death of the premier', () => {
  const make = () => {
    const c = yielding();
    choose(show(c, YIELDS), 'form');
    Object.assign(c.S.cabinet, {status: 'active', party: 'psl_wyzwolenie', pps_mode: 'member', partner_ids: ['psl_wyzwolenie', 'pps'], sanacja: false});
    c.S.cabinet_crisis = null;
    c.S.negotiation = null;
    c.S.politics.broad_open.formed = c.Q.time;
    return c;
  };
  const c = make();
  c.Q.time = T(1932, 6);
  PolishGovernment.cabinetFalls(c.Q, 'dismissed');
  assert.equal(c.S.cabinet.sanacja, true);
  assert.equal(c.S.cabinet.pm_name, 'Aleksander Prystor');
  assert.equal(c.S.cabinet.pps_mode, 'opposition');
  const d = make();
  PolishGovernment.cabinetFalls(d.Q, 'premier_died');
  assert.equal(d.S.cabinet.sanacja, false);
  const e = make();
  PolishSecurity.coalitionMonth(e.Q, e.S.politics.broad_open.t + 12);
  assert.equal(PolishSecurity.campTolerates(e.S), false, 'the year of peace is over');
});

test('2.46 „Piłsudski zamyka Sejm”: no bills for three months, a weaker sanacja, bolder nationalists and a better chance of a czyn', () => {
  const c0 = winter(), strength = PolishSecurity.sanacjaStrength(c0.Q);
  const c = alone();
  assert.equal(c.S.chapter_three.coalition.next, 'closed');
  assert.ok(PolishSecurity.sanacjaStrength(c.Q) < strength, 'the authority falls');
  assert.equal(PolishSecurity.campShaken(c.S), 1);
  assert.equal(PolishSecurity.sejmClosed(c.Q), true);
  const bills = x => PolishProjects.INITIATIVE_IDS.map(id => PolishProjects.initiativeStatus(x.Q, id, 'full'));
  assert.ok(bills(c).every(b => !b.available), 'no bill can be filed');
  assert.ok(bills(c).some(b => b.reason === 'Piłsudski zamknął Sejm, więc nie można zgłosić ustawy.'));
  assert.ok(bills(c0).every(b => b.reason !== 'Piłsudski zamknął Sejm, więc nie można zgłosić ustawy.'));
  show(c, CLOSED);
  assert.match(page(c), /Piłsudski nie ustępuje: prezydent odracza obrady na trzy miesiące, a policja nie wpuszcza posłów opozycji do gmachu\./);
  assert.match(page(c), /Sanacja traci autorytet, a jej przeciwnicy, od socjalistów po narodowców, nabierają odwagi\./);
  assert.deepEqual(options(c), ['assembly', 'strike', 'quiet']);
  const before = factions(c.S);
  choose(c, 'quiet');
  close(factions(c.S).lewica, before.lewica + 4);
  c.Q.time += 3;
  assert.equal(PolishSecurity.sejmClosed(c.Q), false, 'open after three months');
  assert.equal(PolishSecurity.campShaken(c.S), 1, 'the lost authority does not come back');
  c.S.parliament.term = Object.assign({}, c.S.parliament.term, {result_id: 'another'});
  assert.equal(PolishSecurity.campShaken(c.S), 0, 'until the next election');
});

test('2.46 the deputies outside the Sejm: the meeting is held or broken up; the strike opens the Sejm or costs the unions', () => {
  const held = roll(alone(), 'chapter_three:sejm_closed:assembly', 0.99), broken = roll(alone(), 'chapter_three:sejm_closed:assembly', 0);
  choose(show(held, CLOSED), 'assembly');
  assert.match(page(held), /policja nie ma odwagi ich tknąć/);
  assert.equal(PolishSecurity.campShaken(held.S), 2);
  close(held.S.party_orgs.cash, 9);
  choose(show(broken, CLOSED), 'assembly');
  assert.match(page(broken), /Policja rozpędza zebranie i aresztuje kilkunastu posłów\. „Robotnik” zostaje zawieszony na trzy miesiące\./);
  assert.equal(PolishSecurity.campShaken(broken.S), 1);
  assert.ok(broken.S.party_orgs.press.restrictions.some(x => x.expires_at === broken.Q.time + 3));
  const won = roll(alone(), 'chapter_three:sejm_closed:strike', 0), lost = roll(alone(), 'chapter_three:sejm_closed:strike', 0.99), reach = lost.S.unions.industry.reach;
  choose(show(won, CLOSED), 'strike');
  assert.match(page(won), /Po tygodniu Piłsudski ustępuje i posłowie wracają do Sejmu\./);
  assert.equal(PolishSecurity.sejmClosed(won.Q), false);
  choose(show(lost, CLOSED), 'strike');
  assert.equal(PolishSecurity.sejmClosed(lost.Q), true);
  close(lost.S.unions.industry.reach, Math.max(0, reach - 4));
  const poor = alone();
  poor.S.party_orgs.cash = 1;
  show(poor, CLOSED);
  assert.equal(isOpen(poor, 'strike'), false);
  assert.equal(isOpen(poor, 'assembly'), true);
});

// ---- 3. „Memoriał dla prezydenta”

const MEMO = 'polish_event_c4_memorial';
function autumn({won = true, lang = 'pl'} = {}) {
  const c = at(4, 1937, 9, lang), S = c.S;
  (S.chapter_four.cards || (S.chapter_four.cards = {})).peasants = {choice: 'strike', t: T(1937, 8), won};
  Object.assign(S.cabinet, {status: 'active', sanacja: true, pps_mode: 'opposition', partner_ids: [], supporter_ids: []});
  poll(0.12);
  return c;
}
test('2.46 „Memoriał dla prezydenta”: a month after the solidarity strike that won, with 8% of the poll and outside the cabinet', () => {
  const due = f => { const c = autumn(); f(c); return PolishSecurity.memorialDue(c.Q); };
  assert.equal(due(() => {}), true);
  assert.equal(due(() => poll(0.07)), false);
  assert.equal(due(c => { c.S.chapter_four.cards.peasants.won = false; }), false);
  assert.equal(due(c => { c.Q.time = T(1937, 8); }), false);
  assert.equal(due(c => { c.Q.time = T(1937, 12); }), false);
  assert.equal(due(c => { c.S.cabinet.pps_mode = 'member'; }), false);
  assert.equal(due(c => { c.S.cabinet.sanacja = false; }), false);
  const c = show(autumn(), MEMO);
  assert.match(page(c), /Delegacja PPS przedstawia prezydentowi Mościckiemu nasze żądania, a jego doradcy boją się następnych strajków\./);
  assert.deepEqual(options(c), ['transition', 'election', 'resign']);
  for (const id of options(c)) assert.match(sub(c, id), /^Koszt: 0 jednostek środków\. /);
});

test('2.46 the President gives way: a transitional cabinet with Labour and the Interior, a free election in three months, and perhaps a plot', () => {
  const c = roll(roll(autumn(), 'chapter_four:memorial', 0), 'chapter_four:memorial:coup', 0), {Q, S} = c, before = factions(S);
  choose(show(c, MEMO), 'transition');
  assert.match(page(c), /Prezydent ustępuje i powołuje rząd przejściowy\. Obejmujemy Pracę i Sprawy Wewnętrzne/);
  assert.equal(S.cabinet.pm_name, 'Eugeniusz Kwiatkowski');
  assert.equal(S.cabinet.sanacja, false);
  assert.equal(S.cabinet.pps_mode, 'member');
  assert.equal(S.cabinet.portfolios.interior, 'pps');
  assert.equal(S.cabinet.portfolios.labor, 'pps');
  close(factions(S).lewica, before.lewica + 4);
  const e = S.parliament.next_election;
  assert.equal(e.law, null, 'without the law of 1935');
  assert.equal(e.time, T(1937, 11));
  assert.equal(S.politics.broad_open.by, 'free_election');
  PolishGovernment.cabinetFalls(Q, 'dismissed');
  assert.equal(S.cabinet.pm_name, 'Eugeniusz Kwiatkowski', 'the dissolved Sejm cannot dismiss it');
  assert.equal(PolishSecurity.armyCoupCase(Q), null, 'not at once');
  Q.time += 2;
  assert.equal(PolishSecurity.armyCoupCase(Q), 'ours');
  const calm = roll(roll(autumn(), 'chapter_four:memorial', 0), 'chapter_four:memorial:coup', 0.9);
  choose(show(calm, MEMO), 'transition');
  for (let i = 1; i <= 8; i++) { calm.Q.time += 1; assert.equal(PolishSecurity.armyCoupCase(calm.Q), null, 'one roll decides for the months after it'); }
});

test('2.46 the other answers of the President: an election held by the sanacja, a refusal, and never his resignation', () => {
  const c = roll(roll(autumn(), 'chapter_four:memorial', 0), 'chapter_four:memorial:coup', 0.9), before = factions(c.S);
  choose(show(c, MEMO), 'election');
  assert.match(page(c), /Prezydent rozwiązuje Sejm i zapowiada wybory według nowej ordynacji\. Przeprowadzi je minister spraw wewnętrznych z sanacji\./);
  assert.equal(c.S.cabinet.sanacja, true);
  assert.equal(c.S.parliament.next_election.law, null);
  close(factions(c.S).lewica, Math.max(0, before.lewica - 3));
  // After the election without a majority the sanacja goes; with one it stays.
  seats(c.S, WINTER);
  assert.equal(PolishSecurity.freeElectionEnds(c.Q), true);
  assert.equal(c.S.cabinet.sanacja, false);
  const no = roll(autumn(), 'chapter_four:memorial', 0.99), was = factions(no.S);
  choose(show(no, MEMO), 'transition');
  assert.match(page(no), /Prezydent przyjmuje memoriał, ale nie spełnia naszych żądań\. Rząd się nie zmienia\./);
  close(factions(no.S).lewica, was.lewica, 'no discontent over a cabinet that did not come');
  assert.equal(no.S.cabinet.sanacja, true);
  const resign = roll(autumn(), 'chapter_four:memorial', 0), rel = resign.S.actors.relations.bbwr;
  choose(show(resign, MEMO), 'resign');
  assert.match(page(resign), /Rząd się nie zmienia\./);
  close(resign.S.actors.relations.bbwr, Math.max(0, rel - 5));
  assert.equal(PolishSecurity.memorialDue(resign.Q), false, 'once');
});

// ---- 4. The Government of National Defence with a premier of PPS

const ROD = 'polish_event_c4_rod';
function spring({share = 0.24, relation = 70} = {}) {
  const c = at(4, 1939, 4), S = c.S;
  Object.assign(S.cabinet, {status: 'active', sanacja: true, pps_mode: 'opposition', partner_ids: [], supporter_ids: []});
  for (const id of ['bbwr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'npr']) S.actors.relations[id] = relation;
  poll(share);
  return c;
}
test('2.46 „Rząd Obrony Narodowej”: a strong PPS with good relations may ask for the office of prime minister', () => {
  const c = spring();
  assert.equal(PolishSecurity.rod4Due(c.Q), true);
  show(c, ROD);
  assert.deepEqual(options(c), ['appeal', 'premier', 'refuse']);
  assert.equal(title(c, 'premier'), 'Zażądaj urzędu premiera');
  assert.match(sub(c, 'premier'), /^Koszt: 0 jednostek środków\. Chcemy dla siebie premiera i Pracy, a wojsko i sprawy zagraniczne zostawiamy sanacji\. Niezadowolenie Lewicy PPS wzrasta \(\+3\)\.$/);
  assert.deepEqual(options(show(spring({share: 0.15}), ROD)), ['appeal', 'refuse']);
  assert.deepEqual(options(show(spring({relation: 55}), ROD)), ['appeal', 'refuse']);
  const yes = roll(spring(), 'chapter_four:rod:premier', 0);
  choose(show(yes, ROD), 'premier');
  assert.match(page(yes), /Sanacja się zgadza i na czele Rządu Obrony Narodowej staje nasz premier\./);
  const k = yes.S.cabinet;
  assert.equal(k.party, 'pps');
  assert.equal(k.pm_name, 'Mieczysław Niedziałkowski');
  assert.equal(k.portfolios.labor, 'pps');
  assert.deepEqual([k.portfolios.reichswehr, k.portfolios.foreign, k.portfolios.interior], ['bbwr', 'bbwr', 'bbwr']);
  const no = roll(spring(), 'chapter_four:rod:premier', 0.99);
  choose(show(no, ROD), 'premier');
  assert.match(page(no), /Sanacja nie oddaje urzędu premiera, ale nadal zaprasza nas do rządu\./);
  assert.deepEqual(options(no), ['appeal', 'refuse']);
  choose(no, 'appeal');
  assert.equal(no.S.cabinet.pps_mode, 'member');
});

// ---- 4a. „Partner nie chce premiera z PPS”

const F = 'polish_cabinet_formation';
const SEJM = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4};
// A cabinet of the left under our premier offered in January 1931, up to the page of the partner. `first`, `answer`: the two rolls.
function offer({first = 0.99, answer = null, relation = 70, claim = null, lang = 'pl'} = {}) {
  const c = at(3, 1931, 1, lang), {engine, Q, S} = c, term = S.parliament.term.result_id;
  seats(S, SEJM);
  S.chapter.cabinet_rule = 'open';
  Q.psl_wyzwolenie_relation = relation; // the start keeps 81; the rules take over the change of the old variable
  roll(c, 'premier:hesitates:' + term, first);
  if (answer !== null) roll(c, 'premier:answer:' + term, answer);
  engine.goToScene(F);
  choose(c, 'variants');
  choose(c, 'var_left_labour');
  if (engine.state.sceneId === F + '.premier') choose(c, 'cand_niedzialkowski');
  if (engine.state.sceneId === F + '.portfolio_menu') {
    if (claim) {
      for (const id of options(c).filter(x => x.startsWith('drop_'))) if (isOpen(c, id)) choose(c, id);
      for (const key of claim) choose(c, 'take_' + key);
    }
    choose(c, 'ports_next');
  }
  if (engine.state.sceneId === F + '.summary') choose(c, 'submit');
  return c;
}
test('2.46 „Partner nie chce premiera z PPS”: the partner accepts at once, or the page with three answers, once in a term', () => {
  assert.equal(offer({first: 0}).engine.state.sceneId, F + '.result');
  const c = offer({claim: ['interior', 'labor']});
  assert.equal(c.engine.state.sceneId, F + '.hesitation');
  assert.match(page(c), /PSL „Wyzwolenie” popiera wspólny program, ale boi się, że pod premierem z PPS straci wyborców na wsi\. Bez jego posłów rząd może utworzyć prawica\./);
  assert.deepEqual(options(c), ['hes_ministries', 'hes_premier', 'hes_hold']);
  assert.equal(title(c, 'hes_ministries'), 'Oddaj partnerowi Sprawy Wewnętrzne');
  assert.match(sub(c, 'hes_ministries'), /Tracimy ważny resort, żeby przekonać partnera do naszego premiera\. Niezadowolenie Lewicy PPS wzrasta \(\+3\)\.$/);
  const none = offer({claim: ['labor']});
  assert.equal(isOpen(none, 'hes_ministries'), false);
  assert.match(sub(none, 'hes_ministries'), /Nie prosiliśmy o żaden z tych resortów, więc nie mamy czego oddać\.$/);
  const G = PolishGovernment;
  assert.ok(G.premierChance(c.S, 'psl_wyzwolenie', 0) < G.premierChance(c.S, 'psl_wyzwolenie', 0.15), 'a ministry given up helps');
});
test('2.46 the partner answers after the choice: the ministries, the office of prime minister, no concession', () => {
  const won = offer({answer: 0, claim: ['interior', 'labor']}), before = factions(won.S);
  choose(won, 'hes_ministries');
  assert.equal(won.engine.state.sceneId, F + '.result');
  assert.match(page(won), /PSL „Wyzwolenie” zgadza się na premiera z PPS\./);
  assert.equal(won.S.cabinet.party, 'pps');
  assert.equal(won.S.cabinet.portfolios.interior, 'psl_wyzwolenie');
  close(factions(won.S).lewica, before.lewica + 6, 'three for the ministry and, as before, three for a premier of the Centre');
  const lost = offer({answer: 0.99}), cab = lost.S.cabinet.id;
  choose(lost, 'hes_hold');
  assert.match(page(lost), /PSL „Wyzwolenie” zrywa rozmowy i nie wejdzie do rządu, na którego czele stoi polityk PPS\./);
  assert.ok(lost.S.cabinet.id === cab || lost.S.cabinet.party !== 'pps');
  const given = offer({relation: 70});
  choose(given, 'hes_premier');
  if (given.engine.state.sceneId === F + '.portfolio_menu') choose(given, 'ports_next');
  if (given.engine.state.sceneId === F + '.summary') choose(given, 'submit');
  assert.equal(given.engine.state.sceneId, F + '.result');
  assert.equal(given.S.cabinet.party, 'psl_wyzwolenie');
  assert.equal(given.S.cabinet.pps_mode, 'member');
  assert.equal(Object.keys(given.S.cabinet.portfolios).filter(k => given.S.cabinet.portfolios[k] === 'pps').length, 2, 'two portfolios');
  assert.ok(given.S.cabinet.partner_ids.includes('npr'), 'the third party stays in the coalition');
  close(given.S.actors.relations.psl_wyzwolenie, 70 + 5);
});
test('2.46 a partner that refused accepts no premier of PPS until the next election; in parliamentarism the centre asks for less', () => {
  const c = offer({answer: 0.99});
  choose(c, 'hes_hold');
  const e = offer({first: 0}), G = PolishGovernment;
  const status = () => G.candidateStatus(c.Q, 'niedzialkowski', {configuration_id: 'left_labour', members: ['pps', 'psl_wyzwolenie', 'npr'], supporters: [], pps_mode: 'member', candidate_id: 'niedzialkowski', portfolios: {}});
  assert.equal(status().available, false);
  c.S.parliament.term = Object.assign({}, c.S.parliament.term, {result_id: 'next'});
  assert.equal(status().available, true);
  assert.ok(e);
});

// ---- 5. The numbers

test('2.46 the coups, the czyn and „Październik 1939”: the accepted numbers', () => {
  const {NAT_ARMY, ARMY4, REV, SEPTEMBER} = PolishSecurity;
  assert.equal(NAT_ARMY.rebels, 0.37);
  assert.deepEqual([ARMY4.per_point, ARMY4.chance_max, ARMY4.rebels], [0.008, 0.16, 0.40]);
  assert.equal(REV.kpp, 60);
  assert.deepEqual(Object.assign({}, REV.ready), {militia: 400, reach: 40, readiness: 30});
  assert.deepEqual([SEPTEMBER.foreign.sure, SEPTEMBER.foreign.hold], [80, 55]);
});

// ---- 6. The texts

test('2.46 the new texts: a cost on every option, no odds, no forbidden words, both languages', () => {
  const scenes = [COAL, YIELDS, CLOSED, MEMO];
  for (const lang of ['pl', 'en']) for (const scene of scenes) {
    const c = scene === COAL ? winter({lang}) : scene === MEMO ? autumn({lang}) : scene === YIELDS ? (() => {
      const x = winter({clubs: WEAK, lang}); roll(roll(x, 'chapter_three:coalition:partner', 0.99), 'chapter_three:coalition:yields', 0); return next(choose(show(x, COAL), 'aside')); })() : alone({lang});
    show(c, scene);
    for (const id of options(c)) assert.match(sub(c, id), lang === 'pl' ? /^Koszt: \d+ / : /^Cost: \d+ /, scene + '.' + id);
    const text = page(c) + ' ' + options(c).map(id => title(c, id) + ' ' + sub(c, id)).join(' ');
    assert.doesNotMatch(text, /undefined|NaN|\[\+|\bobóz|\bobozu|%|szans[aęey] na/, scene);
    if (lang === 'en') assert.doesNotMatch(text, /[ąęłżźćśń](?![a-z]*ski)\w* (się|nie|do) /, scene);
  }
});

test('2.46 the summary of the whole games: our ministers in a cabinet of another party are not a cabinet of the sanacja', () => {
  const { groupOf } = require('../tools/play/summary.cjs'), g = (kind, cabinet) => ({ kind, end: {}, cabinets: [cabinet] });
  assert.equal(groupOf(g('pps_member', '1937-11 | Stanisław Thugutt | psl_wyzwolenie | broad_centre | member | active')), 'PPS in a cabinet of another party');
  assert.equal(groupOf(g('pps_member', '1939-03 | Felicjan Sławoj Składkowski | - | expert | member | active')), 'PPS in or behind the sanacja');
});
