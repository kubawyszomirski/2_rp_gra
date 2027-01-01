'use strict';

// Z — 2.29 (foreign policy in chapter III): five events of 1932–1934, each once and without the month's action — the pact with Moscow (August 1932),
// the pact of friendship with Czechoslovakia (February 1933), the declaration with Germany (February 1934), the minorities treaty (September 1934)
// and the eastern pact (October 1934). Our premier decides; under another premier PPS leaves it to him, persuades him or threatens; outside the
// cabinet PPS reads a page, takes a stance or reads the news; and nothing happens during a civil war or under a government of a won revolution.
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

const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const find = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const sub = (engine, id) => flat(find(engine, id).subtitle).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const show = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c.engine; };
const choose = (c, id) => {
  const index = (c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + ids(c.engine).join(', '));
  c.engine.choose(index);
};

const EVENTS = {
  moscow_pact: {scene: 'polish_event_moscow_pact', at: [1932, 8], api: 'moscow', news: 'Polska i Związek Sowiecki podpisały w Moskwie pakt o nieagresji na trzy lata.'},
  prague_friendship: {scene: 'polish_event_prague_friendship', at: [1933, 2], api: 'friendship', news: 'Czechosłowacja zaproponowała Polsce pakt przyjaźni. Rząd odpowiedział wymijająco.'},
  berlin_declaration: {scene: 'polish_event_berlin_declaration', at: [1934, 2], api: 'declaration', news: 'Polska i Niemcy podpisały w Berlinie deklarację o niestosowaniu przemocy na dziesięć lat.'},
  minorities_treaty: {scene: 'polish_event_minorities_treaty', at: [1934, 9], api: 'minorities',
    news: 'Polska ogłosiła w Genewie, że nie będzie odpowiadać przed Ligą Narodów za traktowanie mniejszości, dopóki takie same zobowiązania nie obejmą wszystkich państw. Anglia, Francja i Włochy protestują.'},
  eastern_pact: {scene: 'polish_event_eastern_pact', at: [1934, 10], api: 'eastern', news: 'Polska odmówiła udziału w pakcie wschodnim, który proponowały Francja i Związek Sowiecki.'},
};
const due = (c, id) => PolishForeign[EVENTS[id].api + 'Due'](c.Q);
const status = (c, id, choice) => PolishForeign[EVENTS[id].api + 'Status'](c.Q, choice);

let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
// The month of the event in chapter III. `cabinet`: 'out' (PPS in opposition to the cabinet of the sanacja), 'pps' (our premier), 'member' (PPS under
// PSL Piast, no majority without PPS), 'expert' (a non-party premier), 'sanacja' (ministers of PPS under the sanacja), 'right' and 'piast' (PPS outside a cabinet of that party).
function at(id, { cabinet = 'out', lang = 'pl', left = true } = {}) {
  const [year, month] = EVENTS[id].at, engine = january1931(lang), Q = engine.state.qualities, S = Q.S;
  Q.time = T(year, month);
  Q.month_actions = 0;
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.chapter_three.opening_seen = Q.time;
  const inside = ['pps', 'member', 'expert', 'sanacja'].includes(cabinet), camp = cabinet === 'out' || cabinet === 'sanacja';
  Object.assign(S.cabinet, {status: 'active', pps_mode: inside ? 'member' : 'opposition', sanacja: camp,
    party: {pps: 'pps', member: 'psl_piast', right: 'zln', piast: 'psl_piast'}[cabinet] || null,
    pm: {pps: 'daszynski', member: 'witos', piast: 'witos', expert: 'skrzynski', right: 'national'}[cabinet] || 'slawek',
    partner_ids: inside && !camp ? ['pps', 'psl_piast', 'npr'] : cabinet === 'right' ? ['zln'] : [], supporter_ids: []});
  const SEATS = {bbwr: 120, pps: 110, psl_wyzwolenie: 60, psl_piast: 50, npr: 20, pschd: 20, zln: 40, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, jewish_rep: 50, other_minorities_rep: 50});
  for (const f of Object.values(S.actors.pps.factions)) f.dissent = 30;
  if (!left) Object.assign(S.actors.pps.factions.lewica, {spent: true, dissent: 0});
  PolishPolitics.rightState(S).mobilisation = 10;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeRelationMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  PolishForeign.state(S, T(year, month) - 1);
  return {engine, Q, S, F: S.foreign, rel: S.actors.relations, id, before: Object.assign({}, S.actors.relations), lsi: PolishSecurity.lsiRelation(S),
    right: 10, trust: trust(S)};
}
const trust = S => S.society.cells.filter(PolishElectorate.filterOfList(['national_minorities'])).map(c => c.trust_pps);
const left = c => c.S.actors.pps.factions.lewica.dissent;
const mobilisation = c => PolishPolitics.rightState(c.S).mobilisation;
const shock = c => c.S.economy.shocks.find(s => s.id === 'foreign_declaration:output');
const moved = c => Object.fromEntries(Object.keys(c.rel).filter(k => c.rel[k] !== c.before[k]).map(k => [k, Math.round((c.rel[k] - c.before[k]) * 1e6) / 1e6]));
const answer = (c, choice) => { show(c, EVENTS[c.id].scene); choose(c, choice); return c; };
// The answers left the month's action free and wrote the record; the settlement of the month changes nothing more and brings no news.
function settledOnce(c, choice) {
  assert.deepEqual([c.Q.month_actions, c.F.done[c.id].choice, c.S.history.actions.at(-1).cost_t], [0, choice, 0]);
  const values = () => JSON.stringify([c.F.west, c.F.prague, c.F.moscow, c.F.army, c.S.economy.shocks.length]);
  const before = values();
  PolishForeign.settleMonth(c.Q, {t: c.Q.time});
  assert.equal(values(), before, 'the settlement repeats nothing');
  assert.ok(c.F.notes_t !== c.Q.time || !c.F.notes.length, 'no news after our own answer');
  assert.equal(due(c, c.id), false, 'once');
  assert.deepEqual(PolishRules.validateState(c.S), []);
}
// Games with other seeds until the roll has both won and lost; the rolls are the game's own.
function both(id, options, choice, chance, prepare = () => {}) {
  const found = {}, key = 'foreign:' + id + ':' + choice;
  for (let seed = 1; seed <= 200 && !(found.true && found.false); seed += 1) {
    const c = at(id, options);
    prepare(c);
    c.before = Object.assign({}, c.rel);
    c.S.meta.seed = seed;
    c.S.rng.rolls = {};
    const p = chance(c);
    answer(c, choice);
    const won = c.F.done[id].won;
    assert.equal(won, c.S.rng.rolls[key] < p, 'seed ' + seed);
    found[won] = found[won] || c;
  }
  assert.ok(found.true && found.false, 'both outcomes');
  return found;
}
const persuasion = id => both(id, {cabinet: 'member'}, 'persuade', c => PolishForeign.persuadeChance(c.S));
// A cabinet of the sanacja with a majority without PPS: the threat works by the strength of our unions and the Milicja.
const threatToSanacja = id => both(id, {cabinet: 'sanacja'}, 'threat', c => PolishSecurity.resistChance(c.Q), c => {
  c.S.cabinet.supporter_ids = ['zln', 'bbwr', 'psl_wyzwolenie', 'psl_piast'];
  assert.ok(PolishSecurity.resistChance(c.Q) < 1);
});

test('2.29: the state — the friendship with Prague, the five steps of the historical course and an old save met in 1935', () => {
  const values = t => { const F = PolishForeign.state({}, t); return [F.west, F.moscow, F.prague, F.prague_friendship, Object.keys(F.done).length]; };
  assert.deepEqual(values(T(1932, 7)), [45, 0, 2, false, 6]);
  assert.deepEqual(values(T(1932, 8)), [43, 1, 2, false, 7]);
  // Z — 2.30: in February 1933 also the page of news on Hitler as chancellor.
  assert.deepEqual(values(T(1933, 2)), [43, 1, 2, false, 9]);
  assert.deepEqual(values(T(1934, 2)), [38, 1, 1, false, 10]);
  assert.deepEqual(values(T(1934, 9)), [35, 1, 1, false, 11]);
  assert.deepEqual(values(T(1934, 10)), [30, 1, 1, false, 12]);
  assert.deepEqual(values(T(1935, 6)), [30, 1, 1, false, 12]);
  assert.deepEqual(PolishForeign.HISTORICAL_COURSE.slice(6, 12), [{from: T(1932, 8), event: 'moscow_pact', set: {moscow: 1, west: 43}},
    {from: T(1933, 2), event: 'hitler_chancellor', set: {}}, {from: T(1933, 2), event: 'prague_friendship', set: {}}, {from: T(1934, 2), event: 'berlin_declaration', set: {west: 38, prague: 1}},
    {from: T(1934, 9), event: 'minorities_treaty', set: {west: 35}}, {from: T(1934, 10), event: 'eastern_pact', set: {west: 30}}]);
  for (const id of Object.keys(EVENTS)) assert.deepEqual(PolishRules.EVENT_DEFINITIONS[EVENTS[id].scene], {definition_id: 'foreign.' + id, category: 6});
});

test('2.29: each event comes only in its month of a running chapter III with a cabinet at work, once; outside the cabinet only the two pacts with neighbours', () => {
  for (const id of Object.keys(EVENTS)) {
    const outside = id === 'moscow_pact' || id === 'berlin_declaration';
    for (const cabinet of ['out', 'right', 'piast']) assert.equal(due(at(id, {cabinet}), id), outside, id + ' ' + cabinet);
    for (const cabinet of ['pps', 'member', 'expert', 'sanacja']) assert.equal(due(at(id, {cabinet}), id), true, id + ' ' + cabinet);
    const c = at(id, {cabinet: 'pps'}), t = c.Q.time;
    for (const other of [t - 1, t + 1]) { c.Q.time = other; assert.equal(due(c, id), false, id); }
    c.Q.time = t;
    for (const n of [1, 2, 4]) { c.S.chapter.number = n; assert.equal(due(c, id), false, id + ' chapter ' + n); }
    c.S.chapter.number = 3;
    c.S.chapter.status = 'ended'; assert.equal(due(c, id), false);
    c.S.chapter.status = 'active';
    c.S.cabinet.status = 'resigned'; assert.equal(due(c, id), false, 'no cabinet at work');
    c.S.cabinet.status = 'active';
    c.S.negotiation = {kind: 'cabinet', phase: 'draft', mandatory: true};
    assert.equal(PolishGovernment.formationPending(c.Q), true);
    assert.equal(due(c, id), false, 'a cabinet being formed');
    PolishForeign.settleMonth(c.Q, {t});
    assert.equal(c.F.done[id].choice, 'cabinet', 'the course of the cabinet without PPS');
    c.S.negotiation = null;
    assert.equal(due(c, id), false, 'done');
  }
  const m = at('moscow_pact', {cabinet: 'pps'});
  m.F.moscow = 1;
  assert.equal(due(m, 'moscow_pact'), false);
  const p = at('prague_friendship', {cabinet: 'pps'});
  for (const [prague, open] of [[0, true], [1, true], [2, true], [3, false]]) { p.F.prague = prague; assert.equal(due(p, 'prague_friendship'), open, 'prague ' + prague); }
  // An older save without the recorded state.
  for (const id of ['moscow_pact', 'prague_friendship']) { const o = at(id, {cabinet: 'pps'}); delete o.S.foreign; assert.equal(due(o, id), true); }
});

test('2.29: quiet abroad — during a civil war and under a government of a won revolution no event comes, and the month changes nothing', () => {
  const states = {
    war: S => { S.chapter_three.revolution = {status: 'war'}; },
    'the closed win of an older save': S => { S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true}; },
    'the Tymczasowy Rząd Ludowy': S => { S.cabinet.revolution = true; },
    'the people’s republic': S => { S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true, continues: 'people'}; S.chapter_three.people_demands = {cards: {}}; },
    'Soviet Poland': S => { S.chapter_three.revolution = {status: 'ended', outcome: 'win', closed: true, continues: 'soviet'}; S.chapter_three.soviet = {cards: {}}; S.cabinet.soviet = true; },
  };
  for (const id of Object.keys(EVENTS)) {
    for (const [name, set] of Object.entries(states)) {
      const c = at(id, {cabinet: 'pps'}), values = JSON.stringify([c.F.west, c.F.prague, c.F.moscow, c.S.economy.shocks]);
      assert.equal(PolishForeign.quietAbroad(c.S), false);
      set(c.S);
      assert.equal(PolishForeign.quietAbroad(c.S), true, name);
      assert.equal(due(c, id), false, id + ', ' + name);
      PolishForeign.settleMonth(c.Q, {t: c.Q.time});
      assert.deepEqual([c.F.done[id], JSON.stringify([c.F.west, c.F.prague, c.F.moscow, c.S.economy.shocks]), c.F.notes], [{t: c.Q.time, choice: 'none'}, values, []], id + ', ' + name);
    }
  }
  // A lost revolution and a won one that restored the democracy, after its election, are not quiet.
  const c = at('moscow_pact', {cabinet: 'pps'});
  for (const W of [{status: 'ended', outcome: 'defeat', closed: true}, {status: 'ended', outcome: 'win', closed: true, continues: 'democracy'}]) {
    c.S.chapter_three.revolution = W;
    assert.equal(PolishForeign.quietAbroad(c.S), false);
  }
});

test('2.29: without an answer the cabinet acts at the settlement of the month, with one month of news; later without news', () => {
  const effect = {moscow_pact: {west: -2, moscow: 1}, prague_friendship: {}, berlin_declaration: {west: -5, prague: -1}, minorities_treaty: {west: -3}, eastern_pact: {west: -5}};
  for (const id of Object.keys(EVENTS)) {
    // Only this event is open: October 1934 comes right after September.
    const alone = () => { const x = at(id); for (const other of Object.keys(EVENTS)) if (other !== id) x.F.done[other] = {}; return x; };
    const c = alone(), t = c.Q.time, start = Object.assign({}, c.F);
    PolishForeign.settleMonth(c.Q, {t: t - 1});
    assert.equal(c.F.done[id], undefined);
    PolishForeign.settleMonth(c.Q, {t});
    assert.deepEqual(c.F.done[id], {t, choice: 'cabinet'});
    for (const key of ['west', 'moscow', 'prague', 'army']) assert.equal(c.F[key] - start[key], effect[id][key] || 0, id + ' ' + key);
    assert.equal(c.F.prague_friendship, false);
    assert.deepEqual([moved(c), left(c), PolishSecurity.lsiRelation(c.S), mobilisation(c)], [{}, 30, c.lsi, 10], id + ': nothing for PPS');
    assert.equal(!!shock(c), id === 'berlin_declaration');
    c.Q.time = t + 1;
    assert.equal(PolishForeign.notice(c.Q), EVENTS[id].news);
    PolishForeign.settleMonth(c.Q, {t: t + 1});
    c.Q.time = t + 2;
    assert.equal(PolishForeign.notice(c.Q), '');
    const late = alone();
    PolishForeign.settleMonth(late.Q, {t: t + 1});
    assert.deepEqual([late.F.done[id].choice, late.F.west, late.F.notes], ['cabinet', c.F.west, []], id + ' later without news');
  }
  const m = at('moscow_pact');
  m.F.moscow = 1;
  PolishForeign.settleMonth(m.Q, {t: m.Q.time});
  assert.deepEqual([m.F.done.moscow_pact.choice, m.F.moscow, m.F.west, m.F.notes], ['none', 1, 45, []], 'our premier signed the pact earlier');
  const p = at('prague_friendship');
  p.F.prague = 3;
  PolishForeign.settleMonth(p.Q, {t: p.Q.time});
  assert.deepEqual([p.F.done.prague_friendship.choice, p.F.notes], ['none', []], 'the alliance is concluded');
  for (const [prague, after] of [[0, 0], [1, 1], [2, 1], [3, 1]]) {
    const b = at('berlin_declaration');
    Object.assign(b.F, {prague, prague_plan: true, prague_friendship: true});
    PolishForeign.settleMonth(b.Q, {t: b.Q.time});
    assert.deepEqual([b.F.prague, b.F.prague_plan, b.F.prague_friendship], [after, true, true]);
  }
});

test('2.29, Moskwa: our premier signs, with a calmer border and the communists closer, or waits; one round on the card then signs the pact', () => {
  const c = at('moscow_pact', {cabinet: 'pps'}), episodes = c.S.politics.violence_episodes.length;
  show(c, EVENTS.moscow_pact.scene);
  assert.deepEqual(ids(c.engine), ['sign', 'wait']);
  assert.match(page(c.engine), /Tekst jest uzgodniony i czeka na podpis\./);
  assert.doesNotMatch(page(c.engine), /podpisały w Moskwie/);
  assert.equal(sub(c.engine, 'sign'), 'Koszt: 0 jednostek środków. Granica wschodnia jest spokojniejsza, a stosunki z komunistami się poprawiają (+3). Paryż i Bukareszt mają nam za złe, że nie zaczekaliśmy.');
  assert.match(sub(c.engine, 'wait'), /Do paktu można wrócić na karcie „Sprawy zagraniczne”\.$/);
  assert.equal(status(c, 'moscow_pact', 'seen').available, false);
  choose(c, 'sign');
  assert.match(page(c.engine), /podpisują w Moskwie pakt o nieagresji na trzy lata\. Francja i Rumunia przyjmują go chłodno\./);
  assert.deepEqual([c.F.moscow, c.F.west, moved(c), c.S.party_orgs.cash], [1, 43, {kpp: 3}, 5]);
  const added = c.S.politics.violence_episodes.slice(episodes);
  assert.deepEqual(added.map(e => [e.value, e.cause]), [[-2, 'moscow_pact']]);
  settledOnce(c, 'sign');

  const w = answer(at('moscow_pact', {cabinet: 'pps'}), 'wait');
  assert.match(page(w.engine), /Polska odkłada podpis do czasu/);
  assert.deepEqual([w.F.moscow, w.F.moscow_talks, w.F.west, moved(w)], [0, 1, 47, {}]);
  settledOnce(w, 'wait');
  w.Q.time = T(1932, 9);
  w.S.turn.pending = null;
  show(w, 'polish_gov_foreign');
  choose(w, 'moscow');
  assert.match(page(w.engine), /podpisują pakt o nieagresji\. Napady na granicy wschodniej ustają\./);
  assert.deepEqual([w.F.moscow, w.F.moscow_talks], [1, 2]);
  const more = at('moscow_pact', {cabinet: 'pps'});
  more.F.moscow_talks = 1;
  assert.equal(answer(more, 'wait').F.moscow_talks, 1, 'the round of the card already done stays one');
});

test('2.29, Moskwa: in every other situation the cabinet has signed and the page only informs', () => {
  for (const cabinet of ['out', 'right', 'member', 'expert', 'sanacja']) {
    const c = at('moscow_pact', {cabinet});
    show(c, EVENTS.moscow_pact.scene);
    assert.deepEqual(ids(c.engine), ['seen'], cabinet);
    assert.match(page(c.engine), /Polska i Związek Sowiecki podpisały w Moskwie pakt o nieagresji: .*nie porozumiała się dotąd z Rumunią\./);
    assert.doesNotMatch(page(c.engine), /czeka na podpis/);
    assert.throws(() => PolishForeign.moscowChoose(c.Q, 'sign'), /moscow_pact\.sign/);
    PolishForeign.moscowChoose(c.Q, 'seen');
    assert.deepEqual([c.F.moscow, c.F.west, moved(c)], [1, 43, {}]);
    settledOnce(c, 'cabinet');
  }
});

test('2.29, przyjaźń: our premier signs or evades; Piłsudski minds only while the cabinet is not his and he counts', () => {
  const c = at('prague_friendship', {cabinet: 'pps'});
  show(c, EVENTS.prague_friendship.scene);
  assert.deepEqual(ids(c.engine), ['sign', 'evade']);
  assert.match(page(c.engine), /^.*Adolf Hitler został kanclerzem Niemiec\./s);
  assert.doesNotMatch(page(c.engine), /Premier chce/);
  assert.match(sub(c.engine, 'sign'), /na sojusz\. Stosunki z endecją \(−3\) i z Piłsudskim \(−3\) się pogarszają: endecja zarzuca rządowi, że pakt zamyka sprawę Polaków na Zaolziu, a Piłsudski nie chce wiązać się z Pragą\.$/);
  choose(c, 'sign');
  assert.match(page(c.engine), /podpisują pakt wieczystej przyjaźni\. Paryż przyjmuje tę wiadomość z zadowoleniem\./);
  assert.deepEqual([c.F.west, c.F.prague, c.F.prague_friendship, moved(c)], [45, 2, true, {zln: -3, pilsudski: -3}]);
  settledOnce(c, 'sign');

  const dead = at('prague_friendship', {cabinet: 'pps'});
  dead.S.actors.pilsudski = Object.assign({}, dead.S.actors.pilsudski, {died_at: T(1932, 1)});
  show(dead, EVENTS.prague_friendship.scene);
  assert.match(sub(dead.engine, 'sign'), /na sojusz\. Stosunki z endecją się pogarszają \(−3\), bo zarzuca ona rządowi, że pakt zamyka sprawę Polaków na Zaolziu\.$/);
  choose(dead, 'sign');
  assert.deepEqual(moved(dead), {zln: -3});
  const none = at('prague_friendship', {cabinet: 'pps'});
  delete none.rel.zln;
  delete none.rel.pilsudski;
  assert.deepEqual(moved(answer(none, 'sign')), {}, 'only recorded relations');

  const e = answer(at('prague_friendship', {cabinet: 'pps'}), 'evade');
  assert.match(page(e.engine), /Polska dziękuje za propozycję i do niej nie wraca\./);
  assert.deepEqual([e.F.west, e.F.prague_friendship, moved(e)], [43, false, {}]);
  settledOnce(e, 'evade');
});

test('2.29, przyjaźń: the pact makes an alliance with Prague easier by 15 points, only on the last step', () => {
  const chance = F => Math.round(100 * PolishForeign.pragueChance(F, T(1933, 3)));
  assert.equal(PolishForeign.CARD.prague.friendship, 0.15);
  assert.deepEqual([chance({prague: 2}), chance({prague: 2, prague_friendship: true}), chance({prague: 2, prague_plan: true, prague_offer: true, prague_friendship: true}),
    chance({prague: 1, prague_friendship: true})], [25, 40, 70, 50]);
});

test('2.29, przyjaźń: under another premier PPS leaves it, persuades him for 2 resources or threatens; he signs without a price for us', () => {
  const c = at('prague_friendship', {cabinet: 'member'});
  show(c, EVENTS.prague_friendship.scene);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(page(c.engine), /Premier chce odpowiedzieć wymijająco\./);
  assert.equal(sub(c.engine, 'persuade'), 'Koszt: 2 jednostki środków. Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi. Jeśli się zgodzi, Francja będzie zadowolona, a Praga chętniej zgodzi się później na sojusz.');
  assert.match(sub(c.engine, 'threat'), /więc premier ustąpi, ale jego partia będzie miała nam to za złe \(−3\)\. Francja będzie zadowolona, a Praga chętniej zgodzi się później na sojusz\.$/);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd dziękuje Pradze za propozycję i do niej nie wraca\./);
  assert.deepEqual([c.F.west, c.F.prague_friendship, moved(c)], [43, false, {}]);
  settledOnce(c, 'leave');

  const games = persuasion('prague_friendship');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Polska i Czechosłowacja podpisują pakt/);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd dziękuje Pradze/);
  assert.deepEqual([true, false].map(k => [games[k].F.west, games[k].F.prague_friendship, games[k].S.party_orgs.cash, moved(games[k])]), [[45, true, 3, {}], [43, false, 3, {}]]);

  const t = answer(at('prague_friendship', {cabinet: 'member'}), 'threat');
  assert.match(page(t.engine), /Premier ustępuje przed groźbą\. Polska i Czechosłowacja podpisują/);
  assert.deepEqual([t.F.west, t.F.prague_friendship, moved(t)], [45, true, {psl_piast: -3}]);
  const s = threatToSanacja('prague_friendship');
  assert.match(page(s.false.engine), /Premier nie ustępuje przed groźbą, a my zostajemy w rządzie\. Rząd dziękuje Pradze/);
  assert.deepEqual([true, false].map(k => [s[k].F.prague_friendship, moved(s[k]), !!s[k].S.cabinet.pps_threat_discounted]), [[true, {bbwr: -3}, false], [false, {bbwr: -3}, true]]);
});

test('2.29: the partner options are closed without the resources, before a cabinet with a majority without us and after a failed threat', () => {
  for (const id of ['prague_friendship', 'berlin_declaration', 'minorities_treaty', 'eastern_pact']) {
    const c = at(id, {cabinet: 'member'});
    c.S.party_orgs.cash = 1;
    c.S.cabinet.supporter_ids = ['zln', 'psl_wyzwolenie', 'bbwr'];
    show(c, EVENTS[id].scene);
    assert.deepEqual(['persuade', 'threat'].map(o => [find(c.engine, o).canChoose, sub(c.engine, o)]),
      [[false, 'Wymaga 2 jednostek środków.'], [false, 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.']], id);
    c.S.cabinet.supporter_ids = [];
    c.S.cabinet.pps_threat_discounted = true;
    assert.equal(status(c, id, 'threat').reason, 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.');
    for (const o of ['sign', 'refuse', 'join', 'keep', 'evade', 'criticise', 'seen']) assert.equal(status(c, id, o).available, false, id + '.' + o);
    // The chance of a threat to the sanacja is told in two sentences.
    const s = at(id, {cabinet: 'sanacja'});
    s.S.cabinet.supporter_ids = ['zln', 'bbwr', 'psl_wyzwolenie', 'psl_piast'];
    show(s, EVENTS[id].scene);
    assert.equal(sub(s.engine, 'threat'), 'Koszt: 0 jednostek środków. Im silniejsze nasze związki i Milicja, tym większa szansa, że premier ustąpi. Sanacja będzie miała nam to za złe (−3), a jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.');
  }
});

test('2.29, Berlin: our premier signs — trade for a year, the International and the Left against it, Prague untouched — or rejects', () => {
  const c = at('berlin_declaration', {cabinet: 'pps'});
  c.F.prague = 2;
  show(c, EVENTS.berlin_declaration.scene);
  assert.deepEqual(ids(c.engine), ['sign', 'refuse']);
  assert.match(page(c.engine), /Niemcy wystąpiły z Ligi Narodów/);
  assert.doesNotMatch(page(c.engine), /Premier chce|podpisały w Berlinie/);
  assert.match(sub(c.engine, 'sign'), /Francja ufa nam mniej, Międzynarodówka ma nam za złe umowę z Hitlerem, a niezadowolenie Lewicy PPS wzrasta \(\+4\)\.$/);
  choose(c, 'sign');
  assert.match(page(c.engine), /Polska i Niemcy podpisują deklarację .* Paryż przyjmuje tę wiadomość źle\./);
  const s = shock(c);
  assert.deepEqual([c.F.west, c.F.prague, left(c), PolishSecurity.lsiRelation(c.S) - c.lsi, moved(c)], [38, 2, 34, -5, {}]);
  assert.deepEqual([s.channel, s.value, s.starts_at, s.ends_at], ['output', 0.1, T(1934, 2), T(1935, 2)]);
  settledOnce(c, 'sign');

  const gone = at('berlin_declaration', {cabinet: 'pps', left: false});
  show(gone, EVENTS.berlin_declaration.scene);
  assert.match(sub(gone.engine, 'sign'), /Francja ufa nam mniej, a Międzynarodówka ma nam za złe umowę z Hitlerem\.$/);
  choose(gone, 'sign');
  assert.deepEqual([left(gone), PolishSecurity.lsiRelation(gone.S) - gone.lsi], [0, -5]);

  const r = answer(at('berlin_declaration', {cabinet: 'pps'}), 'refuse');
  assert.match(page(r.engine), /Polska odrzuca propozycję Berlina\./);
  assert.deepEqual([r.F.west, r.F.prague, left(r), PolishSecurity.lsiRelation(r.S), shock(r), moved(r)], [48, 2, 30, r.lsi, undefined, {}]);
  settledOnce(r, 'refuse');
});

test('2.29, Berlin: under another premier leaving it costs the discontent of the Left; persuading and threatening do not', () => {
  const c = at('berlin_declaration', {cabinet: 'member'});
  show(c, EVENTS.berlin_declaration.scene);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(page(c.engine), /Premier chce podpisać\./);
  assert.match(sub(c.engine, 'leave'), /niezadowolenie Lewicy PPS wzrasta \(\+3\), bo nasi ministrowie zostają w rządzie, który układa się z Hitlerem\.$/);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd podpisuje z Niemcami deklarację/);
  assert.deepEqual([c.F.west, c.F.prague, left(c), PolishSecurity.lsiRelation(c.S), !!shock(c), moved(c)], [38, 1, 33, c.lsi, true, {}]);
  settledOnce(c, 'leave');
  const gone = at('berlin_declaration', {cabinet: 'member', left: false});
  show(gone, EVENTS.berlin_declaration.scene);
  assert.match(sub(gone.engine, 'leave'), /produkcja jest trochę wyższa\. Francja ufa Polsce mniej\.$/);
  choose(gone, 'leave');
  assert.equal(left(gone), 0);

  const games = persuasion('berlin_declaration');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Polska odrzuca propozycję Berlina\./);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd podpisuje z Niemcami/);
  assert.deepEqual([true, false].map(k => [games[k].F.west, games[k].F.prague, left(games[k]), !!shock(games[k]), games[k].S.party_orgs.cash]), [[48, 2, 30, false, 3], [38, 1, 30, true, 3]]);
  const t = answer(at('berlin_declaration', {cabinet: 'member'}), 'threat');
  assert.deepEqual([t.F.west, t.F.prague, left(t), moved(t)], [48, 2, 30, {psl_piast: -3}]);
  const s = threatToSanacja('berlin_declaration');
  assert.deepEqual([true, false].map(k => [s[k].F.west, s[k].F.prague, left(s[k]), moved(s[k])]), [[48, 2, 30, {bbwr: -3}], [38, 1, 30, {bbwr: -3}]]);
});

test('2.29, Berlin: PPS outside the cabinet criticises the agreement in the Sejm or is silent; the cabinet signs anyway', () => {
  const first = 'Koszt: 0 jednostek środków. Nasz poseł ostrzega z trybuny, że umowa osłabia sojusz z Francją, a Hitler zerwie ją, kiedy tylko będzie mu wygodnie. ';
  const c = at('berlin_declaration');
  show(c, EVENTS.berlin_declaration.scene);
  assert.deepEqual(ids(c.engine), ['criticise', 'silent']);
  assert.match(page(c.engine), /Polska i Niemcy podpisały w Berlinie .*Rząd ogłasza wielki sukces/);
  assert.doesNotMatch(page(c.engine), /wystąpiły z Ligi|Premier chce/);
  assert.equal(sub(c.engine, 'criticise'), first + 'Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia, ale stosunki z sanacją się pogarszają (−3).');
  assert.match(sub(c.engine, 'silent'), /wchodzi w życie\. Niezadowolenie Lewicy PPS wzrasta \(\+3\), bo partia milczy o umowie z Hitlerem\.$/);
  choose(c, 'criticise');
  assert.match(page(c.engine), /Nasz poseł ostrzega z trybuny Sejmu.*deklaracja wchodzi w życie\./);
  assert.deepEqual([c.F.west, c.F.prague, left(c), PolishSecurity.lsiRelation(c.S) - c.lsi, !!shock(c), moved(c)], [38, 1, 27, 3, true, {bbwr: -3}]);
  settledOnce(c, 'criticise');

  const s = answer(at('berlin_declaration'), 'silent');
  assert.match(page(s.engine), /Klub PPS nie zabiera głosu w sprawie umowy\./);
  assert.deepEqual([s.F.west, s.F.prague, left(s), PolishSecurity.lsiRelation(s.S), moved(s)], [38, 1, 33, s.lsi, {}]);
  settledOnce(s, 'silent');

  // The name of the governing camp, with and without the Left, and without a recorded relation.
  const line = (cabinet, options, spoil = () => {}) => {
    const o = at('berlin_declaration', Object.assign({cabinet}, options));
    spoil(o);
    o.before = Object.assign({}, o.rel);
    show(o, EVENTS.berlin_declaration.scene);
    const text = sub(o.engine, 'criticise').replace(first, '');
    choose(o, 'criticise');
    return [text, moved(o), left(o)];
  };
  assert.deepEqual(line('right'), ['Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia, ale stosunki z endecją się pogarszają (−3).', {zln: -3}, 27]);
  assert.deepEqual(line('piast', {left: false}), ['Międzynarodówka to docenia, ale stosunki z partią premiera się pogarszają (−3).', {psl_piast: -3}, 0]);
  const expert = o => { o.S.cabinet.party = null; };
  assert.deepEqual(line('piast', {}, expert), ['Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia.', {}, 27]);
  assert.deepEqual(line('piast', {left: false}, expert), ['Międzynarodówka to docenia.', {}, 0]);
  assert.deepEqual(line('out', {}, o => { delete o.rel.bbwr; }), ['Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia, ale stosunki z sanacją się pogarszają (−3).', {pilsudski: -3}, 27]);
  const gone = at('berlin_declaration', {left: false});
  show(gone, EVENTS.berlin_declaration.scene);
  assert.equal(sub(gone.engine, 'silent'), 'Koszt: 0 jednostek środków. Deklaracja i tak wchodzi w życie.');
});

test('2.29, Berlin: without a Sejm to speak in the page only informs; leaders in prison do not take the club of PPS from the Sejm', () => {
  for (const [name, set] of [['an imposed cabinet', S => { S.cabinet.imposed = 'national_coup'; }],
    ['a dissolved Sejm', S => { S.parliament.next_election = Object.assign({}, S.parliament.next_election, {kind: 'dissolution'}); }],
    ['no deputies', S => { S.parliament.clubs.find(k => k.id === 'pps').seats = 0; }]]) {
    const c = at('berlin_declaration', {cabinet: 'right'});
    assert.equal(PolishForeign.declarationVariant(c.S), 3);
    set(c.S);
    assert.equal(PolishForeign.declarationVariant(c.S), 4, name);
    show(c, EVENTS.berlin_declaration.scene);
    assert.deepEqual(ids(c.engine), ['seen'], name);
    assert.match(page(c.engine), /Rząd ogłasza wielki sukces/);
    PolishForeign.declarationChoose(c.Q, 'seen');
    assert.deepEqual([c.F.west, c.F.prague, left(c), PolishSecurity.lsiRelation(c.S), !!shock(c), moved(c)], [38, 1, 30, c.lsi, true, {}], name);
    settledOnce(c, 'seen');
  }
  const jailed = at('berlin_declaration');
  jailed.S.chapter_three.revolution = {status: 'ended', outcome: 'defeat', closed: true};
  assert.deepEqual([PolishSecurity.ppsBarred(jailed.S), PolishForeign.declarationVariant(jailed.S)], [true, 3]);
});

test('2.29, mniejszości: our premier keeps the treaty or refuses the control', () => {
  const c = at('minorities_treaty', {cabinet: 'pps'});
  show(c, EVENTS.minorities_treaty.scene);
  assert.deepEqual(ids(c.engine), ['keep', 'refuse']);
  assert.match(page(c.engine), /Związek Sowiecki wstępuje do Ligi Narodów\./);
  assert.doesNotMatch(page(c.engine), /Premier chce/);
  choose(c, 'keep');
  assert.match(page(c.engine), /Polska zostawia traktat w mocy\./);
  assert.deepEqual([c.F.west, moved(c), mobilisation(c), trust(c.S)], [38, {}, 10, c.trust]);
  settledOnce(c, 'keep');
  const r = at('minorities_treaty', {cabinet: 'pps'});
  assert.ok(r.trust.length && r.trust.every(v => v >= 3));
  answer(r, 'refuse');
  assert.match(page(r.engine), /Polska ogłasza w Genewie, że nie będzie odpowiadać przed Ligą Narodów/);
  assert.deepEqual([r.F.west, moved(r), mobilisation(r)], [35, {jewish_rep: -4, other_minorities_rep: -4}, 8]);
  trust(r.S).forEach((v, i) => assert.ok(Math.abs(v - r.trust[i] + 3) < 1e-6, v + ' after ' + r.trust[i]));
  settledOnce(r, 'refuse');
});

test('2.29, mniejszości: under another premier', () => {
  const c = at('minorities_treaty', {cabinet: 'member'});
  show(c, EVENTS.minorities_treaty.scene);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(page(c.engine), /Premier chce odmówić Lidze kontroli\./);
  assert.match(sub(c.engine, 'threat'), /\(−3\)\. Traktat zostanie w mocy: mniejszości nadal będą mogły skarżyć się do Ligi\.$/);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd ogłasza w Genewie, że Polska nie będzie odpowiadać/);
  assert.deepEqual([c.F.west, moved(c), mobilisation(c), trust(c.S)], [35, {jewish_rep: -2, other_minorities_rep: -2}, 10, c.trust]);
  settledOnce(c, 'leave');
  const games = persuasion('minorities_treaty');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Polska zostawia traktat w mocy\./);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd ogłasza w Genewie/);
  assert.deepEqual([true, false].map(k => [games[k].F.west, moved(games[k]), games[k].S.party_orgs.cash]), [[38, {}, 3], [35, {}, 3]]);
  const t = answer(at('minorities_treaty', {cabinet: 'member'}), 'threat');
  assert.deepEqual([t.F.west, moved(t)], [38, {psl_piast: -3}]);
  const s = threatToSanacja('minorities_treaty');
  assert.deepEqual([true, false].map(k => [s[k].F.west, moved(s[k])]), [[38, {bbwr: -3}], [35, {bbwr: -3}]]);
});

test('2.29, pakt wschodni: our premier joins, against the right and Piłsudski, or refuses', () => {
  const c = at('eastern_pact', {cabinet: 'pps'});
  show(c, EVENTS.eastern_pact.scene);
  assert.deepEqual(ids(c.engine), ['join', 'refuse']);
  assert.doesNotMatch(page(c.engine), /Premier chce/);
  assert.match(sub(c.engine, 'join'), /się poprawiają \(\+3\)\. Prawica oskarża rząd, .*stosunki z endecją \(−5\) i z Piłsudskim \(−4\) się pogarszają, a wzburzenie prawicy wzrasta \(\+2\)\.$/);
  choose(c, 'join');
  assert.match(page(c.engine), /Polska odpowiada Paryżowi, że przystąpi do paktu wschodniego\./);
  assert.deepEqual([c.F.west, moved(c), mobilisation(c)], [40, {kpp: 3, zln: -5, pilsudski: -4}, 12]);
  settledOnce(c, 'join');
  const dead = at('eastern_pact', {cabinet: 'pps'});
  dead.S.actors.pilsudski = Object.assign({}, dead.S.actors.pilsudski, {died_at: T(1932, 1)});
  show(dead, EVENTS.eastern_pact.scene);
  assert.match(sub(dead.engine, 'join'), /stosunki z endecją się pogarszają \(−5\), a wzburzenie prawicy wzrasta \(\+2\)\.$/);
  choose(dead, 'join');
  assert.deepEqual(moved(dead), {kpp: 3, zln: -5});
  const r = answer(at('eastern_pact', {cabinet: 'pps'}), 'refuse');
  assert.match(page(r.engine), /Polska odpowiada, że nie wejdzie do paktu, w którym nie ma Niemiec\./);
  assert.deepEqual([r.F.west, moved(r), mobilisation(r)], [30, {}, 10]);
  settledOnce(r, 'refuse');
});

test('2.29, pakt wschodni: under another premier', () => {
  const c = at('eastern_pact', {cabinet: 'member'});
  show(c, EVENTS.eastern_pact.scene);
  assert.deepEqual(ids(c.engine), ['leave', 'persuade', 'threat']);
  assert.match(page(c.engine), /Premier chce odmówić\./);
  choose(c, 'leave');
  assert.match(page(c.engine), /Rząd odpowiada, że Polska nie wejdzie do paktu/);
  assert.deepEqual([c.F.west, moved(c), mobilisation(c)], [30, {}, 10]);
  settledOnce(c, 'leave');
  const games = persuasion('eastern_pact');
  assert.match(page(games.true.engine), /Premier daje się przekonać\. Polska odpowiada Paryżowi/);
  assert.match(page(games.false.engine), /Premier nie daje się przekonać\. Rząd odpowiada/);
  assert.deepEqual([true, false].map(k => [games[k].F.west, moved(games[k]), mobilisation(games[k]), games[k].S.party_orgs.cash]), [[40, {}, 12, 3], [30, {}, 10, 3]]);
  const t = answer(at('eastern_pact', {cabinet: 'member'}), 'threat');
  assert.deepEqual([t.F.west, moved(t), mobilisation(t)], [40, {psl_piast: -3}, 12]);
  const s = threatToSanacja('eastern_pact');
  assert.deepEqual([true, false].map(k => [s[k].F.west, moved(s[k]), mobilisation(s[k])]), [[40, {bbwr: -3}, 12], [30, {bbwr: -3}, 10]]);
});

// The real chapter III, played month by month; `change(Q)` acts on the game at the start of `from`.
function playChapterThree(from, until, change) {
  const engine = january1931('pl'), Q = engine.state.qualities, met = [], pages = {};
  const scenes = Object.values(EVENTS).map(e => e.scene);
  const prefer = ['criticise', 'leave', 'begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn', 'against', 'abstain'];
  let changed = false;
  quiet(() => {
    engine.goToScene('polish_chapter_three');
    for (let steps = 0; steps < 12000 && !(Q.time >= until && engine.state.sceneId === 'main'); steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') {
        pages[Q.time] = page(engine);
        if (!changed && Q.time >= from) { change(Q); changed = true; }
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()));
        continue;
      }
      if (scenes.includes(sid)) met.push([Q.time, sid.replace('polish_event_', ''), ids(engine).join(',')]);
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i, id: c.id || '', ok: c.canChoose !== false})).filter(c => c.ok);
      const c = prefer.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
      engine.choose(c.i);
    }
  });
  return {engine, Q, met, pages, F: Q.S.foreign};
}

test('2.29: in a real chapter III PPS in opposition meets the pact with Moscow and the declaration, and reads the other news', () => {
  const out = playChapterThree(T(1932, 7), T(1934, 12), () => {});
  assert.deepEqual(out.met, [[T(1932, 8), 'moscow_pact', 'seen'], [T(1934, 2), 'berlin_declaration', 'criticise,silent']]);
  assert.deepEqual(Object.keys(EVENTS).map(id => out.F.done[id].choice), ['cabinet', 'cabinet', 'criticise', 'cabinet', 'cabinet']);
  assert.deepEqual([out.F.west, out.F.moscow, out.F.prague], [30, 1, 1]);
  assert.match(out.pages[T(1933, 3)], /Czechosłowacja zaproponowała Polsce pakt przyjaźni/);
  assert.match(out.pages[T(1934, 10)], /Polska ogłosiła w Genewie/);
  assert.match(out.pages[T(1934, 11)], /Polska odmówiła udziału w pakcie wschodnim/);
  for (const t of [T(1932, 9), T(1934, 3)]) assert.doesNotMatch(out.pages[t], /pakt o nieagresji na trzy lata|podpisały w Berlinie/);
  assert.deepEqual(PolishRules.validateState(out.Q.S), []);
});

test('2.29: with ministers in the cabinet of the sanacja the card of the friendship comes in February 1933', () => {
  const out = playChapterThree(T(1933, 1), T(1933, 3), Q => {
    Q.S.cabinet.pps_mode = 'member';
    Q.S.cabinet.partner_ids = ['pps'].concat(Q.S.cabinet.partner_ids.filter(id => id !== 'pps'));
  });
  assert.deepEqual(out.met.at(-1), [T(1933, 2), 'prague_friendship', 'leave,persuade,threat']);
  assert.equal(out.F.done.prague_friendship.choice, 'leave');
});

test('2.29: the pages in English are written in English', () => {
  const polish = /Koszt|jednost|Polska|Rząd |Premier chce|stosunki|nie |undefined/;
  for (const id of Object.keys(EVENTS)) {
    for (const cabinet of ['pps', 'member', 'sanacja', 'out', 'right']) {
      const c = at(id, {cabinet, lang: 'en'});
      if (!due(c, id)) continue;
      show(c, EVENTS[id].scene);
      for (const o of ids(c.engine)) {
        const e = at(id, {cabinet, lang: 'en'});
        show(e, EVENTS[id].scene);
        assert.doesNotMatch(page(e.engine) + JSON.stringify(e.engine.getCurrentChoices().map(x => [x.title, x.subtitle])), polish, id);
        if (find(e.engine, o).canChoose === false || o === 'seen') continue;
        choose(e, o);
        assert.doesNotMatch(page(e.engine), polish, id + '.' + o);
      }
    }
    const n = at(id, {lang: 'en'});
    PolishForeign.settleMonth(n.Q, {t: n.Q.time});
    n.Q.time += 1;
    assert.match(PolishForeign.notice(n.Q), /^(Poland|Czechoslovakia) /);
  }
  for (const [cabinet, words] of [['out', 'with the sanacja'], ['right', 'with the National Democrats'], ['piast', 'with the premier’s party']]) {
    const c = at('berlin_declaration', {cabinet, lang: 'en'});
    show(c, EVENTS.berlin_declaration.scene);
    assert.ok(sub(c.engine, 'criticise').endsWith('The discontent of the Left of PPS falls (−3) and the International appreciates it, but our relations ' + words + ' worsen (−3).'));
  }
});
