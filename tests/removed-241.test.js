'use strict';

// Z — 2.41 (A15): the cards that nothing could show any more left the game with their scenes, Polish maps, rules and tests, and so did
// the last readers of the level of the party apparatus (removed in 1.18). This file is the only place where their names stay. It also
// checks that a save of an older version which names one of them loads and goes on.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

const ROOT = path.resolve(__dirname, '..');
// Not on this list although they are never dealt in a new game: polish_event_cabinet_1922 and polish_constitution_vote, which a save of
// an older version can still show.
const REMOVED = ['polish_constitution_project', 'polish_parliament_army_oversight', 'polish_unemployment_bill', 'polish_event_strike_1923',
  'polish_event_strike_response', 'polish_event_strike_rejection', 'polish_strike_steps', 'polish_legislative_initiative',
  'polish_legislative_initiative_state', 'polish_gov_budget_plan', 'polish_party_economic_program', 'polish_party_constitution_defence',
  'polish_party_congress', 'polish_event_coup_warning', 'polish_discard', 'polish_advisor_commit'];
// The pictures of the removed cards (….jpg) stay in the repository, one of them on a living card.
const MENTION = new RegExp('\\b(' + REMOVED.join('|') + ')\\b(?!\\.jpg)', 'g');
const TEXT = /\.(js|cjs|json|dry|html|css)$/;
const walk = dir => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => {
  if (globalThis.PolishRules) globalThis.PolishRules.setLanguage('en');
  assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors');
});

const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const saveOf = engine => JSON.parse(JSON.stringify(engine.getExportableState()));
// The month goes on: an organisational action of the party agenda and the settlement of its month.
function nextMonth(engine) {
  const Q = engine.state.qualities, t = Q.time;
  engine.goToScene('polish_party_agenda');
  const option = (engine.getCurrentChoices() || []).find(c => c.canChoose && /^polish_party_agenda\./.test(c.id));
  assert.ok(option, 'an action of the agenda');
  dendry.choose(engine, option.id);
  for (let i = 0; i < 12 && Q.time === t; i++) engine.goToScene('root');
  assert.equal(Q.time, t + 1, 'the next month comes');
}

test('2.41 (A15): no scene, map, rule, tool or test mentions a removed card, except this list', () => {
  const found = [];
  for (const dir of ['source', 'tests', 'tools']) {
    for (const file of walk(path.join(ROOT, dir)).filter(f => TEXT.test(f))) {
      const rel = path.relative(ROOT, file);
      if (rel === path.join('tests', 'removed-241.test.js')) continue;
      if (REMOVED.some(id => path.basename(file).split('.')[0] === id)) found.push(rel);
      for (const m of fs.readFileSync(file, 'utf8').matchAll(MENTION)) found.push(rel + ': ' + m[1]);
    }
  }
  assert.deepEqual(found, []);
});

test('2.41 (A15): the built game, in both languages, has none of the removed cards', () => {
  for (const file of ['out/game.json', 'out/html/game_pl.json']) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8'), scenes = Object.keys(JSON.parse(text).scenes);
    assert.deepEqual(scenes.filter(id => REMOVED.includes(id.split('.')[0])), [], file);
    assert.deepEqual([...text.matchAll(MENTION)].map(m => m[1]), [], file);
  }
});

test('2.41 (A15): nothing reads the level of the party apparatus but the check of a save', () => {
  for (const file of walk(path.join(ROOT, 'source')).filter(f => /\.(js|dry)$/.test(f))) {
    const lines = fs.readFileSync(file, 'utf8').split('\n').filter(line => /apparatus\.level|apparatus_level/.test(line));
    assert.ok(path.basename(file) === 'polish_rules.js' ? lines.length === 2 : lines.length === 0, path.relative(ROOT, file) + ': ' + lines.join(' | '));
  }
  // An older save with a higher level loads and collects the same dues.
  const engine = dendry.startGame();
  const saved = saveOf(engine), dues = globalThis.PolishParty.collectionGain(engine.state.qualities.S);
  saved.qualities.S.party_orgs.apparatus.level = 4;
  const restored = dendry.restoreState(saved);
  assert.equal(globalThis.PolishRules.isSaveCompatible(restored.state.qualities), true);
  assert.equal(globalThis.PolishParty.collectionGain(restored.state.qualities.S), dues);
});

test('2.41 (A15): a save with removed cards in the hand loads without them, shows the decks and goes on', () => {
  for (const lang of ['en', 'pl']) {
    const engine = dendry.startGame(1922, lang);
    engine.goToScene('main');
    const saved = saveOf(engine);
    saved.currentHands.main = [{ id: 'polish_party_economic_program', title: 'x', deck: 'main.party' }, { id: 'polish_party_media', title: 'y', deck: 'main.party' },
      { id: 'polish_unemployment_bill', title: 'z', deck: 'main.parliament' }, { id: 'polish_gov_budget_plan', title: 'w', deck: 'main.government', urgent: true }];
    const restored = dendry.restoreState(saved, lang);
    assert.deepEqual(restored.state.currentHands.main.map(c => c.id), ['polish_party_media']);
    assert.equal(restored.state.sceneId, 'main');
    assert.deepEqual(globalThis.PolishEngineHooks.deckView(restored, 'main.party').cards.map(c => c.id), ['polish_party_media']);
    nextMonth(restored);
  }
});

test('2.41 (A15): a save made on the page of a removed card, event or adviser option returns to the month and goes on', () => {
  const pages = ['polish_party_congress', 'polish_event_strike_1923', 'polish_event_coup_warning.seen', 'polish_strike_steps', 'arciszewski.organize_menu'];
  for (const sceneId of pages) {
    const engine = dendry.startGame();
    engine.goToScene('main');
    const saved = saveOf(engine), S = saved.qualities.S;
    saved.sceneId = sceneId;
    saved.prevSceneId = sceneId;
    saved.prevTopSceneId = sceneId;
    if (/event/.test(sceneId)) S.events.active = { id: sceneId.split('.')[0], instance_key: sceneId + ':old', definition_id: 'old', t: saved.qualities.time };
    S.turn.card_view = { card_id: sceneId.split('.')[0], deck: null, t: saved.qualities.time, from_hand: true, hand_entry: { id: sceneId.split('.')[0], title: 'x' },
      values: {}, absent: [], visits: null };
    const restored = dendry.restoreState(saved);
    assert.equal(restored.state.sceneId, 'main', sceneId);
    assert.ok(ids(restored).length > 0, sceneId + ': the month page has its choices');
    assert.deepEqual((restored.state.currentHands.main || []).filter(c => !restored.game.scenes[c.id]), []);
    nextMonth(restored);
  }
});

test('2.41 (A15): a save made on a side page opened from a removed card returns to the month', () => {
  const engine = dendry.startGame();
  engine.goToScene('main');
  engine.goToScene('status');
  const saved = saveOf(engine);
  assert.equal(saved.prevSpecialSceneId, 'main', 'Status remembers the page it was opened from');
  saved.prevSpecialSceneId = 'polish_event_strike_response';
  const restored = dendry.restoreState(saved);
  assert.equal(restored.state.sceneId, 'main');
  nextMonth(restored);
});

test('2.41 (A15): the terms an older save keeps for removed events and cards bring nothing and stop nothing', () => {
  const engine = dendry.startGame();
  engine.goToScene('main');
  const saved = saveOf(engine), S = saved.qualities.S;
  S.politics.due.polish_event_coup_warning = 'warning:t1';
  Object.assign(S.strikes.due, { polish_event_strike_1923: 'x:opened', polish_event_strike_response: 'x:1', polish_event_strike_rejection: 'x:set-1' });
  Object.assign(S.cooldowns, { 'party.economic_program': 99, 'card.polish_party_economic_program': 99 });
  const restored = dendry.restoreState(saved);
  assert.equal(restored.state.sceneId, 'main');
  nextMonth(restored);
});

test('2.41 (A15): a strike of an older save does not wait for the removed pages: its partner and protection, and the branch that refused', () => {
  const start = () => {
    const engine = dendry.startGame(), Q = engine.state.qualities, S = Q.S;
    for (const id of ['industry', 'rail']) { S.unions[id].reach = 60; S.unions[id].readiness = 60; }
    PolishUnions.prepare(Q, 'industry', 'broad');
    Q.S.turn.pending = null; Q.month_actions = 0;
    PolishUnions.startStrike(Q, 'industry');
    Q.S.turn.pending = null; Q.month_actions = 0;
    return { engine, Q, S, rec: PolishUnions.branchRecord(S, 'industry') };
  };
  // The partner was not chosen: the offer of the government is answered all the same.
  const one = start();
  assert.equal(one.rec.steps.cooperation === 'done' && one.rec.steps.protection === 'done', false, 'the save waits on the removed page');
  one.S.rng.rolls[`strike:${one.rec.id}:round:1`] = 0.01;
  PolishUnions.beginMonth(one.Q, { t: one.Q.time });
  PolishUnions.endMonth(one.Q, { t: one.Q.time });
  assert.equal(PolishUnions.offerCardActive(one.Q), true);
  PolishUnions.offerCardChoose(one.Q, 'accept');
  assert.deepEqual([one.rec.status, one.rec.outcome], ['ended', 'agreement']);
  // A branch refused the settlement before 0.87 and waited for the event E6: the strike ends as it does since 0.87.
  const two = start(), t = two.Q.time;
  two.rec.settlements = [{ id: two.rec.id + ':set-1', accepted_at: t, status: 'active', clauses: [], fulfilment: 0.5, refusing: { industry: 40 } }];
  two.rec.awaiting_rejection = two.rec.id + ':set-1';
  PolishUnions.endMonth(two.Q, { t });
  assert.deepEqual([two.rec.status, two.rec.outcome, two.rec.awaiting_rejection], ['ended', 'agreement', null]);
  assert.equal(two.S.unions.industry.dissent, 10, 'the end is imposed on the branch that refused');
});
