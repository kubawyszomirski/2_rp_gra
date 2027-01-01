'use strict';

// Z — 1.94 (the user's decisions of 13 XII 2026 on the twenty-second set of notes, part two): the right is stirred by PPS entering the
// cabinet and by measures against property, the threat falls more slowly, and the card „Prawica na ulicach” comes already at a growing
// threat with the confiscation of the National Democratic press (4B); the relations with the parties drift back towards 1922 and the
// campaign before an election moves them (5A, gently); the Polish school and the land for Polish settlers turn the clubs of the minorities
// against us, and the Bloc first warns, then withdraws its support (6A with a warning); the hidden discontent of the unions while PPS
// governs and the card „Związki są niezadowolone” (9); the taxes on wealth anger the industrialists, the right and the National and the
// Christian Democrats (11A); and a stronger cheaper credit (the user's „kredyt też wzmocnij” of 14 XII 2026).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const free = Q => {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
};
// PPS in the opening cabinet with the given portfolios and supporters; the fixture keeps the opposition from moving a dismissal.
function governing(Q, portfolios, supporters) {
  const cabinet = Q.S.cabinet;
  if (!cabinet.partner_ids.includes('pps')) cabinet.partner_ids.push('pps');
  cabinet.supporter_ids = (supporters || []).slice();
  cabinet.pps_mode = 'member';
  for (const key of portfolios || []) cabinet.portfolios[key] = 'pps';
  cabinet.opposition_motion_at = 1e6;
  Q.S.economy.budget = 10;
  Q.S.party_orgs.cash = 10;
  return Q;
}

// ---- 11A and 4B ------------------------------------------------------------------------------------------------------------------

test('1.94 (11A): a tax on wealth that PPS answers for angers the industrialists, stirs the right and turns the National and the Christian Democrats against us', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S;
  const before = {business: S.economy.business_pressure, zln: S.actors.relations.zln, pschd: S.actors.relations.pschd};
  PolishProjects.applyInstrument(Q, 'progressive', Q.time, {sponsor: 'pps', pps_answers: true});
  assert.equal(S.economy.business_pressure, before.business + 15);
  assert.equal(S.politics.right.mobilisation, 10);
  assert.deepEqual([S.actors.relations.zln, S.actors.relations.pschd], [Math.max(0, before.zln - 5), before.pschd - 3]);
  PolishProjects.applyInstrument(Q, 'wealth_tax', Q.time, {sponsor: 'pps', pps_answers: true});
  assert.equal(S.economy.business_pressure, before.business + 35, 'two taxes: the industrialists warn (40 or more)');
  assert.ok(S.economy.business_pressure >= 40);
  assert.equal(S.politics.right.mobilisation, 20);
  // A tax of another cabinet, without PPS, angers the industrialists but not the right against us.
  const R = dendry.startGame().state.qualities;
  PolishProjects.applyInstrument(R, 'wealth_tax', R.time, {sponsor: 'cabinet', pps_answers: false});
  assert.equal(R.S.economy.business_pressure, 30);
  assert.equal(R.S.politics.right ? R.S.politics.right.mobilisation : 0, 0);
});

test('1.94 (4B): PPS entering the cabinet stirs the right once; the threat falls by 1 a month while PPS governs, by 3 otherwise', () => {
  const Q = governing(dendry.startGame().state.qualities), S = Q.S;
  PolishPolitics.settleRight(Q, Q.time);
  assert.equal(S.politics.right.mobilisation, 15 - 1, '+15 on entering, −1 in the month');
  PolishPolitics.settleRight(Q, Q.time + 1);
  assert.equal(S.politics.right.mobilisation, 13, 'no second rise while PPS stays');
  S.cabinet.partner_ids = S.cabinet.partner_ids.filter(id => id !== 'pps');
  S.cabinet.pps_mode = 'opposition';
  PolishPolitics.settleRight(Q, Q.time + 2);
  assert.equal(S.politics.right.mobilisation, 10, 'outside the cabinet −3');
});

test('1.94 (4B): the card comes at a growing threat, names the causes, and force (2.26: one answer) sends the police against the gatherings and the press', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = governing(engine.state.qualities), S = Q.S;
  PolishPolitics.rightMobilise(Q, 15, 'pps_joins_cabinet');
  PolishPolitics.rightMobilise(Q, 10, 'instrument:wealth_tax');
  assert.equal(PolishPolitics.rightCardAvailable(Q), true);
  PolishPolitics.rightView(Q);
  assert.equal(Q.pl_right_text, 'Prawica zbiera siły: prasa endecka wzywa do obalenia rządu z socjalistami, a endecja i jej sojusznicy organizują wiece przeciw ' +
    'socjalistom w rządzie oraz podatkom od majątku i reformom uderzającym we własność. Jeśli groźba będzie rosła, prawica wyprowadzi ' +
    'tłumy na ulice.');
  assert.match(Q.pl_right_wait_line, /^Koszt: 0 jednostek środków\. Prawica dalej zbiera siły; zajmiemy się nią znowu dopiero wtedy, gdy wyprowadzi tłumy na ulice\.$/);
  const [zln, pschd, centrum, democracy] = [S.actors.relations.zln, S.actors.relations.pschd, S.actors.pps.factions.centrum.dissent, S.politics.democracy_effects.length];
  const text = PolishPolitics.rightChoose(Q, 'force');
  assert.equal(S.politics.right.mobilisation, 0, '25 − 35, not below 0');
  assert.deepEqual([S.actors.relations.zln, S.actors.relations.pschd], [Math.max(0, zln - 10), pschd - 10]);
  assert.equal(S.actors.pps.factions.centrum.dissent, Math.min(100, centrum + 5));
  assert.ok(S.politics.democracy_effects.length > democracy && S.politics.democracy_effects.at(-1).value === -3);
  assert.match(text, /^Policja rozpędza zgromadzenia i konfiskuje nakłady endeckich gazet\..*Niezadowolenie Centrum PPS wzrasta \(\+5\), bo sami walczyliśmy z konfiskatami „Robotnika”\.$/);
}));

// ---- 5A --------------------------------------------------------------------------------------------------------------------------

test('1.94 (5A): every two months a relation more than 10 points from 1922 moves 1 point back; the Church and Piłsudski do not drift', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S, R = S.actors.relations;
  assert.deepEqual([S.actors.relation_base.psl_wyzwolenie, S.actors.relation_base.zln, S.actors.relation_base.church], [65, 5, undefined], 'the base is the opening of 1922');
  Object.assign(R, {psl_wyzwolenie: 80, npr: 58, kpp: 0, church: 70, pilsudski: 90});
  PolishGovernment.writeRelationMirrors(Q);
  const even = Q.time % 2 === 0 ? Q.time : Q.time + 1;
  PolishGovernment.settleRelations(Q, even + 1);
  assert.equal(R.psl_wyzwolenie, 80, 'only every two months');
  PolishGovernment.settleRelations(Q, even);
  assert.deepEqual([R.psl_wyzwolenie, R.npr, R.kpp, R.church, R.pilsudski], [79, 58, 0, 70, 90]);
});

test('1.94 (5A): the campaign before an election: −5 with the parties outside our list, +3 with our partners on it, once', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S, R = S.actors.relations;
  const next = S.parliament.next_election;
  S.parliament.alliances = [{id: 'fixture', election_id: next.id, status: 'accepted', members: ['pps', 'psl_wyzwolenie']}];
  const before = Object.assign({}, R);
  PolishGovernment.settleRelations(Q, next.time - 1);
  assert.equal(R.psl_wyzwolenie, before.psl_wyzwolenie + 3);
  assert.equal(R.npr, before.npr - 5);
  assert.equal(R.church, before.church, 'the Church is no party');
  PolishGovernment.settleRelations(Q, next.time - 1);
  assert.equal(R.npr, before.npr - 5, 'once per election');
});

// ---- 6A --------------------------------------------------------------------------------------------------------------------------

test('1.94 (6A): the Polish school turns the clubs of the minorities against us; the Bloc warns, then withdraws and moves to dismiss the cabinet', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = governing(engine.state.qualities, ['education'], ['jewish_rep', 'other_minorities_rep']), S = Q.S;
  const R = S.actors.relations;
  PolishProjects.chooseOption(Q, 'minority_school_rights', 'polish_dominance');
  assert.deepEqual([R.jewish_rep, R.other_minorities_rep], [40, 35]);
  assert.ok(PolishGovernment.minorityBlocRelation(S) < 40, 'below neutral');
  // The warning first.
  PolishPolitics.settleMinorityWarning(Q, Q.time);
  free(Q);
  Q.time += 1;
  assert.equal(PolishPolitics.minorityCardAvailable(Q), true);
  PolishPolitics.minorityView(Q);
  assert.equal(Q.pl_minority_text, 'Blok Mniejszości Narodowych zarzuca rządowi, że łamie równe prawa obywateli. Wymienia szkołę z językiem polskim. ' +
    'Jeśli w ciągu miesiąca nic się nie zmieni, Blok cofnie poparcie i zagłosuje z prawicą za odwołaniem rządu.');
  const saved = JSON.parse(JSON.stringify(S));
  // Talks win the Bloc back.
  PolishPolitics.minorityChoose(Q, 'talks');
  assert.ok(PolishGovernment.minorityBlocRelation(S) >= 40);
  PolishPolitics.settleMinorityWarning(Q, Q.time);
  assert.deepEqual(S.cabinet.supporter_ids, ['jewish_rep', 'other_minorities_rep'], 'the Bloc keeps its support');
  // Refused: a month later the clubs withdraw and move to dismiss the cabinet with the right.
  Q.S = saved;
  PolishPolitics.minorityChoose(Q, 'refuse');
  PolishPolitics.settleMinorityWarning(Q, Q.time);
  assert.deepEqual(Q.S.cabinet.supporter_ids, []);
  assert.ok(Q.S.history.reasons.some(r => r.kind === 'minority_bloc_withdraws'));
  assert.ok(Q.S.ballots.some(b => /^ballot-motion-/.test(b.id)) || (Q.S.cabinet.dismissal_motion && Q.S.cabinet.dismissal_motion.movers.includes('other_minorities_rep')),
    'the motion to dismiss with the votes of the minorities');
}));

// ---- 9 ---------------------------------------------------------------------------------------------------------------------------

test('1.94 (9): the discontent of the unions grows while PPS governs; from 50 the card offers talks, rises or no reaction', () => pl(() => {
  const Q = governing(dendry.startGame(1922, 'pl').state.qualities), S = Q.S;
  PolishUnions.settleUnionMood(Q, Q.time);
  assert.equal(S.union_mood.discontent, 1, '+1 a month in the cabinet');
  PolishProjects.applyInstrument(Q, 'benefit_cut', Q.time, {sponsor: 'cabinet'});
  assert.equal(S.union_mood.discontent, 11, 'a cut of the benefit +10');
  PolishUnions.unionDiscontent(Q, 40, 'fixture');
  assert.equal(PolishUnions.unionMoodCardAvailable(Q), true);
  PolishUnions.unionMoodView(Q);
  assert.match(Q.pl_union_mood_text, /^Związki klasowe są niezadowolone z rządu, w którym zasiada PPS: .* Wypominają nam cięcie zasiłku dla bezrobotnych\./);
  const saved = JSON.parse(JSON.stringify(S));
  // Talks: 1 resource, −20.
  PolishUnions.unionMoodChoose(Q, 'talks');
  assert.deepEqual([S.union_mood.discontent, S.party_orgs.cash], [31, 9]);
  assert.equal(PolishUnions.unionMoodCardAvailable(Q), false, 'the card rests');
  // Rises: 1 budget unit, −35, the industrialists more displeased.
  Q.S = JSON.parse(JSON.stringify(saved));
  const business = Q.S.economy.business_pressure;
  PolishUnions.unionMoodChoose(Q, 'rises');
  assert.equal(Q.S.union_mood.discontent, 16);
  assert.equal(Q.S.economy.business_pressure, business + 5);
  // Ignored twice: trust falls, the Left protests, and the second time part of the workers turn away.
  Q.S = JSON.parse(JSON.stringify(saved));
  const trust = Q.S.unions.industry.trust;
  const first = PolishUnions.unionMoodChoose(Q, 'ignore');
  assert.equal(Q.S.unions.industry.trust, trust - 5);
  assert.doesNotMatch(first, /odwraca się od PPS/);
  Q.S.union_mood.rest_until = null; Q.S.union_mood.answered_at = null;
  const second = PolishUnions.unionMoodChoose(Q, 'ignore');
  assert.match(second, /część robotników odwraca się od PPS\.$/);
}));

test('1.94 (9): outside the cabinet the unions do not count against us, and their discontent falls', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S;
  assert.equal(PolishUnions.unionDiscontent(Q, 10, 'fixture'), 0, 'PPS is not in the cabinet');
  S.union_mood.discontent = 30;
  PolishUnions.settleUnionMood(Q, Q.time);
  assert.equal(S.union_mood.discontent, 25);
});

// ---- The cheaper credit -----------------------------------------------------------------------------------------------------------

test('1.94: the cheaper credit adds 12 to the credit target', () => {
  for (const v of ['public', 'banks', 'cooperative']) assert.equal(PolishProjects.PROJECT_TYPES.credit_instrument.variants[v].credit_support, 12, v);
});

// ---- The two new cards in Polish, played in the engine ------------------------------------------------------------------------------

test('1.94: the urgent cards „Związki są niezadowolone” and „Blok Mniejszości Narodowych ostrzega” in Polish, with „Koszt:” on every option', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = governing(engine.state.qualities, ['education'], ['jewish_rep', 'other_minorities_rep']), S = Q.S;
  const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
  const cards = () => { engine.goToScene('main'); return dendry.urgentCards(engine); };
  free(Q);
  PolishUnions.unionDiscontent(Q, 55, 'fixture');
  assert.ok(cards().includes('polish_gov_union_mood'));
  dendry.playCard(engine, 'polish_gov_union_mood');
  const text = JSON.stringify(engine.ui.paragraphs);
  assert.match(text, /Związki są niezadowolone/);
  const options = engine.getCurrentChoices();
  assert.deepEqual(options.map(o => o.id), ['polish_gov_union_mood.talks', 'polish_gov_union_mood.rises', 'polish_gov_union_mood.ignore']);
  assert.deepEqual(options.map(o => plain(o.title)), ['Rozmowy z kierownictwem związków', 'Podwyżki w przedsiębiorstwach państwowych', 'Nie reagujemy']);
  for (const o of options) assert.match(plain(o.subtitle), /^Koszt: /, o.id);
  dendry.choose(engine, 'polish_gov_union_mood.talks');
  assert.match(JSON.stringify(engine.ui.paragraphs), /Niezadowolenie związków spada\./);
  dendry.choose(engine, 'root');
  // The warning of the Bloc.
  PolishProjects.chooseOption(Q, 'minority_school_rights', 'polish_dominance');
  PolishPolitics.settleMinorityWarning(Q, Q.time);
  free(Q);
  assert.ok(cards().includes('polish_gov_minority_warning'));
  dendry.playCard(engine, 'polish_gov_minority_warning');
  assert.match(JSON.stringify(engine.ui.paragraphs), /Blok Mniejszości Narodowych zarzuca rządowi, że łamie równe prawa obywateli/);
  const bloc = engine.getCurrentChoices();
  assert.deepEqual(bloc.map(o => plain(o.title)), ['Rozmowy z Blokiem', 'Nie ustępujemy']);
  for (const o of bloc) assert.match(plain(o.subtitle), /^Koszt: /, o.id);
}));
