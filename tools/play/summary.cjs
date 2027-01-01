// Z — 2.41 (B6): the summary of the whole games of one or more files written by tools/play/whole.cjs: how they end, together and by line, what
// followed each outcome of 1926, the polls and the money of PPS, and how much of the game its cards show.
// Usage: node tools/play/summary.cjs <file.json…>
// As a module: summaryOf(games) gives the numbers, print(summary) the lines of text.
'use strict';
const path = require('path');
const fs = require('fs');

// The endings by the epilogue of the game; any other epilogue (the pacts, the concessions, the war of 1938, Soviet Poland, a revolution, a
// purge) is a rare one and is named.
const GROUPS = [
  ['sanacja, PPS in opposition', ['camp']],
  ['PPS in or behind the sanacja', ['pps_member', 'pps_support']],
  ['cabinet of PPS', ['pps']],
  ['PPS in a cabinet of another party', []],
  ['military', ['army']],
  ['nationalists and right', ['right', 'national']],
];
const RARE = 'rare endings', BROKEN = 'no ending (stuck or error)';
const endingOf = g => (g.kind || (g.end && g.end.reason) || 'none');
const groupOf = g => {
  if (g.stuck || g.error) return BROKEN;
  // Z — 2.46: our ministers, or our votes, in a cabinet led by a party (the Centrolew after a free election), not by the sanacja. The record of a
  // cabinet is „date | premier | party | configuration | mode of PPS | status”; a cabinet of the sanacja has no party.
  if (GROUPS[1][1].indexOf(endingOf(g)) >= 0 && ((g.cabinets || []).slice(-1)[0] || '').split(' | ')[2] > '-') return GROUPS[3][0];
  const hit = GROUPS.find(x => x[1].indexOf(endingOf(g)) >= 0);
  return hit ? hit[0] : RARE;
};
const OUTCOMES = { pils_victory: 'Piłsudski wins', constitutional_compromise: 'compromise', legal_victory: 'the government wins' }, NO_OUTCOME = 'no coup in chapter I';
const median = list => {
  const a = list.filter(x => typeof x === 'number').sort((x, y) => x - y), n = a.length;
  return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null;
};
const round = x => (x === null ? null : Math.round(10 * x) / 10);
const tally = (games, key) => { const n = {}; for (const g of games) { const k = key(g); n[k] = (n[k] || 0) + 1; } return n; };
const pollOf = g => (g.final ? g.final.poll : null);
const outcomeOf = g => (g.chapters && g.chapters[1] && g.chapters[1].outcome) || 'none';

function groupNumbers(games) {
  const known = games.filter(g => typeof g.start_poll === 'number' && typeof pollOf(g) === 'number');
  const cards = games.filter(g => g.deck_cards).map(g => Object.keys(g.deck_cards).length), worked = games.filter(g => g.played);
  const months = worked.reduce((n, g) => n + g.played.months, 0);
  return {
    games: games.length,
    endings: tally(games, groupOf),
    outcomes: tally(games, outcomeOf),
    poll: round(median(games.map(pollOf))),
    below_start: known.length ? known.filter(g => pollOf(g) < g.start_poll).length / known.length : null,
    deck_cards: { median: round(median(cards)), min: cards.length ? Math.min(...cards) : null, max: cards.length ? Math.max(...cards) : null },
    organize: months ? worked.reduce((n, g) => n + g.played.organize, 0) / months : null,
    seconds: round(median(games.map(g => g.seconds))),
  };
}

// The cards a player can meet, from the built game: the decks, the urgent cards, the events.
function universe() {
  const file = path.resolve(__dirname, '..', '..', 'out', 'game.json');
  if (!fs.existsSync(file)) return null;
  const scenes = JSON.parse(fs.readFileSync(file, 'utf8')).scenes, list = Array.isArray(scenes) ? scenes : Object.entries(scenes).map(([id, s]) => Object.assign({ id }, s));
  const top = list.filter(s => !s.id.includes('.') && /^(polish_|inter_party_relationships$)/.test(s.id));
  const deck = top.filter(s => (s.tags || []).some(t => /^(party|govt|parliament)_affairs$/.test(t))).map(s => s.id).sort();
  const events = top.filter(s => /^polish_event_(?!router$)/.test(s.id)).map(s => s.id).sort();
  return { deck, events, followups: top.filter(s => /^polish_followup_/.test(s.id)).map(s => s.id).sort() };
}

function summaryOf(games) {
  const lines = [...new Set(games.map(g => g.profile))], years = [...new Set(games.flatMap(g => Object.keys(g.januaries || {})))].sort();
  const played = new Set(games.flatMap(g => Object.keys(g.deck_cards || {}).concat(Object.keys(g.urgent_cards || {}), Object.keys(g.decisions || {}).map(k => k.split('.')[0]))));
  const all = games.some(g => g.deck_cards) ? universe() : null; // a file older than 2.41 does not record the cards of the hand
  return {
    all: groupNumbers(games),
    lines: lines.map(id => [id, groupNumbers(games.filter(g => g.profile === id))]),
    rare: tally(games.filter(g => groupOf(g) === RARE), endingOf),
    broken: games.filter(g => g.stuck || g.error).map(g => g.profile + ' ' + g.seed + ': ' + (g.error || JSON.stringify(g.stuck))),
    script_errors: games.flatMap(g => [...new Set((g.script_errors || []).map(e => g.profile + ' ' + g.seed + ': ' + e.slice(0, 220)))]),
    // Whether PPS had a premier of its own after May 1926, by the outcome of 1926.
    after_1926: Object.keys(tally(games, outcomeOf)).sort().map(o => {
      const list = games.filter(g => outcomeOf(g) === o);
      return { outcome: o, games: list.length, pps_premier: list.some(g => g.pps_premier) ? list.filter(g => (g.pps_premier || []).some(m => m > '1926-05')).length : null, endings: tally(list, groupOf) };
    }),
    cash: years.map(y => [y, round(median(games.map(g => (g.januaries || {})[y]).filter(Boolean).map(j => j.cash)))]),
    unseen: all && { deck: all.deck.filter(id => !played.has(id)), followups: all.followups.filter(id => !played.has(id)), events: all.events.filter(id => !played.has(id)) },
  };
}

function print(s) {
  const out = [], pct = (n, of) => (of ? Math.round(100 * n / of) + '%' : '-'), share = x => (x === null ? '-' : Math.round(100 * x) + '%');
  const names = GROUPS.map(g => g[0]).concat([RARE, BROKEN]).filter(n => n !== BROKEN || s.all.endings[BROKEN]);
  const table = rows => { const w = rows[0].map((_, i) => Math.max(...rows.map(r => String(r[i]).length))); return rows.map(r => r.map((x, i) => (i ? String(x).padStart(w[i]) : String(x).padEnd(w[i]))).join('  ')); };
  const short = { [GROUPS[0][0]]: 'sanacja', [GROUPS[1][0]]: 'with sanacja', [GROUPS[2][0]]: 'PPS', [GROUPS[3][0]]: 'in another', [GROUPS[4][0]]: 'military', [GROUPS[5][0]]: 'right', [RARE]: 'rare', [BROKEN]: 'broken' };
  out.push('Endings of ' + s.all.games + ' games', ...names.map(n => '  ' + (n + ':').padEnd(35) + String(s.all.endings[n] || 0).padStart(4) + '  ' + pct(s.all.endings[n] || 0, s.all.games)));
  if (Object.keys(s.rare).length) out.push('  the rare ones: ' + Object.entries(s.rare).map(x => x.join(' ')).join(', '));
  for (const b of s.broken) out.push('  broken: ' + b);
  if (s.script_errors.length) out.push('Errors of the scenes, which the engine passes over (' + s.script_errors.length + '):', ...s.script_errors.map(e => '  ' + e));
  const row = (name, x) => [name, x.games, ...names.map(n => x.endings[n] || 0), ...Object.keys(OUTCOMES).map(o => x.outcomes[o] || 0), x.poll === null ? '-' : x.poll, share(x.below_start),
    x.deck_cards.median === null ? '-' : x.deck_cards.median + ' (' + x.deck_cards.min + '–' + x.deck_cards.max + ')', share(x.organize), x.seconds === null ? '-' : x.seconds];
  out.push('', 'By line (the endings; the outcome of 1926: P — Piłsudski wins, C — compromise, G — the government wins; the poll at the end; the share of',
    'games that end below the poll of July 1922; the different cards of the decks played in a game; the share of organisational months; seconds)',
    ...table([['line', 'games', ...names.map(n => short[n]), 'P', 'C', 'G', 'poll', '<1922', 'cards', 'organize', 's'], ...s.lines.map(l => row(l[0], l[1])), row('all', s.all)]));
  out.push('', 'After 1926: the games with a premier of PPS later than May 1926, by the outcome');
  for (const a of s.after_1926) out.push('  ' + ((OUTCOMES[a.outcome] || (a.outcome === 'none' ? NO_OUTCOME : a.outcome)) + ':').padEnd(23) +
    (a.pps_premier === null ? 'not recorded in ' + a.games : a.pps_premier + ' of ' + a.games + ' (' + pct(a.pps_premier, a.games) + ')') + '; ' +
    names.filter(n => a.endings[n]).map(n => n + ' ' + a.endings[n]).join(', '));
  if (s.cash.length) out.push('', 'The median of the party’s money each January', '  ' + s.cash.map(([y, c]) => y + ': ' + c).join('  '));
  if (s.unseen) for (const [k, name] of [['deck', 'Cards of the decks and urgent cards of the decks'], ['followups', 'Follow-ups'], ['events', 'Events']]) {
    out.push('', name + ' no game opened (' + s.unseen[k].length + ')' + (s.unseen[k].length ? ':' : ''));
    if (s.unseen[k].length) out.push('  ' + s.unseen[k].join(', '));
  }
  return out;
}

module.exports = { summaryOf, print, groupOf };
if (require.main === module) {
  const files = process.argv.slice(2).filter(a => !a.startsWith('--'));
  if (!files.length) { console.error('usage: node tools/play/summary.cjs <file.json…>'); process.exit(2); }
  console.log(print(summaryOf(files.flatMap(f => JSON.parse(fs.readFileSync(path.resolve(f), 'utf8'))))).join('\n'));
}
