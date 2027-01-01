'use strict';

// Z — 2.40: the player of the whole game (tests/helpers/player.js, decisions J1 A, J2 A and J3 A of 30 XII 2026). One run of the engine goes
// from July 1922 to the epilogue through all four chapters; its chapter I is the scripted campaign of the same strategy, and the Polish texts
// it shows hold no English words and no unfilled places. A whole game takes several seconds, so the file plays two of them, each once, for all
// the tests that read its record, and one chapter I.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');
const strategies = require('./helpers/strategies');
const player = require('./helpers/player');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const games = {};
const game = (id, seed, options) => {
  const key = id + ':' + seed;
  if (!games[key]) games[key] = player.runGame(id, seed, options).record;
  return games[key];
};
const polish = () => game('N_H', 1922, {lang: 'pl', scan: 'pl'});
const prague = () => game('strike+prague', 7);

test('2.40 a profile is a strategy of chapter I, a home line and a foreign line; an unknown name throws', () => {
  assert.equal(Object.keys(player.PROFILES).length, 13);
  assert.deepEqual(Object.keys(player.PROFILES).sort(), Object.keys(strategies.STRATEGIES).sort());
  for (const id of Object.keys(player.PROFILES)) {
    const p = player.profileOf(id);
    assert.deepEqual([p.id, p.base], [id, id]);
    assert.ok(player.LINES[p.line] && player.FOREIGN[p.foreign], id);
  }
  for (const line of Object.keys(player.LINES)) for (const foreign of Object.keys(player.FOREIGN)) {
    const p = player.profileOf(line + '+' + foreign);
    assert.deepEqual([p.id, p.line, p.foreign], [line + '+' + foreign, line, foreign]);
    assert.ok(strategies.STRATEGIES[p.base], p.base);
    assert.deepEqual(player.profileOf('N_C/' + line + '+' + foreign), {id: 'N_C/' + line + '+' + foreign, base: 'N_C', line, foreign});
  }
  for (const id of ['nobody', 'strike', 'strike+nowhere', 'nobody+prague', 'nobody/strike+prague', '']) assert.throws(() => player.profileOf(id), /unknown profile/, id);
});

test('2.40 changes: the paths whose values differ, a list of records compared by their ids, the skipped keys only at the top', () => {
  const a = {politics: {democracy: 60, violence: 5}, clubs: [{id: 'pps', seats: 40}, {id: 'npr', seats: 18}], list: [1, 2], same: {x: 1}, history: {n: 1}, turn: 1, part: {turn: 1}};
  const b = {politics: {democracy: 55, violence: 5}, clubs: [{id: 'npr', seats: 18}, {id: 'pps', seats: 41}, {id: 'kpp', seats: 2}], list: [1, 2, 3], same: {x: 1},
    history: {n: 2}, turn: 2, part: {turn: 2}};
  assert.deepEqual(player.changes(a, b, '', []), [
    {path: 'politics.democracy', from: '60', to: '55'},
    {path: 'clubs.pps.seats', from: '40', to: '41'},
    {path: 'clubs.kpp', from: 'null', to: '{"id":"kpp","seats":2}'},
    {path: 'list', from: '[2]', to: '[3]'},
    {path: 'part.turn', from: '1', to: '2'},
  ]);
  assert.deepEqual(player.changes(a, dendry.clone(a), '', []), []);
});

test('2.40 the chapter I of a whole game is the scripted campaign of its strategy', () => {
  // Z — 2.41 (B1): a named profile also answers the urgent cards in chapter I; the campaign alone is the profile with its strategy named first.
  const whole = player.runGame('N_C/parliamentary+none', 7, {until: 1}).record, one = strategies.summarize(strategies.runCampaign('N_C', 7));
  assert.deepEqual([whole.stuck, whole.error, one.stuck], [null, null, null]);
  assert.equal(whole.ended, true);
  const s = whole.chapters[1];
  assert.deepEqual({reason: s.reason, date: s.date, cabinets: s.cabinets, outcome: s.outcome, democracy: s.democracy_exact, votes: s.pps_votes},
    {reason: one.end, date: one.end_date, cabinets: one.cabinets.map(c => c.pm + ':' + c.formed + ':' + c.end).join(' | '), outcome: one.outcome,
      democracy: Math.round(one.democracy_end * 100) / 100, votes: one.pps_votes_end});
  assert.deepEqual([whole.end.chapter, whole.end.reason, whole.end.date], [1, one.end, one.end_date]);
});

test('2.40 a whole game in Polish goes from July 1922 through the four chapters to the epilogue', () => {
  const r = polish();
  assert.deepEqual([r.stuck, r.error, r.ended], [null, null, true]);
  assert.deepEqual(Object.keys(r.chapters), ['1', '2', '3', '4']);
  assert.equal(r.end.chapter, 4);
  assert.match(r.cabinets[0], /^1922-07 \| /);
  assert.ok(typeof r.kind === 'string' && r.kind.length > 0);
  assert.ok(r.epilogue.length > 0);
  for (const n of [1, 2, 3]) assert.ok(r.junctions[n] && r.junctions[n].length > 0, 'the passage after chapter ' + n);
});

test('2.40 the Polish texts of a whole game hold no English words and no unfilled places', () => {
  assert.deepEqual(polish().flags, []);
});

test('2.40 a governing line with a foreign line answers the cards of foreign policy from the 1920s to 1938', () => {
  const r = prague();
  assert.deepEqual([r.stuck, r.error, r.ended], [null, null, true]);
  assert.deepEqual([r.line, r.foreign], ['strike', 'prague']);
  const year = id => Number(r.foreign_done[id].slice(0, 4));
  for (const id of ['benes', 'prague_staffs']) assert.ok(r.foreign_done[id] && year(id) < 1930, id);
  // The game may end with the war of 1938 (2.33) or in September 1939: the test does not pin the ending, which moves with every change of
  // the numbers, only that the cards of the 1930s were answered and that the game has an ending.
  assert.ok(Object.keys(r.foreign_done).some(id => year(id) > 1930 && year(id) < 1938), 'the cards of the 1930s');
  assert.ok(Object.keys(r.foreign_done).some(id => year(id) >= 1938), 'the cards of 1938–39');
  assert.ok(typeof r.kind === 'string' && r.kind.length > 0);
  assert.equal(r.end.chapter, 4);
});

test('2.40 (J3 A) the start of chapter II in the menu is built by the player of the whole game', () => {
  const tool = fs.readFileSync(path.join(ROOT, 'tools', 'scenarios', 'chapter2.cjs'), 'utf8');
  assert.match(tool, /require\(path\.join\(root, 'tests\/helpers\/player\.js'\)\)/);
  assert.match(tool, /player\.runGame\('historical\/historical\+none', 1922, /);
  assert.doesNotMatch(tool, /\brunCampaign\(/);
});
