'use strict';

// Z — 1.97 (the decisions of 16–17 XII 2026; docs/POLISH_CHAPTER3_4_OUTLINE.md): the skeleton of chapter III, January 1931 – May 1935. The entry
// from the balance of chapter II with the months of 1930 passing without a decision and the Marshal Świtalski, the opening page, the start from
// the menu with the historical Sejm of 1930 (6A), the crisis by the policy of the government (rule 1), the voters who leave the governing parties
// and come back (rule 2), the turnout of an election (rule 3, 5B), May Day every year, Daszyński out of the leadership, and the end at the death
// of Piłsudski with its balance and chapter IV in preparation. The bills not passed may come once in every chapter, so once more in chapter III.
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
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const startState = file => {
  const box = {window: {}};
  // Z — 1.98: the state of January 1931 is written outside the page (out/chapter3_start.js) for the tests only.
  vm.runInNewContext(fs.readFileSync(file === 'chapter3_start.js' ? path.join(ROOT, 'out', file) : path.join(ROOT, 'out', 'html', file), 'utf8'), box);
  return box.window[file === 'chapter3_start.js' ? 'PL_CHAPTER3_START' : 'PL_CHAPTER2_START'];
};
const T = (y, m) => PolishRules.timeOf(y, m);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };

// Chapter II in opposition from its historical start to its balance after the election of November 1930 (as tools/scenarios/chapter3.cjs).
const OPPOSITION = ['opposition', 'own', 'right', 'reject', 'condemn', 'counter', 'expel', 'hromada', 'refuse', 'daszynski_c2', 'daszynski_c3', 'fascism',
  'tribunal', 'left', 'defend', 'motion', 'democracy', 'centrolew_list', 'protest', 'blank', 'alone'];
const CARDS = ['polish_party_sanacja_stance', 'polish_party_sanacja_orgs', 'polish_parl_sanacja_no_confidence'];
function step(engine, prefer, cards) {
  const Q = engine.state.qualities;
  if (engine.state.sceneId === 'main') {
    if ((cards || []).some(card => PolishRules.mainActionAvailable(Q) && H.runPath(engine, [card]))) return;
    assert.ok(H.runPath(engine, H.P.organize()) || H.runPath(engine, H.P.work('press')), 'an action of the month in ' + H.ym(Q.time));
    return;
  }
  const open = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
  assert.ok(open.length, 'a choice at ' + engine.state.sceneId);
  let c = null;
  for (const p of prefer) { c = open.find(o => o.id && o.id.endsWith('.' + p)); if (c) break; }
  if (!c) c = open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
  engine.choose(c.i);
}
let balanceTwo = null;
function chapterTwoBalance() {
  if (!balanceTwo) {
    balanceTwo = quietly(() => {
      const engine = dendry.restoreState(startState('chapter2_start.js'));
      const Q = engine.state.qualities;
      engine.goToScene('polish_chapter_two');
      for (let n = 0; n < 20000 && !(Q.S.chapter.number === 2 && Q.S.chapter.status === 'ended'); n++) step(engine, OPPOSITION, CARDS);
      return engine.getExportableState();
    });
  }
  return dendry.restoreState(balanceTwo);
}
const fromMenu = () => dendry.restoreState(startState('chapter3_start.js'));
// Plays month by month with PPS in opposition and the given preferences until the condition holds.
function playUntil(engine, done, prefer) {
  const Q = engine.state.qualities, met = [];
  quietly(() => {
    for (let n = 0; n < 20000 && !done(Q, engine.state.sceneId); n++) {
      const sid = engine.state.sceneId;
      if (/^polish_event_[a-z_]+$/.test(sid)) met.push([H.ym(Q.time), sid]);
      step(engine, prefer || OPPOSITION, ['polish_party_sanacja_stance']);
    }
  });
  return met;
}

test('1.97 entry: from the balance of chapter II the months of 1930 pass without a decision, the Sejm elects Świtalski or Daszyński, and the opening comes in January 1931', () => {
  const engine = chapterTwoBalance();
  const Q = engine.state.qualities, S = Q.S;
  assert.equal(Q.time, T(1930, 11));
  engine.goToScene('polish_chapter_report');
  assert.ok(ids(engine).includes('polish_chapter_report.chapter3'));
  assert.ok(!ids(engine).includes('polish_chapter_report.chapter4'));
  choose(engine, 'polish_chapter_report.chapter3');
  assert.equal(PolishRules.chapterNumber(S), 3, 'the first visit enters chapter III');
  assert.equal(S.chapter.status, 'active');
  assert.equal(S.chapter_two_closed.report.chapter, 2, 'the balance of chapter II is kept');
  assert.equal(S.chapter_three.regime, 'camp');
  // November passed by itself; the new Sejm elects its Marshal in December.
  assert.equal(engine.state.sceneId, 'polish_speaker_election.choice_c3');
  assert.equal(Q.time, T(1930, 12));
  assert.match(page(engine), /Kazimierz Świtalski/);
  assert.deepEqual(ids(engine), ['polish_speaker_election.daszynski_c3', 'polish_speaker_election.switalski_c3']);
  choose(engine, 'polish_speaker_election.daszynski_c3');
  assert.equal(S.parliament.speaker.name, 'Kazimierz Świtalski', 'BBWR has its majority');
  for (let n = 0; n < 6 && engine.state.sceneId !== 'polish_chapter_three.opening'; n++) step(engine, ['begin']);
  assert.equal(engine.state.sceneId, 'polish_chapter_three.opening');
  assert.equal(Q.time, T(1931, 1), 'December passed by itself');
  assert.match(page(engine), /The world crisis has reached Poland/);
  assert.match(page(engine), /The camp of Piłsudski governs/);
  choose(engine, 'polish_chapter_three.begin');
  assert.equal(engine.state.sceneId, 'main');
  assert.ok(S.chapter_three.opening_seen);
  assert.deepEqual(PolishRules.validateState(S), []);
});

// Z — 1.98 (decision 2 of 17 XII 2026): the game cannot be started from chapter III; the state of January 1931 stays for the tests.
test('1.97 the state of January 1931 (6A, without the menu start since 1.98): the historical Sejm of 1930, its turnout, the Marshal Świtalski and the opening page', () => {
  const html = fs.readFileSync(path.join(ROOT, 'out', 'html', 'index.html'), 'utf8');
  assert.ok(html.indexOf('chapter3_start.js') < 0 && !fs.existsSync(path.join(ROOT, 'out', 'html', 'chapter3_start.js')));
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'out', 'html', 'game.js'), 'utf8'), /startChapterThree/);
  assert.ok(!dendry.restoreState(startState('chapter2_start.js')).game.scenes['root.chapter3']);
  const engine = fromMenu();
  const Q = engine.state.qualities, S = Q.S;
  assert.equal(Q.time, T(1931, 1));
  assert.equal(PolishRules.chapterNumber(S), 3);
  const seats = Object.fromEntries(S.parliament.clubs.map(c => [c.id, c.seats]));
  assert.deepEqual(seats, {kpp: 4, pps: 23, npr: 8, psl_wyzwolenie: 33, psl_piast: 15, pschd: 14, zln: 63, jewish_rep: 7, other_minorities_rep: 26, other: 2, bbwr: 249});
  const last = Q.sejm_results[Q.sejm_results.length - 1];
  assert.equal(last.turnout, 0.7483);
  assert.equal(S.parliament.speaker.name, 'Kazimierz Świtalski');
  assert.equal(S.cabinet.sanacja, true);
  assert.deepEqual(PolishRules.validateState(S), []);
  engine.goToScene('polish_chapter_three');
  assert.equal(engine.state.sceneId, 'polish_chapter_three.opening');
  assert.match(page(engine), /with a majority of BBWR in the Sejm, and PPS is in opposition/);
  // The State tab shows the turnout of the last election (5B).
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  assert.equal(Q.pl_last_turnout, '74.8%');
});

test('1.97 rule 1: the crisis has the same pressure for everyone, and the camp and the right cut the orders of the state; the projects act more strongly', () => {
  const engine = fromMenu();
  const Q = engine.state.qualities, S = Q.S;
  const shocks = S.economy.shocks.filter(s => /^chapter_three:/.test(s.id)).map(s => [s.value, s.starts_at, s.ends_at]);
  assert.deepEqual(shocks, [[-2.0, T(1930, 12), T(1932, 10)], [-0.8, T(1932, 10), T(1933, 7)], [0.2, T(1933, 7), T(1934, 7)], [0.9, T(1934, 7), null]]);
  assert.equal(S.economy.shocks.find(s => s.id === 'depression_1930:output').ends_at, T(1930, 12), 'the pressure of 1930 ends in December 1930');
  const inputs = (t, regime) => {
    Object.assign(S.cabinet, regime);
    return PolishSecurity.chapterThreeInputs(Q, t, {works_units: 2, works_output_pp: 0.3, credit_support: 0, orders_output_pp: 0.3});
  };
  const near = (a, b) => Object.keys(b).forEach(k => assert.ok(Math.abs(a[k] - b[k]) < 1e-9, k + ': ' + a[k] + ' vs ' + b[k]));
  near(inputs(T(1932, 1), {}), {works_units: 4, works_output_pp: 0.3, credit_support: 0, orders_output_pp: 0.45 - 0.25});
  near(inputs(T(1933, 5), {}), {works_units: 6, works_output_pp: 0.3 + 0.6, credit_support: 0, orders_output_pp: 0.45});
  const right = {sanacja: false, party: 'zln', partner_ids: ['pschd'], pps_mode: 'opposition'};
  assert.ok(Math.abs(inputs(T(1933, 6), right).orders_output_pp - (0.45 - 0.35)) < 1e-12, 'the right cuts until the end of 1933');
  const ours = {sanacja: false, party: 'pps', partner_ids: ['psl_wyzwolenie'], pps_mode: 'member'};
  assert.equal(PolishSecurity.chapterThreeRegime(S), 'right');
  assert.ok(Math.abs(inputs(T(1932, 1), ours).orders_output_pp - 0.45) < 1e-9, 'under PPS only its own projects');
  // Outside chapter III nothing changes.
  const two = dendry.restoreState(startState('chapter2_start.js')).state.qualities;
  const same = {works_units: 2, works_output_pp: 0.3, credit_support: 0, orders_output_pp: 0.3};
  assert.deepEqual(PolishSecurity.chapterThreeInputs(two, T(1927, 1), Object.assign({}, same)), same);
  assert.equal(PolishSecurity.chapterThreeVoters(two, T(1927, 1)), null);
});

test('1.97 rule 2: above 20% the governing parties lose, part of their voters go to PPS in opposition and to the extreme; up to 20% and falling they come back', () => {
  const engine = fromMenu();
  const Q = engine.state.qualities, S = Q.S, E = S.economy;
  const share = p => 100 * PolishElectorate.poll(S)[p];
  const setTrend = (now, before) => {
    const last = E.history[E.history.length - 1];
    E.history = E.history.concat([Object.assign({}, last, {t: 200, unemployment: before}), Object.assign({}, last, {t: 201, unemployment: before}),
      Object.assign({}, last, {t: 202, unemployment: before}), Object.assign({}, last, {t: 203, unemployment: now})]);
    E.inflation_m = 0;
  };
  setTrend(25, 24);
  const trend = PolishSecurity.chapterThreeTrend(E);
  assert.deepEqual([trend.up, trend.down, trend.fraction], [true, false, 0.12 / 12]);
  const bbwr0 = share('bbwr'), pps0 = share('pps'), kpp0 = share('kpp');
  const c = PolishSecurity.chapterThreeVoters(Q, 203);
  assert.equal(c.kind, 'crisis');
  assert.deepEqual(Object.keys(c.weights), ['bbwr']);
  const lost = (bbwr0 - share('bbwr')) / bbwr0;
  assert.ok(lost >= 0.01 && lost < 0.0125, 'a twelfth of 12% a year, and a little more as the workers turn to the KPP: ' + lost);
  assert.ok(share('pps') > pps0 && share('kpp') > kpp0, 'PPS in opposition and the KPP gain');
  assert.deepEqual(PolishRules.validateState(S), [], 'the shares of every cell still sum to 100');
  // Above 20% they lose even while unemployment falls; up to 20% and falling fast they come back and the KPP gives voters back.
  setTrend(22, 24);
  assert.equal(PolishSecurity.chapterThreeTrend(E).fraction, 0.04 / 12);
  setTrend(15, 17);
  assert.equal(PolishSecurity.chapterThreeTrend(E).fraction, -0.10 / 12);
  const back0 = share('bbwr'), kpp1 = share('kpp');
  assert.equal(PolishSecurity.chapterThreeVoters(Q, 203).kind, 'good');
  assert.ok(share('bbwr') > back0 && share('kpp') < kpp1);
  // Prices that rise very fast count as rising unemployment.
  setTrend(15, 15);
  E.inflation_m = 3;
  assert.equal(PolishSecurity.chapterThreeTrend(E).fraction, 0.08 / 12);
  // When PPS governs the extremes take more, and PPS collects nothing.
  setTrend(25, 24);
  Object.assign(S.cabinet, {sanacja: false, party: 'pps', partner_ids: ['psl_wyzwolenie'], supporter_ids: [], pps_mode: 'member'});
  const p1 = share('pps'), k1 = share('kpp');
  PolishSecurity.chapterThreeVoters(Q, 203);
  assert.ok(share('pps') < p1 && share('kpp') > k1);
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('1.97 rule 3: the turnout of an election of chapter III below 55% costs the governing parties voters, above 75% brings them voters', () => {
  const engine = fromMenu();
  const Q = engine.state.qualities, S = Q.S;
  const share = p => 100 * PolishElectorate.poll(S)[p];
  assert.ok(PolishElectorate.turnout(S) > 0.6 && PolishElectorate.turnout(S) < 0.8);
  const b0 = share('bbwr');
  assert.equal(PolishSecurity.chapterThreeTurnout(Q, {id: 'x', turnout: 0.65}), null, 'no effect between 55% and 75%');
  const low = PolishSecurity.chapterThreeTurnout(Q, {id: 'x', turnout: 0.50});
  assert.equal(low.fraction, 0.05);
  assert.ok(Math.abs((b0 - share('bbwr')) / b0 - 0.05) < 1e-6);
  const b1 = share('bbwr');
  assert.equal(PolishSecurity.chapterThreeTurnout(Q, {id: 'y', turnout: 0.99}).fraction, -0.10, 'at most 10%');
  assert.ok(share('bbwr') > b1);
  assert.equal(PolishSecurity.chapterThreeTurnout(Q, {id: 'z', turnout: 0.20}).fraction, 0.15, 'at most 15%');
  assert.deepEqual(PolishRules.validateState(S), []);
  const two = dendry.restoreState(startState('chapter2_start.js')).state.qualities;
  assert.equal(PolishSecurity.chapterThreeTurnout(two, {id: 'w', turnout: 0.4}), null, 'only from chapter III');
});

test('1.97 the whole chapter: May Day every April, Daszyński out of the leadership, the end in May 1935 with the death of Piłsudski and chapter IV in preparation', () => {
  const engine = fromMenu();
  const Q = engine.state.qualities, S = Q.S;
  engine.goToScene('polish_chapter_three');
  choose(engine, 'polish_chapter_three.begin');
  assert.equal(Q.daszynski_left_adviser_pool, 1, 'Daszyński is ill and out of the leadership from January 1931');
  const ckw = PolishParty.ckwMembers(Q, PolishParty.ckwState(Q).seats);
  assert.ok(!ckw.includes('daszynski'), 'not in the Central Executive Committee');
  assert.equal(ckw.length, 3, 'his seat is filled');
  assert.equal(PolishInstitutions.speakerOptions(Q).daszynski.available, false);
  const twice = Object.keys(S.chapter.initiatives.records).filter(id => S.chapter.initiatives.records[id].shown_count === 2);
  assert.ok(twice.length >= 4, 'bills shown in chapters I and II: ' + twice.join(', '));
  const met = playUntil(engine, (q, sid) => q.S.chapter.status === 'ended');
  const back = twice.filter(id => S.chapter.initiatives.records[id].history.some(h => h.kind === 'card' && h.t >= T(1931, 1)));
  assert.ok(back.length >= 4, 'the bills not passed come once more in chapter III: ' + back.join(', '));
  assert.ok(Object.values(S.chapter.initiatives.records).every(r => r.shown_count <= 3), 'once in each chapter');
  assert.deepEqual(met.filter(m => m[1] === 'polish_event_mayday').map(m => m[0]), ['1931-04', '1932-04', '1933-04', '1934-04', '1935-04']);
  assert.deepEqual(Object.keys(S.chapter_three.mayday), ['1931', '1932', '1933', '1934', '1935']);
  assert.equal(Q.time, T(1935, 5));
  assert.deepEqual([S.chapter.number, S.chapter.reason, S.chapter.report.chapter, S.chapter.report.state.pilsudski_death.version], [3, 'pilsudski_death', 3, 'leader']);
  assert.ok(S.economy.unemployment > 20 && S.economy.unemployment < 30, 'the crisis under the camp: ' + S.economy.unemployment);
  assert.ok(100 * PolishElectorate.poll(S).bbwr < 27, 'the camp loses voters in the crisis');
  assert.deepEqual(PolishRules.validateState(S), []);
  engine.goToScene('polish_chapter_report');
  assert.equal(Q.pl_report_heading, 'The end of the third chapter');
  assert.match(page(engine), /Józef Piłsudski died on 12 May 1935 as the master of the state/);
  assert.match(page(engine), /Since the end of the second chapter\. Unemployment/);
  assert.ok(ids(engine).includes('polish_chapter_report.chapter4') && !ids(engine).includes('polish_chapter_report.chapter3'));
  // Z — 2.10: chapter IV follows; May 1935 passes without a decision and its opening page comes in June 1935.
  choose(engine, 'polish_chapter_report.chapter4');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.opening');
  assert.equal(Q.time, T(1935, 6));
  assert.match(page(engine), /After the death of Piłsudski the struggle begins over who will lead Poland/);
});

test('1.97 the death of Piłsudski in three versions: as the master of the state, in seclusion, or in opposition', () => {
  const S = fromMenu().state.qualities.S;
  assert.equal(PolishSecurity.chapterThreeDeathVersion(S), 'leader');
  S.cabinet.sanacja = false;
  assert.equal(PolishSecurity.chapterThreeDeathVersion(S), 'opposition');
  S.chapter_two.pilsudski = 'house_arrest';
  assert.equal(PolishSecurity.chapterThreeDeathVersion(S), 'isolation');
  for (const v of ['leader', 'isolation', 'opposition']) assert.match(PolishSecurity.chapterThreeDeathText(S, v), /^Józef Piłsudski died on 12 May 1935/);
});

test('1.97 the Polish pages of the entry and the start menu', () => {
  const engine = dendry.restoreState(startState('chapter3_start.js'), 'pl');
  engine.goToScene('polish_chapter_three');
  assert.match(page(engine), /Styczeń 1931/);
  assert.match(page(engine), /Światowy kryzys dotarł do Polski/);
  assert.match(page(engine), /Sanacja rządzi, mając w Sejmie większość BBWR, a PPS jest w opozycji\./);
  PolishRules.setLanguage('en');
});
