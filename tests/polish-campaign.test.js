'use strict';
// Stage 8 of the implementation plan: whole campaigns played by the scripted PPS strategies of 17.16.7 and 21.2
// (tests/helpers/strategies.js). These tests check that the campaigns can be played; the measured balance is
// reported by analysis/stage8-campaigns/.
const test = require('node:test');
const assert = require('node:assert/strict');
const strategies = require('./helpers/strategies.js');

const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};

test('Kampanie strategii: each of the 13 scripted strategies plays from January 1922 to one chapter report without getting stuck', () => {
  for (const id of Object.keys(strategies.STRATEGIES)) {
    const run = quiet(() => strategies.runCampaign(id, 8001));
    const S = run.engine.state.qualities.S;
    assert.equal(run.stuck, null, `${id} is not stuck`);
    assert.equal(S.chapter.status, 'ended', `${id} reaches the end of the chapter`);
    // Z — 1.49: chapter I ends with the coup or at the latest with December 1926; the next election comes in chapter II.
    assert.ok(['coup', 'end_of_1926'].includes(S.chapter.reason), `${id} ends with a coup or at the end of 1926`);
    assert.ok(S.chapter.reason !== 'end_of_1926' || S.chapter.report.date === '1926-12', `${id} ends without a coup in December 1926`);
    assert.equal(run.engine.state.sceneId, 'polish_chapter_report', `${id} shows the report`);
    assert.deepEqual(globalThis.PolishRules.validateState(S), [], `${id} leaves a valid state`);
  }
});

// Z — 0.71 (decision B of 7 X 2026): the chain of cabinets of the reference runs survives the formation of 0.71. The Piast split
// of XII 1923 takes 11 MPs, so Chjeno-Piast falls although the stances of 0.71 move one seat of the Christian Democrats in 1922.
// Z — 1.40 (decision Z2A of 28 XI 2026): without the support of PPS the cabinet falls at the beginning of 1926 and Witos returns.
// Z — 1.63 (decisions 1A, 2A of 5 XII 2026): the game opens in July 1922 with the cabinet of Nowak; Ponikowski and Śliwiński are past.
test('Ciąg gabinetów 0.71 (1.63): a tolerating PPS sees Nowak, Witos, Grabski, Skrzyński and Witos again in 1926; a passive PPS sees Nowak and Witos twice', () => {
  const chain = (id, seed) => strategies.summarize(quiet(() => strategies.runCampaign(id, seed))).cabinets.map(c => `${c.formed} ${c.pm}`);
  for (const seed of [1922, 7]) {
    assert.deepEqual(chain('N_B', seed), ['1922-07 Julian Nowak', '1922-11 Julian Nowak', '1923-06 Wincenty Witos',
      '1924-01 Władysław Grabski', '1925-12 Aleksander Skrzyński', '1926-02 Wincenty Witos'], `N_B, seed ${seed}`);
    assert.deepEqual(chain('N_A', seed), ['1922-07 Julian Nowak', '1922-11 Julian Nowak', '1923-07 Wincenty Witos',
      '1924-01 Wincenty Witos'], `N_A, seed ${seed}`);
  }
});

// Appendix D of the implementation plan (scenario_content, stage 8): no German card, adviser or event remains
// available in the Polish game. Polish scenes and the Polish advisers adapted in stage 5 are allowed.
const POLISH_ADVISERS = ['arciszewski', 'czapinski', 'daszynski', 'drobner', 'dubois', 'jaworowski', 'malinowski', 'moraczewski',
  'niedzialkowski', 'perl', 'prochnik', 'puzak', 'zaremba', 'ziemiecki'];
const DECK_TAGS = ['party_affairs', 'govt_affairs', 'parliament_affairs', 'advisor', 'event', 'pl_event'];
test('Izolacja talii: across whole campaigns of three strategies no German card, adviser or event is ever available in the Polish game', () => {
  const offered = new Set();
  for (const id of ['N_A', 'N_C', 'formal_coalition']) {
    quiet(() => strategies.runCampaign(id, 8001, {
      onMonth: engine => {
        for (const [sceneId, scene] of Object.entries(engine.game.scenes)) {
          if (sceneId.includes('.') || sceneId.startsWith('polish_') || POLISH_ADVISERS.includes(sceneId) || sceneId === 'inter_party_relationships') continue;
          if (!(scene.tags || []).some(tag => DECK_TAGS.includes(tag))) continue;
          if (!scene.viewIf || engine._runPredicate(scene.viewIf, true)) offered.add(sceneId + '@' + engine.state.qualities.time);
        }
      },
    }));
  }
  assert.deepEqual([...offered], []);
});
