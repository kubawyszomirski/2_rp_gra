// Z — 2.40: whole games from July 1922 to the epilogue, played by the profiles of tests/helpers/player.js, each in one run of the engine.
// Usage: node tools/play/whole.cjs <out.json> [--set=release] [--profiles=a,b,…] [--seeds=A-B | --seeds=a,b,… | --own-seeds[=N]] [--jobs=N]
//        [--lang=pl] [--pages] [--until=N]
// Without --profiles the reference set is played: the thirteen profiles named after the strategies of chapter I, with the seeds 1922 and 7.
// Z — 2.41 (B6):
//   --own-seeds[=N]  every profile gets N seeds of its own (10 by default), a range no other profile uses, so that the games of a set are
//                    not the same histories played by different lines; the range of a profile is the same in every release;
//   --set=release    the set of a release: the seven home lines and the random player with their own seeds, four games of the good player
//                    and one game of each foreign line. --own-seeds=N changes the number of the games of a line;
//   --jobs=N         N child processes share the games; the file is the same as from one process, apart from the seconds of each game.
// tools/play/summary.cjs prints the table of the endings of such a file, tools/play/compare.cjs compares two files.
'use strict';
const path = require('path');
const fs = require('fs');
const { fork } = require('child_process');
const root = path.resolve(__dirname, '..', '..');
process.chdir(root);
const flag = name => { const a = process.argv.find(x => x.startsWith('--' + name + '=')); return a ? a.slice(name.length + 3) : null; };
const has = name => process.argv.includes('--' + name);
const say = console.log;
// The engine only prints the errors of a scene; they are kept with the game in which they happened (`script_errors`).
let scriptErrors = [];
console.log = (...a) => { if (String(a[0]).startsWith('Error')) scriptErrors.push(a.map(x => String(x && x.stack || x)).join(' ').split('\n').slice(0, 5).map(s => s.trim()).join(' | ')); };
const player = require(path.join(root, 'tests/helpers/player.js'));

const RELEASE = { lines: ['historical', 'passive', 'parliamentary', 'settlement', 'strike', 'front', 'peasant', 'random'], games: 10, good: 4,
  foreign: ['parliamentary+france', 'strike+prague', 'front+moscow', 'settlement+peace'] };

function play(id, seed) {
  const t0 = Date.now(), lang = flag('lang') || 'pl';
  scriptErrors = [];
  const { record } = player.runGame(id, seed, { lang, pages: has('pages'), until: Number(flag('until') || 4), trace: has('trace'), scan: has('scan') ? lang : null, text: Number(flag('text') || 0) });
  record.seconds = Math.round((Date.now() - t0) / 100) / 10;
  record.script_errors = scriptErrors;
  return record;
}
const lineOf = r => [r.profile, r.seed, r.end.date, 'chapter ' + r.end.chapter, r.end.reason || '', r.kind || '', r.stuck ? 'STUCK ' + JSON.stringify(r.stuck) : '',
  r.error ? 'ERROR ' + r.error : '', r.script_errors.length ? 'SCRIPT ERRORS ' + r.script_errors.length + ': ' + r.script_errors[0].slice(0, 160) : '', r.seconds + 's'].filter(Boolean).join(' ');

// The games of this call: [profile, seed], in the order of the file.
function tasks() {
  const own = has('own-seeds') || flag('own-seeds') !== null, n = Number(flag('own-seeds') || RELEASE.games);
  if (flag('set') !== null) {
    if (flag('set') !== 'release') throw new Error('unknown set ' + flag('set'));
    return RELEASE.lines.flatMap(l => player.ownSeeds(l + '+none', n).map(s => [l + '+none', s]))
      .concat(player.ownSeeds('good+none', RELEASE.good).map(s => ['good+none', s]), RELEASE.foreign.map(id => [id, player.ownSeeds(id, 1)[0]]));
  }
  const profiles = (flag('profiles') || Object.keys(player.PROFILES).join(',')).split(',').filter(Boolean);
  if (own) return profiles.flatMap(id => player.ownSeeds(id, n).map(s => [id, s]));
  const arg = flag('seeds') || '1922,7', range = /^(\d+)-(\d+)$/.exec(arg);
  const seeds = range ? Array.from({ length: range[2] - range[1] + 1 }, (_, i) => Number(range[1]) + i) : arg.split(',').map(Number);
  return profiles.flatMap(id => seeds.map(s => [id, s]));
}

// The games shared among child processes: each asks for the next game when it has finished one; the games of the good player, which last
// longest, go first.
function share(list, jobs) {
  const games = new Array(list.length), order = list.map((_, i) => i).sort((a, b) => (list[b][0].startsWith('good') - list[a][0].startsWith('good')) || a - b);
  return new Promise((resolve, reject) => {
    let busy = 0, failed = null;
    for (let n = 0; n < Math.min(jobs, list.length); n++) {
      const child = fork(__filename, process.argv.slice(2).filter(a => !a.startsWith('--jobs')).concat(['--child']), { cwd: root });
      let doing = null;
      const next = () => { doing = order.length ? order.shift() : null; if (doing === null) child.disconnect(); else child.send(list[doing]); };
      busy++;
      child.on('message', record => { games[doing] = record; say(lineOf(record)); next(); });
      child.on('exit', code => {
        if (doing !== null && !games[doing]) failed = new Error('a child process ended with code ' + code + ' in the game ' + list[doing].join(' '));
        if (--busy === 0) { if (failed) reject(failed); else resolve(games); }
      });
      next();
    }
  });
}

async function main() {
  const out = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (!out) { console.error('usage: node tools/play/whole.cjs <out.json> [--set=release] [--profiles=…] [--seeds=…|--own-seeds[=N]] [--jobs=N] [--lang=pl] [--pages] [--until=N]'); process.exit(2); }
  const list = tasks(), jobs = Number(flag('jobs') || 1);
  const games = jobs > 1 ? await share(list, jobs) : list.map(([id, seed]) => { const r = play(id, seed); say(lineOf(r)); return r; });
  fs.writeFileSync(path.resolve(out), JSON.stringify(games, null, 1));
}
if (has('child')) process.on('message', ([id, seed]) => process.send(play(id, seed)));
else main().catch(e => { console.error(e.message); process.exit(1); });
