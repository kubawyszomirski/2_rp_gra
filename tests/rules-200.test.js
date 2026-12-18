'use strict';

// Z — 2.00 (the path with the minorities; the user's decisions of 18 XII 2026): no card of its own; the path is open while multinationality
// works, PPS keeps a line of cooperation with the Jewish organisations, does not polonise and does not govern with the national democrats,
// has made two choices for the minorities and the Bund trusts it at 60 (N2A, D4A); it opens the joint self-defence with the Bund in the
// event „Bojówki na uniwersytetach” (XI 1931, once, N5A, without a questioning in the Sejm) and the joint list with the Bund and the worker
// and peasant parties of the minorities (N4A, D3A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => c.id === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
function playToEvent(engine, sceneId, until) {
  const Q = engine.state.qualities;
  quietly(() => {
    engine.goToScene('polish_chapter_three');
    for (let n = 0; n < 5000 && engine.state.sceneId !== sceneId && Q.time < until; n++) {
      if (engine.state.sceneId === 'main') {
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'an action in ' + H.ym(Q.time));
        continue;
      }
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
      const c = ['begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn'].map(p => open.find(o => o.id && o.id.endsWith('.' + p))).find(Boolean) ||
        open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  assert.equal(engine.state.sceneId, sceneId, sceneId + ' came before ' + H.ym(until));
}
// The path opened as a player who held to it would have it: multinationality working, a second choice for the minorities (the line of broad
// cooperation announced on its card) and the Bund at 60 after two joint actions.
function openPath(Q) {
  const S = Q.S, P = S.actors.pps.profile;
  PolishRules.seedProfile(Q, 'federalism', 30, null);
  P.announced = Object.assign({}, P.announced || {}, {jewish_cooperation: 'broad'});
  S.actors.pps.strategy.jewish_cooperation = 'broad';
  PolishParty.bundJointAction(Q, {id: 'test:strike-1', result: 'success'});
  PolishParty.bundJointAction(Q, {id: 'test:strike-2', result: 'success'});
  assert.equal(PolishParty.minorityPath(S).open, true, PolishParty.minorityPath(S).reason);
}

test('2.00: the path is closed at the start of chapter III and says why, each condition in turn', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  let path = PolishParty.minorityPath(S);
  assert.equal(path.open, false);
  assert.equal(path.reason, 'Tylko gdy działa charakterystyka „Wielonarodowość”.');
  PolishRules.seedProfile(Q, 'federalism', 30, null);
  path = PolishParty.minorityPath(S);
  assert.equal(path.choices, 1, 'the condemnation of the pacification of chapter II');
  assert.equal(path.reason, 'Wymaga co najmniej dwóch decyzji PPS na rzecz mniejszości.');
  S.actors.pps.profile.announced = Object.assign({}, S.actors.pps.profile.announced || {}, {slavic_autonomy: 'federation'});
  path = PolishParty.minorityPath(S);
  assert.equal(path.choices, 2);
  assert.equal(path.reason, 'Wymaga większego zaufania Bundu: wspólnych strajków i wspólnych akcji w miastach.');
  S.actors.bund.trust = 60;
  assert.equal(PolishParty.minorityPath(S).open, true);
  // D4A: the path closes by itself.
  S.actors.pps.strategy.jewish_cooperation = 'none';
  assert.equal(PolishParty.minorityPath(S).reason, 'Nie przy linii „Bez współpracy” z organizacjami żydowskimi.');
  S.actors.pps.strategy.jewish_cooperation = 'labour_only';
  S.actors.pps.strategy.slavic_autonomy = 'polonisation';
  assert.equal(PolishParty.minorityPath(S).reason, 'Nie przy linii „Polonizacja” mniejszości słowiańskich.');
  S.actors.pps.strategy.slavic_autonomy = 'regional_autonomy';
  S.cabinet = Object.assign({}, S.cabinet, {sanacja: false, party: 'zln', partner_ids: ['zln', 'pps'], supporter_ids: []});
  assert.equal(PolishParty.minorityPath(S).reason, 'Nie wtedy, gdy PPS rządzi razem z endecją.');
});

test('2.00: a choice for the minorities counts once, whatever month it was taken in, and beyond the limit of the log', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  const before = PolishParty.minorityChoices(S).length;
  PolishRules.seedProfile(Q, 'federalism', 1, 'chapter_three:test:t' + Q.time);
  Q.time += 1;
  PolishRules.seedProfile(Q, 'federalism', 1, 'chapter_three:test:t' + Q.time);
  assert.equal(PolishParty.minorityChoices(S).length, before + 1);
  assert.ok(S.actors.pps.profile.federal_causes.indexOf('chapter_three:test') >= 0);
  // Other characteristics are not choices for the minorities; the log may lose old entries, the list keeps them.
  for (let n = 0; n < 220; n++) PolishRules.seedProfile(Q, 'reformism', 0.01, 'test:reform:' + n);
  assert.equal(PolishParty.minorityChoices(S).length, before + 1);
});

test('2.00: the joint actions with the Bund in the towns raise the trust of the Bund like a joint strike', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  PolishRules.seedProfile(Q, 'federalism', 30, null);
  PolishRules.seedProfile(Q, 'urban', 30, null);
  const trust = S.actors.bund.trust;
  PolishParty.pairActionChoose(Q, 'bund');
  assert.equal(S.actors.bund.trust, trust + 5);
  assert.ok(PolishParty.minorityChoices(S).indexOf('pair_action:bund') >= 0);
});

test('2.00: the squads at the universities in XI 1931: a rally, silence, and the self-defence greyed without good relations with the Bund or the Jews', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_university_squads', T(1932, 3));
  assert.equal(H.ym(Q.time), '1931-11');
  assert.match(page(engine), /W listopadzie 1931 roku na uniwersytecie w Wilnie bojówki studentów narodowców/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['defence', 'rally', 'silence']);
  const defence = choice(engine, 'polish_event_university_squads.defence');
  assert.equal(defence.canChoose, false);
  assert.match(flat(defence.subtitle), /Wymaga dobrych stosunków z Bundem albo z posłami żydowskimi/);
  assert.doesNotMatch(JSON.stringify(engine.getCurrentChoices()), /Interpelacja/);
  const cash = S.party_orgs.cash, jews = S.actors.relations.jewish_rep, trust = S.actors.bund.trust;
  choose(engine, 'polish_event_university_squads.rally');
  assert.match(page(engine), /PPS i organizacje żydowskie zwołują wiec przeciw przemocy na uczelniach/);
  assert.equal(S.chapter_three.squads.choice, 'rally');
  assert.ok(Math.abs(S.party_orgs.cash - (cash - 1)) < 0.011);
  assert.ok(S.actors.relations.jewish_rep > jews);
  assert.equal(S.actors.bund.trust, trust + 5, 'a joint action while the line keeps cooperation');
  assert.equal(PolishSecurity.squadsDue(Q), false, 'once');
});

test('2.00: the joint self-defence with the Bund on an open path', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_university_squads', T(1932, 3));
  openPath(Q);
  const militia = S.militia.strength, trust = S.actors.bund.trust, zln = S.actors.relations.zln, choices = PolishParty.minorityChoices(S).length;
  const jewishWorkers = () => S.society.cells.filter(c => c.identity_id === 'jewish' && c.class_id === 'workers').reduce((n, c) => n + c.mass * c.propensity.pps, 0);
  const before = jewishWorkers();
  assert.equal(PolishSecurity.squadsStatus(Q, 'defence').available, true);
  PolishSecurity.squadsChoose(Q, 'defence');
  assert.equal(S.militia.strength, Math.round(militia * 0.95));
  assert.equal(S.actors.bund.trust, trust + 5);
  assert.ok(S.actors.relations.zln <= zln);
  assert.ok(jewishWorkers() > before, 'the Jewish workers come closer');
  assert.equal(PolishParty.minorityChoices(S).length, choices + 1);
  assert.match(Q.pl_c3u_result, /Squads of the Milicja and of the Bund stand at the gates of the universities/);
});

test('2.00: silence calms the Centre and costs the trust of the Bund', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_university_squads', T(1932, 3));
  const trust = S.actors.bund.trust, cash = S.party_orgs.cash;
  PolishSecurity.squadsChoose(Q, 'silence');
  assert.equal(S.actors.bund.trust, trust - 5);
  assert.equal(S.party_orgs.cash, cash);
});

// The window of the joint lists opened by hand: chapter III has no election, so the list waits for chapter IV (D3A).
function listWindow(engine) {
  const Q = engine.state.qualities, S = Q.S;
  S.parliament.next_election = Object.assign({}, S.parliament.next_election, {time: Q.time + 2});
  S.chapter_three.opening_seen = Q.time;
  return Q;
}

test('2.00: the joint list with the Bund and the worker and peasant parties of the minorities', () => {
  const engine = january1931('pl'), Q = listWindow(engine), S = Q.S;
  assert.equal(PolishSecurity.minorityListShown(Q), false, 'not without multinationality');
  openPath(Q);
  S.actors.relations.other_minorities_rep = 69;
  assert.equal(PolishSecurity.minorityListStatus(Q).reason, 'Wymaga stosunków co najmniej 70 z klubem pozostałych mniejszości.');
  S.actors.relations.other_minorities_rep = 70;
  assert.equal(PolishSecurity.minorityListStatus(Q).available, true);
  quietly(() => engine.goToScene('polish_list_agreement'));
  const option = choice(engine, 'polish_list_agreement.minority_left');
  assert.ok(option, ids(engine).join(', '));
  assert.equal(flat(option.title), 'Wspólna lista z Bundem i robotniczo-chłopskimi partiami mniejszości');
  const sum = (filter, party) => S.society.cells.filter(filter).reduce((n, c) => n + c.mass * c.propensity[party], 0);
  const jewishWorkers = c => c.identity_id === 'jewish' && c.class_id === 'workers';
  const minorityPeasants = c => c.identity_id === 'other_minorities' && c.class_id === 'rural';
  const polish = c => c.identity_id === 'polish';
  const before = {jw: sum(jewishWorkers, 'pps'), mp: sum(minorityPeasants, 'pps'), bloc: sum(minorityPeasants, 'minorities_bloc'), pl: sum(polish, 'pps'),
    middle: sum(c => c.identity_id === 'jewish' && c.class_id === 'old_middle', 'minorities_bloc')};
  choose(engine, 'polish_list_agreement.minority_left');
  assert.match(page(engine), /PPS idzie do wyborów na wspólnej liście z Bundem i robotniczo-chłopskimi partiami mniejszości/);
  assert.ok(sum(jewishWorkers, 'pps') > before.jw);
  assert.ok(sum(minorityPeasants, 'pps') > before.mp);
  assert.ok(Math.abs(sum(minorityPeasants, 'minorities_bloc') - before.bloc * 0.8) < 1e-9, 'a fifth of the minorities\' peasants');
  assert.ok(sum(polish, 'pps') < before.pl, 'a part of the Polish voters leaves');
  assert.equal(sum(c => c.identity_id === 'jewish' && c.class_id === 'old_middle', 'minorities_bloc'), before.middle, 'never the whole Jewish club');
  const list = S.parliament.alliances[S.parliament.alliances.length - 1];
  assert.deepEqual(list.members, ['pps']);
  assert.equal(list.name_pl, 'PPS, Bund i robotniczo-chłopskie partie mniejszości');
  assert.equal(PolishSecurity.minorityListStatus(Q).available, false, 'one list for one election');
  assert.match(PolishGovernment.electionReminder(Q), /PPS startuje ze wspólnej listy PPS, Bund i robotniczo-chłopskie partie mniejszości/);
});

test('2.00: no joint list with the minorities before chapter III or on a closed path', () => {
  const engine = january1931('en'), Q = listWindow(engine), S = Q.S;
  openPath(Q);
  S.actors.relations.other_minorities_rep = 80;
  S.actors.bund.trust = 59;
  assert.match(PolishSecurity.minorityListStatus(Q).reason, /more trust of the Bund/);
  S.actors.bund.trust = 60;
  assert.equal(PolishSecurity.minorityListStatus(Q).available, true);
  S.chapter.number = 2;
  assert.equal(PolishSecurity.minorityListShown(Q), false);
});

test('2.00: announcing broad cooperation with the Jewish organisations counts once as a joint action with the Bund (P1B)', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  const trust = S.actors.bund.trust;
  PolishParty.stanceChoose(Q, 'jewish_cooperation', 'broad');
  assert.equal(S.actors.bund.trust, trust + 5);
  PolishParty.adoptLine(Q, 'jewish_cooperation', 'labour_only');
  PolishParty.adoptLine(Q, 'jewish_cooperation', 'broad');
  assert.equal(S.actors.bund.trust, trust + 5, 'once');
  assert.ok(PolishParty.minorityChoices(S).indexOf('line:jewish_cooperation:broad') >= 0);
});

test('2.00: the joint self-defence needs only good relations with the Bund or with the Jewish deputies, not the whole path', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_university_squads', T(1932, 3));
  assert.equal(PolishParty.minorityPath(S).open, false);
  S.actors.bund.trust = 54;
  S.actors.relations.jewish_rep = 59;
  assert.equal(PolishSecurity.squadsStatus(Q, 'defence').available, false);
  S.actors.bund.trust = 55;
  assert.equal(PolishSecurity.squadsStatus(Q, 'defence').available, true);
  S.actors.bund.trust = 50;
  S.actors.relations.jewish_rep = 60;
  assert.equal(PolishSecurity.squadsStatus(Q, 'defence').available, true);
  S.actors.pps.strategy.jewish_cooperation = 'none';
  assert.match(PolishSecurity.squadsStatus(Q, 'defence').reason, /no cooperation/);
});
