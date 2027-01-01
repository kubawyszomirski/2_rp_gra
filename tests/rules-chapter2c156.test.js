'use strict';

// Z — 1.56 (decisions 1A–9A of 3 XII 2026 and the user's answers to 4 and 5): the path C „Piłsudski w cieniu” — after a compromise in the
// coup, or without a coup, chapter II is played month by month until it is decided who governs: the ultimatum of Piłsudski (3A), a second
// coup in the Sejm (4) or the election of 1928 with the list of the Związek Naprawy Rzeczypospolitej (5); then the game goes on on the path
// S or L with their content (1A). After a compromise the pressure starts from half, the settlement takes effect and the amendment comes as on
// the path L (2A, 7A, 8A); the Hromada comes too (9A). The scripted campaigns of chapter I are unchanged (compare.cjs).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const T = (y, m) => PolishRules.timeOf(y, m);
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
const page = engine => plain(engine.ui.paragraphs.map(p => [p.content, ' ']));
const choices = engine => (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id, ok: c.canChoose !== false }));

// The end of chapter I of a scripted campaign, kept once: N_C 7 ends in 1926 without a coup (the strong democracy holds the army back), N_A 7
// with a compromise that changes the cabinet in May 1926. Z — 2.42: the broad coalition of Skrzyński holds (H.holdBroadCoalition).
const ENDS = {};
function chapterTwo(strategy, seed) {
  const key = strategy + ':' + seed;
  if (!ENDS[key]) ENDS[key] = quiet(() => H.runCampaign(strategy, seed, {setup: H.holdBroadCoalition}).engine.getExportableState());
  const engine = dendry.restoreState(JSON.parse(JSON.stringify(ENDS[key])));
  quiet(() => {
    engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
    engine.goToScene('polish_chapter_two');
  });
  return engine;
}
// A player who organises every month and answers the pages of chapter II with the first of its preferences, and the other pages as the
// strategy does, until `until`. `at` is called on the first page of each scene; it may answer it itself (it returns true then).
function play(engine, strategy, prefer, until, at) {
  const Q = engine.state.qualities, met = [], seen = {};
  quiet(() => {
    for (let steps = 0; steps < 6000; steps++) {
      const sid = engine.state.sceneId;
      if ((until && until(Q)) || (Q.S.chapter.number === 2 && Q.S.chapter.status === 'ended')) break;
      // Z — 1.58 (answer A to part 4): the ultimatum comes on the path C without a coup too, by X 1927; a player who wants the election of 1928
      // mediates, and here the mediation succeeds, so the camp waits for the election.
      if (sid === 'polish_event_shadow_ultimatum' && prefer.includes('mediate')) {
        Q.S.rng.rolls['shadow_mediation:' + Q.S.politics.due.polish_event_shadow_ultimatum] = 0;
        Q.S.party_orgs.cash = Math.max(Q.S.party_orgs.cash, 1);
      }
      if (at && !seen[sid + '|' + Q.time]) {
        seen[sid + '|' + Q.time] = true;
        if (at(engine, sid)) continue;
      }
      if (sid === 'main') {
        assert.ok(H.runPath(engine, H.P.organize('industry')), 'organisational work is open');
        continue;
      }
      const base = sid.split('.')[0];
      if (/^polish_event_/.test(base) && sid === base) met.push([H.ym(Q.time), base]);
      if (!/^polish_event_|^polish_chapter_two/.test(base) && H.answer(engine, H.STRATEGIES[strategy])) continue;
      if (dendry.lastVote(engine)) continue; // Z — 1.67: the last vote of a presidential election, as PPS voted before
      const open = choices(engine).filter(c => c.ok);
      assert.ok(open.length, 'an option at ' + sid);
      const c = prefer.map(p => open.find(x => x.id && (x.id.endsWith('.' + p) || x.id === p))).find(Boolean) ||
        open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  return met;
}
const when = (met, id) => met.filter(m => m[1] === id).map(m => m[0]);
const clubs = S => S.parliament.clubs.filter(c => c.seats > 0).sort((a, b) => b.seats - a.seats);
// More voters for the ZNR, so that it wins the largest club (the test of the branch S of the answer to 5).
function strongCamp(engine) {
  const Q = engine.state.qualities, E = PolishElectorate;
  for (const cell of Q.S.society.cells) {
    for (const p of Object.keys(cell.propensity)) {
      if (p !== 'bbwr' && p !== 'kpp' && typeof cell.propensity[p] === 'number') E.transfer(cell, p, 'bbwr', cell.propensity[p] * 0.2);
    }
  }
  E.recomputeSupport(Q);
}

test('Ścieżka C bez zamachu 1.56: ZNR startuje w wyborach 1928 bez nadużyć, a bez największego klubu gra przechodzi na L z amnestią tylko dla więźniów politycznych', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities, S = Q.S;
  assert.equal(S.chapter_two.path, 'C');
  assert.equal(S.chapter_two.variant, 'no_coup');
  let list = null, amnesty = null;
  const met = play(engine, 'N_C', ['alone', 'l_legality', 'mediate', 'joint', 'yes_prisoners'], q => q.time >= T(1928, 8), (e, sid) => {
    if (sid === 'polish_list_agreement') list = { ids: choices(e).map(c => c.id), znr: choices(e).find(c => c.id.endsWith('.znr_joint')) };
    if (sid === 'polish_event_legal_amnesty') amnesty = choices(e).map(c => c.id);
    return false;
  });
  // The ZNR is founded when the lists open and stands under its own name; the camp does not govern, so there are no abuses at the count.
  assert.equal(S.chapter_two.camp_name, 'znr');
  assert.equal(S.chapter_two.bbwr.name, 'ZNR');
  assert.equal(S.chapter_two.bbwr.founded_at, T(1927, 11));
  assert.equal(Q.party_names.bbwr, 'ZNR');
  assert.ok(S.chapter_two.bbwr.factor < 0.8, 'fewer voters than BBWR: ' + S.chapter_two.bbwr.factor);
  assert.equal(S.chapter_two.abuse, undefined);
  // Z — 1.65 (decision 6A): the founding of the ZNR at the settlement of XI 1927 has its own page at the start of the next month, before the
  // card of the lists.
  assert.deepEqual(met.filter(m => m[1] === 'polish_event_bbwr_founded').map(m => m[0]), ['1927-12']);
  assert.equal(S.chapter_two.bbwr.noticed, T(1927, 12));
  // The list card shows the joint list with the ZNR, greyed while the relation with Piłsudski is below 70.
  assert.ok(list && list.znr, 'the option of the ZNR is on the list card');
  assert.equal(list.znr.ok, S.actors.relations.pilsudski >= 70);
  assert.ok(!list.ids.some(id => /\.camp_joint$|\.bbwr_list$/.test(id)), 'no lists of the path S');
  // The ZNR has no largest club: the parliamentary course goes on, on the path L, with Piłsudski free and out of power.
  assert.ok(clubs(S)[0].id !== 'bbwr');
  assert.equal(S.chapter_two.path, 'L');
  assert.equal(S.chapter_two.variant, 'shadow_election');
  assert.equal(S.chapter_two.pilsudski, 'shadow');
  assert.equal(S.chapter_two.shadow.end.via, 'election');
  assert.equal(S.chapter_two.path_started_at, T(1928, 2));
  // Z — 2.01 (2A): the right has no majority without PPS either, so the election decided nothing: Piłsudski stays in the shadow, and the
  // pressure starts again from half instead of nought (rules-201 has the course after it).
  assert.ok(PolishSecurity.shadowThreat(S), 'an election that decided nothing');
  const halved = S.coup.log.find(e => e.kind === 'shadow_threat');
  assert.ok(halved && halved.t === T(1928, 2) && halved.pressure > 0, JSON.stringify(halved));
  assert.ok(S.history.cabinets.some(c => c.end_reason === 'post_election' && c.ended_at === T(1928, 2)), 'the Sejm forms a cabinet after the election');
  assert.deepEqual(when(met, 'polish_event_legal_reckoning'), []);
  // The amnesty of June 1928 concerns only the political prisoners.
  assert.deepEqual(when(met, 'polish_event_legal_amnesty'), ['1928-06']);
  assert.deepEqual(amnesty.filter(id => /\.(yes|no|yes_prisoners|no_prisoners)$/.test(id)).sort(),
    ['polish_event_legal_amnesty.no_prisoners', 'polish_event_legal_amnesty.yes_prisoners']);
  assert.ok(S.chapter_two.events.amnesty);
  assert.equal(S.chapter_two.pilsudski, 'shadow', 'the amnesty frees no Piłsudski');
  // The balance of chapter II says how the path C ended; Z — 2.01 (2A): Piłsudski stayed in the shadow.
  assert.match(PolishSecurity.shadowSummary(S), /stayed in the shadow, but did not try a second coup/);
});

test('Ścieżka C, ZNR z największym klubem 1.56: prezydent powierza rząd Piłsudskiemu, gra przechodzi na S bez sporu o wynik i bez afery nadużyć, a w 1929 staje kandydat Piłsudskiego', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities, S = Q.S;
  let boosted = false, government = '', speaker = '', president = null, cabinet = null;
  const met = play(engine, 'N_C', ['alone', 'l_legality', 'mediate', 'support', 'joint', 'camp'], q => q.time >= T(1930, 2), (e, sid) => {
    if (!boosted && PolishSecurity.bbwrFounded(Q)) { boosted = true; strongCamp(e); }
    if (sid === 'polish_chapter_two_government') { government = page(e); cabinet = JSON.parse(JSON.stringify(Q.S.cabinet)); }
    if (sid === 'polish_speaker_election.choice_c2') speaker = page(e);
    if (sid === 'polish_event_legal_president') president = { ids: choices(e).map(c => c.id), text: page(e) };
    return false;
  });
  assert.equal(S.chapter_two.path, 'S');
  assert.equal(S.chapter_two.variant, 'shadow_election');
  assert.equal(S.chapter_two.peaceful, true);
  assert.equal(S.chapter_two.setback, 10, 'a weaker camp');
  assert.equal(S.chapter_two.camp_name, 'znr', 'the name stays');
  assert.match(government, /Union for the Repair of the Republic has won the largest club/);
  assert.match(government, /entrusted the cabinet to Józef Piłsudski/);
  assert.match(speaker, /Kazimierz Bartel/);
  assert.equal(cabinet.pm, 'pilsudski');
  assert.equal(cabinet.formed_at, T(1928, 2));
  assert.ok(cabinet.supporter_ids.indexOf('bbwr') >= 0);
  assert.equal(S.chapter_two.events.contest, undefined, 'no contest of the result');
  assert.equal(S.chapter_two.abuse, undefined, 'no abuses at the count');
  assert.deepEqual(when(met, 'polish_event_sanacja_abuses'), []);
  // The President in office ends his term in December 1929; the club of Piłsudski puts forward Mościcki.
  assert.deepEqual(when(met, 'polish_event_legal_president'), ['1929-12']);
  assert.ok(president.ids.indexOf('polish_event_legal_president.camp') >= 0);
  assert.match(president.text, /followers of Piłsudski put forward Ignacy Mościcki/);
  assert.ok(S.chapter_two.legal.president_1929);
  assert.match(PolishSecurity.shadowSummary(S), /as the leader of the largest club/);
});

test('Ścieżka C po kompromisie 1.56: połowa nacisku, sześć miesięcy bez rządu prawicy, nowela jak na L i Hromada; drugi zamach w Sejmie bez kolei nie kończy rozdziału II', () => {
  const engine = chapterTwo('N_A', 7), Q = engine.state.qualities, S = Q.S;
  assert.equal(S.chapter_two.path, 'C');
  assert.equal(S.chapter_two.variant, 'compromise');
  let f5 = null, f10 = null;
  const met = play(engine, 'N_A', ['for', 'call_to_order', 'l_legality', 'reject', 'defend_legal', 'commit_militia'], q => q.S.chapter_two.path !== 'C' &&
    q.S.chapter_two.switch && q.S.chapter_two.switch.done, (e, sid) => {
    if (sid === 'polish_event_coup.f5') f5 = choices(e).map(c => c.id);
    if (sid === 'polish_event_coup.f10s') f10 = choices(e).map(c => c.id);
    return false;
  });
  const sh = S.chapter_two.shadow;
  assert.equal(sh.first.settlement, 'coup.offer.cabinet_change');
  assert.equal(sh.no_right_until, S.chapter_two.started_at + 6);
  assert.ok(S.coup.log.some(l => l.kind === 'shadow_start' && l.pressure < 30), 'the pressure starts from half');
  assert.deepEqual(when(met, 'polish_event_legal_amendment'), [H.ym(S.chapter_two.started_at + 2)]);
  assert.equal(when(met, 'polish_event_hromada').length, 1);
  // The ultimatum takes the place of the warning; the rejected ultimatum is followed by a coup in the Sejm.
  assert.equal(when(met, 'polish_event_shadow_ultimatum').length, 1);
  assert.ok(f5.indexOf('polish_event_coup.commit_militia') >= 0);
  assert.ok(!f5.some(id => /commit_rail|commit_both/.test(id)), 'no strike of the railway workers in the Sejm');
  assert.deepEqual(f10, ['polish_chapter_two']);
  assert.equal(S.chapter.number, 2);
  assert.equal(S.chapter.status, 'active');
  assert.equal(S.chapter_two.variant, 'shadow_coup');
  assert.ok(['S', 'L'].indexOf(S.chapter_two.path) >= 0);
  assert.ok(S.coup.attempt.declared_at <= T(1928, 1));
  if (S.chapter_two.path === 'L') assert.equal(S.chapter_two.pilsudski, 'house_arrest');
  assert.match(PolishSecurity.shadowSummary(S), /second coup/);
});

test('Ultimatum 1.56: PPS w rządzie albo popierająca go — ustąpienie oddaje władzę Piłsudskiemu bez walki (rząd Bartla, prezydent zostaje)', () => {
  const engine = chapterTwo('N_A', 7), Q = engine.state.qualities, S = Q.S;
  let text = '';
  play(engine, 'N_A', ['for', 'call_to_order', 'l_legality'], q => q.S.chapter_two.path !== 'C' && q.S.chapter_two.switch && q.S.chapter_two.switch.done, (e, sid) => {
    if (sid !== 'polish_event_shadow_ultimatum') return false;
    S.cabinet.pps_mode = 'external_support';
    if (S.cabinet.supporter_ids.indexOf('pps') < 0) S.cabinet.supporter_ids.push('pps');
    e.goToScene('polish_event_shadow_ultimatum');
    dendry.choose(e, 'polish_event_shadow_ultimatum.yield');
    text = page(e);
    return true;
  });
  const president = Q.polish_presidency.current.holder_id;
  assert.equal(S.chapter_two.path, 'S');
  assert.equal(S.chapter_two.variant, 'shadow_ultimatum');
  assert.equal(S.chapter_two.peaceful, true);
  assert.ok(text.length > 0);
  assert.ok(S.history.reasons.some(r => r.kind === 'historical_cabinet' && r.pm === 'bartel'), 'the cabinet of Bartel');
  assert.equal(S.chapter_two.president.winner, president);
  assert.equal(S.chapter_two.president.kept, true);
  assert.equal(S.coup.pressure, 0);
  assert.match(PolishSecurity.shadowSummary(S), /without fighting, after his ultimatum/);
});

test('Lista ze ZNR 1.56: przy dobrych stosunkach z Piłsudskim lista jest możliwa; samodzielny start budzi żądanie Piłsudczyków, póki listy są otwarte', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities, S = Q.S;
  let done = false;
  play(engine, 'N_C', ['alone', 'l_legality', 'mediate'], () => done, (e, sid) => {
    if (sid !== 'polish_list_agreement') return false;
    S.actors.relations.pilsudski = 75;
    e.goToScene('polish_list_agreement');
    const znr = choices(e).find(c => c.id === 'polish_list_agreement.znr_joint');
    assert.ok(znr && znr.ok, 'the list with the ZNR is open at relation 75');
    assert.equal(PolishSecurity.campListStatus(Q, 'znr_joint').available, true);
    const before = S.actors.pps.factions.pilsudczycy.dissent;
    dendry.choose(e, 'polish_list_agreement.alone');
    const reaction = S.actors.pps.factions.pilsudczycy.reactions.find(r => r.reverse && r.reverse.kind === 'znr_list');
    assert.ok(reaction, 'the Piłsudczycy demand the list with the ZNR');
    assert.ok(S.actors.pps.factions.pilsudczycy.dissent > before);
    assert.ok(S.chapter_two.events.znr_passed);
    // The demand carried out puts PPS on the joint list.
    PolishSecurity.campListChoose(Q, 'znr_joint');
    assert.ok(S.parliament.alliances.some(a => a.option_id === 'znr_joint' && a.members.indexOf('bbwr') >= 0));
    assert.equal(PolishSecurity.campListStatus(Q, 'znr_joint').available, false);
    done = true;
    return true;
  });
  assert.ok(done, 'the list card came');
});
