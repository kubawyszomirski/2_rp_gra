'use strict';

// Z — 1.48 (decisions H1A, H2B, P1A–P5A of 28–29 XI 2026): a game started from chapter II loads the historical state at the end of May
// 1926, built by tools/scenarios/chapter2.cjs with `npm run build`: the course of chapter I (the strategy N-H, leaving Skrzyński at
// the cuts of April 1926) to April 1926, the coup of May 1926 won by Piłsudski with PPS behind him and the railway workers called, the
// balance of chapter I, the Marshal Rataj acting as President and the cabinet of Bartel backed by PPS from outside.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');

function snapshot() {
  const file = path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js');
  assert.ok(fs.existsSync(file), 'npm run build writes out/html/chapter2_start.js');
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox);
  return sandbox.window.PL_CHAPTER2_START;
}

test('Start z rozdziału II 1.48: the built state is the end of May 1926 after the coup, with the balance of chapter I', () => {
  const state = snapshot();
  const engine = dendry.restoreState(state);
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([state.sceneId, Q.year, Q.month, Q.time], ['polish_chapter_two_start', 1926, 5, PolishRules.timeOf(1926, 5)]);
  assert.equal(PolishRules.isSaveCompatible(Q), true);
  assert.deepEqual(PolishRules.validateState(S), []);
  assert.deepEqual([S.coup.outcome, S.coup.stance, S.coup.commitments, S.coup.attempt.declared_at], ['pils_victory', 'support_pils', ['rail'], PolishRules.timeOf(1926, 5)]);
  assert.deepEqual([S.chapter.status, S.chapter.reason, S.chapter.report.state.turning_point.outcome], ['ended', 'coup', 'pils_victory']);
  assert.deepEqual([S.cabinet.pm_name, S.cabinet.pps_mode, PolishGovernment.ppsStance(S)], ['Kazimierz Bartel', 'external_support', 'supporter']);
  assert.deepEqual([Q.polish_presidency.current.holder_name, Q.polish_presidency.current.status], ['Maciej Rataj', 'acting']);
  const skrzynski = S.history.cabinets.find(c => c.pm === 'skrzynski');
  assert.ok(skrzynski && skrzynski.end_reason === 'coup', 'the cabinet of Skrzyński, which PPS left in April 1926, ended with the coup');
  assert.equal(S.politics.cuts_1926.status, 'left', 'PPS left the cabinet at the cuts');
  assert.deepEqual(S.chapter_two, { start: 'historical', t: PolishRules.timeOf(1926, 5), coup_id: S.coup.attempt_id });
});

test('Start z rozdziału II 1.48: the first page, then the page in preparation and the balance of the historical chapter I, in Polish', () => {
  const engine = dendry.restoreState(snapshot(), 'pl');
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  const page = () => plain(engine.ui.paragraphs.map(p => [p.content, ' ']));
  try {
    engine.goToScene('polish_chapter_two_start');
    assert.match(page(), /Rozdział II: maj 1926.*Bartlowi.*Zakładki górnego paska pokazują kraj i partię pod koniec maja 1926 roku\./);
    dendry.choose(engine, 'polish_chapter_two');
    assert.match(page(), /Drugi rozdział, Rzeczpospolita po końcu pierwszego, jest w przygotowaniu\./);
    dendry.choose(engine, 'polish_chapter_report');
    assert.match(page(), /Punkt zwrotny\. Próba zamachu na rząd z .+ została rozstrzygnięta\./);
    engine.goToScene('main');
    assert.equal(engine.state.sceneId, 'polish_chapter_report', 'no month of chapter I after its end');
  } finally {
    PolishRules.setLanguage('en');
  }
});
