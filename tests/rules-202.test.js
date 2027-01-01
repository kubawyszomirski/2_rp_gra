'use strict';

// Z — 2.02 (stage 4 of chapter III, „Nasze rządy”; the user's decisions of 20 XII 2026): the page „Koalicjant mówi nie” after a step of our
// plan that a partner in the cabinet rejects, with four answers (2B) and the partners easier at the peak of the crisis (1A); the dissolution of
// the Sejm by our premier while the amendment of 1926 is in force (3B); and the right gathering its forces in the crisis under our government,
// faster with the secular line and broad cooperation with the minorities, slower with the line „Wiara i sprawiedliwość społeczna idą razem”
// (11A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => c.id === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
// A cabinet of PPS, PSL Wyzwolenie and the NPR in a test Sejm (as in tests/rules-198), with the given partners besides. From 1931 Daszyński
// is ill (1.97), so the premier is Mieczysław Niedziałkowski (2.02).
function ourCabinet(engine, {candidate = 'niedzialkowski', partners = []} = {}) {
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  Q.psl_wyzwolenie_relation = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_labour', mode: 'member', candidate: candidate});
  });
  for (const k of ['finance', 'economic', 'labor', 'agriculture']) S.cabinet.portfolios[k] = 'pps';
  S.cabinet.partner_ids = S.cabinet.partner_ids.concat(partners);
  S.chapter_three.opening_seen = Q.time;
  return Q;
}
const rel = (S, id) => S.actors.relations[id];

test('2.02 a partner rejects a step: the warning on the option, the page „Koalicjant mówi nie” and the gift for its voters', () => {
  const engine = january1931();
  const Q = ourCabinet(engine, {partners: ['psl_piast']}), S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  assert.equal(S.cabinet.party, 'pps');
  // The credit raises prices: PSL Piast is against it below the peak of the crisis.
  assert.deepEqual(PolishSecurity.vetoFor(S, {plan: S.chapter_three.plan, n: 0}), {partner: 'psl_piast', kinds: ['credit'], others: []});
  engine.goToScene('polish_gov_public_works');
  assert.match(flat(choice(engine, 'polish_gov_public_works.crisis_step').subtitle), /prices rise faster\. PSL Piast is against this step\.$/);
  const budget = S.economy.budget, piast = rel(S, 'psl_piast');
  choose(engine, 'polish_gov_public_works.crisis_step');
  assert.equal(engine.state.sceneId, 'polish_c3_partner_veto');
  assert.equal(S.chapter_three.plan.steps.length, 0, 'the step waits for the answer');
  assert.equal(S.chapter_three.veto.status, 'open');
  assert.match(page(engine), /PSL Piast rejects the step of our plan „Public works on credit”: it fears that works and credit on borrowed money will drive the prices up as in 1923\. Without our MPs this cabinet has no majority in the Sejm\./);
  assert.deepEqual(ids(engine), ['polish_c3_partner_veto.gift', 'polish_c3_partner_veto.threat', 'polish_c3_partner_veto.leave', 'polish_c3_partner_veto.give_up']);
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.gift').title), 'Cheaper credit for the peasant farms');
  assert.match(flat(choice(engine, 'polish_c3_partner_veto.gift').subtitle), /^Cost: 3 budget units, 1 more than the step itself\. In return for its consent to the step we give cheaper credit for the peasant farms\. Our relations with PSL Piast improve \(\+3\)\.$/);
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.leave').title), 'We dissolve the Sejm and go to the election');
  assert.match(flat(choice(engine, 'polish_c3_partner_veto.give_up').subtitle), /^Cost: 0 resources\. The step lapses/);
  choose(engine, 'polish_c3_partner_veto.gift');
  assert.ok(Math.abs(S.economy.budget - (budget - 3)) < 1e-9, 'the step and the gift paid at once');
  assert.equal(rel(S, 'psl_piast'), piast + 3);
  assert.equal(S.chapter_three.plan.steps.length, 1);
  assert.equal(S.chapter_three.plan.steps[0].scale, 1);
  assert.match(page(engine), /PSL Piast agrees to the step in return for cheaper credit for the peasant farms\. The first step of our plan: public works on credit\./);
  assert.equal(S.chapter_three.vetoes[0].choice, 'gift');
});

test('2.02 who says no: the peak of the crisis softens PSL Piast and the Christian Democrats, the strongest partner speaks for all', () => {
  const engine = january1931();
  const Q = ourCabinet(engine, {partners: ['psl_piast', 'pschd', 'npr']}), S = Q.S;
  const plan = id => ({plan: {id: id, steps: []}, n: 0});
  S.economy.unemployment = 25;
  assert.equal(PolishSecurity.vetoFor(S, plan('work')), null, 'at 25% of unemployment the credit is accepted');
  S.economy.unemployment = 18;
  assert.equal(PolishSecurity.vetoFor(S, plan('work')).partner, 'psl_piast');
  // The banks taken over: Piast (20 seats) and the Christian Democrats reject the property, the NPR the banks; Piast speaks.
  assert.deepEqual(PolishSecurity.vetoFor(S, plan('planned')), {partner: 'psl_piast', kinds: ['property'], others: ['pschd', 'npr']});
  // The cuts: only PSL Wyzwolenie rejects them; the worker-peasant agreement meets no veto.
  assert.deepEqual(PolishSecurity.vetoFor(S, plan('savings')), {partner: 'psl_wyzwolenie', kinds: ['cuts'], others: []});
  assert.equal(PolishSecurity.vetoFor(S, plan('alliance')), null);
  // Outside a cabinet with PPS as a member there is no veto.
  S.cabinet.pps_mode = 'external_support';
  assert.equal(PolishSecurity.vetoFor(S, plan('savings')), null);
});

test('2.02 the threat: a partner without a majority gives way; with one, it may refuse, and the step lapses with a faster outflow for a year', () => {
  const engine = january1931();
  const Q = ourCabinet(engine, {partners: ['psl_piast']}), S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  engine.goToScene('polish_gov_public_works');
  choose(engine, 'polish_gov_public_works.crisis_step');
  const piast = rel(S, 'psl_piast');
  choose(engine, 'polish_c3_partner_veto.threat');
  assert.equal(S.chapter_three.plan.steps.length, 1);
  assert.equal(S.chapter_three.plan.steps[0].scale, 1);
  assert.equal(rel(S, 'psl_piast'), piast - 4);
  assert.match(page(engine), /PSL Piast gives way to our threat, but it will remember it\./);
  // The next step four months later: the crews take over the factories, which Piast rejects; now the cabinet has a majority without us.
  S.chapter_three.plan.steps[0].t -= 4;
  S.parliament.clubs.forEach(c => { if (c.id === 'psl_piast') c.seats = 400; });
  // The rolls are kept in the state: this one refuses.
  S.rng.rolls['chapter_three:veto_threat:work:2'] = 0.99;
  Q.month_actions = 0;
  if (S.turn && S.turn.pending) S.turn.pending = null;
  engine.goToScene('polish_gov_economic_democracy');
  choose(engine, 'polish_gov_economic_democracy.crisis_step');
  assert.equal(engine.state.sceneId, 'polish_c3_partner_veto');
  assert.match(page(engine), /This cabinet would have a majority in the Sejm even without us\./);
  assert.match(flat(choice(engine, 'polish_c3_partner_veto.threat').subtitle), /if it does not, the step lapses and our relations get much worse \(−8\)\.$/);
  choose(engine, 'polish_c3_partner_veto.threat');
  assert.equal(S.chapter_three.plan.steps.length, 2);
  assert.equal(S.chapter_three.plan.steps[1].lapsed, true);
  assert.equal(S.chapter_three.plan.steps[1].scale, 0);
  assert.match(page(engine), /PSL Piast does not give way: the step „The crews take over the closed factories” lapses, and the plan goes on without it\. For a year the voters leave us faster\. The next step/);
  assert.equal(PolishSecurity.vetoDrain(S, Q.time), 1.5);
  assert.equal(PolishSecurity.vetoDrain(S, Q.time + 12), 1);
  // A lapsed step adds nothing to the economy.
  const inputs = {works_units: 0, works_output_pp: 0, credit_support: 0, orders_output_pp: 0, land_units: 0, agrarian_delta: 0};
  const out = PolishSecurity.chapterThreeInputs(Q, Q.time + 1, inputs);
  assert.ok(out.works_units > 0);
});

test('2.02 leaving: our premier dissolves the Sejm under the amendment of 1926; without it the cabinet falls', () => {
  let engine = january1931();
  let Q = ourCabinet(engine, {partners: ['psl_piast']}), S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  assert.ok(S.chapter_two.amendment && S.chapter_two.amendment.dissolution);
  engine.goToScene('polish_gov_public_works');
  choose(engine, 'polish_gov_public_works.crisis_step');
  assert.match(flat(choice(engine, 'polish_c3_partner_veto.leave').subtitle), /^Cost: 0 resources\. Our premier asks the President to dissolve the Sejm; the election comes within 90 days/);
  choose(engine, 'polish_c3_partner_veto.leave');
  const e = S.parliament.next_election;
  assert.equal(e.kind, 'dissolution');
  assert.equal(e.basis, 'cabinet_motion_1926');
  assert.ok(e.time > Q.time && e.time <= Q.time + 3);
  assert.equal(S.cabinet.status, 'active', 'our cabinet governs on until the election');
  assert.equal(S.cabinet.pps_mode, 'member');
  assert.equal(S.chapter_three.plan.steps[0].lapsed, true);
  assert.match(page(engine), /Our premier asks the President to dissolve the Sejm, and the President does so; the election is held on /);
  // Without the amendment the same answer is leaving the cabinet, and with our premier it falls.
  engine = january1931();
  Q = ourCabinet(engine, {partners: ['psl_piast']});
  S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_two.amendment = null;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  engine.goToScene('polish_gov_public_works');
  choose(engine, 'polish_gov_public_works.crisis_step');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.leave').title), 'We leave the cabinet');
  assert.match(flat(choice(engine, 'polish_c3_partner_veto.leave').subtitle), /our premier resigns, so the cabinet falls\./);
  choose(engine, 'polish_c3_partner_veto.leave');
  assert.notEqual(S.cabinet.status, 'active');
  assert.match(page(engine), /Our ministers leave the cabinet, and PPS goes into opposition\. The cabinet has fallen/);
});

test('2.02 giving the step up: the plan goes on, the Centre is pleased, the Left is not, and the voters leave faster for a year', () => {
  const engine = january1931();
  const Q = ourCabinet(engine, {partners: ['psl_piast']}), S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  engine.goToScene('polish_gov_public_works');
  const budget = S.economy.budget;
  choose(engine, 'polish_gov_public_works.crisis_step');
  choose(engine, 'polish_c3_partner_veto.give_up');
  assert.equal(S.economy.budget, budget, 'nothing paid');
  assert.equal(S.chapter_three.plan.steps[0].lapsed, true);
  assert.equal(S.chapter_three.veto.choice, 'give_up');
  assert.match(page(engine), /We give up the step „Public works on credit”: the plan goes on without it, and the coalition is calm\. The next step, „The crews take over the closed factories”/);
  assert.equal(PolishSecurity.vetoDrain(S, Q.time), 1.5);
});

test('2.02 the right in the crisis under our government: +2 a month above 20%, +1 with a chosen secular line, +1 with broad cooperation with the minorities, −1 with the line of faith', () => {
  const engine = january1931();
  const Q = ourCabinet(engine), S = Q.S;
  const R = () => (S.politics.right ? S.politics.right.mobilisation : 0);
  const month = () => { const before = R(); PolishPolitics.settleRight(Q, Q.time); return Math.round((R() - before) * 100) / 100; };
  S.economy.unemployment = 18;
  assert.equal(month(), -1, 'below 20% only the decay while PPS governs');
  S.economy.unemployment = 22;
  assert.equal(PolishGovernment.churchLine(S), null);
  assert.equal(month(), 1, '2.25 (D4A): no line towards the Church adds nothing: +2 −1');
  S.actors.church_line = {choice: 'secular', t: Q.time, broken_at: null, broken_by: null};
  assert.equal(month(), 2, 'the chosen secular line: +2 +1 −1');
  S.actors.pps.strategy.jewish_cooperation = 'broad';
  assert.equal(month(), 3);
  S.actors.church_line = {choice: 'faith', t: Q.time, broken_at: null, broken_by: null};
  assert.equal(month(), 1, 'faith −1, minorities +1');
  S.actors.pps.strategy.jewish_cooperation = 'labour_only';
  assert.equal(month(), 0);
  S.cabinet.pps_mode = 'opposition';
  S.cabinet.partner_ids = ['psl_wyzwolenie'];
  // Z — 2.04 (decision 10A of 20 XII 2026): under another cabinet that is not of the right or of a strong camp the crisis stirs the right too
  // (+2), without the lines of PPS, and the threat falls by 1: +1.
  assert.equal(month(), 1, 'another cabinet: +2 −1');
});

test('2.02 the Polish page „Koalicjant mówi nie”', () => {
  const engine = january1931('pl');
  const Q = ourCabinet(engine, {partners: ['pschd']}), S = Q.S;
  S.economy.unemployment = 18;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  engine.goToScene('polish_gov_public_works');
  assert.match(flat(choice(engine, 'polish_gov_public_works.crisis_step').subtitle), / Chadecja jest przeciw temu krokowi\.$/);
  choose(engine, 'polish_gov_public_works.crisis_step');
  assert.match(page(engine), /^Koalicjant się sprzeciwia\nChadecja sprzeciwia się krokowi naszego planu „Roboty publiczne na kredyt”: boi się, że roboty i kredyt na pożyczone pieniądze podniosą ceny jak w 1923 roku\. Bez naszych posłów ten rząd nie ma większości w Sejmie\./);
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.gift').title), 'Pieniądze na katolickie szkoły i dobroczynność');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.gift').subtitle),
    'Koszt: 3 jednostki budżetu, o 1 więcej niż sam krok. W zamian za zgodę na krok dajemy pieniądze na katolickie szkoły i dobroczynność. Stosunki z chadecją się poprawiają (+3), z Kościołem także (+3), ale niezadowolenie Lewicy PPS wzrasta (+3).');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.threat').title), 'Grozimy wyjściem z rządu');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.threat').subtitle),
    'Koszt: 0 jednostek środków. Chadecja nie może rządzić bez nas, więc ustąpi i krok pójdzie naprzód, ale stosunki się pogorszą (−4).');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.leave').title), 'Rozwiązujemy Sejm i idziemy do wyborów');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.give_up').title), 'Rezygnujemy z tego kroku');
  assert.equal(flat(choice(engine, 'polish_c3_partner_veto.give_up').subtitle),
    'Koszt: 0 jednostek środków. Krok przepada, a plan idzie dalej bez niego. Koalicja jest spokojna, a niezadowolenie Centrum PPS spada (−2), ale Lewicy wzrasta (+3), a przez rok wyborcy szybciej od nas odchodzą.');
  const church = rel(S, 'church');
  choose(engine, 'polish_c3_partner_veto.gift');
  assert.ok(rel(S, 'church') >= church + 3);
  assert.match(page(engine), /Chadecja zgadza się na krok w zamian za pieniądze na katolickie szkoły i dobroczynność\. Pierwszy krok naszego planu: roboty publiczne na kredyt\./);
});

test('2.02 the premier of PPS in chapter III: Niedziałkowski with one partner too, the Left with the communists, Skrzyński until his death in IX 1931', () => {
  const engine = january1931('en');
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_minority', mode: 'member', candidate: 'niedzialkowski'});
  });
  assert.equal(S.cabinet.pm, 'niedzialkowski');
  assert.equal(S.cabinet.pm_name, 'Mieczysław Niedziałkowski');
  assert.equal(S.cabinet.party, 'pps');
  assert.deepEqual(S.cabinet.partner_ids, ['pps', 'psl_wyzwolenie']);
  // With the communists the candidate of the Left leads, whatever its strength.
  const draft = {configuration_id: 'workers_front', members: ['pps', 'kpp'], supporters: [], pps_mode: 'member', candidate_id: 'niedzialkowski', portfolios: {}};
  S.actors.pps.factions.lewica.strength = 10;
  assert.match(PolishGovernment.candidateStatus(Q, 'niedzialkowski', draft).reason, /In a cabinet with the communists the candidate of the Left of PPS leads\./);
  assert.equal(PolishGovernment.candidateStatus(Q, 'czapinski', draft).available, true);
  // Skrzyński died on 25 IX 1931: a cabinet he leads falls at the settlement of September, and he stands no more.
  S.cabinet.pm = 'skrzynski';
  S.cabinet.party = null;
  PolishSecurity.settleMonth(Q, {t: PolishRules.timeOf(1931, 8)});
  assert.equal(S.cabinet.status, 'active');
  PolishSecurity.settleMonth(Q, {t: PolishRules.timeOf(1931, 9)});
  assert.notEqual(S.cabinet.status, 'active');
  assert.ok(S.history.reasons.some(r => r.kind === 'premier_died' && r.pm === 'skrzynski'));
});

const at = (Q, y, m) => { Q.time = PolishRules.timeOf(y, m); Q.year = y; Q.month = m; };
const right = S => (S.politics.right ? S.politics.right.mobilisation : 0);

test('2.02 the summary courts: both versions say what they are; under our rule we bring them in (a precedent) or keep the ordinary courts', () => {
  // The camp's version keeps its answers and gains the explanation.
  let engine = january1931('en');
  let Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = Q.time;
  at(Q, 1931, 9);
  assert.equal(PolishSecurity.courtsDue(Q), true);
  engine.goToScene('polish_event_summary_courts');
  assert.match(page(engine), /A few days later the cabinet brings in summary courts\. Summary courts try without an investigation: the indictment must be ready within 21 days of the arrest, three judges decide, there is no appeal, and a unanimous verdict means, as a rule, the death penalty, carried out within a day\. PPS can speak/);
  assert.deepEqual(ids(engine), ['polish_event_summary_courts.condemn', 'polish_event_summary_courts.talks', 'polish_event_summary_courts.silent']);
  // Our version.
  engine = january1931('en');
  Q = ourCabinet(engine);
  S = Q.S;
  at(Q, 1931, 9);
  assert.equal(PolishSecurity.ourRuleThree(Q), true);
  assert.equal(PolishSecurity.courtsDue(Q), true);
  engine.goToScene('polish_event_summary_courts');
  assert.match(page(engine), /The right and the camp demand that our cabinet bring in summary courts\. Summary courts try without an investigation/);
  assert.deepEqual(ids(engine), ['polish_event_summary_courts.introduce', 'polish_event_summary_courts.ordinary']);
  const democracy = S.politics.democracy;
  choose(engine, 'polish_event_summary_courts.introduce');
  assert.equal(S.politics.democracy, democracy - 1);
  assert.deepEqual(S.chapter_three.precedents.map(p => p.id), ['summary_courts']);
  assert.equal(S.chapter_three.courts.ours, true);
  assert.match(page(engine), /Our cabinet brings in the summary courts\. .*It is a precedent/);
  assert.equal(PolishSecurity.courtsDue(Q), false, 'once');
});

test('2.02 the ban of the Camp of Great Poland and of the National Radical Camp under our rule: by a law, by a regulation (a precedent) or not at all', () => {
  let engine = january1931('en');
  let Q = ourCabinet(engine), S = Q.S;
  at(Q, 1933, 3);
  assert.equal(PolishSecurity.owpDue(Q), true);
  engine.goToScene('polish_event_owp_ban');
  assert.deepEqual(ids(engine), ['polish_event_owp_ban.law', 'polish_event_owp_ban.decree', 'polish_event_owp_ban.allow']);
  assert.match(page(engine), /The Left of PPS and our Jewish allies demand that our cabinet dissolve it/);
  assert.match(flat(choice(engine, 'polish_event_owp_ban.law').subtitle), /^Cost: 0 resources\. The Sejm votes on a law that dissolves the Camp of Great Poland; it sets no precedent\. Our cabinet has a majority, so the law passes/);
  assert.match(flat(choice(engine, 'polish_event_owp_ban.decree').subtitle), /It is a precedent: later the right may dissolve our Milicja or TUR the same way\.$/);
  const democracy = S.politics.democracy;
  choose(engine, 'polish_event_owp_ban.law');
  assert.equal(S.chapter_three.owp.banned, true);
  assert.equal(S.politics.democracy, democracy, 'a law is no precedent');
  assert.equal((S.chapter_three.precedents || []).length, 0);
  assert.match(page(engine), /The Sejm passes our law, and the Camp of Great Poland is dissolved without a precedent\./);
  // The National Radical Camp in VII 1934: a regulation is a precedent.
  at(Q, 1934, 7);
  assert.equal(PolishSecurity.onrDue(Q), true);
  engine.goToScene('polish_event_onr_ban');
  assert.match(page(engine), /On 14 April 1934 young activists of the Camp of Great Poland founded the National Radical Camp/);
  choose(engine, 'polish_event_onr_ban.decree');
  assert.equal(S.chapter_three.onr.banned, true);
  assert.deepEqual(S.chapter_three.precedents.map(p => p.id), ['organisation_ban']);
  assert.equal(S.politics.democracy, democracy - 1);
  // Without a majority the law falls and the organisation stays.
  engine = january1931('en');
  Q = ourCabinet(engine);
  S = Q.S;
  S.parliament.clubs.forEach(c => { if (c.id === 'bbwr') c.seats = 400; });
  at(Q, 1933, 3);
  engine.goToScene('polish_event_owp_ban');
  assert.match(flat(choice(engine, 'polish_event_owp_ban.law').subtitle), /Our cabinet has no majority, so the law falls and the organisation stays/);
  choose(engine, 'polish_event_owp_ban.law');
  assert.equal(S.chapter_three.owp.banned, false);
  assert.match(page(engine), /Our law falls in the Sejm, and the Camp of Great Poland stays\./);
});

test('2.02 a minister of our cabinet shot in VI 1934: who shoots depends on our line towards the minorities; one option sets two precedents', () => {
  const engine = january1931('en');
  const Q = ourCabinet(engine), S = Q.S;
  at(Q, 1934, 6);
  S.rng.rolls['chapter_three:minister_shot'] = 0.5;
  assert.equal(S.actors.pps.strategy.slavic_autonomy, 'regional_autonomy');
  assert.equal(PolishSecurity.ministerShotDue(Q), false, 'a policy in between: no assassination');
  S.actors.pps.strategy.slavic_autonomy = 'federation';
  assert.equal(PolishSecurity.ministerShotDue(Q), true, 'a Polish nationalist shoots after we gave the minorities very much');
  S.chapter_three.owp = {choice: 'law', banned: true};
  assert.equal(PolishSecurity.ministerShotDue(Q), false, 'half as likely after the ban: 0.3');
  S.actors.pps.strategy.slavic_autonomy = 'polonisation';
  assert.equal(PolishSecurity.ministerShotDue(Q), true, 'the Ukrainian nationalists shoot');
  engine.goToScene('polish_event_minister_shot');
  assert.match(page(engine), /In June 1934 Ukrainian nationalists shoot a minister of our cabinet in Warsaw\./);
  assert.equal(flat(choice(engine, 'polish_event_minister_shot.camp').title), 'Summary courts and a camp of isolation for the assassins and the organisations linked to them');
  const democracy = S.politics.democracy;
  choose(engine, 'polish_event_minister_shot.camp');
  assert.deepEqual(S.chapter_three.precedents.map(p => p.id), ['summary_courts', 'isolation_camp']);
  assert.equal(S.politics.democracy, democracy - 2);
  assert.equal(PolishSecurity.ministerShotDue(Q), false, 'once');
});

test('2.02 one state institution of social insurance under our rule without the pair of characteristics', () => {
  const engine = january1931('en');
  const Q = ourCabinet(engine), S = Q.S;
  assert.equal(PolishRules.pairActive(S, 'etatism', 'reformism'), false);
  assert.equal(PolishProjects.stateInsuranceOurs(S), true);
  engine.goToScene('polish_gov_social_welfare');
  const option = choice(engine, 'polish_gov_social_welfare.state_insurance');
  assert.ok(option, 'the option is shown');
  assert.match(flat(option.subtitle), /In the crisis our cabinet may do it without etatism and reformism\./);
  S.cabinet.pps_mode = 'external_support';
  assert.equal(PolishProjects.stateInsuranceOurs(S), false);
});

test('2.02 the Polish texts of our versions of the summary courts and of the ban', () => {
  const engine = january1931('pl');
  const Q = ourCabinet(engine);
  at(Q, 1931, 9);
  engine.goToScene('polish_event_summary_courts');
  assert.match(page(engine), /^Sądy doraźne\n29 sierpnia 1931 roku ukraińscy nacjonaliści zastrzelili Tadeusza Hołówkę, posła BBWR, który szukał porozumienia z Ukraińcami\. Prawica i sanacja żądają, żeby nasz rząd wprowadził sądy doraźne\. Sądy doraźne sądzą bez śledztwa: akt oskarżenia musi być gotowy w ciągu 21 dni od aresztowania, orzeka trzech sędziów, odwołania nie ma, a jednomyślny wyrok oznacza z zasady karę śmierci, wykonywaną w ciągu doby\./);
  assert.equal(flat(choice(engine, 'polish_event_summary_courts.introduce').title), 'Wprowadzamy sądy doraźne');
  assert.equal(flat(choice(engine, 'polish_event_summary_courts.ordinary').title), 'Zwykłe sądy i rozmowy z Ukraińcami');
  at(Q, 1933, 3);
  engine.goToScene('polish_event_owp_ban');
  assert.equal(flat(choice(engine, 'polish_event_owp_ban.law').title), 'Zakazujemy ustawą');
  assert.equal(flat(choice(engine, 'polish_event_owp_ban.decree').subtitle),
    'Koszt: 0 jednostek środków. Nasz minister spraw wewnętrznych rozwiązuje go od razu: prawica traci siły, posłowie żydowscy są nam bliżsi (+3), a niezadowolenie Lewicy PPS spada (−2), ale stosunki z endecją się pogarszają (−6), a niezadowolenie Centrum PPS wzrasta (+2). To precedens: później prawica może tak samo rozwiązać naszą Milicję albo TUR.');
  assert.equal(flat(choice(engine, 'polish_event_owp_ban.allow').title), 'Nie zakazujemy');
});

test('2.02 our amendment of the constitution: the Sejm regains its full power and a Chamber of Labour in place of the Senate, two thirds in both chambers', () => {
  const engine = january1931('en');
  const Q = ourCabinet(engine), S = Q.S;
  assert.equal(PolishSecurity.ourAmendmentAvailable(Q), true);
  engine.goToScene('polish_our_amendment');
  assert.match(page(engine), /It needs two thirds of the votes in the Sejm and in the Senate, with at least half of their members present/);
  assert.match(flat(choice(engine, 'polish_our_amendment.sejm_power').subtitle), /^Cost: the month's decision\. We repeal the amendment of 1926.*In the Sejm \d+ would vote for it and \d+ against, in the Senate \d+ for and \d+ against: we lack two thirds, so it falls\. The attempt alone lowers the discontent of the Left of PPS \(−1\) and worsens our relations with Piłsudski \(−2\)\.$/);
  // A weak camp: two thirds in both chambers.
  S.parliament.clubs.forEach(c => { if (c.id === 'bbwr') c.seats = 20; if (c.id === 'zln') c.seats = 10; });
  // Z — 2.03: the whole Senate of a weak camp (the Senate of chapter III gives the largest list a bonus).
  S.senate.club_seats = {bbwr: 5, zln: 3, pps: 50, psl_wyzwolenie: 25, npr: 6, psl_piast: 8, pschd: 4, minorities_bloc: 10, kpp: 0, other: 0};
  const counts = PolishSecurity.ourAmendmentCounts(Q, 'sejm_power');
  assert.equal(counts.sejm.club_votes.bbwr.vote, 'no', 'the camp votes against');
  assert.equal(counts.passed, true);
  engine.goToScene('polish_our_amendment');
  const democracy = S.politics.democracy;
  choose(engine, 'polish_our_amendment.sejm_power');
  assert.equal(S.chapter_two.amendment.dissolution, false);
  assert.equal(S.chapter_two.amendment.decrees, false);
  assert.equal(S.politics.democracy, democracy + 3);
  assert.equal(PolishSecurity.canDissolve(Q, S), false, 'our premier loses the dissolution too');
  assert.match(page(engine), /The change passes: the amendment of 1926 is repealed/);
  // The Chamber of Labour: the clubs that made the Senate vote against its end.
  Q.month_actions = 0;
  if (S.turn && S.turn.pending) S.turn.pending = null;
  const c = PolishSecurity.ourAmendmentCounts(Q, 'labour_chamber');
  assert.equal(c.sejm.club_votes.psl_piast.vote, 'no');
  assert.equal(c.sejm.club_votes.pschd.vote, 'no');
  engine.goToScene('polish_our_amendment');
  choose(engine, 'polish_our_amendment.labour_chamber');
  assert.equal(S.chapter_three.our_amendment.labour_chamber.passed, c.passed);
  if (c.passed) assert.equal(S.senate.status, 'abolished');
  assert.equal(PolishSecurity.ourAmendmentAvailable(Q), false, 'each change once');
});
