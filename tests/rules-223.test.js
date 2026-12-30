'use strict';

// Z — 2.23 (stage 11, the user's answers of 28 XII 2026: E1A, E2A, E3, E4A, E5A, E6 without „Jedna partia”, E7A): after the balance of
// chapter IV comes the epilogue of September 1939, one page without numbers: the German attack of 1 September, the fast advance though the
// Polish army fights back, and what becomes of the government; in Soviet Poland the end of August without the attack. Then the page of the
// end with the balance, the achievements of this game and a new game, and three achievements of September 1939.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
let saved = null;
const load = () => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER4_START;
  }
  return saved;
};
// The state of chapter IV (the cabinet of the sanacja, PPS in opposition), ended after August 1939.
function september(lang = 'en') {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S;
  Q.time = T(1939, 9);
  Object.assign(S.chapter, {status: 'ended', reason: 'end_of_august_1939', trigger_id: 'end_of_august_1939'});
  // Z — 2.34: the readiness that the months of chapter IV without PPS leave (a save of 1935 taken straight to September has less).
  PolishForeign.state(S, Q.time).army = 36;
  return {engine, Q, S};
}
const view = Q => { const regime = PolishSecurity.septemberView(Q); return {regime, text: [Q.pl_epi_date, Q.pl_epi_1, Q.pl_epi_2, Q.pl_epi_3, Q.pl_epi_4].join('\n')}; };

test('2.23 E3: the epilogue under the sanacja — the attack, the fast advance, the cabinet leaves the capital, Warsaw defends itself', () => {
  const {Q, S} = september('pl');
  assert.equal(S.cabinet.sanacja, true);
  const v = view(Q);
  assert.equal(v.regime, 'camp');
  assert.equal(Q.pl_epi_date, 'Wrzesień 1939');
  assert.equal(Q.pl_epi_1, '1 września 1939 roku o świcie wojska niemieckie bez wypowiedzenia wojny przekraczają granice Polski od zachodu, północy i południa.');
  assert.equal(Q.pl_epi_2, 'Polskie wojsko stawia opór, ale niemieckie dywizje pancerne posuwają się szybko, a samoloty bombardują miasta. Po tygodniu czołgi stają pod Warszawą.');
  assert.equal(Q.pl_epi_3, 'Rząd sanacji opuszcza stolicę w pierwszym tygodniu wojny i przenosi się coraz dalej na południowy wschód, w stronę granicy z Rumunią.');
  assert.equal(Q.pl_epi_4, 'W Warszawie zostają żołnierze i mieszkańcy, a robotnicy z PPS tworzą ochotnicze bataliony. Stolica się broni.');
  // E2A: no numbers; E7A: no foreign policy.
  assert.doesNotMatch(v.text, /\(\+|\(−|%|Monachium|Ribbentrop|gwarancj/);
});

test('2.23 E3: what becomes of the government — the Military Government, the national democrats, the right, our cabinet and the others', () => {
  const {Q, S} = september();
  const c = S.cabinet, regime = () => view(Q).regime;
  c.imposed = 'army_coup';
  assert.equal(regime(), 'army');
  assert.match(Q.pl_epi_3, /^The Military Government and the command of the army leave the capital/);
  c.imposed = 'national_coup';
  assert.equal(regime(), 'national');
  assert.match(Q.pl_epi_3, /^The cabinet of the national democrats leaves the capital/);
  Object.assign(c, {imposed: undefined, sanacja: false, party: 'zln', partner_ids: ['zln', 'pschd']});
  assert.equal(regime(), 'right');
  assert.match(Q.pl_epi_3, /^The cabinet of the right leaves the capital/);
  Object.assign(c, {party: 'pps', partner_ids: ['pps', 'psl_wyzwolenie'], pps_mode: 'member'});
  assert.equal(regime(), 'pps');
  assert.equal(Q.pl_epi_3, 'Our cabinet stays in Warsaw until the last moment and then moves east, to go on leading the state and the war.');
  assert.equal(Q.pl_epi_4, 'Our people stay in the capital: the workers of PPS and of the unions form volunteer battalions and defend the city together with the army.');
  Object.assign(c, {party: 'psl_wyzwolenie', pps_mode: 'member'});
  assert.equal(regime(), 'pps_member');
  assert.match(Q.pl_epi_3, /^The cabinet in which our ministers sit leaves the capital/);
  assert.match(Q.pl_epi_4, /^Soldiers and the people of the city stay in Warsaw/);
  c.pps_mode = 'external_support';
  assert.equal(regime(), 'pps_support');
  assert.match(Q.pl_epi_3, /^The cabinet we back in the Sejm leaves the capital/);
  Object.assign(c, {pps_mode: 'opposition', partner_ids: ['psl_wyzwolenie', 'npr']});
  assert.equal(regime(), 'other');
  assert.match(Q.pl_epi_3, /^The cabinet leaves the capital in the first week of the war/);
});

test('2.23: a civil war still going on when the Germans attack', () => {
  const {Q, S} = september('pl');
  S.chapter_three.revolution = {status: 'war'};
  view(Q);
  assert.match(Q.pl_epi_1, /^Wojna domowa jeszcze trwa, gdy 1 września 1939 roku o świcie wojska niemieckie/);
});

// Z — 2.35: the end of Soviet Poland is told to the summer of 1941, or to September 1939 on its own path (rules-235).
test('2.23 E4A, 2.35: in Soviet Poland the end of August 1939 without the usual attack', () => {
  const {Q, S} = september('pl');
  S.chapter_three.soviet = {since: T(1936, 5), chapter: 4, kpp_leads: false, refusals: 0, cards: {}, merged: false, own_path: false, purge: null};
  Object.assign(S.cabinet, {soviet: true, sanacja: false, party: 'pps', status: 'active'});
  const v = view(Q);
  assert.equal(v.regime, 'soviet');
  assert.equal(Q.pl_epi_date, 'Lato 1941');
  assert.equal(Q.pl_epi_1, 'Koniec sierpnia 1939 roku. Hitler i Stalin podpisują pakt o nieagresji i dzielą Europę Wschodnią na strefy wpływów; Polska radziecka należy do strefy sowieckiej. Wojny z Niemcami na razie nie ma.');
  assert.equal(Q.pl_epi_2, 'Polska jest państwem radzieckim, a rządzi nią Tymczasowy Rząd Ludowy. Kieruje nim PPS, a komuniści są w nim mniejszym partnerem.');
  assert.equal(Q.pl_epi_3, 'Latem 1941 roku Niemcy uderzają na Związek Sowiecki, a pierwsze bitwy tej wojny toczą się w Polsce radzieckiej. Jej wojsko walczy pod dowództwem Armii Czerwonej.');
  assert.equal(Q.pl_epi_4, '');
  assert.doesNotMatch(v.text, /1 września|przekraczają granice/);
  S.chapter_three.soviet.purge = {outcome: 'own'};
  view(Q);
  assert.match(Q.pl_epi_1, /która poszła własną drogą/);
});

test('2.23 E6: three achievements of September 1939, read at the end of chapter IV', () => {
  const {Q, S} = september();
  delete S.achievements;
  const earned = () => { PolishTopbar.checkAchievements(Q); return Object.keys(S.achievements.earned); };
  // Under the cabinet of the sanacja after the election under its law of 1935.
  Q.sejm_results.push({law: 'sanacja'});
  let now = earned();
  assert.ok(now.includes('september'));
  assert.ok(!now.includes('elected_government') && !now.includes('premier_september'));
  // A cabinet of PPS after an election under the ordinary law.
  delete S.achievements;
  Q.sejm_results.push({law: undefined});
  Object.assign(S.cabinet, {sanacja: false, party: 'pps', pps_mode: 'member', status: 'active'});
  now = earned();
  assert.ok(now.includes('september') && now.includes('elected_government') && now.includes('premier_september'), now.join(', '));
  // Not before the end of chapter IV, not under a cabinet imposed by a coup, not after the merger into the PZPR.
  delete S.achievements;
  S.chapter.status = 'active';
  assert.ok(!earned().some(id => ['september', 'elected_government', 'premier_september'].includes(id)));
  S.chapter.status = 'ended';
  delete S.achievements;
  Object.assign(S.cabinet, {party: 'bbwr', pps_mode: 'opposition', sanacja: true, imposed: 'army_coup'});
  assert.ok(!earned().includes('elected_government'));
  delete S.achievements;
  S.chapter_three.soviet = {merged: true};
  assert.ok(!earned().includes('september'), 'PPS merged into the PZPR');
  PolishTopbar.achievementsPage(Q, 'game');
  assert.match(Q.pl_ach_page, /<em>September 1939<\/em><br>/);
});

test('2.23 E1A, E5A: the pages of the epilogue and of the end, the achievements of this game and back, in Polish', () => {
  const {engine, Q} = september('pl');
  engine.goToScene('polish_chapter_four');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.epilog');
  const text = page(engine);
  assert.match(text, /Wrzesień 1939/);
  assert.match(text, /1 września 1939 roku o świcie wojska niemieckie/);
  assert.match(text, /Stolica się broni\./);
  assert.deepEqual(ids(engine), ['@end']);
  choose(engine, '@end');
  assert.match(page(engine), /Na tym kończy się ta gra\. Możesz jeszcze raz przeczytać bilans czwartego rozdziału, obejrzeć osiągnięcia tej gry albo zacząć nową\./);
  assert.deepEqual(ids(engine), ['@polish_chapter_report', '@achievements', '@new_game']);
  choose(engine, '@achievements');
  assert.match(page(engine), /Osiągnięcia tej gry/);
  assert.match(page(engine), /Wrzesień 1939/);
  assert.match(page(engine), /W tej grze: \d+ z 26/);
  choose(engine, '@back');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.end');
  // Without a browser the new game only shows its page; in the browser it begins the game anew.
  choose(engine, '@new_game');
  assert.match(page(engine), /Zaczyna się nowa gra\./);
  assert.equal(Q.pl_c4_next, 'epilog');
});

test('2.23 E5A: the page of the end after the purge offers the achievements and a new game too', () => {
  const {engine, Q, S} = september('pl');
  S.chapter.reason = 'purge';
  S.chapter_three.soviet = {since: T(1936, 5), chapter: 4, kpp_leads: false, merged: false, purge: {outcome: 'name'}};
  engine.goToScene('polish_chapter_four');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.purge');
  assert.match(page(engine), /obejrzeć osiągnięcia tej gry albo zacząć nową\./);
  assert.deepEqual(ids(engine), ['@polish_chapter_report', '@achievements', '@new_game']);
  choose(engine, '@achievements');
  choose(engine, '@back');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.purge');
  assert.equal(Q.pl_c4_next, 'purge');
});
