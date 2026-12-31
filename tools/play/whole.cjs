// Z — 2.40: whole games from July 1922 to the epilogue, played by the profiles of tests/helpers/player.js, each in one run of the engine.
// Usage: node tools/play/whole.cjs <out.json> [--profiles=a,b,…] [--seeds=A-B | --seeds=a,b,…] [--lang=pl] [--pages] [--until=N]
// Without --profiles the reference set is played: the thirteen profiles named after the strategies of chapter I, with the seeds 1922 and 7.
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.resolve(__dirname, '..', '..');
process.chdir(root);
const flag = name => { const a = process.argv.find(x => x.startsWith('--' + name + '=')); return a ? a.slice(name.length + 3) : null; };
const out = process.argv.slice(2).find(a => !a.startsWith('--'));
if (!out) { console.error('usage: node tools/play/whole.cjs <out.json> [--profiles=…] [--seeds=…] [--lang=pl] [--pages] [--until=N]'); process.exit(2); }
const say = console.log;
console.log = (...a) => { if (String(a[0]).startsWith('Error')) say(...a); };
const player = require(path.join(root, 'tests/helpers/player.js'));
const profiles = (flag('profiles') || Object.keys(player.PROFILES).join(',')).split(',').filter(Boolean);
const seedArg = flag('seeds') || '1922,7';
const seeds = /^\d+-\d+$/.test(seedArg) ? (() => { const [a, b] = seedArg.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })() : seedArg.split(',').map(Number);
const games = [];
for (const id of profiles) for (const seed of seeds) {
  const t0 = Date.now();
  const { record } = player.runGame(id, seed, { lang: flag('lang') || 'pl', pages: process.argv.indexOf('--pages') >= 0, until: Number(flag('until') || 4),
    trace: process.argv.indexOf('--trace') >= 0, scan: process.argv.indexOf('--scan') >= 0 ? (flag('lang') || 'pl') : null, text: Number(flag('text') || 0) });
  record.seconds = Math.round((Date.now() - t0) / 100) / 10;
  games.push(record);
  say([id, seed, record.end.date, 'chapter ' + record.end.chapter, record.end.reason || '', record.kind || '', record.stuck ? 'STUCK ' + JSON.stringify(record.stuck) : '',
    record.error ? 'ERROR ' + record.error : '', record.seconds + 's'].filter(Boolean).join(' '));
}
fs.writeFileSync(path.resolve(out), JSON.stringify(games, null, 1));
