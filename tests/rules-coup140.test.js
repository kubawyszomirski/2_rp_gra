'use strict';

// The coup in 1926–1927 and the end of chapter I at its outbreak (Z — 1.40, the user's decisions Z1–Z4 of 28 XI 2026): at the beginning
// of 1926 the cabinet falls and the right returns, unless PPS keeps it alive; the chapter ends with its balance when the coup breaks
// out, and the coup opens chapter II, which ends with the page of what follows.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');
const strategies = require('./helpers/strategies');

const plain = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(plain).join('') : plain(c.content));
const page = engine => engine.ui.paragraphs.map(p => plain(p.content)).join(' ');
const ids = engine => (engine.getCurrentChoices() || []).filter(c => c.canChoose !== false).map(c => c.id);
const T = (y, m) => PolishRules.timeOf(y, m);

function at1926(engine) {
  const Q = engine.state.qualities;
  Q.time = T(1926, 1); Q.year = 1926; Q.month = 1;
  return Q;
}

test('Powrót prawicy 1.40: at the beginning of 1926 the cabinet falls without the support of PPS; it stays when PPS tolerates it or the right governs', () => {
  const kept = at1926(dendry.startJanuaryGame()), K = kept.S;
  assert.equal(PolishGovernment.ppsStance(K), 'supporter');
  assert.deepEqual([PolishPolitics.scanCabinetFall1926(kept).kind, K.cabinet.status], ['cabinet_kept', 'active'], 'a tolerated cabinet stays');
  const right = at1926(dendry.startJanuaryGame()), R = right.S;
  R.cabinet.configuration_id = 'chjeno_piast';
  R.cabinet.supporter_ids = R.cabinet.supporter_ids.filter(id => id !== 'pps');
  assert.equal(PolishPolitics.scanCabinetFall1926(right).reason, 'right_in_power');
  const fall = at1926(dendry.startJanuaryGame()), F = fall.S;
  F.cabinet.supporter_ids = F.cabinet.supporter_ids.filter(id => id !== 'pps');
  const episode = PolishPolitics.scanCabinetFall1926(fall);
  assert.equal(episode.kind, 'cabinet_resignation');
  assert.notEqual(F.cabinet.status, 'active', 'the cabinet has resigned');
  assert.equal(PolishPolitics.scanCabinetFall1926(fall), null, 'once');
  PolishRules.setLanguage('pl');
  try {
    assert.equal(PolishPolitics.crisisNote(fall), 'Bez poparcia PPS gabinet stracił większość i podał się do dymisji; prawica i PSL „Piast” są gotowe znów rządzić.');
  } finally {
    PolishRules.setLanguage('en');
  }
  // Witos has his window from the beginning of 1926.
  assert.ok(PolishGovernment.CANDIDATES.witos.windows.some(w => w[0] === 1926 && w[1] === 1));
});

test('Koniec rozdziału 1.40 (Z — 1.47, 1.49): the coup closes chapter I, its balance follows the outcome, and chapter II opens with the balance of the coup', () => {
  // The passive PPS of the reference runs: Witos governs from 1924, so the preparations start in I 1926 and the coup breaks out in V (Z — 2.42; in IV before).
  const run = strategies.runCampaign('N_A', 1922);
  const engine = run.engine;
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.coup.countdown.trigger, S.coup.attempt.declared_at], ['right_coalition', T(1926, 5)]);
  assert.deepEqual([S.coup.phase, !!S.coup.outcome, S.coup.effects_complete], ['resolved', true, true], 'the coup was played in chapter I');
  assert.deepEqual([S.chapter.status, S.chapter.reason, S.chapter.trigger_id], ['ended', 'coup', S.coup.attempt_id]);
  assert.ok(S.chapter.report.state.turning_point.outcome, 'the balance is written after the outcome');
  assert.equal(PolishInstitutions.route(Q), 'report');
  PolishTopbar.goalsView(Q);
  assert.ok(!Object.keys(S.achievements.earned).includes('no_coup'), 'a chapter that ends with a coup is no chapter without a coup');
  engine.goToScene('polish_chapter_report');
  assert.match(page(engine), /Turning point\. The attempt against the government of .+ is resolved\. The first chapter ends here\./);
  assert.match(page(engine), /Ending\. .*We /, 'the ending names the outcome and our side');
  assert.deepEqual(ids(engine).filter(id => id.startsWith('polish_chapter_report.')), ['polish_chapter_report.chapter2', 'polish_chapter_report.again']);
  dendry.choose(engine, 'polish_chapter_report.chapter2');
  // Z — 1.49: chapter II on the path of Sanacja — the balance of the coup, the card of the cabinet of the camp of Piłsudski, then the page
  // in preparation; the report is still there.
  assert.equal(engine.state.sceneId, 'polish_chapter_two_bilans');
  assert.equal(S.chapter_two.path, 'S');
  assert.match(page(engine), /The balance of the coup/);
  assert.match(page(engine), /ended in the victory of Piłsudski/);
  dendry.choose(engine, 'polish_chapter_two');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_government');
  dendry.choose(engine, 'polish_chapter_two_government.support');
  assert.equal(S.cabinet.pps_mode, 'external_support');
  // Z — 1.50: the election of the President, then chapter II month by month.
  dendry.choose(engine, 'polish_chapter_two');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_president');
  dendry.choose(engine, 'polish_chapter_two_president.own');
  // Z — 1.85: our own candidate drops out, and PPS decides in the last vote.
  dendry.choose(engine, 'polish_chapter_two_president.first_last_pilsudski');
  dendry.choose(engine, 'polish_chapter_two_president.second');
  dendry.choose(engine, 'polish_chapter_two_president.sanacja');
  dendry.choose(engine, 'polish_chapter_two');
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual([Q.S.chapter.number, Q.S.chapter.status, Q.S.chapter_one.reason], [2, 'active', 'coup']);
});
