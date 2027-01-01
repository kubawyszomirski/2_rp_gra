'use strict';

// Z — 1.54 (decisions 1A–10A of 3 XII 2026; docs/POLISH_CHAPTER2_OUTLINE.md 7): the path L, stage 1 — after a victory of the legal
// government chapter II is played month by month: the cabinet after the coup (a crisis cabinet above parties under Skrzyński when PPS was
// not in the attacked cabinet), the card „Piłsudski w Sulejówku”, the reckoning of a PPS that backed Piłsudski, the amendment modelled on
// the August amendment (two thirds of the votes), the Hromada, the election of 1928 without BBWR, the Marshal, the new cabinet (also of the
// centre), May Day, and then the pause. The cards of the party of chapter II are the month's action (10A).
// Z — 1.55: the path L no longer pauses; the tests stop where the pause was — the new cabinet after the election of 1928.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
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

// The historical course of chapter I to May 1926 (as tools/scenarios/chapter2.cjs), with PPS leaving the cabinet of Skrzyński at the cuts of
// April 1926 or staying in it; one state per choice, kept for the tests.
const MAY_1926 = {};
function may1926(cuts) {
  if (!MAY_1926[cuts]) {
    H.STRATEGIES['l154_' + cuts] = Object.assign({}, H.STRATEGIES.N_H, { id: 'l154_' + cuts,
      events: Object.assign({}, H.STRATEGIES.N_H.events, { polish_gov_budget_cuts: [cuts] }) });
    const run = quiet(() => H.runCampaign('l154_' + cuts, 1922, { stopWhen: Q => Q.time >= T(1926, 5) ||
      (Q.S && Q.S.coup && Q.S.coup.attempt_id !== null) || (Q.S && Q.S.chapter && Q.S.chapter.status === 'ended') }));
    const S = run.engine.state.qualities.S;
    if (S.turn && S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; }
    MAY_1926[cuts] = run.engine.getExportableState();
  }
  return dendry.restoreState(JSON.parse(JSON.stringify(MAY_1926[cuts])));
}
// The coup of May 1926 won by the legal government with the given stance of PPS; chapter I ends and the button of the balance is pressed.
function legalCoup(cuts, stance, commit) {
  const engine = may1926(cuts), Q = engine.state.qualities;
  quiet(() => {
    PolishSecurity.scriptedCoup(Q, { stance, winner: 'legal', commit });
    PolishInstitutions.endChapterIfDue(Q);
  });
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('polish_chapter_two');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_bilans');
  dendry.choose(engine, 'polish_chapter_two');
  return engine;
}
function pick(engine, id) {
  const c = choices(engine).find(x => x.id && x.id.endsWith('.' + id));
  assert.ok(c && c.ok, 'option ' + id + ' at ' + engine.state.sceneId);
  engine.choose(c.i);
}
// Where the pause of 1.54 was: the election of 1928, its Marshal and a new cabinet formed after it, from June 1928.
const newSejm = Q => !!Q.S.parliament.speaker && !Q.sejm_election_in_progress && !PolishGovernment.formationPending(Q) && Q.time >= T(1928, 6) &&
  (Q.sejm_results || []).some(r => r.year === 1928) && !!Q.S.cabinet && Q.S.cabinet.status === 'active' && Q.S.cabinet.formed_at >= T(1928, 2);
// A player who organises every month and answers each page with the first of its preferences, until the new Sejm (the pause of 1.54) or `until`.
function play(engine, prefer, until, cards = []) {
  const Q = engine.state.qualities, met = [];
  quiet(() => {
    for (let steps = 0; steps < 3000; steps++) {
      const sid = engine.state.sceneId;
      if (until ? until(Q) : newSejm(Q)) break;
      if (sid === 'main') {
        const card = cards.find(id => PolishRules.mainActionAvailable(Q) && H.runPath(engine, [id]));
        if (card) met.push([H.ym(Q.time), card]);
        else assert.ok(H.runPath(engine, H.P.organize('industry')), 'organisational work is open');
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

test('Ścieżka L 1.54, PPS poza rządem: the crisis cabinet of Skrzyński, „Piłsudski w Sulejówku”, the amendment that passes only with PPS, the election of 1928 without BBWR and the pause', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities, S = Q.S;
  // The user's answer to 2: PPS was not in the attacked cabinet, so the President appoints a cabinet above parties until the election.
  assert.equal(engine.state.sceneId, 'polish_chapter_two_legal');
  assert.match(page(engine), /a crisis cabinet above parties/);
  assert.deepEqual([S.cabinet.pm_name, S.cabinet.crisis, S.cabinet.pps_mode, S.chapter_two.legal.member], ['Aleksander Skrzyński', true, 'opposition', false]);
  assert.ok(S.cabinet.supporter_ids.includes('psl_piast') && !S.cabinet.supporter_ids.includes('pps') && !S.cabinet.supporter_ids.includes('kpp'));
  const visible = choices(engine).map(c => c.id.split('.').pop());
  assert.deepEqual(visible, ['crisis_support', 'crisis_opposition'], 'the options of a PPS outside the cabinet');
  pick(engine, 'crisis_support');
  assert.deepEqual([S.cabinet.pps_mode, S.cabinet.supporter_ids.includes('pps'), S.chapter_two.government_choice], ['external_support', true, 'crisis_support']);
  dendry.choose(engine, 'polish_chapter_two');
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual([S.chapter.number, S.chapter.status, S.chapter_two.started_at], [2, 'active', T(1926, 5)]);
  // 4A: the line towards Piłsudski is closed; the card of Sulejówek comes from the second month and is the month's action.
  assert.equal(PolishParty.stanceAvailable(Q, 'pils_influence'), false);
  assert.equal(PolishSecurity.sulejowekAvailable(Q), false, 'not in the first month');
  const met = play(engine, ['trial', 'for', 'l_legality', 'daszynski_l', 'own', 'var_centre_left', 'ports_next', 'submit'], q => q.time >= T(1926, 6));
  assert.equal(PolishSecurity.sulejowekAvailable(Q), true);
  const before = S.actors.pps.factions.pilsudczycy.dissent;
  assert.ok(H.runPath(engine, ['polish_party_sulejowek']));
  pick(engine, 'trial');
  assert.equal(S.chapter_two.pils_fate, 'trial');
  assert.equal(PolishRules.mainActionAvailable(Q), false, 'the card is the month’s action');
  assert.ok(S.actors.pps.factions.pilsudczycy.dissent > before);
  assert.ok(S.actors.pps.factions.pilsudczycy.reactions.some(r => r.reverse && r.reverse.kind === 'pils_amnesty'), 'the Piłsudczycy demand an amnesty');
  dendry.choose(engine, 'root');
  // 6B: the amendment needs two thirds; without PPS it falls short, with PPS it passes.
  met.push(...play(engine, ['for', 'l_legality', 'daszynski_l', 'own', 'var_centre_left', 'ports_next', 'submit'], q => PolishSecurity.legalAmendmentDue(q)));
  assert.equal(H.ym(Q.time), '1926-07');
  assert.deepEqual([PolishSecurity.legalAmendmentTally(Q, false).passes, PolishSecurity.legalAmendmentTally(Q, true).passes], [false, true]);
  met.push(...play(engine, ['for', 'l_legality', 'daszynski_l', 'own', 'var_centre_left', 'ports_next', 'submit']));
  const at = id => met.filter(m => m[1] === id).map(m => m[0]);
  assert.deepEqual(at('polish_event_legal_amendment'), ['1926-07']);
  assert.deepEqual(at('polish_event_hromada'), ['1927-01']);
  assert.deepEqual(at('polish_event_mayday'), ['1928-04']);
  assert.deepEqual(at('polish_event_legal_reckoning'), [], 'no reckoning for a PPS that defended the cabinet');
  assert.deepEqual(S.chapter_two.amendment && [S.chapter_two.amendment.decrees, S.chapter_two.amendment.dissolution], [true, true]);
  // 7A: the election of 1928 at the end of the term, without BBWR; the Marshal is Daszyński or Rataj; the new cabinet; the pause.
  assert.equal(PolishSecurity.legalPauseDue(Q), false, '1.55: no pause');
  assert.ok(Q.time >= T(1928, 6));
  const r = Q.sejm_results.at(-1);
  assert.deepEqual([r.year, r.party_votes.bbwr], [1928, undefined]);
  assert.ok(!S.parliament.clubs.some(c => c.id === 'bbwr'));
  assert.ok(['Ignacy Daszyński', 'Maciej Rataj'].includes(S.parliament.speaker.name));
  assert.ok(S.cabinet.status === 'active' && S.cabinet.formed_at >= T(1928, 2) && !S.cabinet.crisis);
  assert.deepEqual(PolishRules.validateState(S), []);
  // 7A: the card of an early election belongs to the path S.
  assert.equal(PolishSecurity.earlyElectionAvailable(Q), false);
});

test('Ścieżka L 1.54, PPS w rządzie: it governs on or calls for the crisis cabinet; in 1928 a cabinet of the centre is open, and its premier comes from the largest party', () => {
  const engine = legalCoup('stay', 'defend_legal', ['militia']);
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter_two.legal.member, S.cabinet.crisis, S.cabinet.pps_mode], [true, undefined, 'member']);
  assert.deepEqual(choices(engine).map(c => c.id.split('.').pop()), ['continue', 'crisis_call']);
  const partners = S.cabinet.partner_ids.filter(id => id !== 'pps');
  const relation = S.actors.relations[partners[0]];
  pick(engine, 'crisis_call');
  assert.deepEqual([S.cabinet.pm_name, S.cabinet.crisis, S.cabinet.pps_mode], ['Aleksander Skrzyński', true, 'external_support']);
  assert.ok(S.actors.relations[partners[0]] >= relation, 'the legal side values the call');
  dendry.choose(engine, 'polish_chapter_two');
  // Z — 2.43: PPS loses some voters every month; the fixture gives them back before the election, so that the centre can have its majority.
  PolishElectorate.shiftPps(S, () => true, 2, 10);
  // The formation after the election: the centre (PPS, PSL Piast, the Christian Democrats and NPR) is open in chapter II.
  play(engine, ['silence', 'against', 'l_hromada', 'rataj_l', 'own', 'ports_next', 'submit'], q => PolishGovernment.formationPending(q));
  // Z — 1.94 (decision 5A): the campaign of 1928 cooled our relations with the parties outside our list (−5); the fixture warms them again.
  for (const id of ['psl_piast', 'pschd', 'npr']) S.actors.relations[id] = Math.max(S.actors.relations[id], 60);
  PolishGovernment.writeRelationMirrors(Q);
  assert.equal(PolishGovernment.variantStatus(Q, 'centre').available, true, PolishGovernment.variantStatus(Q, 'centre').reason);
  play(engine, ['var_centre', 'ports_next', 'submit', 'rataj_l', 'own']);
  assert.equal(newSejm(Q), true);
  assert.deepEqual([S.cabinet.configuration_id, S.cabinet.partner_ids.slice().sort()], ['centre', ['npr', 'pps', 'pschd', 'psl_piast']]);
  // Decision 8: the premier comes from a party of the coalition, not from the experts of 1922–1926.
  assert.ok(S.cabinet.partner_ids.includes(S.cabinet.party), S.cabinet.pm_name);
  assert.equal(S.parliament.speaker.name, 'Maciej Rataj', 'PPS backed the re-election of Rataj');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Ścieżka L 1.54, PPS z Piłsudskim: the cabinet settles the coup — disband the Milicja, defend it, or a protest of the unions; milder when the cabinet needs our votes', () => {
  const engine = legalCoup('leave', 'support_pils', ['militia']);
  const Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter_two.legal.pps_side, S.cabinet.crisis, S.cabinet.supporter_ids.includes('pps')], ['pils', true, false]);
  pick(engine, 'crisis_opposition');
  dendry.choose(engine, 'polish_chapter_two');
  assert.equal(PolishSecurity.reckoningDue(Q), true);
  const saved = JSON.parse(JSON.stringify(engine.getExportableState()));
  // Disband: only the core of the Milicja stays, no ban.
  const strength = S.militia.strength;
  PolishSecurity.reckoningChoose(Q, 'disband');
  assert.deepEqual([S.militia.strength, S.militia.banned, PolishSecurity.reckoningDue(Q)], [Math.round(strength * 0.3), false, false]);
  // Defend: the crisis cabinet has its majority without PPS, so the Milicja is banned and "Robotnik" is confiscated.
  const second = dendry.restoreState(JSON.parse(JSON.stringify(saved))), Q2 = second.state.qualities;
  assert.equal(PolishSecurity.legalNeedsPPS(Q2), false);
  PolishSecurity.reckoningChoose(Q2, 'defend');
  assert.equal(Q2.S.militia.banned, true);
  assert.ok(Object.values(Q2.S.politics.restrictions).some(r => r.kind === 'militia_ban' && r.status === 'active'));
  // Protest: it costs one unit and is unavailable without money.
  const third = dendry.restoreState(JSON.parse(JSON.stringify(saved))), Q3 = third.state.qualities;
  Q3.S.party_orgs.cash = 0.5;
  assert.equal(PolishSecurity.reckoningStatus(Q3, 'protest').available, false);
  // The page lists the three answers, each with its cost line.
  const fresh = dendry.restoreState(JSON.parse(JSON.stringify(saved)));
  fresh.goToScene('polish_event_legal_reckoning');
  assert.deepEqual(choices(fresh).map(c => c.id.split('.').pop()), ['disband', 'defend', 'protest']);
  assert.match(page(fresh), /blames PPS for the coup/);
});

test('Ścieżka L 1.54: the Hromada asks our Minister of the Interior; the Marshal of 1928 without Bartel; the centre only from chapter II; 10A on the path S', () => {
  const engine = legalCoup('stay', 'defend_legal', ['militia']);
  const Q = engine.state.qualities, S = Q.S;
  pick(engine, 'continue');
  dendry.choose(engine, 'polish_chapter_two');
  // 9A: with PPS at the Ministry of the Interior the decision is its minister's, and the partners in the cabinet answer.
  S.cabinet.portfolios.interior = 'pps';
  PolishSecurity.hromadaView(Q);
  assert.equal(Q.pl_c2_h_path, 'm');
  const partner = S.cabinet.partner_ids.find(id => id !== 'pps'), before = S.actors.relations[partner];
  Q.time = T(1927, 1);
  assert.equal(PolishSecurity.hromadaDue(Q), true);
  PolishSecurity.hromadaChoose(Q, 'm_dissolve');
  assert.ok(S.actors.relations[partner] > before);
  assert.throws(() => PolishSecurity.hromadaChoose(Q, 'legality'));
  // 7A: the Marshal on the path L — Daszyński against Rataj, or Rataj against the candidate of the National Democrats.
  const profile = decision => PolishInstitutions.officeProfile('speaker', decision, { chapter_two: true, path: 'L' });
  assert.deepEqual(profile('daszynski').candidates.map(c => c.id), ['maciej_rataj', 'ignacy_daszynski']);
  assert.deepEqual(profile('rataj').candidates.map(c => c.id), ['maciej_rataj', 'zln_candidate']);
  PolishRules.setLanguage('pl');
  try {
    assert.equal(PolishInstitutions.personNameText(profile('rataj').candidates[1].name), 'kandydat endecji');
  } finally {
    PolishRules.setLanguage('en');
  }
  // Decision 8: the experts of 1922–1926 are gone in chapter II; Skrzyński is the one non-party premier.
  assert.equal(PolishGovernment.windowExpert(Q), 'skrzynski');
  // The cabinet of the centre does not exist in chapter I.
  const one = dendry.startGame(1922), Q1 = one.state.qualities;
  assert.equal(PolishGovernment.configurationStatus(Q1, 'centre').available, false);
  assert.match(PolishGovernment.configurationStatus(Q1, 'centre').reason, /Only from chapter II/);
  // 10A: on the path S the card of the stance waits for the month's action.
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sb);
  const s = dendry.restoreState(sb.window.PL_CHAPTER2_START), QS = s.state.qualities;
  s.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && s.state.sceneId !== 'main'; n++) {
    const c = choices(s).find(x => x.ok && !/easy_discard/.test(x.id || ''));
    s.choose(c.i);
  }
  QS.time = T(1926, 11);
  QS.S.cooldowns.sanacja_stance = 0;
  assert.equal(PolishSecurity.sanacjaStanceStatus(QS, 'opposition').available, true);
  QS.month_actions = 1;
  assert.deepEqual(PolishSecurity.sanacjaStanceStatus(QS, 'opposition'), { available: false, reason: 'This month’s action has already been used.' });
});
