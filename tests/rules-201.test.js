'use strict';

// Z — 2.01 (decisions 1A, 2A and 3A of 14 XII 2026, after the review of the user's notes on chapter II): the arrests of the autumn of 1930
// under a cabinet of the right on the path L (1A); after an election of 1928 that decided nothing Piłsudski stays in the shadow, with the
// ultimatum and a second coup until the autumn of 1930, non-party cabinets after long crises and the extremes gaining (2A); and Piłsudski
// himself at the head of the cabinet of the camp after an overthrown cabinet while the camp is strong and at the dissolution of 1930 (3A).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const T = (y, m) => PolishRules.timeOf(y, m);
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
const pl = fn => {
  PolishRules.setLanguage('pl');
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
const page = engine => plain(engine.ui.paragraphs.map(p => [p.content, ' ']));
const choices = engine => (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id, ok: c.canChoose !== false }));
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// ---- The path L (as in rules-chapter2l155).
const MAY_1926 = {};
function may1926(cuts) {
  if (!MAY_1926[cuts]) {
    H.STRATEGIES['l155_' + cuts] = Object.assign({}, H.STRATEGIES.N_H, { id: 'l155_' + cuts,
      events: Object.assign({}, H.STRATEGIES.N_H.events, { polish_gov_budget_cuts: [cuts] }) });
    const run = quiet(() => H.runCampaign('l155_' + cuts, 1922, { stopWhen: Q => Q.time >= T(1926, 5) ||
      (Q.S && Q.S.coup && Q.S.coup.attempt_id !== null) || (Q.S && Q.S.chapter && Q.S.chapter.status === 'ended') }));
    const S = run.engine.state.qualities.S;
    if (S.turn && S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; }
    MAY_1926[cuts] = run.engine.getExportableState();
  }
  return dendry.restoreState(JSON.parse(JSON.stringify(MAY_1926[cuts])));
}
function legalCoup(cuts, stance, commit) {
  const engine = may1926(cuts), Q = engine.state.qualities;
  quiet(() => {
    PolishSecurity.scriptedCoup(Q, { stance, winner: 'legal', commit });
    PolishInstitutions.endChapterIfDue(Q);
  });
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('polish_chapter_two');
  dendry.choose(engine, 'polish_chapter_two');
  return engine;
}
// A player who organises every month, plays the urgent card of the cuts, and answers each page with the first of its preferences, until `until` or the
// end of chapter II. Returns the events met, with their month.
function play(engine, prefer, until) {
  const Q = engine.state.qualities, met = [];
  quiet(() => {
    for (let steps = 0; steps < 5000; steps++) {
      const sid = engine.state.sceneId;
      if ((until && until(Q)) || (Q.S.chapter.number === 2 && Q.S.chapter.status === 'ended') || sid === 'polish_chapter_report') break;
      if (sid === 'main') {
        // The urgent card of the cuts (7A); the other urgent cards wait (a strategy answers them in the campaigns).
        const urgent = ['polish_gov_budget_cuts'].filter(id => PolishRules.urgentCardActive(Q, id));
        if (urgent.length && H.runPath(engine, [urgent[0]])) { met.push([H.ym(Q.time), urgent[0]]); continue; }
        assert.ok(H.runPath(engine, H.P.organize('industry')), 'organisational work is open');
        continue;
      }
      const base = sid.split('.')[0];
      if (/^polish_event_/.test(base) && sid === base) met.push([H.ym(Q.time), base]);
      if (dendry.lastVote(engine)) continue; // Z — 1.67: the last vote of a presidential election, as PPS voted before
      const open = choices(engine).filter(c => c.ok);
      assert.ok(open.length, 'an option at ' + sid);
      const c = prefer.map(p => open.find(x => x.id && x.id.endsWith('.' + p))).find(Boolean) ||
        open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  return met;
}
const at = (met, id) => met.filter(m => m[1] === id).map(m => m[0]);

// ---- The path C (as in rules-chapter2c156).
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
function playC(engine, strategy, prefer, until, at) {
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
const whenC = (met, id) => met.filter(m => m[1] === id).map(m => m[0]);

// ---- The path S (as in rules-187).
const chapterTwoS = lang => {
  const snapshot = JSON.parse(read('out/html/chapter2_start.js').replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, ''));
  return dendry.restoreState(snapshot, lang);
};
function pick(engine, prefer) {
  const open = (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id || '', ok: c.canChoose !== false })).filter(c => c.ok);
  const c = prefer.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
  engine.choose(c.i);
  return c.id;
}
const OPPOSITION = ['opposition', 'condemn', 'defend', 'refuse', 'against', 'keep_opposition'];
function stageThreeS() {
  const engine = chapterTwoS('pl');
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) pick(engine, OPPOSITION);
  const Q = engine.state.qualities;
  quiet(() => {
    for (let steps = 0; steps < 6000 && !(Q.time >= T(1929, 11) && engine.state.sceneId === 'main'); steps++) {
      if (engine.state.sceneId === 'main') assert.ok(H.runPath(engine, H.P.organize('industry')));
      else pick(engine, OPPOSITION);
    }
  });
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
const army = S => S.security.forces.find(f => f.id === 'army');

test('2.01 (1A): ścieżka L — jesienią 1930 rząd prawicy aresztuje przywódców i działaczy opozycji, gdy PPS jest w opozycji, a wcześniej narosło napięcie', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities;
  const prefer = ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own', 'yes', 'sejm', 'tribunal', 'nominate', 'unions', 'condemn', 'strike'];
  play(engine, prefer, q => q.time >= T(1930, 8) && engine.state.sceneId === 'main');
  const saved = JSON.stringify(Q.S);
  // The course of rules-chapter2l155: Witos governs with Chjeno-Piast, PPS in opposition, the bills of the right raised the tension.
  assert.deepEqual([Q.S.cabinet.configuration_id, Q.S.cabinet.pps_mode], ['chjeno_piast', 'opposition']);
  assert.ok(Q.S.chapter_two.legal.tension >= 1);
  const roll = (now, change) => {
    Q.S = JSON.parse(saved);
    if (change) change(Q.S);
    return PolishSecurity.legalArrestsRoll(Q, now);
  };
  // Not before IX 1930, not against a PPS that backs the cabinet, not under a cabinet without the National Democrats, not without tension.
  assert.equal(roll(T(1930, 8)), null);
  assert.equal(roll(T(1930, 9), S => { S.cabinet.pps_mode = 'external_support'; }), null);
  assert.equal(roll(T(1930, 9), S => { S.cabinet.partner_ids = S.cabinet.partner_ids.filter(id => id !== 'zln'); }), null);
  assert.equal(roll(T(1930, 9), S => { S.chapter_two.legal.tension = 0; }), null);
  // Otherwise they come: half the losses of the arrests of the camp, democracy −2, and the event on the screen.
  Q.S = JSON.parse(saved);
  const S0 = Q.S, cash = S0.party_orgs.cash = 6, militia = S0.militia ? S0.militia.strength : 0, democracy = S0.politics.democracy;
  const r = PolishSecurity.legalArrestsRoll(Q, T(1930, 9));
  assert.deepEqual([r.happened, r.premier], [true, 'Wincenty Witos']);
  assert.equal(S0.party_orgs.cash, cash - 0.75);
  if (S0.militia) assert.equal(S0.militia.strength, Math.round(militia * 0.925));
  assert.equal(S0.politics.democracy, democracy - 2);
  assert.equal(PolishSecurity.legalArrestsDue(Q), true);
  pl(() => {
    PolishSecurity.legalArrestsView(Q);
    assert.match(Q.pl_c2_la_intro, /^Rząd, na którego czele stoi Wincenty Witos, chce zastraszyć opozycję/);
    assert.match(Q.pl_c2_la_intro, /aresztuje kilku przywódców i kilkudziesięciu działaczy PPS, komunistów i partii ukraińskich/);
  });
  // Once only.
  assert.equal(PolishSecurity.legalArrestsRoll(Q, T(1930, 10)), null);
  // In play: the event comes in IX 1930, before the pacification, and the general strike is answered.
  Q.S = JSON.parse(saved);
  const met = play(engine, prefer);
  assert.deepEqual(at(met, 'polish_event_legal_arrests'), ['1930-09']);
  const S = Q.S, arrests = S.chapter_two.events.legal_arrests;
  assert.equal(arrests.choice, 'strike');
  assert.equal(typeof arrests.won, 'boolean');
  assert.ok(S.history.reasons.some(x => x.kind === 'legal_arrests'));
  assert.ok(S.history.actions.some(a => a.action_id === 'event.legal_arrests.strike'));
});

test('2.01 (1A): odpowiedzi na aresztowania na ścieżce L — protest, strajk i opór zbrojny; strona po polsku z „Koszt:”', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities;
  play(engine, ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own', 'yes', 'sejm', 'tribunal', 'nominate', 'unions', 'condemn'],
    q => q.time >= T(1930, 8) && engine.state.sceneId === 'main');
  PolishSecurity.legalArrestsRoll(Q, T(1930, 9));
  const saved = JSON.stringify(Q.S);
  const answer = (choice, roll) => {
    Q.S = JSON.parse(saved);
    if (roll !== undefined) Q.S.rng.rolls['chapter_two:legal_arrests_' + choice] = roll;
    return PolishSecurity.legalArrestsChoose(Q, choice);
  };
  const p = answer('protest');
  assert.equal(p.choice, 'protest');
  assert.match(Q.pl_c2_la_result, /keeps to the legal path/);
  assert.equal(PolishSecurity.legalArrestsDue(Q), false, 'answered once');
  const zln = JSON.parse(saved).actors.relations.zln;
  const won = answer('strike', 0);
  assert.equal(won.won, true);
  assert.ok(won.freed === Q.time);
  assert.ok(Q.S.actors.relations.zln < zln);
  const lost = answer('armed', 0.99);
  assert.equal(lost.won, false);
  assert.match(Q.pl_c2_la_result, /Milicja is broken/);
  // The Polish page: the title, two sentences on top and three options with „Koszt:”.
  const map = JSON.parse(read('source/i18n/pl/scenes/polish_event_legal_arrests.scene.json')).lines;
  assert.equal(map['title: The Arrests'], 'title: Aresztowania');
  const subs = Object.values(map).filter(v => /^subtitle: Koszt/.test(v));
  assert.equal(subs.length, 3);
});

test('2.01 (3A): ścieżka S — wotum nieufności przy silnym obozie oddaje rząd samemu Piłsudskiemu, a przy słabym łagodniejszemu premierowi; przy rozwiązaniu Sejmu rząd obejmuje Piłsudski', () => {
  const engine = stageThreeS(), Q = engine.state.qualities;
  assert.equal(PolishSecurity.noConfidenceAvailable(Q), true);
  // The opposition has a majority: the clubs of the camp are small.
  for (const c of Q.S.parliament.clubs) if (['bbwr', 'pps_dfr', 'other', 'npr'].indexOf(c.id) >= 0) c.seats = Math.min(c.seats, 20);
  const saved = JSON.stringify(Q.S);
  // A strong camp: Piłsudski himself, the next vote after eight months.
  army(Q.S).loyalty_pils = 1;
  assert.ok(PolishSecurity.sanacjaStrength(Q) >= 65, 'strong: ' + PolishSecurity.sanacjaStrength(Q));
  const strong = pl(() => PolishSecurity.noConfidenceChoose(Q));
  assert.deepEqual([strong.passed, strong.after, Q.S.cabinet.pm], [true, 'Józef Piłsudski', 'pilsudski']);
  assert.equal(Q.S.cooldowns.sanacja_no_confidence, Q.time + 8);
  assert.match(Q.pl_c2_nc_result, /Premier ustępuje, a rząd obejmuje sam Piłsudski; jego rząd będzie jeszcze twardszy wobec Sejmu\./);
  // A weak camp: a milder premier, the next vote after four months.
  Q.S = JSON.parse(saved);
  army(Q.S).loyalty_pils = 0;
  Q.S.cabinet.pm = 'slawek';
  Q.S.cabinet.pm_name = 'Walery Sławek';
  assert.ok(PolishSecurity.sanacjaStrength(Q) < 65);
  const weak = PolishSecurity.noConfidenceChoose(Q);
  assert.deepEqual([weak.passed, weak.after, weak.milder], [true, 'Kazimierz Bartel', true]);
  assert.equal(Q.S.cooldowns.sanacja_no_confidence, Q.time + 4);
  // The dissolution of 1930: Piłsudski takes over the cabinet of Sławek to lead the camp into the election, with a note on the screen.
  Q.S = JSON.parse(saved);
  Q.S.cabinet.pm = 'slawek';
  Q.S.cabinet.pm_name = 'Walery Sławek';
  Q.time = T(1930, 8);
  PolishSecurity.dissolveSejm(Q, T(1930, 8));
  const d = Q.S.chapter_two.dissolution;
  assert.deepEqual([d.pils_premier, d.premier_before, Q.S.cabinet.pm, Q.S.cabinet.pm_name], [true, 'Walery Sławek', 'pilsudski', 'Józef Piłsudski']);
  assert.ok(Q.S.chapter_two.notices.some(n => n.t === T(1930, 8) && n.text[1] === 'Przed rozwiązaniem Sejmu rząd obejmuje sam Piłsudski, żeby poprowadzić sanację do wyborów.'));
  // Under him the arrests of a weak camp cost three quarters of the full losses (rules-187).
  army(Q.S).loyalty_pils = 0;
  delete Q.S.chapter_two.centrolew;
  const arrests = PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.deepEqual([arrests.heavy, arrests.share, arrests.premier], [false, 0.75, 'Józef Piłsudski']);
});

test('2.01 (2A): wybory 1928 bez rozstrzygnięcia — Piłsudski zostaje w cieniu; odrzucone ultimatum prowadzi do drugiego zamachu w 1930, a przegrany zamach zostawia rząd Sejmu', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities, S = Q.S;
  playC(engine, 'N_C', ['alone', 'l_legality', 'mediate', 'joint', 'yes_prisoners'], q => q.time >= T(1928, 4));
  assert.equal(S.chapter_two.path, 'L');
  assert.equal(S.chapter_two.pilsudski, 'shadow');
  assert.equal(S.chapter_two.shadow.threat, true);
  assert.equal(PolishSecurity.shadowThreat(S), true);
  // Neither the ZNR nor the right decided the election.
  const seats = ids => S.parliament.clubs.filter(c => ids.indexOf(c.id) >= 0).reduce((n, c) => n + c.seats, 0);
  assert.ok(seats(['zln', 'pschd', 'psl_piast', 'npr', 'other']) < 223);
  const halved = S.coup.log.find(e => e.kind === 'shadow_threat');
  assert.ok(halved.pressure > 20 && halved.pressure < 50, 'the pressure from half: ' + halved.pressure);
  // The PPS rejects the ultimatum and defends the Sejm; the course of 2.45: the ultimatum in III 1930 (until 2.44 in IV), Piłsudski loses.
  const answers = ['alone', 'reject', 'defend', 'condemn', 'protest', 'sejm', 'committee', 'unions', 'nominate'];
  const declared = q => q.S.coup.log.some(e => e.kind === 'attempt_declared' && e.t >= T(1928, 4));
  const met = playC(engine, 'N_C', answers, declared);
  assert.deepEqual(whenC(met, 'polish_event_shadow_ultimatum'), ['1930-03']);
  // Z — 2.45: most of the army stays with the government, so that the test tells of a lost coup whatever the course of the campaign.
  Object.assign(army(S), { loyalty_pils: 0.2, loyalty_legal: 0.65 });
  playC(engine, 'N_C', answers, null);
  const attempt = S.coup.log.find(e => e.kind === 'attempt_declared' && e.t >= T(1928, 4));
  assert.ok(attempt && attempt.t <= T(1930, 12), 'a second coup by the end of 1930');
  const resolved = S.coup.log.find(e => e.kind === 'resolved' && e.t >= T(1928, 4));
  assert.equal(resolved.outcome, 'legal_victory');
  assert.deepEqual([S.chapter_two.path, S.chapter_two.pilsudski, S.chapter_two.government_choice], ['L', 'house_arrest', 'election']);
  assert.equal(S.chapter_two.legal.election, true);
  assert.ok(!S.history.reasons.some(r => r.kind === 'crisis_cabinet' && r.t >= T(1928, 4)), 'no crisis cabinet after the election');
  assert.match(PolishSecurity.shadowSummary(S), /tried a second coup and was defeated/);
  assert.equal(S.chapter.status, 'ended');
});

test('2.01 (2A): ustąpienie przed ultimatum w 1930 oddaje władzę Piłsudskiemu bez walki; obóz nie podważa wyborów sprzed dwóch lat', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities, S = Q.S;
  playC(engine, 'N_C', ['alone', 'l_legality', 'mediate', 'joint', 'yes_prisoners'], q => q.time >= T(1928, 4));
  const met = playC(engine, 'N_C', ['alone', 'yield', 'defend', 'condemn', 'protest', 'sejm', 'committee', 'unions', 'nominate'], null);
  assert.deepEqual(whenC(met, 'polish_event_shadow_ultimatum'), ['1930-03']);
  assert.deepEqual([S.chapter_two.path, S.chapter_two.variant, S.chapter_two.shadow.end.via], ['S', 'shadow_ultimatum', 'ultimatum']);
  assert.deepEqual(whenC(met, 'polish_event_election_contest'), [], 'the election of 1928 is not contested in 1930');
  assert.match(PolishSecurity.shadowSummary(S), /took power without fighting, after his ultimatum/);
});

test('2.01 (2A): w cieniu upadek rządu wzmacnia skrajności, a kryzys trwający dwa miesiące kończy bezpartyjny rząd prezydenta; zdecydowane zwycięstwo prawicy kończy ścieżkę C jak dotąd', () => {
  const engine = chapterTwo('N_C', 7), Q = engine.state.qualities;
  playC(engine, 'N_C', ['alone', 'l_legality', 'mediate', 'joint', 'yes_prisoners'], q => q.time >= T(1928, 5) && engine.state.sceneId === 'main');
  const saved = JSON.stringify(Q.S);
  // A fall: at the settlement the pressure grows by 5 and the National Democrats, the communists and the minorities gain voters.
  const S = Q.S, pressure = S.coup.pressure;
  quiet(() => PolishGovernment.cabinetFalls(Q, 'test'));
  PolishSecurity.shadowSettle(Q, Q.time);
  const fall = S.chapter_two.shadow.extremes.slice(-1)[0];
  assert.ok(fall.gains.zln > 0 && fall.gains.minorities_bloc > 0 && fall.gains.kpp >= 0, JSON.stringify(fall.gains));
  assert.ok(S.coup.pressure >= pressure + 5);
  // Two months of crisis with no formation waiting for PPS: the President appoints a non-party cabinet.
  S.cabinet_crisis.opened_at = Q.time - 2;
  S.cabinet_crisis.last_attempt_at = Q.time;
  S.cabinet_crisis.status = 'impasse';
  S.negotiation = null;
  assert.equal(PolishGovernment.formationPending(Q), false);
  const cabinet = PolishSecurity.shadowNonparty(Q, Q.time);
  assert.deepEqual([cabinet.pm_name, cabinet.nonparty, cabinet.pps_mode, S.cabinet_crisis], ['Aleksander Skrzyński', true, 'opposition', null]);
  assert.ok(S.chapter_two.notices.some(n => /prezydent powołuje bezpartyjny rząd/.test(n.text[1])));
  // An election won by the right ends the path C as before 2.01: no threat, and the army stands down.
  Q.S = JSON.parse(saved);
  const R = Q.S;
  R.chapter_two.path = 'C';
  R.chapter_two.shadow.threat = false;
  R.coup.pressure = 40;
  for (const c of R.parliament.clubs) if (c.id === 'zln') c.seats += 150;
  PolishSecurity.shadowAfterElection(Q);
  assert.deepEqual([R.chapter_two.path, R.chapter_two.shadow.threat, R.coup.pressure], ['L', false, 0]);
  assert.equal(PolishSecurity.shadowThreat(R), false);
});
