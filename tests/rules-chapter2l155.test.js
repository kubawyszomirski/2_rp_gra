'use strict';

// Z — 1.55 (decisions 0 and 1A–10A of 3 XII 2026; docs/POLISH_CHAPTER2_OUTLINE.md 7): the path L, stages 2 and 3 — after the election of 1928
// chapter II goes on month by month to its end: the amnesty (3A), the three bills of the course of the right (1A, 2A), the affair of the
// contracts (5A), the election of the President in December 1929 (6A), the crisis of 1930 — the cuts card for a PPS in the cabinet and the cut
// of the benefit for a PPS outside it (7A) — the pacification (8A), and the end of the chapter on 1 I 1931 or an early election after a long
// crisis of the cabinets (9A). In chapter II the premier is always the leader of the largest club of the coalition (decision 0); the top bar
// prints no empty detail as "0" (10A).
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

// The historical course of chapter I to May 1926, with PPS leaving the cabinet at the cuts of April 1926 or staying in it (as in 1.54).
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

test('Ścieżka L 1.55/1.58, PPS poza rządem: amnestia, trzy ustawy prawicy, afera, wybór prezydenta, cięcie zasiłku; upadek Skrzyńskiego (1.58) i przedterminowe wybory jesienią 1930', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities, S = Q.S;
  const met = play(engine, ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own', 'yes', 'sejm', 'tribunal', 'nominate', 'unions', 'condemn']);
  // The pause of 1.54 is gone: the chapter is played to its end.
  assert.equal(PolishSecurity.legalPauseDue(Q), false);
  assert.deepEqual(at(met, 'polish_event_legal_amnesty'), ['1928-06']);
  assert.deepEqual(at(met, 'polish_event_legal_numerus_clausus'), ['1928-10']);
  assert.deepEqual(at(met, 'polish_event_legal_inquiry'), ['1929-03']);
  assert.deepEqual(at(met, 'polish_event_legal_kresy_schools'), ['1929-06']);
  assert.deepEqual(at(met, 'polish_event_legal_president'), ['1929-12']);
  assert.deepEqual(at(met, 'polish_event_legal_settlers'), ['1930-03']);
  assert.deepEqual(at(met, 'polish_event_legal_benefit_cut'), ['1930-04']);
  // 1.59: after the dissolution of VIII 1930 the pacification comes in IX 1930, when the action began, before the election of the autumn
  // ends the chapter (1.58 passed it over); the cabinet of Chjeno-Piast pacifies and PPS outside condemns it.
  assert.deepEqual(at(met, 'polish_event_legal_pacification'), ['1930-09']);
  assert.equal(S.chapter_two.events.pacification.choice, 'condemn');
  assert.deepEqual(at(met, 'polish_gov_budget_cuts'), [], 'the cuts card belongs to a PPS in the cabinet');
  // 3A: the broad amnesty frees Piłsudski; four months later he speaks against the Sejm.
  assert.equal(S.chapter_two.events.amnesty.passes, true);
  assert.equal(S.chapter_two.pilsudski, 'free');
  assert.ok((S.chapter_two.notices || []).some(n => n.t === T(1928, 10) && /attacks the Sejm/.test(n.text[0])));
  // 1A: the right answers in the Sejm; each answer builds federalism, the settlers also the worker-peasant alliance.
  const right = S.chapter_two.legal.right;
  assert.deepEqual(Object.keys(right), ['numerus_clausus', 'kresy_schools', 'eastern_settlers']);
  assert.ok(Object.values(right).every(r => r.choice === 'sejm' && typeof r.yes === 'number'));
  const log = S.actors.pps.profile.log.filter(l => /^chapter_two:right:/.test(l.cause || ''));
  assert.ok(log.some(l => l.id === 'federalism' && /numerus_clausus/.test(l.cause)));
  assert.ok(log.some(l => l.id === 'worker_peasant' && /eastern_settlers/.test(l.cause)));
  assert.ok(!log.some(l => l.id === 'worker_peasant' && /numerus_clausus/.test(l.cause)));
  // 6A: the National Assembly elects the President by clubs.
  const president = S.chapter_two.legal.president_1929;
  assert.equal(president.status, 'elected');
  assert.equal(Q.polish_presidency.current.holder_name, president.winner_name);
  assert.ok(president.last_vote, 'Z — 1.67: PPS voted in the last vote, as in every election of the President');
  // 1.58 (2A): the minority cabinet of Skrzyński, without ZLN and the ZNR, falls in IX 1929 to the competing offer of Piast and the right
  // (a chance every six months; in this course the third), and Witos forms the cabinet of Chjeno-Piast.
  const fallen = S.history.cabinets.filter(c => c.end_reason === 'fall' && c.ended_at >= T(1928, 1));
  assert.deepEqual(fallen.map(c => [c.pm_name, H.ym(c.ended_at)]), [['Aleksander Skrzyński', '1929-09']]);
  assert.deepEqual([S.cabinet.pm_name, S.cabinet.configuration_id], ['Wincenty Witos', 'chjeno_piast']);
  // 9A: one fall and the tension of the bills of the right forced through the Sejm are a long crisis of the cabinets: the Sejm is dissolved
  // in VIII 1930 with the consent of the Senate, and chapter II ends with the election of the autumn and the balance of the path L.
  assert.deepEqual([S.chapter.status, S.chapter.reason], ['ended', 'chapter_two_election']);
  assert.deepEqual([S.chapter_two.dissolution.dissolved_at, S.chapter_two.dissolution.falls, S.chapter_two.dissolution.basis], ['1930-08-01', 1, 'senate_consent_art26']);
  assert.match(PolishSecurity.chapterTwoRepublicVerdict(Q), /kept its parliamentary rule, but the Sejm was dissolved/);
  const compare = PolishSecurity.chapterTwoComparison(Q);
  assert.match(compare, /Piłsudski is free after the amnesty/);
  assert.match(compare, /In 1929 the National Assembly elected/);
  assert.doesNotMatch(compare, /BBWR/);
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Ścieżka L 1.55, PPS w rządzie z PSL „Piast”: ustawy prawicy jako żądanie partnerów, karta cięć w 1930, pacyfikacja bez naszego MSW', () => {
  const engine = legalCoup('stay', 'defend_legal', ['militia']);
  const Q = engine.state.qualities, S = Q.S;
  const prefer = ['continue', 'for', 'l_legality', 'rataj_l', 'own', 'var_centre', 'ports_next', 'submit', 'no', 'soften', 'centre', 'fight', 'condemn'];
  // Z — 1.94 (decision 5A): the campaign of 1928 cooled our relations with the parties outside our list (−5); the fixture warms them
  // again before the formation after the election.
  // Z — 2.43: PPS loses some voters every month; the fixture gives them back before the election, so that the centre can have its majority.
  PolishElectorate.shiftPps(S, () => true, 2, 10);
  const campaign = S.actors.campaign_election;
  const met = play(engine, prefer, q => q.S.actors.campaign_election !== campaign);
  for (const id of ['psl_piast', 'pschd', 'npr']) S.actors.relations[id] = Math.max(S.actors.relations[id], 60);
  PolishGovernment.writeRelationMirrors(Q);
  met.push(...play(engine, prefer));
  assert.equal(S.cabinet.configuration_id, 'centre');
  // 6A: backing the centre from the start, Daszyński does not stand, and the clubs vote only for those who do.
  const president = S.chapter_two.legal.president_1929;
  assert.equal(president.choice, 'centre');
  assert.equal(president.status, 'elected');
  // Z — 1.85 (the user's note of 13 XII 2026): the candidate backed from the start reaches the last vote, so PPS votes for him without its page.
  assert.ok(!president.last_vote, 'no page of the last vote');
  assert.ok(president.final.some(r => r.id === 'stanislaw_wojciechowski'), 'the centre is in the last vote');
  assert.ok(president.final.every(r => r.id !== 'ignacy_daszynski'));
  // 3A: a PPS in the cabinet that refuses brings no amnesty at all.
  assert.deepEqual([S.chapter_two.events.amnesty.passes, S.chapter_two.events.amnesty.yes, S.chapter_two.pilsudski], [false, null, 'house_arrest']);
  // 1A: our partners demand the bills; softened, they pass in a milder form.
  assert.ok(Object.values(S.chapter_two.legal.right).every(r => r.choice === 'soften' && r.passed === 'softened'));
  assert.deepEqual(at(met, 'polish_event_legal_inquiry'), [], 'the affair is for a PPS outside the cabinet');
  assert.deepEqual(at(met, 'polish_event_legal_benefit_cut'), []);
  // 7A: the cuts card of the Government deck comes back in April 1930 and, fought, every quarter.
  assert.deepEqual(at(met, 'polish_gov_budget_cuts').slice(0, 2), ['1930-04', '1930-07']);
  assert.equal(S.politics.cuts_1930.rounds >= 2, true);
  // 8A: a cabinet of the centre with the Interior of PSL Piast pacifies; the ministers of PPS protest inside it.
  assert.deepEqual(at(met, 'polish_event_legal_pacification'), ['1930-10']);
  assert.equal(S.chapter_two.events.pacification.choice, 'condemn');
  assert.match(PolishSecurity.legalComparison(Q), /in a softer form/);
  assert.deepEqual(S.chapter.reason, 'end_of_1930');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('Ścieżka L 1.55: kurs prawicy — kiedy przychodzi, kto głosuje przeciw, i ustawa pominięta bez większości prawicy', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own', 'yes'], q => q.time >= T(1928, 10));
  assert.equal(PolishSecurity.rightCourseMode(Q), 'sejm', 'the Polish majority has its majority without PPS');
  assert.equal(PolishSecurity.rightCourseDue(Q, 'numerus_clausus'), true);
  assert.equal(PolishSecurity.rightCourseDue(Q, 'kresy_schools'), false, 'one bill at a time, in order');
  // Z — 2.45: the clubs of the test, so that two seats of an election do not decide whether one defecting club is enough.
  const clubOf = id => S.parliament.clubs.find(c => c.id === id);
  clubOf('psl_piast').seats -= 4; clubOf('kpp').seats += 4;
  // Persuasion: a club of the bloc votes with PPS only when close to it (75; 70 with parliamentarism).
  S.actors.relations.npr = 74; S.actors.relations.psl_piast = 60;
  assert.deepEqual(PolishSecurity.rightCourseTally(Q, true).defectors, []);
  S.actors.relations.npr = 75;
  const won = PolishSecurity.rightCourseTally(Q, true);
  assert.deepEqual([won.defectors, won.passes], [['npr'], false]);
  assert.equal(PolishSecurity.rightCourseTally(Q, false).passes, true, 'without a fight in the Sejm the bloc passes it');
  // The options of the mode only: the Sejm, the streets and doing nothing; the cost line on every option.
  // Z — 1.68 (decision 11A of 5 XII 2026): „Nie rób nic” replaces the alliance with the clubs of the minorities.
  engine.goToScene('polish_event_legal_numerus_clausus');
  assert.deepEqual(choices(engine).map(c => c.id.split('.').pop()), ['sejm', 'street', 'stand_aside']);
  assert.match(page(engine), /limit the number of students from the national minorities/);
  // Without the majority of the right and outside a cabinet with its partners, the bill is dropped at its date.
  const saved = JSON.parse(JSON.stringify(engine.getExportableState()));
  const second = dendry.restoreState(saved), Q2 = second.state.qualities;
  const zln = Q2.S.parliament.clubs.find(c => c.id === 'zln'), kpp = Q2.S.parliament.clubs.find(c => c.id === 'kpp');
  zln.seats -= 40; kpp.seats += 40;
  assert.equal(PolishSecurity.rightCourseMode(Q2), null);
  PolishSecurity.legalSettle(Q2, Q2.time);
  assert.deepEqual(Q2.S.chapter_two.legal.right.numerus_clausus, { choice: null, t: Q2.time + 1, passed: false, skipped: 'no_majority' });
  // Z — 1.68 (decision 11A of 5 XII 2026): „Nie rób nic” — the bill passes, and no relation, current or characteristic moves.
  const third = dendry.restoreState(JSON.parse(JSON.stringify(saved))), Q3 = third.state.qualities;
  third.goToScene('polish_event_legal_numerus_clausus');
  const snap = () => JSON.stringify([Q3.S.actors.relations, Object.values(Q3.S.actors.pps.factions).map(f => f.dissent), Q3.S.actors.pps.profile.seeds, Q3.S.party_orgs.cash]);
  const before = snap();
  dendry.choose(third, 'polish_event_legal_numerus_clausus.stand_aside');
  assert.equal(Q3.S.chapter_two.legal.right.numerus_clausus.passed, true);
  assert.match(page(third), /PPS does nothing, and the majority passes the bill\. The act comes into force\./);
  assert.equal(snap(), before, 'doing nothing changes no relation, current, characteristic or money');
  // The alliance on the settlers is with PSL Wyzwolenie, and it builds the worker-peasant alliance.
  Q.time = T(1930, 3);
  S.chapter_two.legal.right = { numerus_clausus: { passed: false }, kresy_schools: { passed: false } };
  const seeds = S.actors.pps.profile.seeds.worker_peasant, rel = S.actors.relations.psl_wyzwolenie;
  quiet(() => PolishSecurity.rightCourseChoose(Q, 'eastern_settlers', 'alliance'));
  assert.ok(S.actors.pps.profile.seeds.worker_peasant > seeds);
  assert.ok(S.actors.relations.psl_wyzwolenie > rel);
});

test('Ścieżka L 1.55: przedterminowe wybory jesienią 1930 tylko po długim kryzysie rządów; rozwiązanie na wniosek rządu albo za zgodą Senatu', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, ['crisis_opposition', 'var_opposition', 'against', 'rataj_l', 'own'], q => q.time >= T(1928, 7));
  Q.time = T(1930, 8);
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 8)), false, 'no crisis, no dissolution');
  // Three months without a cabinet are enough.
  const crisis = S.cabinet_crisis;
  S.cabinet_crisis = { status: 'open', opened_at: T(1930, 6) };
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 8)), false, 'two months');
  S.cabinet_crisis.opened_at = T(1930, 5);
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 8)), true, 'three months');
  S.cabinet_crisis = crisis;
  const fallen = { id: 'test_fall', end_reason: 'fall', ended_at: T(1929, 5) };
  S.history.cabinets.push(Object.assign({}, fallen));
  assert.equal(PolishSecurity.legalFalls(Q), 1);
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 8)), false, 'one fall is not enough without tension');
  S.chapter_two.legal.tension = 2;
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 8)), true, 'one fall and two steps of tension');
  S.chapter_two.legal.tension = 0;
  S.history.cabinets.push(Object.assign({}, fallen, { id: 'test_fall_2' }));
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 7)), false, 'not before August 1930');
  assert.equal(PolishSecurity.legalDissolutionDue(Q, T(1930, 11)), false, 'not after October 1930');
  PolishSecurity.legalSettle(Q, T(1930, 8) - 1);
  const d = S.chapter_two.dissolution;
  assert.equal(d.basis, 'senate_consent_art26', 'the amendment did not pass, so the Senate consents');
  assert.equal(S.parliament.next_election.kind, 'dissolution');
  assert.match(PolishSecurity.electionIntro(Q), /After a long crisis of the cabinets/);
  assert.equal(PolishInstitutions.endChapterIfDue(Q), null, 'the chapter waits for the election');
});

test('Ścieżka L 1.55: pacyfikacja — nasz minister decyduje; rząd lewicy lub centrolewicy bez naszego MSW nie pacyfikuje', () => {
  const engine = legalCoup('stay', 'defend_legal', ['militia']);
  const Q = engine.state.qualities, S = Q.S;
  const answers = ['continue', 'for', 'l_legality', 'rataj_l', 'own', 'var_centre_left', 'ports_next', 'submit', 'no', 'block', 'centre'];
  // Z — 2.45: ten seats more for PSL Wyzwolenie before the formation of 1928, so that two seats of the election do not decide the cabinet.
  play(engine, answers, q => q.time >= T(1928, 2) && engine.state.sceneId === 'polish_cabinet_formation');
  S.parliament.clubs.find(c => c.id === 'zln').seats -= 10;
  S.parliament.clubs.find(c => c.id === 'psl_wyzwolenie').seats += 10;
  play(engine, answers, q => q.time >= T(1930, 10));
  assert.equal(S.cabinet.configuration_id, 'centre_left');
  S.cabinet.portfolios.interior = 'psl_wyzwolenie';
  assert.deepEqual([PolishSecurity.legalPacificationMode(S), PolishSecurity.legalPacificationDue(Q)], [null, false]);
  S.cabinet.portfolios.interior = 'pps';
  assert.equal(PolishSecurity.legalPacificationMode(S), 'minister');
  engine.goToScene('polish_event_legal_pacification');
  assert.deepEqual(choices(engine).map(c => c.id.split('.').pop()), ['m_stop', 'm_limit', 'm_allow']);
  assert.match(page(engine), /The Minister of the Interior is ours/);
  const before = S.actors.relations.other_minorities_rep;
  quiet(() => PolishSecurity.legalPacificationChoose(Q, 'm_stop'));
  assert.ok(S.actors.relations.other_minorities_rep > before);
  assert.equal(PolishSecurity.legalPacificationDue(Q), false, 'once');
  // A cabinet of the centre without our Interior pacifies; PPS answers from outside or from the cabinet.
  S.chapter_two.events.pacification = undefined;
  S.cabinet.portfolios.interior = 'psl_piast';
  S.cabinet.configuration_id = 'centre';
  assert.equal(PolishSecurity.legalPacificationMode(S), 'outside');
});

test('Rozdział II 1.55 (decyzja 0): premierem jest zawsze lider największego klubu koalicji — bez wyjątku Thugutta', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities, S = Q.S;
  play(engine, ['crisis_opposition', 'against', 'rataj_l', 'own'], q => PolishGovernment.formationPending(q));
  const seats = id => S.parliament.clubs.filter(c => c.id === id).reduce((n, c) => n + c.seats, 0);
  assert.ok(seats('psl_piast') > seats('psl_wyzwolenie'), 'PSL Piast is the largest club of the centre-left');
  const status = PolishGovernment.candidateStatus(Q, 'thugutt', { configuration_id: 'centre_left' });
  assert.equal(status.available, false);
  assert.match(status.reason, /not the largest club/);
  assert.equal(PolishGovernment.candidateStatus(Q, 'witos', { configuration_id: 'centre_left' }).available, true);
});

test('1.55: zapis na stronie pauzy z 1.54 gra dalej; pasek nie pokazuje „0” pustych wstawek (10A)', () => {
  const engine = legalCoup('leave', 'defend_legal', ['rail']);
  const Q = engine.state.qualities;
  engine.goToScene('polish_chapter_two.legal_pause');
  assert.match(page(engine), /The second chapter goes on until the end of 1930/);
  assert.deepEqual(choices(engine).map(c => c.id), ['root']);
  // The top bar in opposition after the first election: no detail of the position and no note of the first election.
  quiet(() => PolishTopbar.overviewView(Q));
  assert.equal(Q.pl_top_election_note, '');
  engine.goToScene('status');
  const shown = engine.ui.paragraphs.map(p => plain(p.content).trim());
  assert.equal(shown.filter(t => t === '0').length, 0, 'no paragraph is a bare 0');
});
