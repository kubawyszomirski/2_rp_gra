'use strict';

// Z — 1.58 (decisions 1A, 2A, 3, 4A and 7 of 4 XII 2026): the tuning of chapter II with the cards and mechanics of chapter I.
// 1A: after the election of 1928 on the path L ZLN and the ZNR stand in opposition, so the crisis cabinet of Skrzyński has a minority.
// 2A: Piast and the right may present the competing offer of 1923 again every six months (one chance in five), only against a cabinet without
// the ministers of PPS and of Piast; PPS in opposition answers the motion on the card „Poparcie dla rządu”. 3: PSL Piast and NPR give their
// second votes to Daszyński only when PPS is close to both. 4A: the bills of a date come about every six months, the bills of the economy
// from 1929 and the termination of pregnancy from 1930. 7: „Piłsudski premierem” is a card of the whole cabinet.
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
const offered = (engine, deck) => (engine._compileChoices(engine.game.scenes[deck]) || []).filter(c => c.canChoose !== false).map(c => c.id);

// The historical course of chapter I to May 1926 with PPS leaving the cabinet at the cuts, then a victory of the legal government (as in 1.55).
let MAY_1926 = null;
function legalCoup() {
  if (!MAY_1926) {
    H.STRATEGIES.l158_leave = Object.assign({}, H.STRATEGIES.N_H, { id: 'l158_leave',
      events: Object.assign({}, H.STRATEGIES.N_H.events, { polish_gov_budget_cuts: ['leave'] }) });
    const run = quiet(() => H.runCampaign('l158_leave', 1922, { stopWhen: Q => Q.time >= T(1926, 5) ||
      (Q.S && Q.S.coup && Q.S.coup.attempt_id !== null) || (Q.S && Q.S.chapter && Q.S.chapter.status === 'ended') }));
    const S = run.engine.state.qualities.S;
    if (S.turn && S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; }
    MAY_1926 = run.engine.getExportableState();
  }
  const engine = dendry.restoreState(JSON.parse(JSON.stringify(MAY_1926))), Q = engine.state.qualities;
  quiet(() => {
    PolishSecurity.scriptedCoup(Q, { stance: 'defend_legal', winner: 'legal', commit: ['rail'] });
    PolishInstitutions.endChapterIfDue(Q);
  });
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('polish_chapter_two');
  dendry.choose(engine, 'polish_chapter_two');
  return engine;
}
// A PPS in opposition that organises every month and answers each page with the first of its preferences.
const OPPOSITION = ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own', 'yes', 'sejm', 'committee', 'nominate', 'unions', 'condemn'];
function play(engine, until) {
  const Q = engine.state.qualities;
  quiet(() => {
    for (let steps = 0; steps < 5000; steps++) {
      const sid = engine.state.sceneId;
      if ((until && until(Q)) || (Q.S.chapter.number === 2 && Q.S.chapter.status === 'ended') || sid === 'polish_chapter_report') break;
      if (sid === 'main') {
        assert.ok(H.runPath(engine, H.P.organize('industry')), 'organisational work is open');
        continue;
      }
      if (dendry.lastVote(engine)) continue; // Z — 1.67: the last vote of a presidential election, as PPS voted before
      const open = choices(engine).filter(c => c.ok);
      assert.ok(open.length, 'an option at ' + sid);
      const c = OPPOSITION.map(p => open.find(x => x.id && x.id.endsWith('.' + p))).find(Boolean) ||
        open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
}
const cardTimes = (S, id) => {
  const r = S.chapter.initiatives && S.chapter.initiatives.records && S.chapter.initiatives.records[id];
  return r ? (r.history || []).filter(h => h.kind === 'card').map(h => h.t) : [];
};

test('1.58 (1A, 2A): po wyborach 1928 endecja i ZNR są w opozycji; konkurencyjna oferta Piasta i prawicy obala rząd bez PPS, a PPS odpowiada na wniosek na karcie poparcia', () => {
  const engine = legalCoup(), Q = engine.state.qualities, S = Q.S;
  play(engine, q => q.time >= T(1928, 4));
  const PG = PolishGovernment;
  assert.deepEqual(PG.legalOppositionClubs(Q), ['zln', 'bbwr']);
  const cabinet = S.cabinet;
  assert.equal(cabinet.pm_name, 'Aleksander Skrzyński');
  assert.ok(!cabinet.supporter_ids.includes('zln') && !cabinet.supporter_ids.includes('bbwr'), 'a minority cabinet: ' + cabinet.supporter_ids);
  // Every six months from its formation, and never against a cabinet with PPS or Piast, or one of Chjeno-Piast.
  const formed = cabinet.formed_at;
  assert.equal(PG.legalCompetingDue(Q, formed + 5), false);
  assert.equal(PG.legalCompetingDue(Q, formed + 6), true);
  for (const id of ['pps', 'psl_piast']) {
    cabinet.partner_ids.push(id);
    assert.equal(PG.legalCompetingDue(Q, formed + 6), false, id);
    cabinet.partner_ids.pop();
  }
  // One chance in five each time: with a roll that comes, the clubs of the offer move the dismissal of Skrzyński.
  S.rng.rolls['chapter_two:competing:' + cabinet.id + ':t' + (formed + 6)] = 0;
  play(engine, q => (q.S.cabinet.dismissal_motion && q.S.cabinet.dismissal_motion.competing_offer) || q.time > formed + 8);
  const asked = Q.time;
  assert.equal(S.cabinet.dismissal_motion.competing_offer, 'chjeno_piast');
  // Z — 1.89 (decision 10A of 13 XII 2026): the clubs of the offer have a majority without PPS, so our votes change nothing and there is
  // no card of the motion: the Sejm votes it at the start of the next settlement, and the formation says that the coalition was formed.
  assert.equal(PG.ppsVoteDecides(Q), false, 'our votes change nothing here');
  assert.equal(S.cabinet.dismissal_motion.no_card, true);
  assert.equal(PG.outsiderMotionOpen(Q), false, 'no card of the motion');
  // The card of the formation says that the coalition has formed and has the one answer „O cześć wam, panowie sarmaci…!”.
  play(engine, () => engine.state.sceneId === 'polish_cabinet_formation');
  assert.deepEqual([Q.pl_form_only, Q.pl_form_coalition], [1, 1]);
  assert.match(page(engine), /PSL Piast, the Christian Democrats and the National Democrats have formed a coalition and agreed on a new cabinet, and the Sejm has dismissed the cabinet of Aleksander Skrzyński\. Our votes would have changed nothing\./);
  assert.deepEqual(choices(engine).filter(c => c.ok).map(c => c.id), ['polish_cabinet_formation.stay_out']);
  assert.equal(plain((engine.getCurrentChoices() || [])[0].title).trim(), 'Hail to you, gentlemen Sarmatians…!');
  quiet(() => dendry.choose(engine, 'polish_cabinet_formation.stay_out'));
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  play(engine, q => q.time > formed + 8);
  const fallen = S.history.cabinets.filter(c => c.end_reason === 'fall' && c.ended_at > T(1928, 2));
  assert.deepEqual(fallen.map(c => [c.pm_name, c.ended_at]), [['Aleksander Skrzyński', asked + 1]], 'the vote at the start of the next settlement');
  assert.deepEqual([S.cabinet.pm_name, S.cabinet.configuration_id], ['Wincenty Witos', 'chjeno_piast'], 'Piast and the right govern after the fall');
  assert.equal(PG.legalCompetingDue(Q, Q.time + 12), false, 'no offer against Chjeno-Piast');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('1.58 (4A): w rozdziale II ustawy z datą co około pół roku, ustawy gospodarcze od 1929, przerwanie ciąży od 1930, nie w rozdziale I', () => {
  const engine = legalCoup(), Q = engine.state.qualities, S = Q.S;
  // Z — 1.94: a card dealt in the last month of chapter I (May 1926) belongs to chapter I; only the cards of chapter II are counted.
  const before = {};
  for (const id of Object.keys(S.chapter.initiatives.records || {})) before[id] = cardTimes(S, id).length;
  assert.ok(Object.keys(before).every(id => !cardTimes(S, id).some(t => t > T(1926, 5))), 'no card yet');
  assert.ok(!cardTimes(S, 'abortion').length, 'the termination of pregnancy did not come in chapter I (U3B)');
  play(engine);
  assert.equal(S.chapter.status, 'ended');
  const later = id => cardTimes(S, id).slice(before[id] || 0).filter(t => t >= T(1926, 5));
  const dated = ['old_age', 'tenants', 'workers_housing', 'secular_school', 'land_reform', 'autonomy', 'army_oversight', 'abortion']
    .map(id => ({ id, t: later(id)[0] })).filter(x => x.t !== undefined).sort((a, b) => a.t - b.t);
  assert.ok(dated.length >= 5, 'the bills of a date come: ' + JSON.stringify(dated));
  for (let i = 1; i < dated.length; i++) assert.ok(dated[i].t - dated[i - 1].t >= 6, 'six months apart: ' + JSON.stringify(dated));
  for (const id of ['unemployment', 'labor_inspection', 'progressive_tax', 'public_works']) {
    assert.ok(later(id).every(t => t >= T(1929, 1)), id + ' waits for 1929: ' + later(id));
  }
  assert.ok(later('abortion').length === 1 && later('abortion')[0] >= T(1930, 1), 'the termination of pregnancy from 1930: ' + later('abortion'));
  assert.ok(Object.keys(PolishProjects.BILL_CARDS).every(id => later(id).length <= 1), 'each bill once in the chapter');
});

test('1.58 (3): PSL „Piast” i NPR oddają drugie głosy Daszyńskiemu tylko przy dobrych stosunkach z obiema partiami', () => {
  const engine = legalCoup(), Q = engine.state.qualities, S = Q.S;
  play(engine, q => q.time >= T(1929, 6));
  const prefer = (piast, npr) => {
    S.actors.relations.psl_piast = piast;
    S.actors.relations.npr = npr;
    return PolishSecurity.legalPresidentProfile(Q, true).preferences;
  };
  const p = prefer(80, 69);
  assert.ok(!p.psl_piast.includes('ignacy_daszynski') && !p.npr.includes('ignacy_daszynski'), 'good relations with only one of them are not enough');
  const q = prefer(70, 70);
  assert.equal(q.psl_piast[1], 'ignacy_daszynski');
  assert.equal(q.npr[1], 'ignacy_daszynski');
  assert.equal(q.zln.includes('ignacy_daszynski'), false);
});

test('1.58 (7): „Piłsudski premierem” to karta całego rządu — dla PPS w rządzie z dowolnym resortem, w rozdziale I i na ścieżce C', () => {
  const engine = dendry.startGame(), Q = engine.state.qualities, S = Q.S, PS = PolishSecurity;
  const cabinet = S.cabinet;
  cabinet.partner_ids.push('pps');
  cabinet.portfolios.labor = 'pps';
  cabinet.opposition_motion_at = 1e6;
  S.actors.relations.pilsudski = 70;
  assert.equal(PS.pilsCardAvailable(Q), false, 'without Military Affairs the card of the army does not come');
  assert.equal(PS.premierCardAvailable(Q), false, 'not while Piłsudski is Naczelnik');
  Q.polish_presidency.current.holder_id = 'stanislaw_wojciechowski';
  assert.equal(PS.premierCardAvailable(Q), true);
  assert.ok(offered(engine, 'main.govt').includes('polish_pils_premier_government'), 'a card of the Government deck');
  quiet(() => engine.goToScene('polish_pils_premier_government'));
  assert.match(page(engine), /premiership of a cabinet answerable to the Sejm/);
  assert.deepEqual(choices(engine).map(c => c.id.split('.').pop()), ['propose', 'nothing', 'easy_discard']);
  assert.equal(Q.pl_pils_cost, 'the month\'s decision', '2.41: the price is composed by the rule, free in the crisis of a coup');
  S.actors.relations.pilsudski = 64;
  assert.equal(PS.concessionStatus(Q, 'pils_premier').available, false, 'a relation of 65');
  S.actors.relations.pilsudski = 70;
  const pm = cabinet.pm_name;
  quiet(() => dendry.choose(engine, 'polish_pils_premier_government.propose'));
  assert.equal(PS.premierAwaiting(S), true);
  assert.equal(PolishGovernment.pilsudskiPremierAgreed(S), true, 'Piłsudski is a candidate of the formation');
  // Answer A to part 7: the prime minister resigns at once and the formation opens, in which PPS can name Piłsudski without a second action.
  assert.equal(S.cabinet.status, 'caretaker');
  assert.equal(S.cabinet.fall_reason, 'pils_premier');
  assert.equal(PolishGovernment.formationVisible(Q), true);
  assert.match(page(engine), new RegExp('Prime minister ' + pm + ' resigns'));
  assert.equal(PS.premierCardAvailable(Q), false, 'the card leaves once agreed');
  const draft = { configuration_id: 'centre_left', pps_mode: 'member' };
  const pils = PolishGovernment.candidateOptions(Q, draft).find(c => c.id === 'pilsudski');
  assert.ok(pils && pils.available, 'Piłsudski stands in the formation: ' + JSON.stringify(pils));
  assert.ok(offered(engine, 'main.parliament').includes('polish_cabinet_formation'), 'the card of the formation in the same month');
});

test('1.58 (7): na ścieżce C karta przychodzi do PPS w rządzie; na ścieżkach S i L nie', () => {
  const run = quiet(() => H.runCampaign('N_C', 7, {setup: H.holdBroadCoalition}));
  const engine = run.engine, Q = engine.state.qualities, S = Q.S;
  quiet(() => {
    engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
    engine.goToScene('polish_chapter_two');
    for (let steps = 0; steps < 50 && engine.state.sceneId !== 'main'; steps++) {
      const open = choices(engine).filter(c => c.ok && !/easy_discard/.test(c.id || ''));
      engine.choose(open[0].i);
    }
  });
  assert.equal(S.chapter_two.path, 'C');
  assert.equal(S.chapter.status, 'active');
  if (!S.cabinet.partner_ids.includes('pps')) S.cabinet.partner_ids.push('pps');
  S.actors.relations.pilsudski = 70;
  const agreement = PolishSecurity.pilsAgreement(S);
  if (agreement) agreement.status = 'expired';
  assert.equal(PolishSecurity.premierCardAvailable(Q), true, 'on the path C');
  for (const path of ['S', 'L']) {
    S.chapter_two.path = path;
    assert.equal(PolishSecurity.premierCardAvailable(Q), false, 'not on the path ' + path);
  }
});

test('1.58: po drugim zamachu na ścieżce C rząd jest rządem obozu, więc po wyborach 1928 nie oddaje władzy Skrzyńskiemu', () => {
  // Z — 1.64: election_campaign 7 — without the card of the defence of the constitution (decision 1A) N_B 7 ends chapter I with
  // the victory of Piłsudski, so it does not reach the path C. Z — 1.69: with TUR founded at once election_campaign 7 ends its compromise
  // without the settlement cabinet and reaches the path L, while N_B 7 (a compromise with the settlement since 1.68) reaches the path C.
  // Z — 2.44: with the money of 2.44 N_B 7 ends with the victory of Piłsudski, so constitutional_defense 5 (a compromise, the premier Skrzyński).
  const run = quiet(() => H.runCampaign('constitutional_defense', 5, {}));
  const engine = run.engine, Q = engine.state.qualities, S = Q.S;
  quiet(() => {
    engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
    engine.goToScene('polish_chapter_two');
    for (let steps = 0; steps < 6000; steps++) {
      const sid = engine.state.sceneId;
      if (Q.time >= T(1928, 6) || S.chapter.status === 'ended' && S.chapter.number === 2) break;
      if (sid === 'main') { assert.ok(H.runPath(engine, H.P.organize('industry'))); continue; }
      if (!/^polish_event_|^polish_chapter_two/.test(sid) && H.answer(engine, H.STRATEGIES.constitutional_defense)) continue;
      const open = choices(engine).filter(c => c.ok);
      engine.choose((open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0]).i);
    }
  });
  assert.deepEqual([S.chapter_two.path, S.chapter_two.variant], ['S', 'shadow_coup']);
  assert.equal(S.cabinet.sanacja, true, 'the cabinet of the camp after the second coup');
  assert.notEqual(S.cabinet.pm_name, 'Aleksander Skrzyński');
});

test('1.58 (odpowiedź A do części 4): na ścieżce C porozumienie z Piłsudskim chroni przed ultimatum tylko pół roku, a nacisk rośnie bez rządu prawicy', () => {
  const run = quiet(() => H.runCampaign('N_C', 7, {setup: H.holdBroadCoalition}));
  const engine = run.engine, Q = engine.state.qualities, S = Q.S, PS = PolishSecurity;
  quiet(() => {
    engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
    engine.goToScene('polish_chapter_two');
    for (let steps = 0; steps < 50 && engine.state.sceneId !== 'main'; steps++) {
      const open = choices(engine).filter(c => c.ok && !/easy_discard/.test(c.id || ''));
      engine.choose(open[0].i);
    }
  });
  assert.deepEqual([S.chapter_two.path, S.chapter_two.variant], ['C', 'no_coup']);
  const start = S.chapter_two.started_at, a = PS.pilsAgreement(S);
  assert.ok(a && a.status === 'active' && a.execution_started_at < start, 'an agreement of chapter I is in force');
  const review = a.review_at;
  a.review_at = start + 24; // as if renewed at its reviews
  assert.equal(PS.credibleStandDown(S, start + 5), true, 'it holds for the first six months of chapter II');
  assert.equal(PS.credibleStandDown(S, start + 6), false, 'its renewals no longer call the preparations off');
  a.review_at = review;
  // Without a cabinet of the right the pressure grows by one point a month, and the ultimatum comes by October 1927.
  const met = [];
  quiet(() => {
    for (let steps = 0; steps < 3000 && Q.time < T(1927, 11); steps++) {
      const sid = engine.state.sceneId;
      if (sid === 'main') { assert.ok(H.runPath(engine, H.P.organize('industry'))); continue; }
      if (/^polish_event_/.test(sid) && sid === sid.split('.')[0]) met.push([H.ym(Q.time), sid]);
      if (sid === 'polish_event_shadow_ultimatum') break;
      if (!/^polish_event_|^polish_chapter_two/.test(sid) && H.answer(engine, H.STRATEGIES.N_C)) continue;
      const open = choices(engine).filter(c => c.ok);
      engine.choose((open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0]).i);
    }
  });
  assert.ok(S.coup.impulses.filter(i => i.kind === 'shadow_drift').length >= 6, 'a monthly drift of the pressure');
  // Z — 1.64: without the card of the defence of the constitution (decision 1A) the pressure leaves chapter I higher (56 instead of
  // 48 in N_C 7), so the ultimatum comes in VII 1927 instead of X 1927 — still by October 1927.
  const ultimata = met.filter(m => m[1] === 'polish_event_shadow_ultimatum').map(m => m[0]);
  assert.equal(ultimata.length, 1);
  assert.ok(ultimata[0] <= '1927-10', 'the ultimatum by October 1927: ' + ultimata[0]);
});
