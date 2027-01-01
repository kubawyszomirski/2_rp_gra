'use strict';

// Z — 1.98 (stage 2 of chapter III; the user's decisions of 17 XII 2026): no start of the game from chapter III (2), the card „Odpowiedź na
// kryzys” with four plans chosen once from April 1931 and without putting it off, the campaign of the plan stronger in opposition, the three
// steps of the plan on the cards of our ministries (the worker-peasant agreement at half strength without a peasant party in the cabinet, 1B),
// the crisis of the members and of the unions with the cards „Tracimy członków” and „Związki słabną” in the user's words, the trade unionists
// with their party „Polska Partia Pracy” (3), and the Left growing in the crisis.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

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
const T = (y, m) => PolishRules.timeOf(y, m);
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
// The opening page, then month by month with press work until the condition holds.
function playUntil(engine, done) {
  const Q = engine.state.qualities;
  quietly(() => {
    engine.goToScene('polish_chapter_three');
    for (let n = 0; n < 5000 && !(engine.state.sceneId === 'main' && done(Q)); n++) {
      if (engine.state.sceneId === 'main') {
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'an action in ' + H.ym(Q.time));
        continue;
      }
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(open.length, 'a choice at ' + engine.state.sceneId);
      const c = ['begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn'].map(p => open.find(o => o.id && o.id.endsWith('.' + p))).find(Boolean) ||
        open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  assert.equal(engine.state.sceneId, 'main');
}
// A cabinet of PPS and PSL Wyzwolenie in a test Sejm, with the Treasury, Industry and Trade, Labour and Agriculture for PPS.
function ourCabinet(engine) {
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  Q.psl_wyzwolenie_relation = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_minority', mode: 'member'});
  });
  for (const k of ['finance', 'economic', 'labor', 'agriculture']) S.cabinet.portfolios[k] = 'pps';
  assert.deepEqual(S.cabinet.partner_ids, ['pps', 'psl_wyzwolenie']);
  S.chapter_three.opening_seen = Q.time;
  return Q;
}
const inputs = () => ({works_units: 0, works_output_pp: 0, credit_support: 0, orders_output_pp: 0, land_units: 0, agrarian_delta: 0});

test('1.98 the card „Odpowiedź na kryzys”: from April 1931, four plans chosen once with the decision of the month, the campaign of the plan stronger in opposition', () => {
  const engine = january1931();
  const Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1931, 3));
  assert.equal(PolishSecurity.crisisPlanAvailable(Q), false, 'not before April 1931');
  playUntil(engine, q => q.time >= T(1931, 4));
  assert.equal(PolishSecurity.crisisPlanAvailable(Q), true);
  engine.goToScene('polish_party_crisis_plan');
  assert.match(page(engine), /Unemployment already stands at \d+%, and the factories still dismiss people\. The party must adopt a plan on the crisis/);
  assert.deepEqual(ids(engine), ['polish_party_crisis_plan.savings', 'polish_party_crisis_plan.work', 'polish_party_crisis_plan.alliance',
    'polish_party_crisis_plan.planned', 'easy_discard'], 'no option to put the plan off (the user\'s word of 17 XII 2026)');
  for (const id of ['savings', 'work', 'alliance', 'planned']) assert.match(flat(choice(engine, 'polish_party_crisis_plan.' + id).subtitle), /^Cost: the month's decision\. /);
  const centrum = S.actors.pps.factions.centrum.dissent;
  choose(engine, 'polish_party_crisis_plan.work');
  assert.equal(S.chapter_three.plan.id, 'work');
  assert.equal(S.chapter_three.plan.t, T(1931, 4));
  assert.equal(PolishRules.mainActionAvailable(Q), false, 'the plan is the decision of the month');
  assert.ok(Math.abs(S.actors.pps.factions.centrum.dissent - centrum - 5) < 1e-9, 'the Centre protests (+5)');
  assert.match(page(engine), /PPS adopts the plan „Work for the unemployed” and keeps it until the end of the chapter\./);
  assert.equal(PolishSecurity.crisisPlanAvailable(Q), false, 'chosen once');
  // In opposition the campaign of the plan works ×1.25, the others as before; not while PPS governs.
  assert.equal(PolishSecurity.crisisPlanCampaign(S, 'unemployed'), 1.25);
  assert.equal(PolishSecurity.crisisPlanCampaign(S, 'work_wages'), 1);
  S.cabinet.pps_mode = 'member';
  assert.equal(PolishSecurity.crisisPlanCampaign(S, 'unemployed'), 1);
});

test('1.98 the steps of the plan on the cards of our ministries: one after another every four months, paid at once, with monthly effects not cut by a deficit', () => {
  const engine = january1931();
  const Q = ourCabinet(engine), S = Q.S;
  S.chapter_three.plan = {id: 'work', t: Q.time, steps: []};
  assert.equal(PolishSecurity.crisisStepShown(Q, 'public_works'), true);
  assert.equal(PolishSecurity.crisisStepShown(Q, 'economic_democracy'), false, 'only the next step');
  engine.goToScene('polish_gov_public_works');
  const option = choice(engine, 'polish_gov_public_works.crisis_step');
  assert.equal(flat(option.title), 'Public works on credit');
  assert.match(flat(option.subtitle), /^Cost: 2 budget units and the month's decision\. The first of the three steps of our plan\. Unemployment falls by 3 points, also when the budget is in deficit, but prices rise faster\.$/);
  const pool = S.economy.budget, before = PolishSecurity.chapterThreeInputs(Q, Q.time, inputs());
  choose(engine, 'polish_gov_public_works.crisis_step');
  assert.ok(Math.abs(S.economy.budget - (pool - 2)) < 1e-9, 'paid at once');
  assert.match(page(engine), /The first step of our plan: public works on credit\. .*The next step, „The crews take over the closed factories”, can come in/);
  const after = PolishSecurity.chapterThreeInputs(Q, Q.time, inputs());
  assert.ok(Math.abs(after.works_units - before.works_units - 12) < 1e-9);
  assert.ok(Math.abs(after.price_shock - 0.4) < 1e-9);
  assert.equal(PolishSecurity.crisisStepShown(Q, 'economic_democracy'), false, 'four months later');
  S.chapter_three.plan.steps[0].t -= 4;
  assert.equal(PolishSecurity.crisisStepShown(Q, 'economic_democracy'), true);
  // The worker-peasant agreement without a peasant party in the cabinet works at half strength (1B).
  S.chapter_three.plan = {id: 'alliance', t: Q.time, steps: []};
  PolishSecurity.crisisStepView(Q, 'land_program');
  assert.match(Q.pl_c3s_line, /^Cost: 2 budget units and the month's decision\. .*Wyzwolenie \(\+5\)/);
  S.cabinet.partner_ids = ['pps'];
  PolishSecurity.crisisStepView(Q, 'land_program');
  assert.match(Q.pl_c3s_line, /^Cost: 1 budget unit and the month's decision\. .*Without a peasant party in the cabinet the step gives only half of its effects\.$/);
  // Outside chapter III and without a plan no step is offered.
  S.chapter_three.plan = null;
  assert.equal(PolishSecurity.crisisStepShown(Q, 'land_program'), false);
});

test('1.98 the crisis of the members and the unions, and their cards in the user\'s words', () => {
  const engine = january1931();
  const Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1931, 2));
  // The membership target falls by 3 for each point of unemployment above 12%, by 45 at most.
  S.economy.unemployment = 12;
  const calm = PolishParty.memberTarget(Q);
  S.economy.unemployment = 20;
  assert.ok(Math.abs(calm - PolishParty.memberTarget(Q) - 24) < 1e-9 || PolishParty.memberTarget(Q) === 50);
  S.economy.unemployment = 40;
  assert.ok(Math.abs(calm - PolishParty.memberTarget(Q) - 45) < 1e-9 || PolishParty.memberTarget(Q) === 50);
  // Above 15% each branch loses 2% of its reach a month; under the camp the pro-government unions take another 1% in industry and on the railways.
  S.economy.unemployment = 20;
  for (const b of ['industry', 'rail', 'farm_labour']) S.unions[b].reach = 80;
  PolishSecurity.chapterThreeInputs(Q, Q.time, inputs());
  assert.equal(PolishSecurity.chapterThreeRegime(S), 'camp');
  // Z — 1.98 (2d): the stronger our trade unionists, the less the pro-government unions take (at a strength of 25 nothing).
  const unionists = S.actors.pps.factions.zwiazkowcy.strength;
  assert.ok(Math.abs(S.unions.industry.reach - 80 * (1 - 0.02 - 0.01 * (1 - Math.min(1, unionists / 25)))) < 1e-9);
  assert.ok(Math.abs(S.unions.farm_labour.reach - 80 * 0.98) < 1e-9);
  // „Tracimy członków” after a fall of 10.
  assert.equal(PolishSecurity.membersCardAvailable(Q), false);
  S.party_orgs.apparatus.member_index = S.chapter_three.members.ref - 10;
  PolishSecurity.chapterThreeInputs(Q, Q.time, inputs());
  assert.equal(PolishSecurity.membersCardAvailable(Q), true);
  engine.goToScene('polish_party_crisis_members');
  assert.match(page(engine), /The unemployed stop paying their dues and leave the party\. Fewer members mean smaller collections and a weaker party on the ground\./);
  assert.deepEqual(ids(engine), ['polish_party_crisis_members.harder', 'polish_party_crisis_members.nothing', 'easy_discard']);
  const centrum = S.actors.pps.factions.centrum.dissent;
  choose(engine, 'polish_party_crisis_members.harder');
  assert.equal(S.chapter_three.members.harder_until, Q.time + 12);
  assert.ok(Math.abs(S.actors.pps.factions.centrum.dissent - centrum - 5) < 1e-9);
  assert.equal(PolishSecurity.membersCardAvailable(Q), false);
  assert.equal(S.chapter_three.members.shown, 1);
  // „Związki słabną” after a fall of 10 in a branch.
  engine.goToScene('main');
  S.chapter_three.unions.open = null;
  for (const b of ['industry', 'rail', 'farm_labour']) S.chapter_three.unions.ref[b] = S.unions[b].reach;
  S.unions.rail.reach = S.chapter_three.unions.ref.rail - 12;
  PolishSecurity.chapterThreeInputs(Q, Q.time, inputs());
  assert.equal(S.chapter_three.unions.open, 'rail');
  engine.goToScene('polish_party_crisis_unions');
  assert.match(page(engine), /The reach of the unions on the railways has clearly fallen since 1930\./);
  assert.deepEqual(ids(engine), ['polish_party_crisis_unions.nothing', 'polish_party_crisis_unions.sharing', 'easy_discard']);
  assert.equal(choice(engine, 'polish_party_crisis_unions.sharing').canChoose, false, 'the decision of the month is used');
  const month = Q.time;
  playUntil(engine, q => q.time > month);
  assert.equal(S.chapter_three.unions.open, 'rail');
  engine.goToScene('polish_party_crisis_unions');
  const wage = S.economy.real_wage, lewica = S.actors.pps.factions.lewica.dissent;
  choose(engine, 'polish_party_crisis_unions.sharing');
  assert.ok(Math.abs(S.economy.real_wage - (wage - 4)) < 1e-9);
  assert.ok(Math.abs(S.actors.pps.factions.lewica.dissent - lewica - 5) < 1e-9);
  assert.equal(PolishSecurity.chapterThreeInputs(Q, Q.time, inputs()).works_units >= 4, true, 'the factory owners keep more people');
  assert.equal(PolishSecurity.unionsCardAvailable(Q), false);
});

test('1.98 the Polish texts of the three cards', () => {
  const engine = january1931('pl');
  const Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1931, 4));
  engine.goToScene('polish_party_crisis_plan');
  assert.match(page(engine), /Odpowiedź na kryzys/);
  assert.match(page(engine), /Bezrobocie wynosi już \d+%, a fabryki wciąż zwalniają ludzi\. Partia musi przyjąć plan na kryzys i nie zmieni go aż do końca rozdziału\./);
  assert.deepEqual((engine.getCurrentChoices() || []).slice(0, 4).map(c => flat(c.title)),
    ['Oszczędzamy i przeczekujemy kryzys', 'Praca dla bezrobotnych', 'Układ robotniczo-chłopski', 'Gospodarka planowa']);
  assert.match(flat(choice(engine, 'polish_party_crisis_plan.work').subtitle), /^Koszt: decyzja miesiąca\. Państwo prowadzi roboty publiczne na kredyt, a zamknięte fabryki przejmują ich załogi jako spółdzielnie\./);
  S.chapter_three.members.open = true;
  engine.goToScene('polish_party_crisis_members');
  assert.match(page(engine), /Tracimy członków/);
  assert.equal(flat(choice(engine, 'polish_party_crisis_members.harder').title), 'Zaostrzamy kurs');
  assert.equal(flat(choice(engine, 'polish_party_crisis_members.harder').subtitle), 'Koszt: decyzja miesiąca. Ostrzej krytykujemy rząd i kapitalistów, więc bezrobotni bardziej nam ufają (+2) i rzadziej przechodzą ' +
    'do komunistów. Rośnie radykalizm partii, a niezadowolenie Centrum PPS wzrasta (+5).');
  S.chapter_three.unions.open = 'industry';
  engine.goToScene('polish_party_crisis_unions');
  assert.match(page(engine), /Zasięg związków w przemyśle wyraźnie spadł od 1930 roku\./);
  assert.deepEqual((engine.getCurrentChoices() || []).slice(0, 2).map(c => flat(c.title)), ['Nie robimy nic', 'Dzielimy się pracą']);
  assert.equal(flat(choice(engine, 'polish_party_crisis_unions.sharing').subtitle), 'Koszt: decyzja miesiąca. Związki zgadzają się na krótszy tydzień pracy. Fabrykanci mogą utrzymać więcej ludzi, ale płace robotników ' +
    'spadają, a niezadowolenie Lewicy PPS wzrasta (+5).');
});

test('1.98 the trade unionists: a fourth faction of chapter III, its leaders, its split with a union, and the Left growing in the crisis', () => {
  const engine = january1931('en');
  const Q = engine.state.qualities, S = Q.S, f = S.actors.pps.factions;
  // The unions of January 1931 are strong, so the faction formed on entering the chapter with 12 of strength.
  assert.ok(f.zwiazkowcy && Math.abs(f.zwiazkowcy.strength - 12) < 1, 'the trade unionists exist with about 12 of strength');
  assert.equal(Q.zwiazkowcy_present, 1);
  assert.ok(Q.factions.indexOf('zwiazkowcy') >= 0);
  const total = Object.keys(f).reduce((n, id) => n + f[id].strength, 0);
  assert.ok(Math.abs(total - 100) < 1e-6, 'the four strengths add up to 100');
  const club = S.parliament.clubs.find(c => c.id === 'pps');
  assert.equal(Object.keys(club.faction_seats).reduce((n, id) => n + club.faction_seats[id], 0), club.seats, 'the seats of the club are all assigned');
  // Creation by hand: the Centre gives 8, the Left and the Piłsudczycy 2 each (at most half of a faction).
  delete f.zwiazkowcy;
  delete club.faction_seats.zwiazkowcy;
  const centrum = f.centrum.strength, lewica = f.lewica.strength, pils = f.pilsudczycy.strength;
  const before = centrum + lewica + pils;
  for (const b of ['industry', 'rail', 'farm_labour']) S.unions[b].reach = 50;
  assert.equal(PolishParty.unionistsDue(S), false, 'one strong branch is not enough');
  S.unions.industry.reach = 60; S.unions.rail.reach = 61;
  assert.equal(PolishParty.unionistsDue(S), true);
  PolishParty.createUnionists(Q);
  const taken = 8 + 2 + Math.min(2, pils / 2);
  assert.ok(Math.abs(f.zwiazkowcy.strength - 100 * taken / before) < 1e-6);
  assert.ok(Math.abs(f.centrum.strength - 100 * (centrum - 8) / before) < 1e-6);
  assert.equal(f.zwiazkowcy.dissent, 10);
  assert.ok(Math.abs(S.actors.communist_cooperation.pps_internal_acceptance.zwiazkowcy - S.actors.communist_cooperation.pps_internal_acceptance.centrum) < 1e-9);
  // The Party tab shows the fourth current.
  engine.goToScene('status');
  assert.match(page(engine), /Związkowcy<\/span><\/strong> — strength: /);
  // The Central Executive Committee offers the candidate of the trade unionists; the first is Zygmunt Żuławski.
  Q.month_actions = 0;
  S.cooldowns['party.ckw'] = 0;
  engine.goToScene('polish_party_advisers');
  assert.ok(ids(engine).indexOf('polish_party_advisers.zwiazkowcy') >= 0);
  choose(engine, 'polish_party_advisers.zwiazkowcy');
  assert.match(page(engine), /Trade unionists: Zygmunt Żuławski/);
  // The unity card speaks of the trade unionists when they are discontented.
  f.zwiazkowcy.dissent = 40;
  PolishParty.unityView(Q);
  assert.equal(Q.pl_unity_persuade_zwiazkowcy_show, 1);
  assert.match(Q.pl_unity_intro, /^Among the trade unionists discontent is growing\./);
  // A split founds the Polish Labour Party, which takes half of the reach of PPS in the strongest branch.
  for (const b of ['industry', 'rail', 'farm_labour']) S.unions[b].reach = 70;
  S.unions.rail.reach = 90;
  const manifest = PolishParty.factionSplit(Q, 'zwiazkowcy', 'split', null, null);
  assert.equal(manifest.branch, 'rail');
  assert.equal(S.unions.rail.reach, 45);
  assert.equal(S.unions.industry.reach, 70);
  assert.equal(PolishParty.splinterPartyName('zwiazkowcy'), 'the Polish Labour Party');
  assert.match(PolishParty.splitText(Q, 'zwiazkowcy', manifest, false), /founds a new party, the Polish Labour Party.*They take part of the union on the railways with them: the reach of PPS there falls by half\.$/);
  // The Left grows in the crisis: above 20% of unemployment +0.25 of strength a month before the normalization, twice as fast under the alliance.
  const t = Q.time;
  S.economy.unemployment = 25;
  const raw = f.lewica.strength;
  PolishSecurity.chapterThreeInputs(Q, t, inputs());
  const grow = f.lewica.strength - raw;
  assert.ok(grow > 0.15 && grow < 0.25, 'the Left grows by about 0.22 after the normalization: ' + grow);
  S.chapter_three.plan = {id: 'alliance', t: t, steps: []};
  const raw2 = f.lewica.strength;
  PolishSecurity.chapterThreeInputs(Q, t, inputs());
  assert.ok(f.lewica.strength - raw2 > 1.8 * grow, 'twice as fast under the worker-peasant agreement');
  S.economy.unemployment = 18;
  const raw3 = f.lewica.strength;
  PolishSecurity.chapterThreeInputs(Q, t, inputs());
  assert.ok(Math.abs(f.lewica.strength - raw3) < 1e-9, 'no growth at 20% or less');
});

test('1.98 the trade unionists in Polish: the Party tab, the Committee and the split', () => {
  const engine = january1931('pl');
  const Q = engine.state.qualities, S = Q.S;
  engine.goToScene('status');
  assert.match(page(engine), /Związkowcy<\/span><\/strong> — siła: /);
  for (const b of ['industry', 'rail', 'farm_labour']) S.unions[b].reach = 70;
  const manifest = PolishParty.factionSplit(Q, 'zwiazkowcy', 'split', null, null);
  assert.match(PolishParty.splitText(Q, 'zwiazkowcy', manifest, false),
    /^Część związkowców odchodzi z PPS i zakłada nową partię: Polska Partia Pracy; do jej klubu przechodzi .*\. Zabierają ze sobą część związku w przemyśle: zasięg PPS spada tam o połowę\.$/);
});
