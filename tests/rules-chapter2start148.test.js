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
require('../out/html/polish_politics.js');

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
  // Z — 2.42: as in history, the cabinet of Skrzyński falls when PPS leaves it at the cuts, Witos forms his and the coup comes against it.
  const witos = S.history.cabinets.filter(c => c.pm === 'witos').pop();
  assert.deepEqual([skrzynski.end_reason, witos.end_reason, witos.formed_at >= skrzynski.ended_at], ['fall', 'coup', true]);
  assert.equal(S.politics.cuts_1926.status, 'left', 'PPS left the cabinet at the cuts');
  // Z — 1.49: the historical start enters chapter II on the path S; the railway strike on the side of Piłsudski builds unionism (+4) and the
  // side radicalism (+3); the start page tells the fighting, so the balance of the coup is not shown again; Piłsudski can do without PPS.
  assert.deepEqual([S.chapter_two.number, S.chapter_two.path, S.chapter_two.variant, S.chapter_two.coup_id, S.chapter_two.bilans_seen,
    S.chapter_two.government_choice], [2, 'S', 'historical', S.coup.attempt_id, true, null]);
  assert.deepEqual(S.chapter_two.seeds, [{ id: 'unionism', points: 4 }, { id: 'radicalism', points: 3 }]);
  assert.equal(PolishSecurity.sanacjaNeedsPPS(Q), false, 'historically no minister of PPS in the cabinet of Bartel');
  assert.equal(PolishPolitics.openMilitaryCase(S), null, 'the army stands with the new power');
  assert.equal(S.coup.pressure, 0);
});

test('Start z rozdziału II 1.48 (1.49): the first page, the card of the cabinet of the camp of Piłsudski, the page in preparation and the balance of chapter I, in Polish', () => {
  const engine = dendry.restoreState(snapshot(), 'pl');
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  const page = () => plain(engine.ui.paragraphs.map(p => [p.content, ' ']));
  try {
    engine.goToScene('polish_chapter_two_start');
    // Z — 1.85 (the user's note of 13 XII 2026): a general opening — the years before, the coup, its results and the situation now.
    assert.match(page(), /Rozdział II: maj 1926 Od 1922 roku rządy w Polsce zmieniały się często.*Po trzech dniach walk, w których zginęło kilkaset osób, prezydent i rząd ustąpili\. Nowy rząd utworzył Kazimierz Bartel.*Pierwsza decyzja to stosunek PPS do rządu Bartla\./);
    assert.doesNotMatch(page(), /władzę przejął/);
    dendry.choose(engine, 'polish_chapter_two');
    assert.equal(engine.state.sceneId, 'polish_chapter_two_government');
    assert.match(page(), /Rząd sanacji.*Maciej Rataj, pełniący obowiązki prezydenta, powierzył rząd Kazimierzowi Bartlowi.*Sanacja może się obejść bez naszych głosów\./);
    const Q = engine.state.qualities;
    assert.equal(PolishSecurity.chapterTwoGovernmentStatus(Q, 'enter').available, false);
    assert.match(Q.pl_c2_g_enter_why, /Piłsudski nie proponuje nam resortów, bo sanacja może się obejść bez naszych głosów\./, 'joining is closed with its reason');
    dendry.choose(engine, 'polish_chapter_two_government.support');
    assert.match(page(), /PPS popiera rząd Bartla z zewnątrz, bez własnych ministrów\./);
    // Z — 1.50: the election of the President, then the game of chapter II.
    dendry.choose(engine, 'polish_chapter_two');
    assert.match(page(), /Wybór prezydenta.*PPS może zgłosić własnego kandydata albo od początku poprzeć Piłsudskiego\./);
    // Z — 1.75 (the user's note of 10 XII 2026): two separate elections, the first with its own result page.
    dendry.choose(engine, 'polish_chapter_two_president.pilsudski');
    assert.match(page(), /Wynik wyborów.*Zgromadzenie wybrało Piłsudskiego, także głosami PPS, ale Piłsudski nie przyjął urzędu\. Następnego dnia Zgromadzenie zbierze się do nowych wyborów\./);
    assert.doesNotMatch(page(), /ostatnim głosowaniu|Mościck/);
    dendry.choose(engine, 'polish_chapter_two_president.second');
    assert.match(page(), /Nowy wybór prezydenta.*Zgromadzenie Narodowe zebrało się do nowych wyborów\. Piłsudski wskazał w nich profesora chemii Ignacego Mościckiego, a prawica znów wystawiła Adolfa Bnińskiego\./);
    dendry.choose(engine, 'polish_chapter_two_president.sanacja');
    assert.match(page(), /Prezydentem został (Ignacy Mościcki, także głosami PPS|Adolf Bniński)/);
    dendry.choose(engine, 'polish_chapter_two');
    assert.equal(engine.state.sceneId, 'main', 'chapter II goes on month by month');
    assert.equal(engine.state.qualities.S.chapter_one.report.state.turning_point.outcome, 'pils_victory', 'the balance of chapter I is kept');
  } finally {
    PolishRules.setLanguage('en');
  }
});
