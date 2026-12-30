'use strict';

// Z — 2.37 (the user's notes of 30 XII 2026 on 2.35): PSL „Wyzwolenie” as a separate party stays in the cabinet of a party of the Comintern and may form one
// with it, while PSL „Piast” and the united Stronnictwo Ludowe leave; the KPP in the cabinet costs the relation of the army 10 points instead of 20.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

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
const cabinetOf = (partners, supporters) => ({party: 'pps', pm: 'daszynski', mode: 'member', partners, supporters});
const KINDS = {
  alone: cabinetOf(['pps', 'npr']),
  wyzwolenie: cabinetOf(['pps', 'psl_wyzwolenie', 'npr']),
  wyzwolenie_backs: cabinetOf(['pps', 'npr'], ['psl_wyzwolenie']),
  both: cabinetOf(['pps', 'psl_wyzwolenie', 'psl_piast', 'npr']),
  both_back: cabinetOf(['pps', 'npr'], ['psl_wyzwolenie', 'psl_piast']),
  piast_backs: cabinetOf(['pps', 'psl_wyzwolenie', 'npr'], ['psl_piast']),
  only_piast_backs: cabinetOf(['pps', 'npr'], ['psl_piast']),
  kpp: cabinetOf(['pps', 'psl_wyzwolenie', 'kpp']),
};
function game(id, {cabinet = 'alone', lang = 'pl', foreign = {}, when = [1939, 2], formed = [1937, 1]} = {}) {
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
  return {engine, Q, S, F: S.foreign, id};
}

const PATH = {moscow: 2, mutual: {t: 12 * (1938 - 1922) + 5, by: 'x', via: 'foreign_card'}};
// The Comintern dissolved the KPP: the card „KPP rozwiązana” was played.
const dissolved = c => { c.S.chapter_four.cards = Object.assign({}, c.S.chapter_four.cards, {kpp: {choice: 'close', t: T(1938, 8)}}); return c; };
const united = c => { c.S.chapter_three.peasants = {status: 'sl', t: T(1931, 3)}; assert.ok(PolishSecurity.slFormed(c.S)); return c; };
const seats = (c, values) => { for (const id of Object.keys(values)) c.S.parliament.clubs.find(x => x.id === id).seats = values[id]; return c; };
// 444 MPs, 223 are a majority. PPS with `pps` MPs, the national democrats take the difference.
const SPLIT = pps => ({pps, zln: 240 - pps});
const comintern = (cabinet, lang) => game('comintern', {cabinet, lang, when: [1938, 11], foreign: PATH});
const joined = 'Miejsce w Kominternie PPS występuje z Międzynarodówki Socjalistycznej i zostaje polską sekcją Kominternu.';
const KEEPS = ' Rząd zachowuje większość w Sejmie.', FALLS = ' Rząd nie ma już większości i Sejm go odwołuje.';
const PEOPLE = /ludowc|Ludowc|PSL|Piast|Wyzwoleni/;

test('2.37: PSL „Wyzwolenie” as a separate party stays when PPS joins the Comintern', () => {
  // 160 + 40 + 30: a majority with PSL „Wyzwolenie”, none without it.
  const c = show(dissolved(comintern('wyzwolenie')));
  assert.equal(PolishGovernment.majorityWithout(c.Q, ['psl_wyzwolenie'], 0), false);
  assert.ok(sub(c, 'join').endsWith('niezadowolenie Lewicy spada (−6), a Zachód ufa nam mniej.'), sub(c, 'join'));
  assert.doesNotMatch(sub(c, 'join'), PEOPLE);
  const before = c.S.cabinet.majority;
  choose(c, 'join');
  assert.equal(page(c), joined);
  assert.deepEqual([c.F.comintern, c.S.cabinet.status, c.S.cabinet.majority, c.S.cabinet.partner_ids], ['joined', 'active', before, ['pps', 'psl_wyzwolenie', 'npr']]);
  // The same when it only backs the cabinet.
  const backed = show(dissolved(comintern('wyzwolenie_backs')));
  assert.doesNotMatch(sub(backed, 'join'), PEOPLE);
  choose(backed, 'join');
  assert.equal(page(backed), joined);
  assert.deepEqual([backed.S.cabinet.status, backed.S.cabinet.supporter_ids], ['active', ['psl_wyzwolenie']]);
});

test('2.37: of both parties of the ludowcy only PSL „Piast” leaves, and the cabinet falls only without a majority', () => {
  const FALL = ' Bez PSL „Piast” rząd nie ma większości w Sejmie i upadnie.';
  for (const [pps, falls] of [[160, false], [153, false], [152, true], [140, true]]) {
    const c = show(seats(dissolved(comintern('both')), SPLIT(pps)));
    assert.ok(sub(c, 'join').endsWith('niezadowolenie Lewicy spada (−6), PSL „Piast” wychodzi z rządu, a Zachód ufa nam mniej.' + (falls ? FALL : '')), pps + ': ' + sub(c, 'join'));
    choose(c, 'join');
    assert.equal(page(c), joined + ' PSL „Piast” opuszcza rząd na znak protestu.' + (falls ? FALLS : KEEPS), String(pps));
    assert.deepEqual([c.S.cabinet.status, c.S.cabinet.partner_ids], [falls ? 'caretaker' : 'active', ['pps', 'psl_wyzwolenie', 'npr']], String(pps));
  }
});

test('2.37: PSL „Piast” that only backs the cabinet withdraws its support, also when PSL „Wyzwolenie” has ministers', () => {
  for (const [cabinet, partners] of [['piast_backs', ['pps', 'psl_wyzwolenie', 'npr']], ['only_piast_backs', ['pps', 'npr']]]) {
    const falls = cabinet === 'only_piast_backs', c = show(dissolved(comintern(cabinet)));
    assert.ok(sub(c, 'join').includes(', PSL „Piast” przestaje popierać rząd, a Zachód ufa nam mniej.'), sub(c, 'join'));
    assert.equal(sub(c, 'join').includes('upadnie'), falls);
    choose(c, 'join');
    assert.equal(page(c), joined + ' PSL „Piast” cofa rządowi poparcie na znak protestu.' + (falls ? FALLS : KEEPS));
    assert.deepEqual([c.S.cabinet.partner_ids, c.S.cabinet.supporter_ids], [partners, []]);
  }
});

test('2.37: a clause on PSL „Piast” that opens the sentence', () => {
  const c = dissolved(comintern('both'));
  for (const id of ['centrum', 'lewica']) c.S.actors.pps.factions[id].spent = true;
  assert.ok(sub(show(c), 'join').endsWith('(+4 jednostki środków). PSL „Piast” wychodzi z rządu, a Zachód ufa nam mniej.'), sub(c, 'join'));
});

test('2.37: the united Stronnictwo Ludowe leaves as a whole, with the words of 2.35', () => {
  const c = show(united(dissolved(comintern('both'))));
  assert.ok(sub(c, 'join').endsWith('niezadowolenie Lewicy spada (−6), ludowcy wychodzą z rządu, a Zachód ufa nam mniej. Bez ludowców rząd nie ma większości w Sejmie i upadnie.'), sub(c, 'join'));
  choose(c, 'join');
  assert.equal(page(c), joined + ' Ludowcy opuszczają rząd na znak protestu.' + FALLS);
  assert.deepEqual([c.S.cabinet.status, c.S.cabinet.partner_ids], ['caretaker', ['pps', 'npr']]);
  const kept = show(seats(united(dissolved(comintern('both'))), SPLIT(200)));
  assert.doesNotMatch(sub(kept, 'join'), /upadnie/);
  choose(kept, 'join');
  assert.equal(page(kept), joined + ' Ludowcy opuszczają rząd na znak protestu.' + KEEPS);
  const backs = show(united(dissolved(comintern('both_back'))));
  assert.ok(sub(backs, 'join').includes(', ludowcy przestają popierać rząd, a Zachód ufa nam mniej. Bez ludowców rząd'), sub(backs, 'join'));
  choose(backs, 'join');
  assert.equal(page(backs), joined + ' Ludowcy cofają rządowi poparcie na znak protestu.' + FALLS);
  assert.deepEqual(backs.S.cabinet.supporter_ids, []);
});

test('2.37: PSL „Wyzwolenie” stays after the merger with the KPP, the united Stronnictwo Ludowe does not', () => {
  const merger = () => seats(comintern('kpp'), SPLIT(175));
  const c = show(merger());
  assert.doesNotMatch(sub(c, 'join'), PEOPLE);
  choose(c, 'join');
  assert.equal(page(c), 'Zjednoczenie z komunistami PPS i KPP łączą się w Polską Zjednoczoną Partię Robotniczą (PZPR), która przystępuje do Kominternu.');
  // 175 + 14 + 40.
  assert.deepEqual([c.F.comintern, c.S.cabinet.status, c.S.cabinet.majority, c.S.cabinet.support_seats, c.S.cabinet.partner_ids], ['merged', 'active', true, 229, ['pps', 'psl_wyzwolenie']]);
  const sl = show(united(merger()));
  assert.ok(sub(sl, 'join').includes('ludowcy wychodzą z rządu'), sub(sl, 'join'));
  choose(sl, 'join');
  assert.ok(page(sl).endsWith(' Ludowcy opuszczają rząd na znak protestu.' + FALLS), page(sl));
  assert.deepEqual(sl.S.cabinet.partner_ids, ['pps']);
});

test('2.37: which cabinets a party of the Comintern can form with the ludowcy', () => {
  const PIAST = ['PSL Piast will not enter a cabinet with a party that belongs to the Comintern.', 'PSL „Piast” nie wejdzie do rządu z partią, która należy do Kominternu.'];
  const PEOPLES = ['The ludowcy will not enter a cabinet with a party that belongs to the Comintern.', 'Ludowcy nie wejdą do rządu z partią, która należy do Kominternu.'];
  const status = (c, id) => PolishGovernment.configurationStatus(c.Q, id);
  for (const [lang, i] of [['en', 0], ['pl', 1]]) for (const membership of ['joined', 'merged']) {
    const c = dissolved(comintern('alone', lang));
    const free = ['left_minority', 'left_labour', 'united_left'].map(id => status(c, id));
    c.F.comintern = membership;
    for (const id of ['centre', 'centre_left', 'broad_centre', 'national_unity']) assert.deepEqual([status(c, id).available, status(c, id).reason], [false, PIAST[i]], id);
    assert.deepEqual(['left_minority', 'left_labour', 'united_left'].map(id => status(c, id)), free, 'the Comintern changes nothing for PSL „Wyzwolenie”');
    united(c);
    for (const id of ['sl_left', 'centre_left', 'broad_centre']) assert.deepEqual([status(c, id).available, status(c, id).reason], [false, PEOPLES[i]], id);
    // One half of the Stronnictwo Ludowe: the earlier reason comes first.
    assert.equal(status(c, 'left_labour').reason, ['The People’s Party enters a cabinet only as a whole.', 'Stronnictwo Ludowe wchodzi do rządu tylko w całości.'][i]);
    c.F.comintern = 'left';
    for (const id of ['sl_left', 'broad_centre']) assert.ok(!PIAST.concat(PEOPLES).includes(status(c, id).reason), id);
  }
});

test('2.37: the English texts on PSL Piast', () => {
  const falls = show(seats(dissolved(comintern('both', 'en')), SPLIT(140)));
  assert.ok(sub(falls, 'join').includes(', PSL Piast leaves the cabinet, and the West trusts us less. Without PSL Piast the cabinet has no majority in the Sejm and will fall.'), sub(falls, 'join'));
  choose(falls, 'join');
  assert.ok(page(falls).endsWith(' PSL Piast leaves the cabinet in protest. The cabinet no longer has a majority, and the Sejm dismisses it.'), page(falls));
  const backs = show(dissolved(comintern('piast_backs', 'en')));
  assert.ok(sub(backs, 'join').includes(', PSL Piast stops backing the cabinet, and the West trusts us less.'), sub(backs, 'join'));
  choose(backs, 'join');
  assert.ok(page(backs).endsWith(' PSL Piast withdraws its support from the cabinet in protest. The cabinet keeps its majority in the Sejm.'), page(backs));
});

test('2.37: the KPP in the cabinet costs the relation of the army 10 points, 10 more at the Interior, and 5 when it only backs the cabinet', () => {
  const X = PolishSecurity.ARMY4;
  assert.deepEqual([X.kpp_cabinet, X.kpp_support, X.kpp_interior], [-10, -5, -10]);
  const c = game('none', {cabinet: 'kpp', when: [1937, 5]}), relation = () => PolishSecurity.armyRelation(c.S);
  c.F.army_goodwill = 30; // away from the ends of the scale
  const inside = relation();
  c.S.cabinet.portfolios.interior = 'kpp';
  assert.equal(relation(), inside - 10);
  c.S.cabinet.portfolios.interior = 'expert';
  c.S.cabinet.partner_ids = ['pps', 'psl_wyzwolenie'];
  assert.equal(relation(), inside + 10);
  c.S.cabinet.supporter_ids = ['kpp'];
  assert.equal(relation(), inside + 5);
});

// ---- The achievements after the garrisons (O1 C) ----------------------------------------------------------------------------------------------------------------

const SEPTEMBER = ['september', 'elected_government', 'premier_september'];
const LAW_OF_1922 = [{law: 'ordinary'}];
// The game at the end of August 1939 under a premier of PPS, in a Sejm elected under the ordinary law; `accept` or `refuse` is played on the card of the garrisons.
const august = (answer, foreign = {}, lang) => {
  const c = game('soviet_garrisons', {lang, when: [1939, 5], foreign: Object.assign({}, PATH, {air: 'accepted', air_t: T(1939, 2)}, foreign)});
  // Z — 2.39: the military do not answer the consent with a coup.
  c.S.rng.rolls['foreign:garrisons:coup'] = 0.999;
  if (answer) choose(show(c), answer);
  c.Q.sejm_results = LAW_OF_1922;
  c.S.achievements = {earned: {}};
  c.Q.time = T(1939, 9);
  return c;
};
const finish = (c, reason = 'end_of_august_1939') => { Object.assign(c.S.chapter, {status: 'ended', reason}); PolishTopbar.checkAchievements(c.Q); return c; };
const atTheEnd = c => SEPTEMBER.concat('summer_1941').filter(id => c.S.achievements.earned[id] !== undefined);

test('2.37: after the garrisons the end of August 1939 gives „Lato 1941” and none of the three achievements of September', () => {
  const c = august('accept');
  assert.equal(c.F.garrisons, 'accepted');
  c.S.chapter.status = 'active';
  PolishTopbar.checkAchievements(c.Q);
  assert.deepEqual(atTheEnd(c), [], 'nothing before the end');
  finish(c);
  assert.equal(PolishSecurity.septemberView(c.Q), 'garrisons');
  assert.deepEqual(atTheEnd(c), ['summer_1941']);
  assert.ok(PolishTopbar.achievementsReport(c.Q).includes('„Lato 1941”'));
  assert.deepEqual(atTheEnd(finish(august('accept'), 'soviet_coup')), [], 'only at the end of August 1939');
});

test('2.37: on the usual September 1939 „Lato 1941” is not earned and the three achievements are', () => {
  for (const c of [august('refuse'), august(null), august(null, {air: null, air_t: null})]) {
    assert.notEqual(c.F.garrisons, 'accepted');
    assert.equal(c.F.moscow, 2, 'the pact of mutual assistance is in force');
    assert.deepEqual(atTheEnd(finish(c)), SEPTEMBER);
  }
  // Each of the three keeps its own condition.
  const right = august(null);
  right.S.cabinet.party = 'psl_piast';
  assert.deepEqual(atTheEnd(finish(right)), ['september', 'elected_government']);
  const law = august(null);
  law.Q.sejm_results = [{law: 'sanacja'}];
  assert.deepEqual(atTheEnd(finish(law)), ['september', 'premier_september']);
});

test('2.37: „Lato 1941” — the texts and the place on the page of the achievements', () => {
  const a = PolishTopbar.ACHIEVEMENTS.find(x => x.id === 'summer_1941'), ids = PolishTopbar.ACHIEVEMENTS.map(x => x.id);
  assert.deepEqual([a.name, a.desc, a.end], [['Summer 1941', 'Lato 1941'],
    ['Garrisons of the Red Army stand in Poland, and the war with Germany comes only in 1941.', 'W Polsce stoją garnizony Armii Czerwonej, a wojna z Niemcami przychodzi dopiero w 1941 roku.'], true]);
  assert.equal(ids.indexOf('summer_1941'), ids.indexOf('front_vistula') + 1);
  for (const [lang, i, group] of [['en', 0, 'September 1939'], ['pl', 1, 'Wrzesień 1939']]) {
    const c = finish(august('accept', {}, lang)), last = PolishTopbar.achievementsPage(c.Q, 'game').split('<br><br>').pop();
    assert.ok(last.startsWith('<em>' + group + '</em><br>'), last);
    assert.ok(last.endsWith('<br>■ <strong>' + a.name[i] + '.</strong> ' + a.desc[i]), last);
    assert.equal((last.match(/■/g) || []).length, 1, last);
  }
});

test('2.37: in a Soviet Poland the epilogue is not „Lato 1941”, so the achievement is not earned', () => {
  const c = finish(august('accept', {}, 'pl'));
  const earned = () => PolishTopbar.ACHIEVEMENTS.find(x => x.id === 'summer_1941').test(c.Q, c.S);
  assert.equal(earned(), true);
  c.S.cabinet.soviet = true;
  c.S.chapter_three.soviet = c.S.chapter_three.soviet || {t: T(1939, 6)};
  assert.equal(PolishSecurity.septemberRegime(c.S), 'soviet');
  assert.equal(earned(), false);
});

test('2.37: after a defeated coup of the supporters of the Soviet Union PPS forms no cabinet with the communists and takes no support from them', () => {
  const WHY = 'Po nieudanym przewrocie PPS nie utworzy rządu z komunistami.';
  const why = (c, id) => PolishGovernment.configurationStatus(c.Q, id).reason;
  const c = game('none', {cabinet: 'kpp', when: [1939, 8]});
  for (const id of ['workers_front', 'united_left']) assert.notEqual(why(c, id), WHY, id);
  c.F.soviet_coup = {due: T(1939, 7), kind: 'air', outcome: 'defended', t: T(1939, 7), chance: 0.43, kpp: 'in'};
  for (const id of ['workers_front', 'united_left']) assert.equal(why(c, id), WHY, id);
  assert.notEqual(why(c, 'left_labour'), WHY);
  PolishRules.setLanguage('en');
  assert.equal(why(c, 'workers_front'), 'After the failed coup PPS forms no cabinet with the communists.');
  PolishRules.setLanguage('pl');
  // The switch of the support from outside is gone too.
  PolishGovernment.enterFormation(c.Q);
  PolishGovernment.setDraft(c.Q, 'configuration_id', 'left_labour');
  PolishGovernment.setDraft(c.Q, 'pps_mode', 'member');
  assert.throws(() => PolishGovernment.setDraft(c.Q, 'kpp_support', true), /no support of the KPP/);
  c.F.soviet_coup.outcome = 'cancelled';
  assert.notEqual(why(c, 'workers_front'), WHY);
});
