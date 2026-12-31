// Z — 2.40: the comparison of the whole games of two releases, written by tools/play/whole.cjs (the games are matched by profile and seed).
// Usage: node tools/play/compare.cjs <old.json> <new.json> [--all]
// For every game: the ending, the end, the cabinets, the balance of each chapter and the scales of foreign policy. Without --all at most
// twelve differences of a game are printed; with --all every one, and the identical games are named too. The exit code is always 0.
'use strict';
const path = require('path');
const fs = require('fs');
const LIMIT = 12, WIDTH = 90;
const CHAPTER = ['reason', 'date', 'outcome', 'democracy', 'poll', 'pps_seats', 'laws'];
const all = process.argv.includes('--all');
const files = process.argv.slice(2).filter(a => !a.startsWith('--'));

const text = x => (x === undefined ? '(none)' : typeof x === 'string' ? x : JSON.stringify(x));
const cut = x => { const s = text(x); return s.length > WIDTH ? s.slice(0, WIDTH - 1) + '…' : s; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const keyOf = g => g.profile + ' ' + g.seed;
function load(file) {
  const games = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  if (!Array.isArray(games)) throw new Error('not a list of whole games');
  return new Map(games.map(g => [keyOf(g), g]));
}

// The differing fields of one game: [field, old, new].
function differences(a, b) {
  const out = [], put = (field, x, y) => { if (!same(x, y)) out.push([field, x, y]); };
  const end = g => g.end || {}, final = g => (g.final || {}).foreign || {};
  put('kind', a.kind, b.kind);
  put('regime', a.regime, b.regime);
  put('end.date', end(a).date, end(b).date);
  put('end.reason', end(a).reason, end(b).reason);
  const ca = a.cabinets || [], cb = b.cabinets || [];
  if (!same(ca, cb)) {
    let i = 0;
    while (i < ca.length && i < cb.length && ca[i] === cb[i]) i++;
    out.push(['cabinets[' + i + '] (' + ca.length + ' and ' + cb.length + ')', ca[i], cb[i]]);
  }
  for (const n of [1, 2, 3, 4]) {
    const x = (a.chapters || {})[n], y = (b.chapters || {})[n];
    if (!x && !y) continue;
    if (!x || !y) { out.push(['chapter ' + n, x ? 'played' : undefined, y ? 'played' : undefined]); continue; }
    for (const f of CHAPTER) put('chapter ' + n + '.' + f, x[f], y[f]);
  }
  for (const f of new Set(Object.keys(final(a)).concat(Object.keys(final(b))))) put('final.foreign.' + f, final(a)[f], final(b)[f]);
  return out;
}

function main() {
  if (files.length !== 2) { console.log('usage: node tools/play/compare.cjs <old.json> <new.json> [--all]'); return; }
  const [before, after] = files.map(load);
  const shared = [...before.keys()].filter(k => after.has(k));
  const found = shared.map(k => [k, differences(before.get(k), after.get(k))]);
  console.log(found.filter(f => !f[1].length).length + ' of ' + shared.length + ' whole games identical');
  for (const [key, list] of found) {
    if (!list.length) { if (all) console.log('\n' + key + ': identical'); continue; }
    console.log('\n' + key + ': ' + list.length + (list.length === 1 ? ' difference' : ' differences'));
    const shown = all ? list : list.slice(0, LIMIT);
    for (const [field, x, y] of shown) console.log('  ' + field + ': ' + cut(x) + ' → ' + cut(y));
    if (shown.length < list.length) console.log('  … and ' + (list.length - shown.length) + ' more (--all)');
  }
  for (const [name, one, other] of [['old', before, after], ['new', after, before]]) {
    const only = [...one.keys()].filter(k => !other.has(k));
    if (only.length) console.log('\nOnly in the ' + name + ' file (' + only.length + '): ' + only.join(', '));
  }
  // The endings of all the games of each file; a game without an epilogue is counted by what stopped it.
  const ending = g => g.kind || (g.error ? '(error)' : g.stuck ? '(stuck)' : '(no epilogue)');
  const count = games => { const n = {}; for (const g of games.values()) n[ending(g)] = (n[ending(g)] || 0) + 1; return n; };
  const x = count(before), y = count(after), kinds = [...new Set(Object.keys(x).concat(Object.keys(y)))].sort();
  const wide = Math.max(6, ...kinds.map(k => k.length));
  console.log('\n' + 'ending'.padEnd(wide) + '   old   new');
  for (const k of kinds) console.log(k.padEnd(wide) + String(x[k] || 0).padStart(6) + String(y[k] || 0).padStart(6));
}

try { main(); } catch (e) { console.log('compare: ' + e.message); }
