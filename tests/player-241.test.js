'use strict';

// Z — 2.41 (part B, the scripted players of the measurements): the urgent cards answered in the month they appear (B1), the plan of the month
// from the hand (B2), a cabinet with several ministries (B3), the random player (B4), the good player that looks ahead in copies of the game
// (B5), the own seeds, the child processes and the summary of a set (B6). The games are played to the end of chapter I or for a few months.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const dendry = require('./helpers/dendry');
const strategies = require('./helpers/strategies');
const player = require('./helpers/player');
const cards = require('./helpers/player-cards');
const ahead = require('./helpers/player-ahead');
const summary = require('../tools/play/summary.cjs');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const played = {};
// The chapter I of a profile, each once, with the urgent cards of its hand at the end of every month.
function chapterOne(id, seed = 3) {
  const key = id + ':' + seed;
  if (played[key]) return played[key];
  const left = [], answered = new Set();
  // The urgent cards of the hand on the page of the month, and the cards with an option taken: at the end of the month the first are among the second.
  let waiting = new Set();
  const run = player.runGame(id, seed, { until: 1, setup: e => { e.goToScene = function (scene) {
    const before = e.state.qualities.time;
    if (e.state.sceneId === 'main') for (const c of e.state.currentHands.main || []) if (c.urgent) waiting.add(c.id);
    if (scene.includes('.')) answered.add(before + ':' + scene.split('.')[0]);
    const out = Object.getPrototypeOf(e).goToScene.call(this, scene);
    if (e.state.qualities.time > before) {
      // The answer to a partner is an option of the card of support.
      for (const c of waiting) if (!answered.has(before + ':' + c) && !(c === 'polish_government_response' && answered.has(before + ':polish_government_support'))) left.push(before + ':' + c);
      waiting = new Set();
    }
    return out;
  }; } });
  return (played[key] = { run, record: run.record, left, rolls: run.engine.state.qualities.S.rng.rolls });
}

test('2.41 B1 every urgent card and follow-up has an answer of every active line, by options that exist', () => {
  const engine = dendry.createEngine(1), scenes = engine.game.scenes;
  const urgent = globalThis.PolishRules.urgentCardIds().filter(id => scenes[id]);
  for (const line of Object.keys(player.LINES)) {
    if (player.LINES[line].passive) continue;
    const answers = cards.urgentOf(line);
    // The vote on a change of the constitution has one option.
    for (const id of urgent) if (id !== 'polish_constitution_vote') assert.ok(answers[id] && answers[id].length, line + ': ' + id);
    for (const [id, list] of Object.entries(answers)) {
      if (id.includes('.') || !scenes[id]) continue;
      // An option of the card itself, a tick of its strike page or a road of the card of support (H.answer maps those).
      const known = o => scenes[id + '.' + o] || scenes[id + '.g_' + o] || scenes['polish_government_support.' + o];
      for (const o of list) assert.ok(known(o), line + ': ' + id + '.' + o);
    }
  }
});

test('2.41 B1 an urgent card is answered in the month it appears', () => {
  for (const id of ['historical+none', 'strike+none', 'N_B', 'passive+none']) {
    const { record, left } = chapterOne(id);
    assert.deepEqual([record.stuck, record.error, record.ended], [null, null, true], id);
    assert.ok(Object.keys(record.urgent_cards).length > 0, id + ' met an urgent card');
    assert.deepEqual(left, [], id);
  }
});

test('2.41 B2 a line plays many different cards and keeps the organisational work to a third of the months', () => {
  const engine = dendry.createEngine(1), scenes = engine.game.scenes;
  for (const line of Object.keys(cards.PLAN_OF_LINE)) for (const [card, entry] of Object.entries(cards.planOf(line))) {
    if (!entry || entry.formation || !scenes[card]) continue;
    for (const o of entry.options) for (const step of o.split('>')) assert.ok(scenes[step.includes('.') ? step : card + '.' + step], line + ': ' + card + ' ' + o);
  }
  for (const id of ['historical+none', 'strike+none']) {
    const { record } = chapterOne(id);
    // Forty-six months of chapter I; a whole game plays about forty different cards.
    assert.ok(Object.keys(record.deck_cards).length >= 20, id + ': ' + Object.keys(record.deck_cards).length);
    assert.ok(record.played.organize <= record.played.months / 3, id);
    assert.equal(record.plan.thrice, 0, id);
    assert.ok(record.plan.fallback <= 2, id);
  }
});

test('2.41 B3 a cabinet of the line asks for two or three ministries, Labour first', () => {
  let seen = null;
  const { record } = player.runGame('parliamentary+none', 70004, { onMonth: e => {
    const c = e.state.qualities.S.cabinet;
    if (!seen && c && c.party === 'pps' && c.pps_mode === 'member') seen = Object.keys(c.portfolios).filter(k => c.portfolios[k] === 'pps');
  }, stopWhen: () => !!seen });
  assert.equal(record.error, null);
  assert.ok(seen, 'the game has a premier of PPS');
  assert.ok(seen.indexOf('labor') >= 0 && seen.length >= 2 && seen.length <= 3, String(seen));
});

test('2.41 B4 the random player repeats its game from the same seed and draws nothing from the game', () => {
  const run = seed => player.runGame('random+none', seed, { stopWhen: Q => Q.year > 1923 });
  const a = run(5), b = run(5), c = run(6);
  assert.deepEqual([a.record.stuck, a.record.error], [null, null]);
  assert.deepEqual(a.record.actions, b.record.actions);
  assert.deepEqual(a.record.final, b.record.final);
  assert.notDeepEqual(a.record.actions, c.record.actions);
  // A roll of the game depends on its seed and its name alone: where the random player and the line meet the same roll, it is the same.
  const mine = a.engine.state.qualities.S.rng.rolls, line = player.runGame('historical+none', 5, { stopWhen: Q => Q.year > 1923 }).engine.state.qualities.S.rng.rolls;
  const shared = Object.keys(mine).filter(k => k in line);
  assert.ok(shared.length >= 5, String(shared));
  for (const k of shared) assert.deepEqual(mine[k], line[k], k);
  assert.deepEqual(a.engine.state.currentRandomState, dendry.startGame(5).state.currentRandomState);
});

test('2.41 B5 a look ahead leaves the real game as it was and does not know its draws', () => {
  const { engine } = player.runGame('good+none', 180001, { stopWhen: Q => Q.year === 1922 && Q.month === 9, ahead: { months: 2 } });
  const Q = engine.state.qualities, rules = globalThis.PolishRules;
  const look = ahead.createLook({ lang: 'en', seed: 180001, createPlayer: player.createPlayer, newLog: player.newLog, options: { months: 2, big_months: 2, big_copies: 1 } });
  const api = player.createPlayer(engine, player.profileOf('good+none'), { look });
  const before = JSON.stringify(engine.getExportableState()), seeds = new Set();
  const spy = o => ({ id: o, apply: copy => { seeds.add(copy.state.qualities.S.meta.seed); return copy !== engine; } });
  assert.ok(look.best(api, [spy('one'), spy('two')]));
  assert.equal(JSON.stringify(engine.getExportableState()), before, 'the state of the real game');
  assert.equal(globalThis.PolishRules, rules);
  assert.equal(globalThis.window.dendryUI.dendryEngine, engine);
  assert.equal(seeds.size, 1, 'the options of one decision share their luck');
  assert.ok(!seeds.has(Q.S.meta.seed), 'which is not the luck of the game');
  assert.deepEqual(look.report().errors, []);
  assert.equal(typeof ahead.scoreOf(Q), 'number');
});

test('2.41 B5 the good player takes the option with the better score', () => {
  const { engine } = player.runGame('historical+none', 4, { stopWhen: Q => Q.year === 1922 && Q.month === 9 });
  const look = ahead.createLook({ lang: 'en', seed: 4, createPlayer: player.createPlayer, newLog: player.newLog, options: { months: 1 } });
  const api = player.createPlayer(engine, player.profileOf('good+none'), { look });
  const poor = { id: 'poor', apply: copy => { copy.state.qualities.S.politics.democracy = 5; } }, rich = { id: 'rich', apply: () => {} };
  assert.equal(look.best(api, [poor, rich]).id, 'rich');
  assert.equal(look.best(api, [rich, poor]).id, 'rich');
});

test('2.41 B6 the own seeds of the profiles do not overlap', () => {
  const ids = Object.keys(player.PROFILES);
  for (const line of Object.keys(player.LINES)) for (const foreign of Object.keys(player.FOREIGN)) ids.push(line + '+' + foreign, 'N_C/' + line + '+' + foreign, 'N_H/' + line + '+' + foreign);
  const ranges = ids.map(id => player.ownSeeds(id, 1000)).map(s => [s[0], s[s.length - 1]]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) assert.ok(ranges[i][0] > ranges[i - 1][1], ranges[i - 1] + ' and ' + ranges[i]);
  assert.deepEqual(player.ownSeeds('historical+none', 3), player.ownSeeds('historical+none', 10).slice(0, 3));
  assert.throws(() => player.ownSeeds('historical+none', 1001));
});

test('2.41 B6 a set in two child processes gives the games of one process, and its summary', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-')), run = (name, ...flags) => {
    const file = path.join(dir, name);
    execFileSync(process.execPath, [path.join(ROOT, 'tools', 'play', 'whole.cjs'), file, '--profiles=historical+none,random+none', '--own-seeds=1', '--until=1', '--lang=en', ...flags], { cwd: ROOT, stdio: 'pipe' });
    return JSON.parse(fs.readFileSync(file, 'utf8')).map(g => Object.assign(g, { seconds: 0 }));
  };
  try {
    const one = run('one.json'), two = run('two.json', '--jobs=2');
    assert.deepEqual(two, one);
    assert.deepEqual(one.map(g => [g.profile, g.seed]), [['historical+none', player.ownSeeds('historical+none', 1)[0]], ['random+none', player.ownSeeds('random+none', 1)[0]]]);
    const s = summary.summaryOf(one), text = summary.print(s).join('\n');
    assert.equal(s.all.games, 2);
    assert.equal(Object.values(s.all.endings).reduce((a, b) => a + b, 0), 2);
    assert.deepEqual(s.lines.map(l => l[0]), ['historical+none', 'random+none']);
    assert.ok(s.cash.some(([year]) => year === '1923'));
    assert.ok(s.unseen.deck.indexOf('polish_party_campaign') < 0);
    for (const word of ['Endings of 2 games', 'After 1926', 'money each January', 'no game opened']) assert.ok(text.includes(word), word);
  } finally { fs.rmSync(dir, { recursive: true }); }
});

test('2.41 B6 the groups of the endings: a rare epilogue and a stuck game are not an ordinary ending', () => {
  const g = (kind, more) => Object.assign({ kind, end: {} }, more);
  assert.deepEqual([g('camp'), g('pps_member'), g('pps_support'), g('pps'), g('army'), g('national'), g('right'), g('pact'), g(null, { end: { reason: 'revolution' } }), g('pps', { stuck: {} })].map(summary.groupOf),
    ['sanacja, PPS in opposition', 'PPS in or behind the sanacja', 'PPS in or behind the sanacja', 'cabinet of PPS', 'military', 'nationalists and right', 'nationalists and right', 'rare endings',
      'rare endings', 'no ending (stuck or error)']);
});

test('2.41 the reference of chapter I: a strategy named first plays its scripted campaign alone', () => {
  assert.deepEqual([player.modeOf(player.profileOf('N_C/parliamentary+none')), player.modeOf(player.profileOf('N_C')), player.modeOf(player.profileOf('parliamentary+none'))], ['script', 'named', 'plan']);
  assert.equal(typeof strategies.runCampaign, 'function');
});
