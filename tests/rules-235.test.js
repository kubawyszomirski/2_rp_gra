'use strict';

// Z — 2.35 (stage 8 of foreign policy, alternate history): the alliance with the Soviet Union. The pact of mutual assistance on the card of the communists and on
// „Sprawy zagraniczne”, its denunciation by a later cabinet, the proposal of the Comintern, the air force, the garrisons, the coup of the supporters of the
// Soviet Union, the end of the game after it and the epilogues (the coup, „Lato 1941”, Soviet Poland, the usual September).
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
const show = c => { c.engine.goToScene('status'); c.engine.goToScene('polish_event_' + c.id); return c; };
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
const SEATS = {bbwr: 40, pps: 160, psl_wyzwolenie: 40, psl_piast: 40, npr: 30, pschd: 20, zln: 80, jewish_rep: 8, other_minorities_rep: 12, kpp: 14};
const KINDS = {
  pps: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr']},
  wide: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr', 'pschd', 'other_minorities_rep']},
  alone: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'npr']},
  kpp: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_wyzwolenie', 'kpp']},
  backed_by_kpp: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'npr'], supporters: ['kpp', 'psl_piast']},
  kpp_leads: {party: 'kpp', pm: 'kpp_premier', mode: 'member', partners: ['kpp', 'pps']},
  member: {party: 'psl_piast', pm: 'witos', mode: 'member', partners: ['psl_piast', 'psl_wyzwolenie', 'pps', 'npr']},
  member_kpp: {party: 'psl_wyzwolenie', pm: 'thugutt', mode: 'member', partners: ['psl_wyzwolenie', 'pps'], supporters: ['kpp']},
  right: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast', 'zln', 'pschd']},
  sanacja: {party: null, pm: 'slawek', partners: [], sanacja: true},
};
function game(id, {cabinet = 'pps', lang = 'pl', foreign = {}, when = [1939, 2], formed = [1937, 1]} = {}) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S, K = KINDS[cabinet];
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  S.chapter_four.opening_seen = Q.time;
  S.chapter_three.right_precedents = [];
  S.chapter_three.peasants = null;
  S.chapter_four.labour_party = null;
  Q.time = T(when[0], when[1]);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  Object.assign(S.cabinet, {status: 'active', party: K.party, pm: K.pm, pms_name: null, pps_mode: K.mode || 'opposition', partner_ids: K.partners.slice(), supporter_ids: (K.supporters || []).slice(),
    sanacja: !!K.sanacja, imposed: K.imposed || null, agreement_ids: [], pps_threat_discounted: false, dismissal_motion: null, majority: true, kpp_refused: 0, portfolios: Object.assign({}, S.cabinet.portfolios, {interior: 'expert'}), formed_at: T(formed[0], formed[1])});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50, jewish_rep: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  S.actors.pps.credibility = 50;
  S.politics.violence = 15;
  PolishPolitics.rightState(S).mobilisation = 20;
  S.actors.pps.strategy = Object.assign({}, S.actors.pps.strategy, {ussr_stance: null});
  delete S.actors.lsi;
  PolishSecurity.lsiState(S);
  for (const id of ['rail', 'industry']) Object.assign(S.unions[id], {reach: 40, readiness: 30});
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), {west: 45, army: 36, moscow: 2}, foreign);
  delete S.foreign.done[id];
  // Z — 2.36: the card on the passage of the Red Army comes before the last days of peace; here it has been answered (rules-236).
  if (id === 'last_days') S.foreign.done.passage = {t: Q.time, choice: 'refuse'};
  const c = {engine, Q, S, F: S.foreign, id};
  c.start = snapshot(c);
  return c;
}
function snapshot(c) {
  const S = c.S, f = S.actors.pps.factions, r = S.actors.relations;
  return {west: c.F.west, army: c.F.army, moscow: c.F.moscow, relation: c.F.army_moscow || 0, right: PolishPolitics.rightState(S).mobilisation, cash: S.party_orgs.cash, budget: S.economy.budget,
    lsi: PolishSecurity.lsiRelation(S), lewica: f.lewica.dissent, centrum: f.centrum.dissent, kpp: r.kpp, zln: r.zln, pschd: r.pschd, bbwr: r.bbwr};
}
// What changed since the start, without the zeros.
const changes = c => { const now = snapshot(c), out = {}; for (const k of Object.keys(now)) { const d = Math.round((now[k] - c.start[k]) * 100) / 100; if (d) out[k] = d; } return out; };
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls['foreign:' + key] = value; return c; };
const lone = (c, id) => { c.S.actors.pps.factions[id].spent = true; return c; };
const title = (c, id) => tidy(flat(find(c, id).title));
const why = (c, id) => { const x = find(c, id); assert.equal(x.canChoose, false, id); return tidy(flat(x.subtitle)); };
const notes = c => c.F.notes_t === c.Q.time ? c.F.notes : [];
const earned = (c, id) => PolishTopbar.ACHIEVEMENTS.find(a => a.id === id).test(c.Q, c.S);
const epilogue = c => ['date', '1', '2', '3', 'allies', '4'].map(k => c.Q['pl_epi_' + k]);

const war = c => { c.S.chapter_three.revolution = {status: 'war'}; return c; };
// The Comintern dissolved the KPP: the card „KPP rozwiązana” was played.
const dissolved = c => { c.S.chapter_four.cards = Object.assign({}, c.S.chapter_four.cards, {kpp: {choice: 'close', t: T(1938, 8)}}); return c; };
const PATH = {moscow: 2, mutual: {t: T35(), by: 'x', via: 'foreign_card'}};
function T35() { return 12 * (1938 - 1922) + 5; }
const AIR_IN = {air: 'accepted'};

// ---- The pact of mutual assistance ----------------------------------------------------------------------------------------------------------------------------

const MUTUAL_LINE = 'Koszt: 1 jednostka budżetu i decyzja miesiąca. Taki pakt ze Związkiem Sowieckim zawarły w 1935 roku Francja i Czechosłowacja: państwa obiecują sobie pomoc w razie napaści. Rząd sowiecki zgodzi się na pewno i będzie potem występował z dalszymi propozycjami. Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5), chadecją (−3) i sanacją (−5) się pogarszają, wojsko mniej ufa rządowi, niezadowolenie Centrum PPS wzrasta (+4), a Lewicy spada (−3).';
const card = c => { c.engine.goToScene('status'); c.engine.goToScene('polish_gov_foreign'); return c; };
const mutual = (options = {}) => game('none', Object.assign({when: [1936, 6]}, options, {foreign: Object.assign({moscow: 1}, options.foreign)}));

test('2.35 „Zaproponuj Moskwie pakt o wzajemnej pomocy”: the option, its line and its effects', () => {
  const zero = card(mutual({foreign: {moscow: 0}}));
  assert.ok(options(zero).includes('moscow') && !options(zero).includes('mutual'));
  const third = mutual();
  third.S.chapter.number = 3;
  card(third);
  assert.ok(options(third).includes('moscow') && !options(third).includes('mutual'), 'only in chapter IV');
  const c = card(mutual());
  assert.ok(!options(c).includes('moscow') && options(c).includes('mutual'));
  assert.equal(title(c, 'mutual'), 'Zaproponuj Moskwie pakt o wzajemnej pomocy');
  assert.equal(sub(c, 'mutual'), MUTUAL_LINE);
  assert.ok(!page(c).includes('Ze Związkiem Sowieckim łączy nas pakt'));
  choose(c, 'mutual');
  assert.equal(page(c), 'Sprawy zagraniczne Polska i Związek Sowiecki podpisują pakt o wzajemnej pomocy: w razie napaści na jedno z państw drugie przyjdzie mu z pomocą.');
  assert.deepEqual(changes(c), {moscow: 1, relation: -5, right: 3, budget: -1, lewica: -3, centrum: 4, zln: -5, pschd: -3, bbwr: -5});
  assert.deepEqual(c.F.mutual, {t: T(1936, 6), by: c.S.cabinet.id, via: 'foreign_card'});
  assert.equal(c.F.card_used_at, T(1936, 6));
  assert.equal(c.Q.month_actions, 1);
  assert.equal(PolishForeign.moscowPath(c.Q), true);
  c.Q.time += 12;
  PolishForeign.cardView(c.Q);
  assert.ok(c.Q.pl_fr_text.endsWith(' Ze Związkiem Sowieckim łączy nas pakt o wzajemnej pomocy. W ciągu roku rząd może zająć się jedną z tych spraw.'), c.Q.pl_fr_text);
});

test('2.35: the line of the pact without an actor or a faction, and with the Stronnictwo Pracy', () => {
  const line = change => { const c = mutual(); change(c); PolishForeign.cardView(c.Q); return c.Q.pl_fr_mutual_line.split('propozycjami. ')[1]; };
  assert.equal(line(c => delete c.S.actors.relations.bbwr), 'Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5) i chadecją (−3) się pogarszają, wojsko mniej ufa rządowi, niezadowolenie Centrum PPS wzrasta (+4), a Lewicy spada (−3).');
  assert.equal(line(c => lone(c, 'centrum')), 'Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5), chadecją (−3) i sanacją (−5) się pogarszają, wojsko mniej ufa rządowi, a niezadowolenie Lewicy PPS spada (−3).');
  assert.equal(line(c => lone(c, 'lewica')), 'Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5), chadecją (−3) i sanacją (−5) się pogarszają, wojsko mniej ufa rządowi, a niezadowolenie Centrum PPS wzrasta (+4).');
  assert.equal(line(c => lone(lone(c, 'lewica'), 'centrum')), 'Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5), chadecją (−3) i sanacją (−5) się pogarszają, a wojsko mniej ufa rządowi.');
  assert.equal(line(c => { c.S.chapter_four.labour_party = {t: T(1936, 5), status: 'sp'}; assert.ok(PolishSecurity.labourFormed(c.S)); }),
    'Wzburzenie prawicy wzrasta (+3), stosunki z endecją (−5), ze Stronnictwem Pracy (−3) i z sanacją (−5) się pogarszają, wojsko mniej ufa rządowi, niezadowolenie Centrum PPS wzrasta (+4), a Lewicy spada (−3).');
});

test('2.35: why the option is closed, in the order of the rules', () => {
  const reason = (options, change = () => {}) => { const c = mutual(options); change(c); return PolishForeign.optionStatus(c.Q, 'mutual').reason; };
  assert.equal(reason({}), '');
  const SIGNED = 'Pakt o wzajemnej pomocy jest już podpisany.', CLOSED = 'Po wypowiedzeniu paktu rząd sowiecki nie wróci do takich rozmów.', HITLER = 'Rząd, który ustąpił Hitlerowi, nie zawrze takiego paktu.';
  assert.equal(reason({foreign: {moscow: 2}}), SIGNED);
  assert.equal(reason({foreign: {moscow: 3, mutual_closed: true}}), SIGNED);
  assert.equal(reason({foreign: {mutual_closed: true, berlin: 1}}), CLOSED);
  assert.equal(reason({foreign: {berlin: 1}, when: [1939, 5]}), HITLER);
  const LATE = 'Rząd sowiecki nie podejmuje już takich rozmów.';
  const critical = c => { c.S.actors.pps.strategy.ussr_stance = 'critical'; }, hostile = c => { c.S.actors.relations.kpp = 19; };
  assert.equal(reason({when: [1939, 3]}), '');
  assert.equal(reason({when: [1939, 4]}, critical), LATE);
  assert.equal(reason({}, c => { critical(c); hostile(c); }), 'PPS potępia model sowiecki, więc nie zaproponuje takiego paktu.');
  assert.equal(reason({}, c => { hostile(c); c.S.economy.budget = -40; }), 'Nasze stosunki z komunistami są wrogie, więc rząd sowiecki nie przyjmie takiej propozycji.');
  assert.equal(reason({}, c => { c.S.actors.relations.kpp = 20; }), '');
  assert.equal(reason({}, c => { delete c.S.actors.relations.kpp; }), '');
  assert.equal(reason({}, c => { c.S.party_orgs.cash = 0; }), '', 'the state pays (2.47, D7)');
  assert.notEqual(reason({}, c => { c.S.economy.budget = -40; }), '');
  const shut = card(mutual({foreign: {moscow: 2}}));
  assert.equal(why(shut, 'mutual'), SIGNED);
});

test('2.35 „Pakt ze Związkiem Sowieckim”: the card of the communists signs the second step', () => {
  const make = cabinet => {
    const c = game('none', {cabinet, when: [1936, 6], foreign: {moscow: 1}});
    c.S.cabinet.kpp_since = T(1936, 1);
    c.S.chapter_four.kpp_gov = {last: T(1936, 1)};
    c.S.chapter_four.cards = {kpp_posts: {}, kpp_alarm: {}, kpp_amnesty: {}};
    return c;
  };
  const LAST = ' Rząd sowiecki będzie odtąd występował z dalszymi propozycjami.';
  const c = make('kpp');
  assert.equal(PolishSecurity.kppGovNext(c.Q), 'pact');
  PolishSecurity.kppPactView(c.Q);
  assert.ok(c.Q.pl_kg3_sign_line.endsWith(LAST), c.Q.pl_kg3_sign_line);
  const relation = PolishSecurity.armyRelation(c.S);
  PolishSecurity.kppPactChoose(c.Q, 'sign');
  assert.deepEqual([c.F.moscow, c.F.mutual, c.F.army_moscow], [2, {t: T(1936, 6), by: c.S.cabinet.id, via: 'kpp_card'}, 0]);
  assert.equal(PolishSecurity.armyRelation(c.S), relation - 5, 'the card itself counts once');
  const never = make('kpp');
  never.F.moscow = 0;
  PolishSecurity.kppPactChoose(never.Q, 'sign');
  assert.equal(never.F.moscow, 2);
  const kept = make('kpp');
  PolishSecurity.kppPactChoose(kept.Q, 'keep');
  assert.deepEqual([kept.F.moscow, kept.F.mutual], [1, null]);
  const other = make('member_kpp');
  PolishSecurity.kppPactView(other.Q);
  assert.ok(!other.Q.pl_kg3_sign_line.includes('dalszymi propozycjami'));
  // The demand is skipped when the pact is signed already, or was denounced.
  for (const foreign of [{moscow: 2}, {mutual_closed: true}]) { const x = make('kpp'); Object.assign(x.F, foreign); assert.equal(PolishSecurity.kppGovNext(x.Q), 'industry'); }
  // A cabinet of the ludowcy that signed with the KPP behind it does not denounce its own pact.
  PolishSecurity.kppPactChoose(other.Q, 'sign');
  settle(other);
  assert.deepEqual([other.F.moscow, notes(other)], [2, []]);
});

test('2.35: a later cabinet without PPS at its head and without the communists denounces the pact', () => {
  const run = (cabinet, foreign = {}, change = () => {}) => { const c = game('none', {cabinet, when: [1938, 6], foreign: Object.assign({}, PATH, foreign)}); change(c); settle(c); return c; };
  for (const cabinet of ['member', 'right', 'sanacja']) {
    const c = run(cabinet);
    assert.deepEqual([c.F.moscow, c.F.mutual.denounced, c.F.mutual_closed, c.F.air_gone, c.F.army], [1, T(1938, 6), true, null, 36], cabinet);
    c.Q.time += 1;
    assert.ok(PolishForeign.notice(c.Q).includes('Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim.'));
    assert.equal(c.F.notes.filter(id => /mutual/.test(id)).length, 1);
  }
  const air = game('none', {cabinet: 'right', when: [1939, 5], foreign: Object.assign({}, PATH, AIR_IN, {air_t: T(1939, 2), soviet_coup: {due: T(1939, 7), kind: 'air', outcome: null}})});
  settle(air);
  assert.deepEqual([air.F.moscow, air.F.air_gone, air.F.soviet_coup.outcome], [1, T(1939, 5), 'cancelled']);
  assert.equal(air.F.log.filter(x => x.key === 'army' && x.reason === 'foreign:cabinet_denounces_mutual')[0].delta, -5);
  air.Q.time += 1;
  assert.ok(PolishForeign.notice(air.Q).includes('Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim, a sowieckie pułki lotnicze opuszczają Polskę.'));
  for (const cabinet of ['pps', 'kpp', 'kpp_leads']) assert.equal(run(cabinet).F.moscow, 2, cabinet);
  assert.equal(run('right', {moscow: 3, garrisons: 'accepted'}).F.moscow, 3, 'never with the garrisons');
  assert.equal(run('right', {}, c => { c.S.cabinet.status = 'caretaker'; }).F.moscow, 2);
});

// ---- The Comintern ----------------------------------------------------------------------------------------------------------------------------------------------

const comintern = (options = {}) => game('comintern', Object.assign({when: [1938, 11]}, options, {foreign: Object.assign({}, PATH, options.foreign)}));

test('2.35: when the card of the Comintern comes', () => {
  const due = (options, change = c => c) => PolishForeign.cominternDue(change(comintern(options)).Q);
  assert.equal(due({}), true);
  assert.equal(due({when: [1939, 1]}), true);
  for (const when of [[1938, 10], [1939, 2]]) assert.equal(due({when}), false, when.join());
  for (const foreign of [{moscow: 1}, {mutual_closed: true}, {comintern: 'refused'}, {berlin: 1}]) assert.equal(due({foreign}), false, JSON.stringify(foreign));
  for (const cabinet of ['member', 'right', 'sanacja', 'kpp_leads']) assert.equal(due({cabinet}), false, cabinet);
  assert.equal(due({}, war), false);
  assert.equal(due({}, c => { c.F.concession = {active: true, by: c.S.cabinet.id}; return c; }), false);
  assert.equal(due({}, c => { c.S.cabinet.status = 'caretaker'; return c; }), false);
});

test('2.35 „Miejsce w Kominternie”: after the KPP was dissolved', () => {
  const c = show(dissolved(comintern()));
  assert.ok(page(c).startsWith('Miejsce w Kominternie W sierpniu 1938 roku Komintern rozwiązał Komunistyczną Partię Polski i nie ma odtąd w Polsce swojej partii. Jego władze proponują to miejsce PPS, która rządzi państwem sprzymierzonym ze Związkiem Sowieckim: partia wystąpiłaby z Międzynarodówki Socjalistycznej, a uchwały Kominternu stałyby się dla niej wiążące.'), page(c));
  assert.equal(title(c, 'join'), 'Przystąp do Kominternu');
  assert.equal(title(c, 'refuse'), 'Odmów i zostań w Międzynarodówce Socjalistycznej');
  assert.equal(sub(c, 'join'), 'Koszt: 0 jednostek środków. PPS występuje z Międzynarodówki Socjalistycznej i dostaje z Kominternu pieniądze na działalność (+4 jednostki środków). Niezadowolenie Centrum PPS wzrasta tak bardzo (+15), że frakcja może opuścić partię, niezadowolenie Lewicy spada (−6), PSL „Piast” wychodzi z rządu, a Zachód ufa nam mniej. Bez PSL „Piast” rząd nie ma większości w Sejmie i upadnie.');
  assert.equal(sub(c, 'refuse'), 'Koszt: 0 jednostek środków. PPS pozostaje samodzielną partią. Niezadowolenie Centrum PPS spada (−4), a Lewicy wzrasta (+5).');
  assert.equal(PolishSecurity.lsiCardAvailable(c.Q), true);
  choose(c, 'join');
  assert.equal(page(c), 'Miejsce w Kominternie PPS występuje z Międzynarodówki Socjalistycznej i zostaje polską sekcją Kominternu. PSL „Piast” opuszcza rząd na znak protestu. Rząd nie ma już większości i Sejm go odwołuje.');
  const lsi = c.start.lsi;
  assert.deepEqual(changes(c), {west: -5, cash: 4, lsi: -lsi, lewica: -6, centrum: 15});
  assert.deepEqual([c.F.comintern, c.F.comintern_t, c.S.cabinet.status, c.S.cabinet.partner_ids], ['joined', T(1938, 11), 'caretaker', ['pps', 'npr']]);
  assert.equal(PolishSecurity.lsiCardAvailable(c.Q), false);
  PolishSecurity.lsiChange(c.Q, 20, 'later');
  assert.equal(PolishSecurity.lsiRelation(c.S), 0, 'the International does not take the party back');
  const no = answer(dissolved(comintern()), 'refuse');
  assert.equal(page(no), 'Miejsce w Kominternie PPS odrzuca propozycję i pozostaje w Międzynarodówce Socjalistycznej.');
  assert.deepEqual(changes(no), {lewica: 5, centrum: -4});
  assert.equal(no.F.comintern, 'refused');
  assert.equal(PolishForeign.cominternDue(no.Q), false);
});

test('2.35: PSL „Piast” leaves with and without the majority, and the words follow who is there', () => {
  const wide = dissolved(comintern({cabinet: 'wide'}));
  Object.assign(wide.S.parliament.clubs.find(x => x.id === 'pps'), {seats: 170});
  wide.S.parliament.clubs.find(x => x.id === 'zln').seats = 70;
  show(wide);
  assert.ok(sub(wide, 'join').endsWith('PSL „Piast” wychodzi z rządu, a Zachód ufa nam mniej.'), sub(wide, 'join'));
  choose(wide, 'join');
  assert.ok(page(wide).endsWith(' PSL „Piast” opuszcza rząd na znak protestu. Rząd zachowuje większość w Sejmie.'), page(wide));
  assert.equal(wide.S.cabinet.status, 'active');
  assert.notEqual((wide.S.cabinet.dismissal_motion || {}).status, 'open');
  assert.equal(PolishForeign.moscowPath(wide.Q), true);
  const alone = show(dissolved(comintern({cabinet: 'alone'})));
  assert.ok(sub(alone, 'join').endsWith('niezadowolenie Lewicy spada (−6), a Zachód ufa nam mniej.'), sub(alone, 'join'));
  choose(alone, 'join');
  assert.ok(page(alone).endsWith('zostaje polską sekcją Kominternu.'));
  assert.equal(alone.S.cabinet.status, 'active');
  const line = (ids, id, cabinet = 'alone') => { const c = dissolved(comintern({cabinet})); ids.forEach(x => lone(c, x)); return sub(show(c), id); };
  assert.ok(line(['centrum'], 'join').endsWith('(+4 jednostki środków). Niezadowolenie Lewicy PPS spada (−6), a Zachód ufa nam mniej.'));
  assert.ok(line(['centrum', 'lewica'], 'join').endsWith('(+4 jednostki środków). Zachód ufa nam mniej.'));
  assert.ok(line(['centrum'], 'refuse').endsWith('samodzielną partią. Niezadowolenie Lewicy PPS wzrasta (+5).'));
  assert.ok(line(['lewica'], 'refuse').endsWith('samodzielną partią. Niezadowolenie Centrum PPS spada (−4).'));
});

test('2.35 „Zjednoczenie z komunistami”: the merger', () => {
  const c = comintern({cabinet: 'kpp'});
  c.S.cabinet.portfolios.interior = 'kpp';
  c.S.cabinet.kpp_refused = 1;
  c.S.actors.communist_cooperation = Object.assign({}, c.S.actors.communist_cooperation, {active_agreement: {id: 'x'}});
  c.S.chapter_four.cards = Object.assign({}, c.S.chapter_four.cards, {front: {choice: 'pact', t: T(1935, 9)}});
  const left = c.S.actors.pps.factions.lewica.strength, votes = PolishElectorate.poll(c.S);
  show(c);
  assert.ok(page(c).startsWith('Zjednoczenie z komunistami Komintern chce mieć w Polsce jedną partię robotniczą. Komuniści proponują więc, żeby PPS i KPP połączyły się w Polską Zjednoczoną Partię Robotniczą, która wystąpi z Międzynarodówki Socjalistycznej i przystąpi do Kominternu.'), page(c));
  assert.equal(title(c, 'join'), 'Połącz PPS z KPP w jedną partię');
  assert.equal(title(c, 'refuse'), 'Odmów: PPS zostaje osobną partią');
  assert.equal(sub(c, 'join'), 'Koszt: 0 jednostek środków. Posłowie i wyborcy KPP przechodzą do nas, a partia dostaje z Kominternu pieniądze na działalność (+4 jednostki środków). Niezadowolenie Centrum PPS wzrasta tak bardzo (+15), że frakcja może opuścić partię, Lewica rośnie w siłę, a Zachód ufa nam mniej.');
  choose(c, 'join');
  assert.equal(page(c), 'Zjednoczenie z komunistami PPS i KPP łączą się w Polską Zjednoczoną Partię Robotniczą (PZPR), która przystępuje do Kominternu.');
  const seats = id => c.S.parliament.clubs.find(x => x.id === id).seats;
  assert.deepEqual([seats('kpp'), seats('pps')], [0, 174]);
  const after = PolishElectorate.poll(c.S);
  assert.ok(votes.kpp > 0);
  close(after.kpp || 0, 0);
  close(after.pps, votes.pps + votes.kpp);
  assert.ok(c.S.actors.pps.factions.lewica.strength > left);
  const C = c.S.cabinet;
  assert.deepEqual([C.partner_ids, C.portfolios.interior, C.kpp_refused, C.status], [['pps', 'psl_wyzwolenie'], 'pps', 0, 'active']);
  assert.deepEqual([c.F.comintern, c.S.chapter_four.pzpr, c.S.actors.communist_cooperation.active_agreement], ['merged', {t: T(1938, 11)}, null]);
  assert.equal(c.S.chapter_four.cards.front.ended, T(1938, 11));
  assert.equal(PolishSecurity.kppGone(c.S), true);
  assert.equal(PolishSecurity.kppWith(c.Q), false);
  c.Q.time = T(1938, 9);
  assert.equal(PolishSecurity.kpp4Due(c.Q), false, 'no card „KPP rozwiązana” afterwards');
  assert.deepEqual(changes(c), {west: -5, cash: 4, lsi: -c.start.lsi, centrum: 15});
});

test('2.35: a merger with a KPP outside the cabinet or behind it counts its MPs for the majority', () => {
  const c = comintern({cabinet: 'alone'});
  Object.assign(c.S.cabinet, {supporter_ids: ['psl_piast']});
  const clubs = id => c.S.parliament.clubs.find(x => x.id === id);
  clubs('pps').seats = 185; clubs('zln').seats = 55;
  // 185 + 30 without PSL „Piast”, and 14 of the KPP: 229 of 444.
  assert.ok(!sub(show(c), 'join').includes('upadnie'), sub(c, 'join'));
  choose(c, 'join');
  assert.ok(page(c).endsWith('PSL „Piast” cofa rządowi poparcie na znak protestu. Rząd zachowuje większość w Sejmie.'), page(c));
  assert.equal(c.S.cabinet.support_seats, 229);
  const backed = answer(comintern({cabinet: 'backed_by_kpp'}), 'join');
  assert.deepEqual(backed.S.cabinet.supporter_ids, []);
});

test('2.35: the refusal of the unification is a refusal of the communists’ demand', () => {
  const c = show(comintern({cabinet: 'kpp'}));
  const BASE = 'Koszt: 0 jednostek środków. Niezadowolenie Centrum PPS spada (−4), a Lewicy wzrasta (+5). Stosunki z komunistami się pogarszają (−8).';
  assert.equal(sub(c, 'refuse'), BASE + ' Po dwóch odmowach z rzędu komuniści odwołują swoich ministrów.');
  choose(c, 'refuse');
  assert.equal(page(c), 'Zjednoczenie z komunistami PPS odrzuca zjednoczenie i pozostaje osobną partią.');
  assert.deepEqual(changes(c), {lewica: 5, centrum: -4, kpp: -8});
  assert.equal(c.S.cabinet.kpp_refused, 1);
  const second = comintern({cabinet: 'kpp'});
  second.S.cabinet.kpp_refused = 1;
  show(second);
  assert.ok(sub(second, 'refuse').startsWith(BASE + ' To byłaby nasza druga odmowa z rzędu'));
  choose(second, 'refuse');
  assert.ok(page(second).endsWith('pozostaje osobną partią. To nasza druga odmowa z rzędu: w przyszłym miesiącu komuniści odwołują swoich ministrów.'), page(second));
  assert.equal(second.S.cabinet.kpp_refused, 2);
  const outside = show(comintern());
  assert.equal(sub(outside, 'refuse'), BASE);
  choose(outside, 'refuse');
  assert.equal(outside.S.cabinet.kpp_refused, 0);
});

// ---- The air force ----------------------------------------------------------------------------------------------------------------------------------------------

const air = (options = {}) => game('soviet_air', Object.assign({}, options, {foreign: Object.assign({}, PATH, options.foreign)}));

test('2.35 „Lotniska dla Armii Czerwonej”: when it comes, its texts and its answers', () => {
  const due = (options, change = c => c) => PolishForeign.airDue(change(air(options)).Q);
  for (const [when, yes] of [[[1939, 1], false], [[1939, 2], true], [[1939, 4], true], [[1939, 5], false]]) assert.equal(due({when}), yes, when.join());
  for (const foreign of [{moscow: 1}, {air: 'refused'}, {berlin: 1}, {soviet_coup: {due: T(1939, 4), kind: 'comintern', outcome: 'defended'}}]) assert.equal(due({foreign}), false);
  assert.equal(due({cabinet: 'member'}), false);
  assert.equal(due({}, war), false);
  const c = show(air());
  assert.ok(page(c).startsWith('Lotniska dla Armii Czerwonej Hitler zażądał Gdańska i drogi przez Pomorze. Rząd sowiecki, powołując się na pakt o wzajemnej pomocy, proponuje przysłać do Polski pułki lotnicze i doradców wojskowych; samoloty stacjonowałyby na polskich lotniskach pod sowieckim dowództwem. Sztab Główny ostrzega, że obcego wojska, raz wpuszczonego, nie da się łatwo wyprosić.'), page(c));
  assert.deepEqual(['accept', 'planes', 'refuse'].map(id => title(c, id)), ['Przyjmij sowieckie pułki lotnicze i doradców', 'Kup sowieckie samoloty, ale bez sowieckich załóg', 'Odrzuć propozycję: obce lotnictwo nie stanie w Polsce']);
  const NEW = 'Koszt: 2 jednostki budżetu. Polskie lotnictwo dostaje nowe maszyny i wojsko jest nieco lepiej przygotowane do wojny. ', BETTER = 'Koszt: 0 jednostek budżetu. Wojsko odnosi się do rządu lepiej, a wzburzenie prawicy spada (−2). ';
  assert.equal(sub(c, 'accept'), 'Koszt: 0 jednostek budżetu. Wojsko jest lepiej przygotowane do wojny, ale ufa rządowi mniej, podobnie jak Zachód. Wzburzenie prawicy wzrasta (+5).');
  c.S.economy.budget = 5;
  show(c);
  assert.equal(sub(c, 'planes'), NEW + 'Rząd sowiecki uzna to za odmowę i nie zaproponuje już przysłania wojsk.');
  assert.equal(sub(c, 'refuse'), BETTER + 'Rząd sowiecki nie zaproponuje już przysłania wojsk i pakt zostaje na papierze.');
  for (const member of ['joined', 'merged']) {
    const m = air({foreign: {comintern: member}});
    m.S.economy.budget = 5;
    show(m);
    assert.equal(sub(m, 'planes'), NEW + 'Rząd sowiecki uzna to za odmowę i za zerwanie sojuszu, a odkąd PPS należy do Kominternu, ma w naszej partii dość zwolenników, żeby spróbować obalić rząd.');
    assert.equal(sub(m, 'refuse'), BETTER + 'Rząd sowiecki uzna odmowę za zerwanie sojuszu, a odkąd PPS należy do Kominternu, ma w naszej partii dość zwolenników, żeby spróbować obalić rząd.');
  }
  const poor = air();
  poor.S.economy.budget = -2;
  assert.equal(PolishForeign.airStatus(poor.Q, 'planes').available, false);
  assert.ok(why(show(poor), 'planes').length > 10);
});

test('2.35: the effects of the three answers, and the coup after a refusal by a party of the Comintern', () => {
  const run = (choice, foreign, when = [1939, 2]) => { const c = air({foreign, when}); c.S.economy.budget = 5; c.start.budget = 5; return answer(c, choice); };
  const yes = run('accept');
  assert.equal(page(yes), 'Lotniska dla Armii Czerwonej Sowieckie pułki lotnicze lądują na polskich lotniskach, a do sztabów przyjeżdżają sowieccy doradcy.');
  assert.deepEqual(changes(yes), {west: -5, army: 5, relation: -10, right: 5});
  assert.deepEqual([yes.F.air, yes.F.air_t, yes.F.soviet_coup], ['accepted', T(1939, 2), null]);
  const buy = run('planes');
  assert.equal(page(buy), 'Lotniska dla Armii Czerwonej Rząd kupuje sowieckie samoloty, a załogi szkoli sam. Rząd sowiecki nie ponawia propozycji.');
  assert.deepEqual(changes(buy), {army: 3, budget: -2});
  assert.deepEqual([buy.F.air, buy.F.soviet_coup], ['planes', null]);
  const no = run('refuse');
  assert.equal(page(no), 'Lotniska dla Armii Czerwonej Rząd odrzuca propozycję i sowieckie lotnictwo nie przylatuje do Polski.');
  assert.deepEqual(changes(no), {relation: 5, right: -2});
  assert.deepEqual([no.F.air, no.F.soviet_coup], ['refused', null]);
  for (const choice of ['planes', 'refuse']) for (const member of ['joined', 'merged']) {
    assert.deepEqual(run(choice, {comintern: member}, [1939, 3]).F.soviet_coup, {due: T(1939, 5), kind: 'comintern', outcome: null});
  }
  assert.equal(run('accept', {comintern: 'joined'}).F.soviet_coup, null);
  for (const comintern of ['refused', 'left']) assert.equal(run('refuse', {comintern}).F.soviet_coup, null);
});

// ---- The garrisons ----------------------------------------------------------------------------------------------------------------------------------------------

const garrisons = (options = {}) => game('soviet_garrisons', Object.assign({when: [1939, 5]}, options, {foreign: Object.assign({}, PATH, AIR_IN, {air_t: T(1939, 2)}, options.foreign)}));

test('2.35 „Garnizony Armii Czerwonej”: when it comes and its texts', () => {
  const due = (options, change = c => c) => PolishForeign.garrisonsDue(change(garrisons(options)).Q);
  for (const [when, yes] of [[[1939, 4], false], [[1939, 5], true], [[1939, 7], true], [[1939, 8], false]]) assert.equal(due({when}), yes, when.join());
  for (const foreign of [{air: 'planes'}, {air: 'refused'}, {air: null}, {air_gone: T(1939, 4)}, {air_t: T(1939, 5)}, {garrisons: 'refused'}, {moscow: 1}]) assert.equal(due({foreign}), false, JSON.stringify(foreign));
  assert.equal(due({cabinet: 'right'}), false);
  assert.equal(due({}, war), false);
  const REST = ' Rząd sowiecki proponuje rozmieścić w Polsce swoje dywizje, które w razie napaści staną do walki od pierwszego dnia; umowa ma zastrzegać, że ich obecność nie naruszy suwerenności ani ustroju Polski. Sowieccy lotnicy i doradcy są w kraju od ';
  for (const [month, word] of [[2, 'lutego'], [3, 'marca'], [4, 'kwietnia']]) {
    const c = show(garrisons({foreign: {air_t: T(1939, month)}}));
    assert.ok(page(c).startsWith('Garnizony Armii Czerwonej Hitler wypowiedział umowę z 1934 roku i wojna wydaje się bliska.' + REST + word + '.'), page(c));
  }
  const unsigned = garrisons();
  unsigned.F.done.berlin_declaration = {choice: 'refuse'};
  assert.ok(page(show(unsigned)).includes('Hitler publicznie zażądał Gdańska i wojna wydaje się bliska.' + REST));
  assert.deepEqual(['accept', 'refuse'].map(id => title(unsigned, id)), ['Przyjmij garnizony Armii Czerwonej', 'Odmów: sowieckie dywizje nie wejdą do Polski']);
  const YES = 'Koszt: 0 jednostek budżetu. Sztab ocenia, że Niemcy nie zaatakują państwa, w którym stoi Armia Czerwona, ale o tym, jak długo zostanie i czego zażąda, będzie odtąd rozstrzygał rząd sowiecki. Zachód przestaje liczyć na Polskę, wzburzenie prawicy wzrasta (+8), niezadowolenie Centrum PPS wzrasta (+8), a wojsko ufa rządowi znacznie mniej i może odpowiedzieć przewrotem.';
  const NO = 'Koszt: 0 jednostek budżetu. Niezadowolenie Centrum PPS spada (−4), a wojsko odnosi się do rządu lepiej. Rząd sowiecki uzna odmowę za zerwanie sojuszu, a jego lotnicy i doradcy są już w kraju, więc trzeba się liczyć z próbą obalenia rządu.';
  assert.deepEqual([sub(unsigned, 'accept'), sub(unsigned, 'refuse')], [YES, NO]);
  const without = show(lone(garrisons(), 'centrum'));
  assert.deepEqual([sub(without, 'accept'), sub(without, 'refuse')], [YES.replace('niezadowolenie Centrum PPS wzrasta (+8), ', ''), NO.replace('Niezadowolenie Centrum PPS spada (−4), a wojsko', 'Wojsko')]);
});

test('2.35: the garrisons accepted or refused', () => {
  // Z — 2.39: here the military do not answer the consent with a coup (rules-239).
  const yes = answer(roll(garrisons(), 'garrisons:coup', 0.999), 'accept');
  assert.equal(page(yes), 'Garnizony Armii Czerwonej Sowieckie dywizje przekraczają granicę i zajmują wyznaczone im garnizony.');
  assert.deepEqual(changes(yes), {west: -10, moscow: 1, relation: -15, right: 8, centrum: 8});
  assert.deepEqual([yes.F.garrisons, yes.F.garrisons_t, yes.F.soviet_coup], ['accepted', T(1939, 5), null]);
  // No coup of the military against our cabinet, neither by the roll nor the plot after Pomerania.
  const plot = c => { c.F.army_moscow = -90; for (const m of [5, 6]) c.S.rng.rolls['chapter_four:army_coup:t' + T(1939, m)] = 0; c.S.chapter_four.army_coup = null; return PolishSecurity.armyWarningDue(c.Q); };
  const none = garrisons();
  assert.equal(plot(none), true);
  assert.equal(plot(yes), false);
  Object.assign(yes.F, {berlin: 2, plot_due: T(1939, 5), concession: {active: true, by: yes.S.cabinet.id}});
  assert.equal(PolishSecurity.armyWarningDue(yes.Q), false);
  // No page „Ostatnie dni pokoju”.
  const last = garrisons_ => PolishForeign.lastDue(game('last_days', {when: [1939, 8], foreign: Object.assign({}, PATH, AIR_IN, {garrisons: garrisons_})}).Q);
  assert.deepEqual([last(null), last('accepted')], [true, false]);
  const no = answer(garrisons({when: [1939, 7]}), 'refuse');
  assert.equal(page(no), 'Garnizony Armii Czerwonej Rząd odmawia, a rząd sowiecki uznaje to za zerwanie sojuszu.');
  assert.deepEqual(changes(no), {relation: 5, centrum: -4});
  assert.deepEqual([no.F.garrisons, no.F.moscow, no.F.soviet_coup], ['refused', 2, {due: T(1939, 8), kind: 'air', outcome: null}]);
  assert.equal(answer(garrisons(), 'refuse').F.soviet_coup.due, T(1939, 7));
});

test('2.35: the relation of the army counts the pact and the answers', () => {
  const c = garrisons(), before = PolishSecurity.armyRelation(c.S);
  c.F.army_moscow = -10;
  assert.equal(PolishSecurity.armyRelation(c.S), before - 10);
  delete c.F.army_moscow;
  assert.equal(PolishSecurity.armyRelation(c.S), before);
});

// ---- The coup ---------------------------------------------------------------------------------------------------------------------------------------------------

const coup = (kind = 'air', options = {}) => game('soviet_coup', Object.assign({when: [1939, 7]}, options, {foreign: Object.assign({}, PATH, kind === 'air' ? {air: 'accepted', garrisons: 'refused'} : {comintern: 'joined'}, {air_t: T(1939, 2), soviet_coup: {due: T(1939, 7), kind, outcome: null}}, options.foreign)}));
// The army's relation set to `n` by the shift of this release.
const armyAt = (c, n) => { c.F.army_moscow = 0; c.F.army_moscow = n - PolishSecurity.armyRelation(c.S); assert.equal(PolishSecurity.armyRelation(c.S), n); return c; };

test('2.35: when the coup comes', () => {
  const due = (options, change = c => c) => PolishForeign.sovietCoupDue(change(coup('air', options)).Q);
  assert.deepEqual([[1939, 6], [1939, 7], [1939, 8]].map(when => due({when})), [false, true, true]);
  for (const foreign of [{soviet_coup: null}, {soviet_coup: {due: T(1939, 6), kind: 'air', outcome: 'cancelled'}}, {moscow: 1}, {berlin: 1}]) assert.equal(due({foreign}), false);
  for (const cabinet of ['member', 'right', 'sanacja']) assert.equal(due({cabinet}), false, cabinet);
  assert.equal(due({}, war), false);
  assert.equal(due({}, c => { c.S.cabinet.status = 'caretaker'; return c; }), false);
});

test('2.35: the chance of the plotters', () => {
  const chance = (n, change = () => {}, kind = 'air') => { const c = armyAt(coup(kind), n); change(c); return PolishForeign.sovietCoupChance(c.S); };
  const interior = c => { c.S.cabinet.portfolios.interior = 'kpp'; };
  close(chance(40), 0.40);
  close(chance(30), 0.50);
  close(chance(50), 0.30);
  close(chance(40, () => {}, 'comintern'), 0.55);
  close(chance(40, c => { c.F.comintern = 'merged'; }), 0.55);
  close(chance(40, c => { c.F.comintern = 'left'; }), 0.40);
  close(chance(40, c => { c.S.cabinet.portfolios.interior = 'pps'; }), 0.40);
  const c = coup();
  interior(c);
  armyAt(c, 40);
  close(PolishForeign.sovietCoupChance(c.S), 0.55);
  close(chance(40, x => Object.assign(x.S.unions.rail, {reach: 70, readiness: 40})), 0.30);
  close(chance(40, x => Object.assign(x.S.unions.industry, {reach: 60, readiness: 40})), 0.30);
  close(chance(40, x => { for (const id of ['rail', 'industry']) Object.assign(x.S.unions[id], {reach: 90, readiness: 90}); }), 0.30, 'once');
  close(chance(90), 0.15);
  close(chance(0, () => {}, 'comintern'), 0.85);
});

const ASK = ' Ich komitet ogłasza, że rząd zerwał sojusz ze Związkiem Sowieckim, i wzywa Armię Czerwoną na pomoc.';
const PLACES = 'zajmują w Warszawie radiostację, centralę telefoniczną i kilka ministerstw.';

test('2.35 „Przewrót”: the texts', () => {
  const c = show(armyAt(coup(), 45));
  assert.ok(page(c).startsWith('Przewrót Nocą uzbrojone oddziały komunistów, dowodzone przez sowieckich oficerów, ' + PLACES + ASK), page(c));
  assert.deepEqual(['defend', 'yield'].map(id => title(c, id)), ['Wezwij wojsko, policję i robotników do obrony rządu', 'Ustąp, żeby nie doszło do walk ani do wkroczenia Armii Czerwonej']);
  assert.equal(sub(c, 'yield'), 'Koszt: 0 jednostek budżetu. Rząd podaje się do dymisji, władzę przejmuje komitet i gra się kończy.');
  const SURE = 'Wojsko i policja stoją za rządem, więc przewrót najpewniej się załamie.', LOST = 'Wojsko nie stanie w obronie naszego rządu, więc przewrót najpewniej się powiedzie.', EVEN = 'Wojsko nie ufa naszemu rządowi, ale przewrotu z sowiecką pomocą chce jeszcze mniej: szanse są wyrównane.';
  const AIR_STAKE = 'Jeśli przewrót się załamie, sowieckie pułki odlecą, a sojusz przestanie istnieć; jeśli się powiedzie, gra się skończy.';
  const line = (n, kind, foreign) => sub(show(armyAt(coup(kind, {foreign}), n)), 'defend');
  assert.equal(line(45), 'Koszt: 0 jednostek budżetu. ' + SURE + ' ' + AIR_STAKE);
  assert.equal(line(44), 'Koszt: 0 jednostek budżetu. ' + EVEN + ' ' + AIR_STAKE);
  assert.equal(line(21), 'Koszt: 0 jednostek budżetu. ' + EVEN + ' ' + AIR_STAKE);
  assert.equal(line(20), 'Koszt: 0 jednostek budżetu. ' + LOST + ' ' + AIR_STAKE);
  assert.equal(line(60, 'air', {comintern: 'joined'}), 'Koszt: 0 jednostek budżetu. ' + SURE + ' Jeśli przewrót się załamie, sowieckie pułki odlecą, sojusz przestanie istnieć, a partia zerwie z Kominternem; jeśli się powiedzie, gra się skończy.');
  assert.equal(line(60, 'comintern'), 'Koszt: 0 jednostek budżetu. ' + SURE + ' Jeśli przewrót się załamie, sojusz przestanie istnieć, a partia zerwie z Kominternem; jeśli się powiedzie, gra się skończy.');
  const militia = coup('comintern');
  Object.assign(militia.S.militia, {strength: 300, banned: false});
  assert.ok(page(show(militia)).startsWith('Przewrót Nocą uzbrojone oddziały wierne Kominternowi, złożone z członków naszej partii i Milicji, ' + PLACES + ASK), page(militia));
  militia.S.militia.banned = true;
  assert.ok(page(show(militia)).startsWith('Przewrót Nocą uzbrojone oddziały wierne Kominternowi, złożone z członków naszej partii, ' + PLACES + ASK));
});

test('2.35: a defended coup ends the alliance and the ties with the Comintern', () => {
  const run = (kind, foreign) => answer(roll(coup(kind, {foreign}), 'soviet_coup:t' + T(1939, 7), 0.99), 'defend');
  const WON = 'Przewrót Wojsko odbija radiostację i ministerstwa, a przywódcy przewrotu zostają aresztowani. ';
  const c = run('air');
  assert.equal(page(c), WON + 'Rząd sowiecki odwołuje swoje pułki i wypowiada pakt o wzajemnej pomocy.');
  assert.deepEqual(changes(c), {army: -5, moscow: -1});
  assert.deepEqual([c.F.mutual_closed, c.F.mutual.denounced, c.F.air_gone, c.F.soviet_coup.outcome, c.F.soviet_coup.t, c.F.comintern], [true, T(1939, 7), T(1939, 7), 'defended', T(1939, 7), null]);
  const member = run('air', {comintern: 'merged'});
  assert.equal(page(member), WON + 'Rząd sowiecki odwołuje swoje pułki i wypowiada pakt o wzajemnej pomocy. Partia zrywa z Kominternem.');
  assert.equal(member.F.comintern, 'left');
  const inner = run('comintern');
  assert.equal(page(inner), WON + 'Rząd sowiecki wypowiada pakt o wzajemnej pomocy, a partia zrywa z Kominternem.');
  assert.deepEqual([changes(inner), inner.F.air_gone, inner.F.comintern], [{moscow: -1}, null, 'left']);
  settle(inner);
  inner.Q.time += 1;
  assert.equal(PolishInstitutions.endChapterIfDue(inner.Q), null, 'the game goes on');
});

test('2.35: after a defended coup the communists who sat in the cabinet or backed it are out', () => {
  const STAKE = 'Jeśli przewrót się załamie, sowieckie pułki odlecą, sojusz przestanie istnieć, ';
  for (const [cabinet, words] of [['kpp', 'a komuniści odejdą z rządu'], ['backed_by_kpp', 'a komuniści przestaną popierać rząd']]) {
    const c = roll(coup('air', {cabinet}), 'soviet_coup:t' + T(1939, 7), 0.99);
    assert.ok(sub(show(c), 'defend').endsWith(STAKE + words + '; jeśli się powiedzie, gra się skończy.'), sub(c, 'defend'));
    choose(c, 'defend');
    assert.ok(page(c).endsWith('Rząd sowiecki odwołuje swoje pułki i wypowiada pakt o wzajemnej pomocy. Stosunki z komunistami zostają zerwane.'), page(c));
    assert.equal(c.S.actors.relations.kpp, 0);
    PolishGovernment.settleKppPartner(c.Q, c.Q.time);
    assert.equal(c.S.cabinet.partner_ids.concat(c.S.cabinet.supporter_ids).indexOf('kpp'), -1, cabinet);
  }
  // Without the communists in the cabinet the relations with them do not change.
  const alone = answer(roll(coup('air'), 'soviet_coup:t' + T(1939, 7), 0.99), 'defend');
  assert.equal(alone.S.actors.relations.kpp, 50);
});

const COUP1 = 'Komitet, który przejął władzę, ogłasza Polskę republiką rad i prosi Związek Sowiecki o pomoc. Sowieckie dywizje przekraczają granicę w ciągu kilku dni, a wojsko, pozostawione bez rozkazów, w większości składa broń.';
const COUP3 = 'Pod koniec sierpnia Hitler i Stalin podpisują pakt o nieagresji. Wojna, której Europa spodziewała się tego lata, jeszcze nie wybucha.';

test('2.35: a lost coup and a yielding end the game — the balance, the epilogue, no achievements of September', () => {
  const end = (choice, kind, month) => {
    const c = roll(coup(kind, {when: [1939, month], foreign: {soviet_coup: {due: T(1939, 4), kind, outcome: null}}}), 'soviet_coup:t' + T(1939, month), 0);
    answer(c, choice);
    assert.equal(page(c), 'Przewrót ' + (choice === 'yield' ? 'Rząd podaje się do dymisji, a władzę w Warszawie przejmuje komitet.' :
      'Wojsko nie wykonuje rozkazów rządu, a oddziały przewrotu zajmują kolejne gmachy. Ministrowie zostają aresztowani.'));
    settle(c);
    c.Q.time += 1;
    const chapter = PolishInstitutions.endChapterIfDue(c.Q);
    assert.deepEqual([chapter.status, chapter.reason, chapter.trigger_id, !!chapter.report], ['ended', 'soviet_coup', 'soviet_coup', true]);
    assert.equal(PolishSecurity.chapterFourNext(c.Q), 'epilog');
    assert.equal(PolishSecurity.septemberView(c.Q), 'soviet_coup');
    assert.deepEqual(['september', 'elected_government', 'premier_september'].map(id => earned(c, id)), [false, false, false]);
    return c;
  };
  const lost = end('defend', 'air', 7);
  assert.equal(lost.F.soviet_coup.outcome, 'won');
  assert.deepEqual(epilogue(lost), ['Lipiec 1939', COUP1, 'Członkowie naszego rządu zostają aresztowani. PPS zostaje rozwiązana, a ci jej działacze, których nie aresztowano, schodzą do konspiracji.', COUP3, '', '']);
  assert.equal(PolishSecurity.chapterFourEndText(lost.S, {}), 'W lipcu 1939 roku zwolennicy Związku Sowieckiego obalili nasz rząd.');
  const gave = end('yield', 'comintern', 8);
  assert.equal(gave.F.soviet_coup.outcome, 'yielded');
  assert.deepEqual(epilogue(gave).slice(0, 4), ['Sierpień 1939', COUP1, 'Członkowie naszego rządu zostają aresztowani. Władze partii obejmują ludzie wyznaczeni przez Komintern, a działacze, którzy stanęli po stronie rządu, trafiają do więzień.', COUP3]);
  assert.equal(PolishSecurity.chapterFourEndText(gave.S, {}), 'W sierpniu 1939 roku nasz rząd ustąpił przed przewrotem zwolenników Związku Sowieckiego.');
  const text = month => { const c = end('yield', 'comintern', month); return [c.Q.pl_epi_date, PolishSecurity.chapterFourEndText(c.S, {}).split(' roku')[0]]; };
  assert.deepEqual([4, 5, 6].map(text), [['Kwiecień 1939', 'W kwietniu 1939'], ['Maj 1939', 'W maju 1939'], ['Czerwiec 1939', 'W czerwcu 1939']]);
  lost.engine.goToScene('polish_chapter_report');
  assert.ok(page(lost).includes('W lipcu 1939 roku zwolennicy Związku Sowieckiego obalili nasz rząd.'), page(lost));
  lost.engine.goToScene('polish_chapter_four');
  for (const part of ['Lipiec 1939', COUP1, COUP3]) assert.ok(page(lost).includes(part), page(lost));
});

test('2.35: a page left without an answer closes at the end of its window', () => {
  const c = comintern({when: [1938, 11]});
  settle(c);
  assert.deepEqual([c.F.comintern, c.F.done.comintern], [null, undefined]);
  const last = settle.bind(null);
  const refused = comintern({when: [1939, 1]});
  last(refused);
  assert.deepEqual([refused.F.comintern, refused.F.done.comintern.choice], ['refused', 'refuse']);
  const a = air({when: [1939, 4], foreign: {comintern: 'joined'}});
  settle(a);
  assert.deepEqual([a.F.air, a.F.soviet_coup.due], ['refused', T(1939, 6)]);
  const g = garrisons({when: [1939, 7]});
  settle(g);
  assert.deepEqual([g.F.garrisons, g.F.soviet_coup.due], ['refused', T(1939, 8)]);
  const k = roll(coup('air', {when: [1939, 8]}), 'soviet_coup:t' + T(1939, 8), 0);
  settle(k);
  assert.equal(k.F.soviet_coup.outcome, 'won');
  k.Q.time += 1;
  assert.equal(PolishInstitutions.endChapterIfDue(k.Q).reason, 'soviet_coup');
  const w = war(coup('air', {when: [1939, 8]}));
  settle(w);
  assert.equal(w.F.soviet_coup.outcome, 'cancelled');
  for (const [make, when] of [[comintern, [1939, 1]], [air, [1939, 4]], [garrisons, [1939, 7]]]) {
    const x = war(make({when}));
    settle(x);
    assert.deepEqual([x.F.done[x.id].choice, x.F.comintern, x.F.garrisons, x.F.soviet_coup], ['none', null, null, null]);
  }
});

// ---- The epilogues ----------------------------------------------------------------------------------------------------------------------------------------------

const ended = (cabinet, foreign, change = () => {}) => {
  const c = game('none', {cabinet, when: [1939, 9], foreign});
  Object.assign(c.S.chapter, {status: 'ended', reason: 'end_of_august_1939'});
  change(c);
  c.view = PolishSecurity.septemberView(c.Q);
  return c;
};

test('2.35 „Lato 1941”: the garrisons, by the party and by who governs', () => {
  const G = {moscow: 3, air: 'accepted', garrisons: 'accepted'};
  const ONE = 'Koniec sierpnia 1939 roku. Hitler i Stalin podpisują pakt o nieagresji i dzielą Europę Wschodnią na strefy wpływów; Polska, w której stoją sowieckie garnizony, przypada Związkowi Sowieckiemu. Wojny z Niemcami na razie nie ma.';
  const THREE = 'Latem 1941 roku Niemcy uderzają na Związek Sowiecki, a pierwsze bitwy tej wojny toczą się w Polsce. Kraj, który miał wojny uniknąć, staje się jej polem dwa lata później, a jego obrona należy do Armii Czerwonej.';
  const OURS = 'W 1940 roku Hitler pokonuje Francję. Związek Sowiecki, pewny, że żadne mocarstwo nie ujmie się już za Polską, żąda dymisji naszego rządu i sam wyznacza następny, a jego dywizje, które miały bronić kraju przed Niemcami, zajmują Warszawę. PPS zostaje rozwiązana, a jej przywódcy trafiają do więzień albo schodzą do konspiracji.';
  for (const comintern of [null, 'refused', 'left']) {
    const c = ended('pps', Object.assign({comintern}, G));
    assert.equal(c.view, 'garrisons');
    assert.deepEqual(epilogue(c), ['Lato 1941', ONE, OURS, THREE, '', '']);
    assert.equal(epilogue(ended('right', Object.assign({comintern}, G)))[2], OURS.replace('dymisji naszego rządu', 'dymisji rządu'));
  }
  const SINCE = [[[1938, 11], 'od jesieni 1938 roku'], [[1938, 12], 'od grudnia 1938 roku'], [[1939, 1], 'od stycznia 1939 roku']];
  for (const [when, since] of SINCE) for (const comintern of ['joined', 'merged']) {
    const foreign = Object.assign({comintern, comintern_t: T(when[0], when[1])}, G);
    assert.equal(epilogue(ended('pps', foreign))[2], 'W 1940 roku Hitler pokonuje Francję. Nasza partia, ' + since + ' sekcja Kominternu, pozostaje u władzy, ale o wojsku, policji i polityce zagranicznej rozstrzyga już rząd sowiecki, a ci jej przywódcy, którzy protestują, zostają wywiezieni na wschód.');
    assert.equal(epilogue(ended('sanacja', foreign))[2], 'W 1940 roku Hitler pokonuje Francję. Związek Sowiecki, pewny, że żadne mocarstwo nie ujmie się już za Polską, żąda dymisji rządu i oddaje władzę naszej partii, ' + since + ' sekcji Kominternu. O wojsku, policji i polityce zagranicznej rozstrzyga jednak rząd sowiecki, a ci przywódcy partii, którzy protestują, zostają wywiezieni na wschód.');
  }
  assert.equal(ended('pps', G, war).view, 'garrisons');
  assert.equal(PolishSecurity.chapterFourEndText(ended('pps', G).S, {}), 'Skończył się sierpień 1939 roku.');
});

test('2.35: Soviet Poland under the Soviet Union and on its own path', () => {
  const soviet = extra => ended('pps', {}, c => {
    c.S.chapter_three.soviet = Object.assign({since: T(1936, 5), chapter: 4, kpp_leads: false, refusals: 0, cards: {}, merged: false, own_path: false, purge: null}, extra);
    c.S.cabinet.soviet = true;
  });
  const GOV = 'Polska jest państwem radzieckim, a rządzi nią Tymczasowy Rząd Ludowy. Kieruje nim PPS, a komuniści są w nim mniejszym partnerem.';
  assert.deepEqual(epilogue(soviet({})), ['Lato 1941',
    'Koniec sierpnia 1939 roku. Hitler i Stalin podpisują pakt o nieagresji i dzielą Europę Wschodnią na strefy wpływów; Polska radziecka należy do strefy sowieckiej. Wojny z Niemcami na razie nie ma.', GOV,
    'Latem 1941 roku Niemcy uderzają na Związek Sowiecki, a pierwsze bitwy tej wojny toczą się w Polsce radzieckiej. Jej wojsko walczy pod dowództwem Armii Czerwonej.', '', '']);
  for (const extra of [{own_path: T(1938, 1)}, {purge: {outcome: 'own'}}]) assert.deepEqual(epilogue(soviet(extra)), ['Wrzesień 1939',
    'Koniec sierpnia 1939 roku. Hitler i Stalin podpisują pakt o nieagresji i dzielą Europę Wschodnią na strefy wpływów. Polski radzieckiej, która poszła własną drogą, żadne z mocarstw nie broni.', GOV,
    'We wrześniu wojska niemieckie uderzają na Polskę od zachodu, a w drugiej połowie miesiąca od wschodu wkracza Armia Czerwona. Po kilku tygodniach walk kraj zostaje podzielony między Niemcy i Związek Sowiecki.', '', '']);
  for (const key of ['soviet_date', 'soviet_open', 'soviet_end', 'soviet_own']) assert.equal(PolishSecurity.SEPTEMBER[key], undefined);
});

test('2.35: the usual September, „Ostatnie dni pokoju” and the war of 1938 with the pact in force', () => {
  const RED = ' W drugiej połowie września od wschodu wkracza Armia Czerwona.';
  const allies = foreign => epilogue(ended('pps', foreign))[4];
  const tail = (foreign, end) => assert.ok(allies(foreign).endsWith(end), allies(foreign));
  tail({moscow: 1}, RED);
  tail({moscow: 2}, RED + ' Pakt o wzajemnej pomocy, który łączył Polskę ze Związkiem Sowieckim, okazał się nic niewart.');
  tail({moscow: 2, air: 'planes'}, RED + ' Pakt o wzajemnej pomocy, który łączył Polskę ze Związkiem Sowieckim, okazał się nic niewart.');
  tail({moscow: 2, air: 'accepted'}, RED + ' Pakt o wzajemnej pomocy, który łączył Polskę ze Związkiem Sowieckim, okazał się nic niewart, a sowieckie pułki lotnicze odleciały przed wybuchem wojny.');
  tail({moscow: 1, air: 'accepted', air_gone: T(1939, 7), mutual_closed: true}, RED);
  const last = (cabinet, moscow) => page(show(game('last_days', {cabinet, when: [1939, 8], foreign: {moscow}})));
  assert.ok(last('pps', 1).startsWith('Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją już przy naszej granicy. Generałowie'));
  assert.ok(last('pps', 2).startsWith('Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy. Niemieckie dywizje stoją już przy naszej granicy. Generałowie'));
  assert.ok(last('member', 2).startsWith('Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy. Niemieckie dywizje stoją przy polskiej granicy. Rząd zarządził'));
  assert.ok(last('member', 1).startsWith('Ostatnie dni pokoju Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy. Rząd zarządził'));
  const autumn = moscow => epilogue(ended('pps', {moscow, war38: {t: T(1938, 9), role: 'premier', france: true}}, c => { c.S.chapter.reason = 'war_1938'; }))[3];
  assert.equal(autumn(2), 'Niemcy zaczęły wojnę z jednym państwem, a walczą z czterema. Związek Sowiecki, którego z Pragą i z Warszawą łączą pakty o wzajemnej pomocy, proponuje przysłać wojska i żąda zgody na ich przemarsz przez Polskę, a rząd w Warszawie zwleka z odpowiedzią.');
  assert.ok(autumn(1).includes('Moskwa ofiarowuje Pradze pomoc'));
});

test('2.35: a party merged with the KPP does not earn „Do września”', () => {
  const c = ended('pps', {moscow: 1});
  assert.equal(earned(c, 'september'), true);
  c.S.chapter_four.pzpr = {t: T(1938, 11)};
  assert.equal(earned(c, 'september'), false);
});

// ---- Registration, older saves, real months ---------------------------------------------------------------------------------------------------------------------

test('2.35: the registration of the events and the answers of the bots', () => {
  for (const id of ['comintern', 'soviet_air', 'soviet_garrisons', 'soviet_coup']) assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  for (const line of ["polish_event_comintern: ['refuse']", "polish_event_soviet_air: ['refuse']", "polish_event_soviet_garrisons: ['refuse']", "polish_event_soviet_coup: ['defend']"]) assert.ok(source.includes(line), line);
  const scene = id => fs.readFileSync(path.join(dendry.ROOT, 'source', 'i18n', 'pl', 'scenes', 'polish_event_' + id + '.scene.json'), 'utf8');
  for (const [id, title_, subtitle] of [['comintern', 'Miejsce w Kominternie', 'Propozycja Kominternu.'], ['soviet_air', 'Lotniska dla Armii Czerwonej', 'Rząd sowiecki proponuje przysłać do Polski swoje lotnictwo.'],
    ['soviet_garrisons', 'Garnizony Armii Czerwonej', 'Rząd sowiecki proponuje rozmieścić w Polsce swoje dywizje.'], ['soviet_coup', 'Przewrót', 'Zwolennicy Związku Sowieckiego próbują obalić rząd.']]) {
    assert.ok(scene(id).includes('"title: ' + title_ + '"') && scene(id).includes('"subtitle: ' + subtitle + '"'), id);
  }
});

test('2.35: a save of 2.34 without the new fields', () => {
  const FIELDS = ['mutual', 'mutual_closed', 'comintern', 'comintern_t', 'air', 'air_t', 'air_gone', 'garrisons', 'garrisons_t', 'soviet_coup', 'army_moscow'];
  const older = options => { const c = game('none', options); for (const key of FIELDS) delete c.F[key]; for (const key of ['comintern', 'soviet_air', 'soviet_garrisons', 'soviet_coup']) delete c.F.done[key]; return c; };
  for (const cabinet of ['pps', 'right', 'sanacja', 'kpp']) for (const when of [[1936, 5], [1938, 11], [1939, 1], [1939, 4], [1939, 7], [1939, 8]]) {
    const c = older({cabinet, when, foreign: {moscow: 1}});
    for (const due of ['cominternDue', 'airDue', 'garrisonsDue', 'sovietCoupDue']) assert.equal(PolishForeign[due](c.Q), false);
    PolishForeign.cardView(c.Q);
    assert.ok(Number.isFinite(PolishSecurity.armyRelation(c.S)));
    settle(c);
    assert.equal(c.F.moscow, 1);
    assert.equal(c.F.comintern, undefined);
    assert.ok(['none', undefined].includes((c.F.done.comintern || {}).choice));
    PolishSecurity.septemberView(c.Q);
  }
  // The pact signed on „Sprawy zagraniczne” in an older save goes on like any other.
  const c = older({when: [1936, 6], foreign: {moscow: 1}});
  PolishForeign.chooseOption(c.Q, 'mutual');
  assert.deepEqual([c.F.moscow, c.F.army_moscow], [2, -5]);
});

test('2.35: a save of 2.34 with the pact signed on the card of the communists catches up', () => {
  const older = (cabinet, choice) => {
    const c = game('none', {cabinet, when: [1938, 6], foreign: {moscow: 1}});
    c.S.chapter_four.cards = Object.assign({}, c.S.chapter_four.cards, {kpp_pact: {choice, t: T(1937, 3)}});
    return c;
  };
  const c = older('kpp', 'sign');
  settle(c);
  assert.deepEqual([c.F.moscow, c.F.mutual, notes(c)], [2, {t: T(1937, 3), by: c.S.cabinet.id, via: 'kpp_card'}, []]);
  assert.equal(PolishForeign.moscowPath(c.Q), true);
  const kept = older('kpp', 'keep');
  settle(kept);
  assert.deepEqual([kept.F.moscow, kept.F.mutual], [1, null]);
  // A cabinet of the right that came after it denounces the pact once, and the ladder does not climb again.
  const right = older('right', 'sign');
  settle(right);
  assert.deepEqual([right.F.moscow, right.F.mutual_closed, notes(right)], [1, true, ['mutual_denounced']]);
  right.Q.time += 1;
  settle(right);
  assert.deepEqual([right.F.moscow, notes(right), right.F.log.filter(x => x.reason === 'foreign:mutual_of_an_older_save').length], [1, [], 1]);
});

test('2.35: PSL „Piast” that only backs the cabinet withdraws its support', () => {
  const c = show(comintern({cabinet: 'backed_by_kpp'}));
  assert.ok(sub(c, 'join').includes('PSL „Piast” przestaje popierać rząd, a Zachód ufa nam mniej.'), sub(c, 'join'));
  choose(c, 'join');
  assert.ok(page(c).includes(' PSL „Piast” cofa rządowi poparcie na znak protestu.'), page(c));
  assert.ok(!/opuszcza(ją)? rząd/.test(page(c)), page(c));
  assert.equal(c.S.cabinet.supporter_ids.indexOf('psl_piast'), -1);
});

test('2.35: a party of the Comintern does not rebuild the cabinet with the ludowcy, and nobody enters its cabinet in 1939', () => {
  const WHY = 'Ludowcy nie wejdą do rządu z partią, która należy do Kominternu.', PIAST = 'PSL „Piast” nie wejdzie do rządu z partią, która należy do Kominternu.';
  const why = (c, id) => PolishGovernment.configurationStatus(c.Q, id).reason;
  const c = dissolved(comintern({cabinet: 'pps'}));
  for (const id of ['centre', 'broad_centre', 'sl_left', 'national_unity']) assert.ok(![WHY, PIAST].includes(why(c, id)), id);
  answer(c, 'join');
  for (const id of ['centre', 'broad_centre', 'national_unity']) assert.equal(why(c, id), PIAST, id);
  for (const id of ['workers_front', 'chjeno_piast', 'united_left']) assert.ok(![WHY, PIAST].includes(why(c, id)), id);
  PolishRules.setLanguage('en');
  assert.equal(why(c, 'centre'), 'PSL Piast will not enter a cabinet with a party that belongs to the Comintern.');
  PolishRules.setLanguage('pl');
  // The cabinet with the whole Stronnictwo Ludowe, once the ludowcy have united.
  c.S.chapter_three.peasants = {status: 'sl', t: T(1931, 3)};
  for (const id of ['sl_left', 'broad_centre', 'national_unity']) assert.equal(why(c, id), WHY, id);
  c.F.comintern = 'left';
  assert.notEqual(why(c, 'sl_left'), WHY);
  // „Rząd Obrony Narodowej” under our cabinet: not for a party of the Comintern, nor with Soviet regiments in the country.
  const rod = foreign => { const x = game('none', {cabinet: 'alone', when: [1939, 3], foreign: Object.assign({}, PATH, foreign)}); return PolishSecurity.rodOursDue(x.Q); };
  assert.equal(rod({}), true);
  assert.equal(rod({air: 'refused'}), true);
  assert.equal(rod({air: 'accepted', air_gone: T(1939, 3)}), true);
  assert.equal(rod({air: 'accepted'}), false);
  assert.equal(rod({comintern: 'joined'}), false);
  assert.equal(rod({comintern: 'merged'}), false);
  assert.equal(rod({comintern: 'left'}), true);
});

test('2.35: English texts of the four cards without gaps', () => {
  for (const [make, id] of [[comintern, 'comintern'], [air, 'soviet_air'], [garrisons, 'soviet_garrisons'], [o => coup('air', o), 'soviet_coup']]) {
    const c = show(make({lang: 'en'}));
    const all = page(c) + options(c).map(x => title(c, x) + sub(c, x)).join(' ');
    assert.doesNotMatch(all, /[ąćęłńśźż]|undefined|NaN|\[\+/i, id + ': ' + all);
  }
});

// Real months: the chapter played by the engine from `c` until `stop` or the end of the game; returns the scenes met with the month.
function play(c, order, stop = () => false) {
  for (let n = 1; n <= 3; n += 1) Object.assign(c.S.rng.rolls, {['national_coup:' + n + ':pils:turnout']: 0, ['national_coup:' + n + ':legal:turnout']: 0.999}); // 2.46: the stronger nationalists lose
  const log = console.log, Q = c.Q, met = [];
  console.log = () => {};
  // The start of the chapter carries the election of 1936; here the next one falls after the end of the game.
  Object.assign(Q.S.parliament.next_election, {time: T(1940, 3), vote_date: '1940-03-10'});
  Object.assign(Q, {next_election_time: T(1940, 3), next_election_year: 1940, next_election_month: 3});
  try {
    c.engine.goToScene('main');
    for (let steps = 0; steps < 20000 && Q.S.chapter.status !== 'ended' && !stop(c); steps += 1) {
      const sid = c.engine.state.sceneId;
      if (sid === 'main') {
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

test('2.35: played month by month — the regiments, the refusal of the garrisons, a lost coup and the end of the game before August', () => {
  const c = roll(dissolved(game('none', {cabinet: 'alone', when: [1938, 10], foreign: PATH})), 'soviet_coup:t' + T(1939, 7), 0);
  Object.assign(c.S.parliament.clubs.find(x => x.id === 'pps'), {seats: 230});
  c.S.parliament.clubs.find(x => x.id === 'zln').seats = 10;
  // Z — 2.39 (P3 A): two events of May 1939 are behind us and the game has had its coup of the military, so the card of the garrisons counts for one
  // event and does not wait until June.
  for (const id of ['hitler_breaks', 'paris_talks']) c.F.done[id] = {t: T(1938, 10), choice: 'none'};
  c.S.chapter_four.army_coup = {case: 'ours', closed: true, outcome: 'government'};
  const refuseGarrisons = {soviet_garrisons: 'refuse'};
  const met = play(c, ['tell', 'accept', 'defend', 'talks', 'border', 'none', 'nothing', 'refuse'], x => {
    if (x.engine.state.sceneId === 'polish_event_soviet_garrisons' && refuseGarrisons.soviet_garrisons) { delete refuseGarrisons.soviet_garrisons; choose(x, 'refuse'); }
    return false;
  });
  assert.ok(met.includes('1938-11 comintern') && met.includes('1939-02 soviet_air') && met.includes('1939-07 soviet_coup'), met.join());
  assert.equal(c.F.garrisons, 'refused');
  assert.equal(c.S.chapter.reason, 'soviet_coup', met.join());
  assert.equal(c.Q.time, T(1939, 8));
  assert.equal(PolishSecurity.septemberView(c.Q), 'soviet_coup');
});

test('2.35: played month by month — the garrisons, no „Ostatnie dni pokoju” and the epilogue „Lato 1941”', () => {
  // Z — 2.39: without the coup of the military; May 1939 has four other events and June two, and the card of the garrisons, whose consent may bring the
  // page of a coup, counts for two, so it waits until July, the last month of its window.
  const c = roll(dissolved(game('none', {cabinet: 'alone', when: [1938, 10], foreign: PATH})), 'garrisons:coup', 0.999);
  Object.assign(c.S.parliament.clubs.find(x => x.id === 'pps'), {seats: 230});
  c.S.parliament.clubs.find(x => x.id === 'zln').seats = 10;
  const met = play(c, ['tell', 'join', 'accept', 'talks', 'border', 'none', 'nothing', 'refuse']);
  assert.ok(met.includes('1938-11 comintern') && met.includes('1939-02 soviet_air') && met.includes('1939-07 soviet_garrisons'), met.join());
  assert.ok(!met.some(x => /last_days|soviet_coup/.test(x)), met.join());
  assert.deepEqual([c.S.chapter.reason, c.F.comintern], ['end_of_august_1939', 'joined']);
  assert.equal(PolishSecurity.septemberView(c.Q), 'garrisons');
  assert.ok(c.Q.pl_epi_2.includes(', od jesieni 1938 roku sekcj'), c.Q.pl_epi_2);
});
