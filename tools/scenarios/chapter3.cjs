// Z — 1.97 (decision 6A of 17 XII 2026): the state of January 1931 at the opening of chapter III, built by `npm run build` after chapter2.cjs.
// Z — 1.98 (decision 2 of 17 XII 2026): a game can no longer be started from chapter III; the state serves the tests and the measurements
// only, so it is written outside the page (out/chapter3_start.js) and the page does not load it.
// Chapter II is played from the historical start of chapter II (out/html/chapter2_start.js) with PPS in opposition to the camp of Piłsudski,
// as in 1926–1930, until its balance after the election of November 1930. The Sejm of that election is then given its historical clubs
// (PL-ELECTION-1930: BBWR 249 of 444; the 18 MPs of the Peasant Party, which the game does not have, sit with PSL Wyzwolenie, a gameplay
// simplification) and the turnout of 74.8%; the votes stay as played. The months left of 1930 pass as in a game continued from the balance:
// the Sejm elects its Marshal (PPS puts forward Daszyński, Świtalski of BBWR wins) and December passes. The exportable state, standing on the
// opening page of chapter III in January 1931, is written to out/chapter3_start.js as `window.PL_CHAPTER3_START`.
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const root = path.resolve(__dirname, '..', '..');
process.chdir(root);
const quiet = console.log;
console.log = (...a) => { if (!String(a[0]).startsWith('new dissent')) quiet(...a); };
const dendry = require(path.join(root, 'tests/helpers/dendry.js'));
const H = require(path.join(root, 'tests/helpers/strategies.js'));

const box = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(root, 'out/html/chapter2_start.js'), 'utf8'), box);
const engine = dendry.restoreState(box.window.PL_CHAPTER2_START);
const Q = engine.state.qualities;
const T = (y, m) => globalThis.PolishRules.timeOf(y, m);

// The answers of a PPS in opposition to the camp, 1926–1930: opposition on the card of the camp, a May Day of its own, the defence of the
// Sejm and the list of the left in defence of the Republic; Daszyński as the candidate for Marshal.
const PREFER = ['opposition', 'own', 'right', 'reject', 'condemn', 'counter', 'expel', 'hromada', 'refuse', 'daszynski_c2', 'daszynski_c3', 'fascism',
  'tribunal', 'left', 'defend', 'motion', 'democracy', 'centrolew_list', 'protest', 'blank', 'alone'];
const CARDS = ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs', 'polish_parl_sanacja_no_confidence'];
function step(n) {
  const id = engine.state.sceneId;
  if (id === 'main') {
    if (CARDS.some(card => globalThis.PolishRules.mainActionAvailable(Q) && H.runPath(engine, [card]))) return true;
    return H.runPath(engine, H.P.organize()) || H.runPath(engine, H.P.work('press'));
  }
  const options = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
  if (!options.length) return false;
  let chosen = null;
  for (const p of PREFER) { chosen = options.find(o => o.id && o.id.endsWith('.' + p)); if (chosen) break; }
  if (!chosen) chosen = options.find(o => !/easy_discard|later/.test(o.id || '')) || options[0];
  engine.choose(chosen.i);
  return true;
}

engine.goToScene('polish_chapter_two');
for (let n = 0; ; n++) {
  if (n > 20000) throw new Error('chapter3: chapter II did not end');
  if (Q.S.chapter.number === 2 && Q.S.chapter.status === 'ended') break;
  if (!step(n)) throw new Error('chapter3: no choice at ' + engine.state.sceneId + ' in ' + H.ym(Q.time));
}
const S = Q.S, latest = Q.sejm_results[Q.sejm_results.length - 1];
if (S.chapter.reason !== 'chapter_two_election' || latest.year !== 1930 || !S.cabinet || !S.cabinet.sanacja) {
  throw new Error('chapter3: chapter II did not end with the election of 1930 under the camp (' + S.chapter.reason + ', ' + latest.id + ')');
}

// The Sejm of 1930: the seats of the parties and the clubs (the minorities as the Ukrainian-Belarusian and German clubs and the Jewish MPs).
const SEATS_1930 = {bbwr: 249, pps: 23, psl_wyzwolenie: 33, psl_piast: 15, npr: 8, pschd: 14, zln: 63, minorities_bloc: 33, kpp: 4, other: 2};
const MINORITY_CLUBS_1930 = {other_minorities_rep: 26, jewish_rep: 7};
const total = Object.keys(SEATS_1930).reduce((n, p) => n + SEATS_1930[p], 0);
if (total !== latest.total_seats) throw new Error('chapter3: the seats of 1930 add up to ' + total);
latest.party_seats = Object.assign({}, SEATS_1930);
for (const list of latest.lists || []) {
  list.seats = list.members.reduce((n, p) => n + (SEATS_1930[p] || 0), 0);
  if (list.party_seats) for (const p of Object.keys(list.party_seats)) list.party_seats[p] = SEATS_1930[p] || 0;
}
latest.turnout = 0.7483;
latest.historical_seats = 'PL-ELECTION-1930';
Q.sejm_parliament.party_seats = Object.assign({}, SEATS_1930);
const clubs = globalThis.PolishInstitutions.clubsFromSeats(SEATS_1930, Q.parties);
for (const club of clubs) if (MINORITY_CLUBS_1930[club.id] !== undefined) club.seats = MINORITY_CLUBS_1930[club.id];
S.parliament.clubs = clubs;
S.chapter.report.state.constitution.sejm.clubs = JSON.parse(JSON.stringify(clubs));
S.chapter.report.state.turning_point.party_seats = Object.assign({}, SEATS_1930);
S.chapter.report.state.pps.seats = SEATS_1930.pps;

// The months left of 1930 and the opening of chapter III.
engine.goToScene('polish_chapter_three');
for (let n = 0; ; n++) {
  if (n > 200) throw new Error('chapter3: the opening of chapter III was not reached');
  if (engine.state.sceneId === 'polish_chapter_three.opening') break;
  if (!step(n)) throw new Error('chapter3: no choice at ' + engine.state.sceneId + ' in ' + H.ym(Q.time));
}
if (Q.time !== T(1931, 1) || globalThis.PolishRules.chapterNumber(S) !== 3) throw new Error('chapter3: the opening is not in January 1931');
engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
const state = engine.getExportableState();
const out = path.join(root, 'out/chapter3_start.js');
fs.writeFileSync(out, '// Generated by tools/scenarios/chapter3.cjs (npm run build); do not edit.\nwindow.PL_CHAPTER3_START = ' + JSON.stringify(state) + ';\n');
const poll = globalThis.PolishElectorate.poll(S);
quiet('chapter3: ' + path.relative(root, out) + ' written (' + Math.round(fs.statSync(out).size / 1024) + ' KB); Marshal ' +
  (S.parliament.speaker ? S.parliament.speaker.name : 'none') + ', cabinet ' + S.cabinet.pm_name + ', PPS ' + S.cabinet.pps_mode +
  ', unemployment ' + S.economy.unemployment.toFixed(1) + '%, PPS in the polls ' + (100 * poll.pps).toFixed(1) + '%');
