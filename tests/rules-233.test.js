'use strict';

// Z — 2.33 (stage 7 of foreign policy, alternate history): the alliance with Czechoslovakia and the war of autumn 1938. The accord on the Poles beyond the
// Olza, the proposal of Prague (April 1938), its call (September 1938), what a cabinet friendly to Prague does by itself, the end of the game after a
// mobilisation with the epilogue of October 1938, and the card „Zaolzie” after the accord and after a refusal.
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
const SEATS = {bbwr: 40, pps: 100, psl_wyzwolenie: 60, psl_piast: 60, npr: 30, pschd: 30, zln: 100, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
const KINDS = {
  pps: {party: 'pps', pm: 'daszynski', mode: 'member', partners: ['pps', 'psl_piast', 'npr']},
  member: {party: 'psl_piast', pm: 'witos', mode: 'member', partners: ['psl_piast', 'psl_wyzwolenie', 'pps', 'npr']},
  friendly: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast', 'psl_wyzwolenie', 'npr', 'pschd']},
  backed: {party: 'psl_wyzwolenie', pm: 'thugutt', mode: 'external_support', partners: ['psl_wyzwolenie', 'psl_piast']},
  right: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast', 'zln', 'pschd']},
  sanacja: {party: null, pm: 'slawek', partners: [], sanacja: true},
  sanacja_member: {party: null, pm: 'slawek', mode: 'member', partners: ['pps'], sanacja: true},
  imposed: {party: 'psl_piast', pm: 'witos', partners: ['psl_piast'], imposed: 'army_coup'},
};
function game(id, {cabinet = 'pps', lang = 'pl', foreign = {}, when = [1938, 9], formed = [1937, 1]} = {}) {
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
  Object.assign(S.cabinet, {status: 'active', party: K.party, pm: K.pm, pms_name: null, pps_mode: K.mode || 'opposition', partner_ids: K.partners.slice(), supporter_ids: [],
    sanacja: !!K.sanacja, imposed: K.imposed || null, agreement_ids: [], pps_threat_discounted: false, dismissal_motion: null, majority: true, formed_at: T(formed[0], formed[1])});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50, jewish_rep: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  S.actors.pps.credibility = 50;
  S.politics.violence = 15;
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishSecurity.lsiChange(Q, 0.0001, 'test');
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  Object.assign(PolishForeign.state(S, Q.time - 1), {west: 45, army: 36}, foreign);
  delete S.foreign.done[id];
  const c = {engine, Q, S, F: S.foreign, id};
  c.start = snapshot(c);
  return c;
}
function snapshot(c) {
  const S = c.S;
  return {west: c.F.west, army: c.F.army, prague: c.F.prague, shift: c.F.army_shift || 0, right: PolishPolitics.rightState(S).mobilisation, credibility: S.actors.pps.credibility,
    cash: S.party_orgs.cash, budget: S.economy.budget, lsi: PolishSecurity.lsiRelation(S), lewica: S.actors.pps.factions.lewica.dissent, bbwr: S.actors.relations.bbwr};
}
// What changed since the start, without the zeros.
const changes = c => { const now = snapshot(c), out = {}; for (const k of Object.keys(now)) { const d = Math.round((now[k] - c.start[k]) * 100) / 100; if (d) out[k] = d; } return out; };
const settle = (c, t = c.Q.time) => PolishForeign.settleMonth(c.Q, {t});
const roll = (c, key, value) => { c.S.rng.rolls['foreign:' + key] = value; return c; };
const noLeft = c => { c.S.actors.pps.factions.lewica.spent = true; return c; };
const noCamp = c => { delete c.S.actors.relations.bbwr; return c; };
const title = (c, id) => tidy(flat(find(c, id).title));
const why = (c, id) => { const x = find(c, id); assert.equal(x.canChoose, false, id); return tidy(flat(x.subtitle)); };
const notes = c => c.F.notes_t === c.Q.time ? c.F.notes : [];
const earned = (c, id) => PolishTopbar.ACHIEVEMENTS.find(a => a.id === id).test(c.Q, c.S);
const KNOWN = {prague: 2, olza: 'signed'}, ALLIED = {prague: 3, olza: 'signed'};
const THREAT = 'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, więc premier ustąpi, ale jego partia będzie miała nam to za złe (−3).';
const PERSUADE = 'Koszt: 2 jednostki środków. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi. ';
const PACT = 'Polska i Czechosłowacja zawierają sojusz obronny: napaść Niemiec na jedno z państw oznacza wojnę z oboma.';

// ---- Who takes this path ----------------------------------------------------------------------------------------------------------------------------------

test('2.33: the month in which the staffs began to cooperate, read from the log', () => {
  const since = (prague, log) => PolishForeign.staffsSince({prague, log: log.map(([t, delta, key]) => ({t, delta, key: key || 'prague'}))});
  assert.equal(since(2, []), null);
  assert.equal(since(2, [[5, 1], [6, 3, 'west']]), 5);
  assert.equal(since(3, [[5, 1], [9, 1]]), 5, 'the alliance is not the start of the staffs');
  assert.equal(since(2, [[5, 1], [7, -1], [9, 1]]), 9, 'after a break the last rise');
  assert.equal(since(2, [[9, 0]]), null);
});

test('2.33: a cabinet friendly to Prague — the ludowcy without anybody to the right of the Christian Democrats', () => {
  for (const [cabinet, yes] of [['pps', false], ['member', true], ['friendly', true], ['backed', true], ['right', false], ['sanacja', false], ['sanacja_member', false], ['imposed', false]]) {
    assert.equal(PolishForeign.friendlyCabinet(game('olza', {cabinet}).S), yes, cabinet);
  }
  for (const id of PolishForeign.RIGHT_OF_CHADECJA) { const c = game('olza', {cabinet: 'friendly'}); c.S.cabinet.partner_ids.push(id); assert.equal(PolishForeign.friendlyCabinet(c.S), false, id); }
  for (const id of ['jewish_rep', 'other_minorities_rep', 'kpp']) { const c = game('olza', {cabinet: 'friendly'}); c.S.cabinet.partner_ids.push(id); assert.equal(PolishForeign.friendlyCabinet(c.S), true, id); }
  const centre = game('olza', {cabinet: 'friendly'});
  centre.S.cabinet.party = 'npr';
  assert.equal(PolishForeign.friendlyCabinet(centre.S), false);
});

// ---- „Polacy za Olzą” ------------------------------------------------------------------------------------------------------------------------------------

test('2.33 „Polacy za Olzą”: when the card comes', () => {
  const due = (options, change = () => {}) => { const c = game('olza', Object.assign({when: [1936, 5], foreign: {prague: 2}}, options)); change(c); return PolishForeign.olzaDue(c.Q); };
  assert.equal(due({}), true);
  for (const when of [[1935, 7], [1938, 7]]) assert.equal(due({when}), true, when.join());
  for (const when of [[1935, 6], [1938, 8]]) assert.equal(due({when}), false, when.join());
  for (const prague of [0, 1, 3]) assert.equal(due({foreign: {prague}}), false, 'the ladder ' + prague);
  for (const cabinet of ['member', 'friendly', 'sanacja']) assert.equal(due({cabinet}), false, cabinet);
  for (const olza of ['signed', 'rejected']) assert.equal(due({foreign: {prague: 2, olza}}), false, olza);
  const at = t => c => c.F.log.push({t, key: 'prague', delta: 1});
  assert.deepEqual([due({}, at(T(1936, 5))), due({}, at(T(1936, 4)))], [false, true], 'a month after the staffs');
  // The settlement leaves the card open until the end of its window.
  const c = game('olza', {when: [1938, 6], foreign: {prague: 2}});
  settle(c);
  assert.equal(c.F.done.olza, undefined);
  settle(c, T(1938, 7));
  assert.equal(c.F.done.olza.choice, 'none');
  assert.equal(c.F.olza, null);
});

test('2.33 „Polacy za Olzą”: the page and both answers', () => {
  const at = {when: [1936, 5], foreign: {prague: 2}}, c = show(game('olza', at));
  assert.ok(page(c).includes('Polacy za Olzą'));
  assert.ok(page(c).includes('Od 1920 roku część Śląska Cieszyńskiego za rzeką Olzą należy do Czechosłowacji, a polscy posłowie w praskim parlamencie od lat upominają się tam o polskie szkoły i o prawa języka polskiego. Teraz, gdy sztaby obu państw współpracują, rząd czechosłowacki proponuje umowę, która ma zakończyć ten spór: państwo utrzyma polskie szkoły, urzędy będą przyjmować pisma po polsku, a gminy z polską większością dostaną samorząd. W zamian oba państwa zobowiążą się nie zmieniać granicy siłą.'), page(c));
  assert.deepEqual(options(c), ['sign', 'reject']);
  assert.deepEqual([title(c, 'sign'), title(c, 'reject')], ['Podpisz umowę o prawach Polaków za Olzą', 'Odrzuć umowę i zażądaj rozmów o granicy']);
  assert.equal(sub(c, 'sign'), 'Koszt: 0 jednostek budżetu. Polska nie zrzeka się Zaolzia, ale zobowiązuje się nie sięgać po nie siłą; Praga chętniej zgodzi się potem na sojusz i na rozmowy o granicy. Wzburzenie prawicy wzrasta (+3), bo prawica żąda ziemi, a nie szkół.');
  assert.equal(sub(c, 'reject'), 'Koszt: 0 jednostek budżetu. Wzburzenie prawicy spada (−2), a Polska zachowuje wolną rękę wobec Zaolzia. Praga odmawia rozmów o granicy i o sojusz będzie równie trudno jak dotąd.');
  choose(c, 'sign');
  assert.ok(page(c).includes('Polska i Czechosłowacja podpisują umowę o prawach Polaków za Olzą. Oba państwa zobowiązują się nie zmieniać granicy siłą.'));
  assert.deepEqual([c.F.olza, c.F.olza_by, changes(c), c.Q.month_actions], ['signed', 'pps', {right: 3}, 0]);
  assert.equal(PolishForeign.olzaDue(c.Q), false);
  const r = answer(game('olza', at), 'reject');
  assert.ok(page(r).includes('Polska odrzuca umowę i żąda rozmów o granicy. Praga odmawia.'));
  assert.deepEqual([r.F.olza, changes(r)], ['rejected', {right: -2}]);
});

// ---- „Sprawy zagraniczne” --------------------------------------------------------------------------------------------------------------------------------

test('2.33: the chance of the alliance after the accord, and its cap', () => {
  const chance = (more, t = T(1936, 1)) => PolishForeign.pragueChance(Object.assign({prague: 2}, more), t);
  close(chance({}), 0.25);
  close(chance({olza: 'signed'}), 0.45);
  close(chance({olza: 'rejected'}), 0.25);
  assert.equal(chance({olza: 'signed', prague_offer: true, prague_plan: true, prague_friendship: true}, T(1938, 5)), 0.95);
  close(PolishForeign.pragueChance({prague: 1, olza: 'signed'}, T(1936, 1)), 0.5, 'the staffs as before');
});

test('2.33 „Sprawy zagraniczne”: the next step, the alliance and the closed talks', () => {
  const card = (options, change = () => {}) => { const c = game('none', Object.assign({when: [1936, 5]}, options)); change(c); PolishForeign.cardView(c.Q); return c; };
  const next = 'Następny krok: sojusz obronny. Jeśli Praga się zgodzi, wzburzenie prawicy wzrośnie (+4)', more = ' Po umowie o Polakach za Olzą Praga zgodzi się chętniej.';
  assert.equal(card({foreign: {prague: 2}}).Q.pl_fr_prague_next, next + ', a stosunki z sanacją się pogorszą (−4).');
  assert.equal(card({foreign: {prague: 2}}, noCamp).Q.pl_fr_prague_next, next + '.');
  assert.equal(card({foreign: KNOWN}).Q.pl_fr_prague_next, next + ', a stosunki z sanacją się pogorszą (−4).' + more);
  assert.equal(card({foreign: {prague: 1}}).Q.pl_fr_prague_next, 'Następny krok: współpraca sztabów.');
  const talk = (value, change) => { const c = card({foreign: KNOWN}, change); roll(c, 'prague:3:t' + c.Q.time, value); c.text = PolishForeign.chooseOption(c.Q, 'prague').text; return c; };
  const won = talk(0.59);
  assert.equal(won.text, PACT + ' Zaufanie Zachodu rośnie, wojsko jest lepiej przygotowane do wojny, wzburzenie prawicy wzrasta (+4), a stosunki z sanacją się pogarszają (−4).');
  assert.deepEqual(changes(won), {west: 5, army: 3, prague: 1, right: 4, budget: -1, bbwr: -4});
  assert.equal(talk(0.59, noCamp).text, PACT + ' Zaufanie Zachodu rośnie, wojsko jest lepiej przygotowane do wojny, a wzburzenie prawicy wzrasta (+4).');
  const lost = talk(0.61);
  assert.equal(lost.text, 'Praga odmawia sojuszu: Beneš woli nie wiązać się z Polską przeciw Niemcom.');
  assert.equal(lost.F.prague, 2);
  const closed = (when, foreign) => PolishForeign.optionStatus(card({when, foreign}).Q, 'prague').reason, shut = 'Rozmowy z Pragą są zamknięte.';
  assert.equal(closed([1938, 8], KNOWN), '');
  assert.equal(closed([1938, 9], KNOWN), shut);
  assert.equal(closed([1938, 6], Object.assign({alliance_closed: true}, KNOWN)), 'Po odrzuconej propozycji Praga nie wraca do rozmów o sojuszu.');
  const refused = {prague: 1, alliance_closed: true, prague_call: {mobilised: false}, zaolzie: null};
  assert.equal(closed([1938, 10], refused), shut);
  assert.equal(closed([1938, 11], Object.assign({}, refused, {zaolzie: 'taken'})), 'Po ultimatum w sprawie Zaolzia Praga nie chce z nami rozmawiać.');
  assert.equal(closed([1939, 3], refused), 'Czechosłowacji już nie ma: w Pradze rządzą Niemcy.');
  // Before chapter IV the alliance costs nothing more than today.
  const early = card({foreign: {prague: 2}});
  early.S.chapter.number = 3;
  roll(early, 'prague:3:t' + early.Q.time, 0);
  PolishForeign.cardView(early.Q);
  assert.equal(early.Q.pl_fr_prague_next, 'Następny krok: sojusz obronny.');
  assert.equal(PolishForeign.chooseOption(early.Q, 'prague').text, PACT);
  assert.deepEqual(changes(early), {west: 5, army: 3, prague: 1, budget: -1});
});

// ---- „Sojusz z Czechosłowacją” ---------------------------------------------------------------------------------------------------------------------------

test('2.33 „Sojusz z Czechosłowacją”: when Prague proposes', () => {
  const due = (options, change = () => {}) => { const c = game('prague_alliance', Object.assign({when: [1938, 4], foreign: KNOWN}, options)); change(c); return PolishForeign.allianceDue(c.Q); };
  assert.equal(due({}), true);
  assert.equal(due({when: [1938, 5]}), true);
  for (const when of [[1938, 3], [1938, 6]]) assert.equal(due({when}), false, when.join());
  for (const foreign of [{prague: 2}, {prague: 2, olza: 'rejected'}, {prague: 1, olza: 'signed'}, ALLIED, Object.assign({alliance_closed: true}, KNOWN)]) assert.equal(due({foreign}), false, JSON.stringify(foreign));
  const at = t => c => c.F.log.push({t, key: 'prague', delta: 1});
  assert.equal(due({}, at(T(1937, 4))), true, 'a year');
  assert.equal(due({}, at(T(1937, 6))), false, 'ten months');
  assert.equal(due({cabinet: 'member'}, at(T(1937, 11))), true, 'a friendly cabinet does not wait a year');
  for (const cabinet of ['friendly', 'right', 'sanacja', 'sanacja_member']) assert.equal(due({cabinet}), false, cabinet);
});

test('2.33 „Sojusz z Czechosłowacją”: our premier', () => {
  const make = () => game('prague_alliance', {when: [1938, 4], foreign: KNOWN}), c = show(make());
  assert.ok(page(c).includes('W marcu Hitler przyłączył Austrię do Niemiec, które otaczają odtąd Czechosłowację z trzech stron. Sztaby Polski i Czechosłowacji współpracują od ponad roku, a umowa o Polakach za Olzą zakończyła spór o szkoły i urzędy. Rząd czechosłowacki proponuje teraz Polsce sojusz obronny: napaść Niemiec na jedno z państw będzie oznaczała wojnę z oboma.'), page(c));
  assert.deepEqual(options(c), ['accept', 'refuse']);
  assert.deepEqual([title(c, 'accept'), title(c, 'refuse')], ['Przyjmij propozycję i zawrzyj sojusz', 'Odrzuć propozycję i poprzestań na współpracy sztabów']);
  const accept = 'Koszt: 0 jednostek budżetu. Zaufanie Zachodu rośnie, a wojsko dzięki wspólnym planom i czechosłowackiej broni jest lepiej przygotowane do wojny. Wzburzenie prawicy wzrasta (+4), ';
  assert.equal(sub(c, 'accept'), accept + 'a stosunki z sanacją się pogarszają (−4), bo Pragę łączy pakt o wzajemnej pomocy także z Moskwą.');
  const refuse = 'Koszt: 0 jednostek budżetu. Polska nie zobowiązuje się do wojny w obronie Czechosłowacji, a sztaby współpracują jak dotąd. Praga nie ponowi propozycji';
  assert.equal(sub(c, 'refuse'), refuse + ', a niezadowolenie Lewicy PPS wzrasta (+3), bo Lewica chce sojuszu przeciw Hitlerowi.');
  const bare = show(noCamp(noLeft(make())));
  assert.equal(sub(bare, 'accept'), accept + 'bo Pragę łączy pakt o wzajemnej pomocy także z Moskwą.');
  assert.equal(sub(bare, 'refuse'), refuse + '.');
  choose(c, 'accept');
  assert.ok(page(c).includes(PACT));
  assert.deepEqual([changes(c), c.F.alliance_closed], [{west: 5, army: 3, prague: 1, right: 4, bbwr: -4}, false]);
  const year = make();
  year.F.log.push({t: T(1937, 4), key: 'prague', delta: 1});
  assert.ok(page(show(year)).includes('Sztaby Polski i Czechosłowacji współpracują od roku, a umowa o Polakach za Olzą zakończyła spór o szkoły i urzędy.'), page(year));
  const longer = make();
  longer.F.log.push({t: T(1937, 3), key: 'prague', delta: 1});
  assert.ok(page(show(longer)).includes('współpracują od ponad roku, a umowa'), page(longer));
  const r = answer(make(), 'refuse');
  assert.ok(page(r).includes('Polska odrzuca propozycję Pragi. Sztaby obu armii współpracują jak dotąd.'));
  assert.deepEqual([changes(r), r.F.alliance_closed], [{lewica: 3}, true]);
});

test('2.33 „Sojusz z Czechosłowacją”: our ministers in a friendly cabinet', () => {
  const make = value => roll(game('prague_alliance', {cabinet: 'member', when: [1938, 4], foreign: KNOWN}), 'prague_alliance:intent', value);
  const text = 'W marcu Hitler przyłączył Austrię do Niemiec, które otaczają odtąd Czechosłowację z trzech stron. Rząd czechosłowacki, z którym Polska podpisała umowę o Polakach za Olzą, proponuje Polsce sojusz obronny: napaść Niemiec na jedno z państw będzie oznaczała wojnę z oboma. ';
  const yes = 'Rząd przyjmuje propozycję Pragi. Polska i Czechosłowacja zawierają sojusz obronny.', no = 'Rząd odrzuca propozycję Pragi. Sztaby obu armii współpracują jak dotąd.';
  const won = {west: 5, army: 3, prague: 1, right: 4};
  let c = show(make(0.25));
  assert.ok(page(c).includes(text + 'Rząd zamierza ją odrzucić.'), page(c));
  assert.deepEqual(options(c), ['leave', 'persuade', 'threat']);
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => title(c, id)), ['Zostaw decyzję rządowi', 'Przekonaj rząd, żeby przyjął propozycję Pragi', 'Zagroź wyjściem z rządu, jeśli rząd odrzuci propozycję']);
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => sub(c, id)), ['Koszt: 0 jednostek środków. Rząd odrzuci propozycję, a sztaby będą współpracować jak dotąd.', PERSUADE + 'Jeśli się zgodzi, Polska i Czechosłowacja zawrą sojusz obronny, a wzburzenie prawicy wzrośnie (+4).', THREAT + ' Po zawarciu sojuszu wzburzenie prawicy wzrasta (+4).']);
  choose(c, 'leave');
  assert.ok(page(c).includes(no));
  assert.deepEqual([changes(c), c.F.alliance_closed], [{}, true]);
  c = answer(roll(make(0.25), 'prague_alliance:persuade', 0), 'persuade');
  assert.ok(page(c).includes('Premier daje się przekonać. ' + yes));
  assert.deepEqual(changes(c), Object.assign({cash: -2}, won));
  c = answer(roll(make(0.25), 'prague_alliance:persuade', 0.99), 'persuade');
  assert.ok(page(c).includes('Premier nie daje się przekonać. ' + no));
  assert.equal(c.F.alliance_closed, true);
  c = answer(make(0.25), 'threat');
  assert.ok(page(c).includes('Premier ustępuje przed groźbą. ' + yes));
  assert.deepEqual([changes(c), c.S.actors.relations.psl_piast], [won, 47]);
  c = show(make(0.24));
  assert.ok(page(c).includes(text + 'Rząd zamierza przyjąć propozycję.'), page(c));
  assert.deepEqual(['persuade', 'threat'].map(id => title(c, id)), ['Przekonaj rząd, żeby odrzucił propozycję', 'Zagroź wyjściem z rządu, jeśli rząd przyjmie propozycję']);
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => sub(c, id)), ['Koszt: 0 jednostek środków. Polska i Czechosłowacja zawrą sojusz obronny: zaufanie Zachodu wzrośnie, wojsko będzie lepiej przygotowane do wojny, a wzburzenie prawicy wzrośnie (+4).',
    PERSUADE + 'Jeśli się zgodzi, sojuszu nie będzie i Polska nie zobowiąże się do wojny w obronie Czechosłowacji.', THREAT]);
  choose(c, 'leave');
  assert.ok(page(c).includes(yes));
  assert.deepEqual(changes(c), won);
  c = answer(make(0.24), 'threat');
  assert.ok(page(c).includes(no));
  assert.equal(c.F.prague, 2);
  // A cabinet with a majority without us does not fear the threat, and an empty purse persuades nobody.
  c = make(0.24);
  c.S.parliament.clubs.find(x => x.id === 'psl_piast').seats = 400;
  c.S.party_orgs.cash = 1;
  show(c);
  assert.equal(why(c, 'threat'), 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.');
  why(c, 'persuade');
});

// ---- What the cabinet does without us --------------------------------------------------------------------------------------------------------------------

test('2.33: a friendly cabinet comes to terms with Prague after six months', () => {
  const run = (options, change = () => {}) => { const c = game('none', Object.assign({cabinet: 'friendly', when: [1936, 7], formed: [1936, 1], foreign: {prague: 1}}, options)); change(c); settle(c); return c; };
  const both = run({});
  assert.deepEqual([both.F.prague, both.F.olza, both.F.olza_by, notes(both)], [2, 'signed', 'cabinet', ['olza_cabinet']]);
  assert.deepEqual(changes(both), {prague: 1, army: 2});
  assert.equal(PolishForeign.staffsSince(both.F), T(1936, 7));
  both.Q.time += 1;
  assert.equal(PolishForeign.notice(both.Q), 'Rząd porozumiał się z Pragą w sprawie polskich szkół za Olzą, a sztaby obu armii znów wymieniają wiadomości o armii niemieckiej.');
  settle(both);
  assert.deepEqual([both.F.prague, notes(both)], [2, []], 'once');
  const only = run({foreign: {prague: 2, olza: 'rejected'}, cabinet: 'member'});
  assert.deepEqual([only.F.olza, notes(only)], ['signed', ['olza_cabinet_only']]);
  only.Q.time += 1;
  assert.equal(PolishForeign.notice(only.Q), 'Rząd podpisał z Pragą umowę o polskich szkołach i urzędach za Olzą.');
  assert.equal(run({formed: [1936, 2]}).F.olza, null, 'five months');
  assert.equal(run({when: [1938, 3]}).F.olza, 'signed');
  assert.equal(run({when: [1938, 4]}).F.olza, null, 'too late');
  for (const cabinet of ['pps', 'right', 'sanacja', 'imposed']) assert.equal(run({cabinet}).F.olza, null, cabinet);
  assert.equal(run({}, c => { c.F.alliance_closed = true; }).F.olza, null);
});

test('2.33, kwiecień 1938: the proposal of Prague to a friendly cabinet without our ministers', () => {
  const run = (value, options) => { const c = roll(game('prague_alliance', Object.assign({cabinet: 'friendly', when: [1938, 4], foreign: KNOWN}, options)), 'prague_alliance:intent', value); settle(c); return c; };
  const yes = run(0.24), no = run(0.25), news = c => { c.Q.time += 1; return PolishForeign.notice(c.Q); };
  assert.deepEqual([changes(yes), notes(yes), yes.F.done.prague_alliance.choice], [{west: 5, army: 3, prague: 1, right: 4}, ['alliance_cabinet'], 'cabinet']);
  assert.equal(news(yes), 'Rząd przyjął propozycję Pragi. Polska i Czechosłowacja zawarły sojusz obronny.');
  assert.deepEqual([changes(no), notes(no), no.F.alliance_closed], [{}, ['alliance_declined'], true]);
  assert.equal(news(no), 'Rząd odrzucił propozycję sojuszu, z którą wystąpiła Praga.');
  const none = run(0, {cabinet: 'right'});
  assert.deepEqual([none.F.prague, notes(none), none.F.done.prague_alliance], [2, [], undefined]);
  // An unanswered card of our premier closes at the end of its window, without the Left.
  const ours = run(0, {cabinet: 'pps'});
  assert.equal(ours.F.done.prague_alliance, undefined);
  settle(ours, T(1938, 5));
  assert.deepEqual([ours.F.alliance_closed, ours.F.done.prague_alliance.choice, changes(ours)], [true, 'none', {}]);
});

// ---- „Praga wzywa sojusznika” ----------------------------------------------------------------------------------------------------------------------------

test('2.33: the chance that the cabinet keeps the alliance, and the chance of France', () => {
  for (const [west, call, france] of [[0, 0.25, 0.10], [20, 0.25, 0.10], [35, 0.40, 0.10], [45, 0.50, 0.20], [55, 0.60, 0.30], [65, 0.70, 0.40], [100, 0.75, 0.40]]) {
    close(PolishForeign.callChance({west}), call, 'the cabinet at ' + west);
    close(PolishForeign.franceChance({west}), france, 'France at ' + west);
  }
});
const CALLS = 'Hitler żąda od Czechosłowacji Sudetów, pogranicza zamieszkanego przez Niemców, i grozi wojną. Czechosłowacja ogłosiła mobilizację';
const PRESSED = CALLS + ', a Francja i Anglia nakłaniają ją, żeby ustąpiła bez walki. Praga oczekuje odpowiedzi, czy Polska dotrzyma sojuszu';
const MOBILISED = 'Rząd ogłasza mobilizację powszechną i oświadcza, że napaść na Czechosłowację uzna za napaść na Polskę.';
const REFUSED = 'Rząd oświadcza, że Polska nie przystąpi do wojny bez Francji i Anglii. Sojusz z Czechosłowacją przestaje istnieć.';
const MAY = 'Francja i Anglia mogą pozostać z boku, a wtedy oba państwa będą walczyć same.';

test('2.33 „Praga wzywa sojusznika”: when the card comes, and our premier', () => {
  const make = (cabinet, foreign = {}, when) => game('prague_call', {cabinet, foreign: Object.assign({}, ALLIED, foreign), when});
  for (const [cabinet, variant] of [['pps', 1], ['member', 2], ['sanacja_member', 2], ['friendly', 3], ['backed', 3], ['right', 0], ['sanacja', 0]]) {
    const c = make(cabinet);
    assert.deepEqual([PolishForeign.callVariant(c.S), PolishForeign.callDue(c.Q)], [variant, variant > 0], cabinet);
  }
  assert.equal(PolishForeign.callDue(make('pps', {prague: 2}).Q), false);
  for (const when of [[1938, 8], [1938, 10]]) assert.equal(PolishForeign.callDue(make('pps', {}, when).Q), false);
  const c = show(make('pps'));
  assert.ok(page(c).includes(PRESSED + '.'), page(c));
  assert.deepEqual(options(c), ['mobilise', 'refuse']);
  assert.deepEqual([title(c, 'mobilise'), title(c, 'refuse')], ['Ogłoś mobilizację i stań przy Czechosłowacji', 'Odmów pomocy i nakłoń Pragę do ustępstw']);
  const war = 'Koszt: 0 jednostek budżetu. Mobilizacja oznacza wojnę z Niemcami jeszcze tej jesieni. ';
  assert.equal(sub(c, 'mobilise'), war + MAY);
  assert.equal(sub(show(make('pps', {west: 44})), 'mobilise'), war + 'Francja i Anglia najpewniej pozostaną z boku i oba państwa będą walczyć same.');
  assert.equal(sub(show(make('pps', {west: 55})), 'mobilise'), war + 'Francja się waha: może przyjść z pomocą, ale może też pozostać z boku.');
  const peace = 'Koszt: 0 jednostek budżetu. Pokój trwa, a sojusz z Pragą przestaje istnieć. Nasza wiarygodność spada (−5), ', army = 'a Zachód i Międzynarodówka ufają nam mniej. Wojsko, które nie chciało tej wojny, odnosi się do naszego rządu lepiej.';
  assert.equal(sub(c, 'refuse'), peace + 'niezadowolenie Lewicy PPS wzrasta (+6), ' + army);
  assert.equal(sub(show(noLeft(make('pps'))), 'refuse'), peace + army);
  choose(c, 'mobilise');
  assert.ok(page(c).includes('Rząd ogłasza mobilizację powszechną i oświadcza w Berlinie, Paryżu i Londynie, że napaść na Czechosłowację uzna za napaść na Polskę.'));
  assert.deepEqual([c.F.war38, changes(c)], [{t: c.Q.time, role: 'premier', france: null}, {}]);
  const r = answer(make('pps'), 'refuse');
  assert.ok(page(r).includes('Polska oświadcza, że bez Francji i Anglii nie przystąpi do wojny. Sojusz z Czechosłowacją przestaje istnieć.'));
  assert.deepEqual([changes(r), r.F.prague, r.F.alliance_closed, r.F.war38], [{west: -5, prague: -2, shift: 5, credibility: -5, lsi: -5, lewica: 6}, 1, true, null]);
});

test('2.33 „Praga wzywa sojusznika”: our ministers', () => {
  const make = value => roll(game('prague_call', {cabinet: 'member', foreign: ALLIED}), 'prague_call:intent', value);
  const refused = {west: -5, prague: -2};
  let c = show(make(0.5));
  assert.ok(page(c).includes(PRESSED + ', a rząd skłania się do odmowy.'), page(c));
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => title(c, id)), ['Zostaw decyzję rządowi', 'Przekonaj rząd, żeby dotrzymał sojuszu', 'Zagroź wyjściem z rządu, jeśli rząd odmówi Pradze']);
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => sub(c, id)), ['Koszt: 0 jednostek środków. Pokój trwa, sojusz z Pragą przestaje istnieć, a Zachód ufa Polsce mniej. Niezadowolenie Lewicy PPS wzrasta (+4).',
    PERSUADE + 'Jeśli się zgodzi, rząd ogłosi mobilizację, a to oznacza wojnę z Niemcami jeszcze tej jesieni.', THREAT + ' Mobilizacja oznacza wojnę z Niemcami jeszcze tej jesieni.']);
  choose(c, 'leave');
  assert.ok(page(c).includes(REFUSED));
  assert.deepEqual(changes(c), Object.assign({lewica: 4}, refused));
  c = answer(roll(make(0.5), 'prague_call:persuade', 0), 'persuade');
  assert.ok(page(c).includes('Premier daje się przekonać. ' + MOBILISED));
  assert.equal(c.F.war38.role, 'member');
  c = answer(roll(make(0.5), 'prague_call:persuade', 0.99), 'persuade');
  assert.ok(page(c).includes('Premier nie daje się przekonać. ' + REFUSED));
  assert.deepEqual(changes(c), Object.assign({cash: -2}, refused));
  assert.equal(answer(make(0.5), 'threat').F.war38.role, 'member');
  c = show(make(0.49));
  assert.ok(page(c).includes(PRESSED + ', a rząd zamierza ogłosić mobilizację.'), page(c));
  assert.deepEqual(['persuade', 'threat'].map(id => title(c, id)), ['Przekonaj rząd, żeby odmówił Pradze', 'Zagroź wyjściem z rządu, jeśli rząd ogłosi mobilizację']);
  assert.deepEqual(['leave', 'persuade', 'threat'].map(id => sub(c, id)), ['Koszt: 0 jednostek środków. Rząd ogłosi mobilizację, a to oznacza wojnę z Niemcami jeszcze tej jesieni. ' + MAY,
    PERSUADE + 'Jeśli się zgodzi, pokój trwa, sojusz przestaje istnieć, a Zachód ufa Polsce mniej. Nasza wiarygodność spada (−3), a niezadowolenie Lewicy PPS wzrasta (+6).',
    THREAT + ' Gdy rząd odmówi Pradze, nasza wiarygodność spada (−3), a niezadowolenie Lewicy PPS wzrasta (+6).']);
  assert.equal(sub(show(noLeft(make(0.49))), 'threat'), THREAT + ' Gdy rząd odmówi Pradze, nasza wiarygodność spada (−3).');
  choose(c, 'leave');
  assert.ok(page(c).includes(MOBILISED));
  assert.equal(c.F.war38.role, 'member');
  c = answer(roll(make(0.49), 'prague_call:persuade', 0), 'persuade');
  assert.deepEqual(changes(c), Object.assign({cash: -2, credibility: -3, lewica: 6}, refused));
  c = answer(roll(make(0.49), 'prague_call:persuade', 0.99), 'persuade');
  assert.deepEqual([c.F.war38.role, changes(c)], ['member_against', {cash: -2}]);
  c = answer(make(0.49), 'threat');
  assert.deepEqual([c.F.war38, changes(c)], [null, Object.assign({credibility: -3, lewica: 6}, refused)]);
});

test('2.33 „Praga wzywa sojusznika”: a friendly cabinet asks the clubs', () => {
  // `majority`: the cabinet has one without PPS, so our voice weighs less (0.15 instead of 0.25).
  const make = (value, majority) => { const c = roll(game('prague_call', {cabinet: 'friendly', foreign: ALLIED}), 'prague_call:cabinet', value); if (majority) c.S.parliament.clubs.find(x => x.id === 'psl_piast').seats = 200; return c; };
  const c = show(make(0.74));
  assert.ok(page(c).includes(CALLS + ' i wzywa Polskę do wykonania sojuszu, a Francja i Anglia nakłaniają Pragę, żeby ustąpiła bez walki. Rząd waha się i przed decyzją chce znać stanowisko klubów sejmowych.'), page(c));
  assert.deepEqual(options(c), ['support', 'wait']);
  assert.deepEqual([title(c, 'support'), title(c, 'wait')], ['Ogłoś, że PPS poprze mobilizację', 'Zażądaj, żeby Polska nie przystępowała do wojny bez Francji']);
  assert.equal(sub(c, 'support'), 'Koszt: 0 jednostek środków. Klub zapowiada głosowanie za kredytami wojennymi, a związki klasowe zawieszają strajki. Rząd chętniej dotrzyma sojuszu, a to oznacza wojnę z Niemcami jeszcze tej jesieni. Nasza wiarygodność rośnie (+3).');
  const wait = 'Koszt: 0 jednostek środków. Rząd chętniej odmówi Pradze, a wtedy pokój trwa i sojusz przestaje istnieć. ';
  assert.equal(sub(c, 'wait'), wait + 'Niezadowolenie Lewicy PPS wzrasta (+4), a Międzynarodówka ufa nam mniej.');
  assert.equal(sub(show(noLeft(make(0))), 'wait'), wait + 'Międzynarodówka ufa nam mniej.');
  choose(c, 'support');
  assert.ok(page(c).includes(MOBILISED));
  assert.deepEqual([c.F.war38.role, changes(c)], ['support', {credibility: 3}]);
  const no = answer(make(0.76), 'support');
  assert.ok(page(no).includes(REFUSED));
  assert.deepEqual(changes(no), {credibility: 3, west: -5, prague: -2});
  assert.deepEqual([0.64, 0.66].map(v => !!answer(make(v, true), 'support').F.war38), [true, false], 'a cabinet with its own majority');
  assert.deepEqual([0.24, 0.26].map(v => !!answer(make(v), 'wait').F.war38), [true, false]);
  assert.deepEqual([0.34, 0.36].map(v => !!answer(make(v, true), 'wait').F.war38), [true, false]);
  const against = answer(make(0), 'wait');
  assert.deepEqual([against.F.war38.role, changes(against)], ['against', {lewica: 4, lsi: -3}]);
});

test('2.33, wrzesień 1938: a cabinet without a card refuses Prague', () => {
  for (const cabinet of ['right', 'sanacja', 'pps']) {
    const c = game('prague_call', {cabinet, foreign: ALLIED});
    settle(c);
    assert.deepEqual([changes(c), notes(c), c.F.alliance_closed, c.F.war38], [{west: -5, prague: -2}, ['prague_refused'], true, null], cabinet);
    c.Q.time += 1;
    assert.equal(PolishForeign.notice(c.Q), 'Rząd oświadczył, że Polska nie przystąpi do wojny w obronie Czechosłowacji. Sojusz z Pragą przestał istnieć.');
  }
  const asked = value => { const c = roll(game('prague_call', {cabinet: 'friendly', foreign: ALLIED}), 'prague_call:cabinet', value); settle(c); return c.F.war38 && c.F.war38.role; };
  assert.deepEqual([asked(0.49), asked(0.51)], ['silent', null], 'the clubs left without an answer');
  const none = game('prague_call', {cabinet: 'right', foreign: KNOWN});
  settle(none);
  assert.deepEqual([changes(none), notes(none), none.F.done.prague_call.choice], [{}, [], 'none']);
});

test('2.33: the declaration of 1934 signed without us breaks an alliance with Prague', () => {
  const run = prague => { const c = game('berlin_declaration', {cabinet: 'sanacja', when: [1934, 2], foreign: {prague}}); settle(c); c.Q.time += 1; return [c.F.prague, PolishForeign.notice(c.Q)]; };
  const text = 'Polska i Niemcy podpisały w Berlinie deklarację o niestosowaniu przemocy na dziesięć lat.';
  assert.deepEqual(run(3), [1, text + ' Praga uznaje sojusz z Polską za zerwany.']);
  assert.deepEqual(run(2), [1, text]);
  // The card of the declaration says so too, whatever PPS answers.
  const ended = 'Praga uznaje sojusz z Polską za zerwany.';
  const card = (cabinet, choice, prague) => { const c = game('berlin_declaration', {cabinet, when: [1934, 2], foreign: {prague}}); c.S.chapter.number = 3; return page(answer(c, choice)); };
  assert.ok(card('sanacja', 'silent', 3).includes('Deklaracja wchodzi w życie. ' + ended), card('sanacja', 'silent', 3));
  assert.ok(card('sanacja', 'criticise', 3).includes('deklaracja wchodzi w życie. ' + ended));
  assert.ok(card('member', 'leave', 3).includes('a Paryż przyjmuje tę wiadomość źle. ' + ended));
  for (const [cabinet, choice] of [['sanacja', 'silent'], ['sanacja', 'criticise'], ['member', 'leave']]) assert.ok(!card(cabinet, choice, 2).includes(ended), cabinet + ' ' + choice);
});

test('2.33 „Sprawy zagraniczne”: the sentence on Czechoslovakia after the accord and after the alliance', () => {
  const text = foreign => { const c = game('none', {when: [1938, 6], foreign}); PolishForeign.cardView(c.Q); return c.Q.pl_fr_text; };
  assert.ok(text({prague: 2}).includes('Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno.'));
  assert.ok(text(KNOWN).includes('Z Czechosłowacją podpisaliśmy umowę o Polakach za Olzą, a z Litwą dzieli nas spór o Wilno.'));
  assert.ok(text(ALLIED).includes('Z Czechosłowacją łączy nas sojusz obronny, a z Litwą dzieli nas spór o Wilno.'));
});

// ---- The war of autumn 1938 ------------------------------------------------------------------------------------------------------------------------------

const ALONE = 'Wojska niemieckie uderzają na Czechosłowację, a Polska, zgodnie z sojuszem, przystępuje do wojny. Francja i Anglia wzywają do rozejmu i proponują konferencję, ale żadna z nich nie wypowiada Niemcom wojny. Związek Sowiecki składa protest i na tym poprzestaje.';
const FIGHT = 'Czechosłowackie umocnienia w górach wytrzymują pierwsze natarcia, a polskie dywizje walczą na Śląsku, aby osłonić Morawy od północy. Niemcy mają jednak przewagę w czołgach i lotnictwie i uderzają także od południa, z dawnej Austrii. ';
const TERMS = 'Praga kapituluje pierwsza, a kilka dni później o rozejm prosi Warszawa. Warunki dyktuje Berlin: Polska traci Pomorze, Śląsk i swoje prawa w Gdańsku, a jej rząd ma odtąd uzgadniać politykę zagraniczną z Niemcami.';
const ROLES = {
  premier: 'Rząd PPS podaje się do dymisji, zanim rozejm zostanie podpisany. Partia wraca do konspiracji z przekonaniem, że dotrzymała słowa, i bez odpowiedzi na pytanie, czy było ono warte tej ceny.',
  member: 'Ministrowie PPS odchodzą z rządu, zanim rozejm zostanie podpisany. Partia wraca do konspiracji z przekonaniem, że dotrzymała słowa, i bez odpowiedzi na pytanie, czy było ono warte tej ceny.',
  member_against: 'Ministrowie PPS odchodzą z rządu, zanim rozejm zostanie podpisany. PPS, która przestrzegała przed wojną bez Francji, wraca do konspiracji razem z tymi, którzy tej wojny chcieli.',
  support: 'Rząd podaje się do dymisji, zanim rozejm zostanie podpisany. PPS, która poparła mobilizację, wraca do konspiracji bez odpowiedzi na pytanie, czy dotrzymane słowo było warte tej ceny.',
  against: 'Rząd podaje się do dymisji, zanim rozejm zostanie podpisany. PPS, która przestrzegała przed wojną bez Francji, wraca do konspiracji razem z tymi, którzy tej wojny chcieli.',
  silent: 'Rząd podaje się do dymisji, zanim rozejm zostanie podpisany, a PPS wraca do konspiracji.'};
const epilogue = c => ['date', '1', '2', '3', 'allies', '4'].map(k => c.Q['pl_epi_' + k]);

test('2.33: the mobilisation ends the game in the settlement of September — the balance, the epilogues, the achievements', () => {
  const end = (role, {france = 0.99, army = 34} = {}) => {
    const c = roll(game('prague_call', {foreign: Object.assign({}, ALLIED, {army, war38: {t: T(1938, 9), role, france: null}})}), 'war38:france', france);
    c.F.done.prague_call = {t: T(1938, 9), choice: 'x'};
    assert.equal(PolishInstitutions.endChapterIfDue(c.Q), null, 'not before the settlement');
    settle(c);
    c.Q.time += 1;
    const chapter = PolishInstitutions.endChapterIfDue(c.Q);
    assert.deepEqual([chapter.status, chapter.reason, chapter.trigger_id, !!chapter.report], ['ended', 'war_1938', 'war_1938', true]);
    assert.equal(PolishSecurity.chapterFourNext(c.Q), 'epilog');
    assert.equal(PolishSecurity.septemberView(c.Q), 'war_1938');
    return c;
  };
  for (const role of Object.keys(ROLES)) {
    const c = end(role);
    assert.deepEqual(epilogue(c), ['Październik 1938', ALONE, FIGHT + 'Po trzech tygodniach przełamują obronę obu armii i odcinają Czechy od Słowacji.', TERMS, '', ROLES[role]]);
    assert.equal(earned(c, 'word_kept'), ['premier', 'member', 'support'].includes(role), role);
    assert.deepEqual(['september', 'elected_government', 'premier_september'].map(id => earned(c, id)), [false, false, false]);
  }
  assert.equal(epilogue(end('premier', {army: 35}))[2], FIGHT + 'Obie armie bronią się do końca miesiąca, dłużej, niż oczekiwano, ale Niemcy odcinają w końcu Czechy od Słowacji.');
  const front = 'Niemcy muszą zatrzymać część dywizji nad Renem. Czechosłowackie umocnienia w górach wytrzymują, a polskie dywizje walczą na Śląsku, aby osłonić Morawy od północy. ';
  for (const [army, last] of [[35, 'Obrona się utrzymuje.'], [34, 'Polskie wojsko cofa się, ale Niemcy nie przełamują obrony.']]) {
    assert.deepEqual(epilogue(end('against', {france: 0.19, army})), ['Październik 1938',
      'Wojska niemieckie uderzają na Czechosłowację, a Polska, zgodnie z sojuszem, przystępuje do wojny. Po kilku dniach wahania Francja ogłasza mobilizację powszechną i wypowiada Niemcom wojnę, a za nią Anglia.', front + last,
      'Niemcy zaczęły wojnę z jednym państwem, a walczą z czterema. Moskwa ofiarowuje Pradze pomoc i żąda zgody na przemarsz swoich wojsk przez Polskę, a rząd w Warszawie zwleka z odpowiedzią.', '',
      'W fabrykach związki zawodowe wprowadzają pracę na trzy zmiany, a robotnicy zgłaszają się do ochotniczych batalionów. Nikt nie wie, jak długo potrwa ta wojna ani kto ją wygra.']);
  }
  assert.equal(end('premier', {france: 0.21}).F.war38.france, false);
  // The pages: the balance and the epilogue.
  const c = end('premier');
  c.engine.goToScene('polish_chapter_report');
  assert.ok(page(c).includes('We wrześniu 1938 roku Polska ogłosiła mobilizację w obronie Czechosłowacji i zaczęła się wojna z Niemcami.'), page(c));
  c.engine.goToScene('polish_chapter_four');
  for (const text of ['Październik 1938', ALONE, TERMS, ROLES.premier]) assert.ok(page(c).includes(text), page(c));
  const a = PolishTopbar.ACHIEVEMENTS.find(x => x.id === 'word_kept');
  assert.deepEqual([a.name[1], a.desc[1]], ['Dotrzymane słowo', 'We wrześniu 1938 roku Polska staje przy Czechosłowacji, a PPS popiera tę decyzję.']);
  assert.equal(PolishSecurity.SEPTEMBER.war38.ready, PolishForeign.WAR38.ready);
});

// ---- „Zaolzie” -------------------------------------------------------------------------------------------------------------------------------------------

test('2.33 „Zaolzie”: after the accord and after the refusal of September', () => {
  const REFUSAL = {prague_call: {t: T(1938, 9), intent: null, mobilised: false, stance: 'refuse'}, prague: 1, alliance_closed: true};
  const make = foreign => game('zaolzie', {when: [1938, 10], foreign: Object.assign({prague: 1}, foreign)});
  const chance = foreign => PolishForeign.zaolzieChance(make(foreign).F);
  close(chance({}), 0.55);
  close(chance({olza: 'signed'}), 0.70);
  close(chance(REFUSAL), 0.35);
  close(chance(Object.assign({olza: 'signed'}, REFUSAL)), 0.50);
  const law = ' Ultimatum łamie umowę o Polakach za Olzą, więc Zachód i Międzynarodówka przyjmą je gorzej.', again = ' Po wrześniowej odmowie nasza wiarygodność znów spada (−2).', less = 'Po wrześniowej odmowie Praga ufa nam mniej.';
  const plain = show(make({})), base = sub(plain, 'ultimatum');
  assert.ok(!sub(plain, 'talks').includes(less));
  const signed = show(make({olza: 'signed'}));
  assert.equal(sub(signed, 'ultimatum'), base + law);
  const both = show(make(Object.assign({olza: 'signed'}, REFUSAL)));
  assert.equal(sub(both, 'ultimatum'), base + law + again);
  assert.ok(sub(both, 'talks').includes('że odda nam polskie gminy. ' + less + ' Prawica nie chce czekać'), sub(both, 'talks'));
  const theirs = show(make(Object.assign({}, REFUSAL, {prague_call: {mobilised: false, stance: 'leave'}})));
  assert.equal(sub(theirs, 'ultimatum'), base, 'another cabinet refused');
  assert.ok(sub(theirs, 'talks').includes(less));
  const effect = foreign => { const x = changes(answer(make(foreign), 'ultimatum')); return [x.west, x.lsi || 0, x.credibility || 0]; };
  assert.deepEqual(effect({}), [-10, 0, 0]);
  assert.deepEqual(effect({olza: 'signed'}), [-13, -3, 0]);
  assert.deepEqual(effect(REFUSAL), [-10, 0, -2]);
});

// ---- Registration, older saves, a quiet country ----------------------------------------------------------------------------------------------------------

test('2.33: the registration of the events and the answers of the bots', () => {
  for (const id of ['olza', 'prague_alliance', 'prague_call']) assert.deepEqual(PolishRules.EVENT_DEFINITIONS['polish_event_' + id], {definition_id: 'foreign.' + id, category: 6});
  const source = fs.readFileSync(path.join(__dirname, 'helpers', 'strategies.js'), 'utf8');
  for (const line of ["polish_event_olza: ['reject']", "polish_event_prague_alliance: ['refuse', 'leave']", "polish_event_prague_call: ['refuse', 'leave', 'wait']"]) assert.ok(source.includes(line), line);
});

test('2.33: a save of 2.32 without the new fields', () => {
  const FIELDS = ['olza', 'olza_by', 'alliance_closed', 'prague_proposal', 'prague_call', 'war38'];
  const older = (id, options) => { const c = game(id, options); for (const key of FIELDS) delete c.F[key]; for (const key of ['olza', 'prague_alliance', 'prague_call']) delete c.F.done[key]; return c; };
  assert.equal(PolishForeign.olzaDue(older('olza', {when: [1936, 5], foreign: {prague: 2}}).Q), true);
  assert.equal(PolishForeign.allianceDue(older('prague_alliance', {when: [1938, 4], foreign: {prague: 2}}).Q), false);
  assert.equal(PolishForeign.callDue(older('prague_call', {foreign: {prague: 3}}).Q), true);
  for (const when of [[1936, 5], [1938, 4], [1938, 10], [1939, 1]]) {
    const c = older('none', {when, foreign: {prague: 2}});
    PolishForeign.cardView(c.Q);
    settle(c);
    assert.equal(PolishInstitutions.endChapterIfDue(c.Q), null);
    assert.equal(earned(c, 'word_kept'), false);
  }
  // An alliance of an older save that has passed September 1938 stays as it is.
  const late = older('none', {when: [1938, 11], foreign: {prague: 3}});
  settle(late);
  assert.deepEqual([late.F.prague, late.F.done.prague_call.choice], [3, 'none']);
});

test('2.33: nothing of it during a civil war', () => {
  const war = c => { c.S.chapter_three.revolution = {status: 'war'}; assert.equal(PolishForeign.quietAbroad(c.S), true); return c; };
  assert.equal(PolishForeign.olzaDue(war(game('olza', {when: [1936, 5], foreign: {prague: 2}})).Q), false);
  assert.equal(PolishForeign.allianceDue(war(game('prague_alliance', {when: [1938, 4], foreign: KNOWN})).Q), false);
  assert.equal(PolishForeign.callDue(war(game('prague_call', {foreign: ALLIED})).Q), false);
  for (const [when, foreign] of [[[1936, 7], {prague: 1}], [[1938, 4], KNOWN], [[1938, 9], ALLIED]]) {
    const c = war(game('none', {cabinet: 'friendly', when, foreign}));
    for (const id of ['olza', 'prague_alliance', 'prague_call']) delete c.F.done[id];
    settle(c);
    assert.deepEqual([changes(c), notes(c), c.F.olza], [{}, [], foreign.olza || null], when.join());
  }
  // A won revolution: the same rule, asked through the cabinet of the revolution.
  const won = game('prague_call', {foreign: ALLIED});
  won.S.cabinet.revolution = true;
  assert.deepEqual([PolishForeign.quietAbroad(won.S), PolishForeign.callDue(won.Q)], [true, false]);
});

// Real months: the chapter played by the engine from `c` until `stop` or the end of the game; returns the scenes met with the month.
function play(c, order, stop = () => false) {
  for (let t = T(1935, 6); t <= T(1939, 8); t += 1) c.S.rng.rolls['national_plot:t' + t] = 0.999; // 2.46: the stronger nationalists stay out of the walk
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
test('2.33: played month by month — the proposal of April, the call of September and the end of the game before October', () => {
  const c = roll(game('prague_alliance', {when: [1938, 3], foreign: KNOWN}), 'war38:france', 0.99);
  const met = play(c, ['accept', 'mobilise', 'ultimatum', 'factories', 'seen', 'nothing', 'own', 'reject']);
  assert.equal(c.S.chapter.reason, 'war_1938', met.join());
  assert.ok(met.includes('1938-04 prague_alliance') && met.includes('1938-09 prague_call'), met.join());
  assert.equal(c.Q.time, T(1938, 10));
  assert.ok(!met.some(x => x.startsWith('1938-10')), met.join());
  assert.ok(PolishTopbar.achievementsReport(c.Q).includes('„Dotrzymane słowo”'));
  assert.equal(PolishSecurity.septemberView(c.Q), 'war_1938');
});
