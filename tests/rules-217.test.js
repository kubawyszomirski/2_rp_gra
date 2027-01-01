'use strict';

// Z — 2.17 (stage 9 of chapters III–IV, „Zryw lewicy i chłopów”; the user's decisions of 28 XII 2026): the rising of the left and the
// peasants is the czyn rewolucyjny of chapter III. In chapter IV its card comes only after the wide strikes of the spring of 1936 and after a
// solidarity strike with the peasants broken up by the police (1A, 1C), and PPS may rise alone, as in chapter III (the answer „Jak w
// rozdziale III”); with the alliance with the ludowcy of 2.15 they join by themselves and the czyn has better chances; after a win the ludowcy take Agriculture and
// the communists as the smaller partner Industry and Trade (2A); after a defeat the leaders stay in prison for half a year, two years or, after
// the death sentences of the revolutionary courts, to the end of the chapter, unless an amnesty frees them sooner (3A with the user's note);
// once they are free one new czyn may come in chapter IV (4A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
let saved = null;
const opened = (lang = 'en') => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER4_START;
  }
  const engine = dendry.restoreState(saved, lang), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  return {engine, Q, S: Q.S};
};
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const settle = c => { PolishSecurity.revolutionSettle(c.Q, c.Q.time); nextMonth(c.Q); };
const war = S => S.chapter_three.revolution;
const notices = S => (S.chapter_three.notices || []).map(n => n.text[0]);
const setPeople = (S, v) => { for (const id of ['psl_piast', 'psl_wyzwolenie']) S.actors.relations[id] = v; };
// PPS ready for a czyn in chapter IV (strong Milicja and unions, radicalism), with the ludowcy and the communists as asked.
function strong(c, {people = 75, kpp = 30} = {}) {
  const {Q, S} = c;
  S.militia.stage = 2;
  S.militia.strength = 600;
  S.militia.banned = false;
  S.militia.trained = null;
  for (const id of ['rail', 'industry']) S.unions[id].reach = 75; // Z — 2.44: the unions of the start of chapter IV are weaker
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 50;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = kpp;
  PolishGovernment.syncRelations(Q);
  setPeople(S, people);
  PolishGovernment.writeRelationMirrors(Q);
  S.party_orgs.cash = 6;
  return c;
}
// A strike of ours started in this month, still going on; `spring` marks the strikes of the spring of 1936 ('wide', 'small' or none).
function strike(c, spring) {
  const {Q, S} = c;
  S.strikes.records['strike-217'] = {id: 'strike-217', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5},
    started_at: Q.time, offer: null, repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [],
    steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  if (spring) S.strikes.records['strike-217'].spring_1936 = spring;
  S.unions.rail.strike = 'strike-217';
  return c;
}
const spring = (opts, kind = 'wide', lang = 'en') => {
  const c = strong(opened(lang), opts);
  c.Q.time = T(1936, 3);
  return strike(c, kind);
};
const offerDue = c => { settle(c); return PolishSecurity.revolutionOfferDue(c.Q); };
// The czyn without the communists has broken out (not crushed) in the month after the strike.
function rising(c, choice = 'alone') {
  assert.equal(offerDue(c), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, choice);
  assert.equal(war(c.S).status, 'war');
  settle(c);
  return c;
}
const fightMonths = (c, rolls) => {
  for (const u of rolls) {
    c.S.rng.rolls['civil_war:' + (war(c.S).month + 1)] = u;
    settle(c);
  }
};

test('2.17 (1A) in chapter IV the card comes only after the wide strikes of the spring of 1936, not after the wage strikes or another strike', () => {
  assert.equal(offerDue(spring({}, 'wide')), true, 'after „Prowadzimy strajki i rozszerzamy je na inne branże”');
  assert.equal(offerDue(spring({}, 'small')), false, 'not after the wage demands only');
  assert.equal(offerDue(spring({}, null)), false, 'not after another strike of ours');
  const agreed = spring({}, 'wide');
  Object.assign(agreed.S.strikes.records['strike-217'], {status: 'ended', outcome: 'agreement', ended_at: agreed.Q.time});
  assert.equal(offerDue(agreed), false, 'not after an agreement');
});

test('2.17 (the answer „Jak w rozdziale III”) in chapter IV PPS may rise alone, as in chapter III; the allies only better the chances', () => {
  const alone = spring({people: 30, kpp: 30}, 'wide', 'pl');
  assert.equal(offerDue(alone), true, 'neither the ludowcy nor the communists');
  alone.engine.goToScene('polish_event_revolution');
  assert.deepEqual(['@alone', '@stay'].map(id => option(alone.engine, id).canChoose !== false), [true, true]);
  assert.match(flat(option(alone.engine, '@alone').subtitle), /^Teraz albo nigdy, niech żyje Polska Ludowa! Koszt: 0 jednostek środków\. Walczymy sami, bez komunistów i ludowców\./);
  assert.ok(flat(option(alone.engine, '@stay').subtitle).startsWith('Koszt: 0'));
  const communists = spring({people: 30, kpp: 75}, 'wide', 'pl');
  assert.equal(offerDue(communists), true, 'the communists');
  communists.engine.goToScene('polish_event_revolution');
  assert.deepEqual(['@kpp', '@alone', '@stay'].map(id => option(communists.engine, id).canChoose !== false), [true, true, true]);
  const c = spring({people: 30, kpp: 30});
  offerDue(c);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  c.S.unions.industry.readiness = 30;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  assert.equal(war(c.S).ludowcy, false);
  assert.equal(war(c.S).alliance, false);
  assert.equal(war(c.S).crush_chance.toFixed(4), (1 / 3).toFixed(4), 'alone as in chapter III');
});

test('2.17 (1A, 1C) after the peasant strike the card comes only when the police break up our solidarity strike', () => {
  for (const [roll, due] of [[0.99, true], [0.0, false]]) {
    const c = strong(opened('en'));
    c.Q.time = T(1937, 8);
    c.S.rng.rolls['chapter_four:peasants:strike'] = roll;
    c.engine.goToScene('polish_event_c4_peasants');
    choose(c.engine, '@strike');
    assert.equal(!!c.S.chapter_three.rev_pending, due, due ? 'the strike is broken up' : 'the cabinet gives way');
  }
});

test('2.17 with the alliance with the ludowcy of 2.15 they join by themselves: crushed in a quarter of the draws, a better chance of a good month', () => {
  const d = spring({people: 30});
  d.S.chapter_four.alliance = {kind: 'peasants', t: T(1937, 4), regime: 'camp', people: ['psl_wyzwolenie', 'psl_piast'], centre: [], ended: null};
  assert.equal(offerDue(d), true);
  PolishSecurity.revolutionOfferView(d.Q);
  assert.match(d.Q.pl_rv_alone_line, /keep our alliance and stand by our side, so we have better chances\./);
  d.S.rng.rolls['revolution:crush'] = 0.99;
  d.S.unions.industry.readiness = 30;
  PolishSecurity.revolutionChoose(d.Q, 'alone');
  const W = war(d.S);
  assert.equal(W.ludowcy, true);
  assert.equal(W.alliance, true);
  assert.equal(W.crush_chance, PolishSecurity.CZYN4.crush);
  assert.equal(W.chapter, 4);
  assert.equal(W.n, 1);
  // The bloc of 2.15 falls apart when we take up arms, so its ludowcy do not join by themselves.
  const e = spring({people: 30});
  e.S.chapter_four.alliance = {kind: 'bloc', t: T(1937, 4), regime: 'camp', people: ['psl_wyzwolenie', 'psl_piast'], centre: ['npr', 'pschd'], ended: null};
  assert.equal(offerDue(e), true);
  PolishSecurity.revolutionOfferView(e.Q);
  assert.match(e.Q.pl_rv_alone_line, /Walczymy sami, bez komunistów i ludowców\.|We fight alone, without the communists and the ludowcy\./);
});

test('2.17 (3A) crushed in its first days: the leaders go to prison for half a year, then come out and the Milicja may be built again', () => {
  const c = spring({});
  assert.equal(offerDue(c), true);
  c.S.rng.rolls['revolution:crush'] = 0.0;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  const W = war(c.S), start = c.Q.time;
  assert.equal(W.outcome, 'defeat');
  assert.equal(W.jail, 'crushed');
  assert.equal(W.jailed_until, start + 6);
  assert.match(c.Q.pl_rv_result, /The courts send the leaders of the czyn to prison for half a year, unless an amnesty frees them sooner\./);
  assert.equal(c.S.militia.banned, true);
  for (let i = 0; i < 5; i++) settle(c);
  assert.equal(PolishSecurity.leadersJailed(c.S), true, 'still in prison after five months');
  settle(c);
  assert.equal(PolishSecurity.leadersJailed(c.S), false, 'free after half a year');
  assert.equal(W.released_by, 'term');
  assert.equal(c.S.militia.banned, false);
  assert.ok(notices(c.S).includes('Our leaders leave prison after serving their sentences. PPS can enter a cabinet again, and the Milicja can be built again.'));
});

test('2.17 (3A) a war lost: two years; after the death sentences of the revolutionary courts: to the end of the chapter', () => {
  const c = rising(spring({}));
  fightMonths(c, [0.10, 0.10, 0.10]);
  assert.equal(war(c.S).outcome, 'defeat');
  assert.equal(war(c.S).jail, 'war');
  assert.equal(war(c.S).jailed_until, war(c.S).ended_at + 24);
  assert.match(war(c.S).end_text, /go to prison for two years, unless an amnesty frees them sooner/);
  const d = rising(spring({}, 'wide', 'pl'));
  fightMonths(d, [0.5, 0.5, 0.5]);
  assert.equal(PolishSecurity.warCardDue(d.Q, 'terror'), true);
  PolishSecurity.warCardView(d.Q, 'terror');
  assert.match(d.Q.pl_wc_courts_line, /nasi przywódcy zostaną w więzieniu na długie lata, a z partii odejdzie więcej członków\./);
  PolishSecurity.warCardChoose(d.Q, 'terror', 'courts');
  fightMonths(d, [0.10, 0.10]);
  const W = war(d.S);
  assert.equal(W.outcome, 'defeat');
  assert.equal(W.jail, 'harsh');
  assert.equal(W.jailed_until, null);
  assert.match(W.end_text, /Przywódcy rewolucji trafiają do więzień na długie lata, chyba że obejmie ich amnestia, a sądy skazują wielu z nich na śmierć\./);
  for (let i = 0; i < 30; i++) settle(d);
  assert.equal(PolishSecurity.leadersJailed(d.S), true, 'still in prison thirty months later');
});

test('2.17 (3A) an amnesty frees them sooner: a new cabinet neither of the sanacja nor of the right, or entering the Rząd Obrony Narodowej', () => {
  const c = spring({});
  offerDue(c);
  c.S.rng.rolls['revolution:crush'] = 0.0;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  settle(c);
  assert.equal(PolishSecurity.leadersJailed(c.S), true, 'the next cabinet of the sanacja frees nobody');
  Object.assign(c.S.cabinet, {id: 'centre_t' + c.Q.time, party: 'psl_piast', partner_ids: ['psl_piast', 'npr'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active'});
  settle(c);
  assert.equal(PolishSecurity.leadersJailed(c.S), false);
  assert.equal(war(c.S).released_by, 'amnesty');
  const d = spring({});
  offerDue(d);
  d.S.rng.rolls['revolution:crush'] = 0.0;
  PolishSecurity.revolutionChoose(d.Q, 'alone');
  assert.equal(PolishSecurity.releaseLeaders(d.Q, 'amnesty'), true);
  assert.equal(PolishSecurity.leadersJailed(d.S), false);
  assert.equal(PolishSecurity.releaseLeaders(d.Q, 'amnesty'), false, 'once');
});

test('2.17 (2A) after a win the ludowcy take Agriculture and the communists, as the smaller partner, Industry and Trade', () => {
  const c = rising(spring({people: 75}));
  PolishSecurity.warCardChoose(c.Q, 'vision', 'democracy');
  c.S.rng.rolls['civil_war:1'] = 0.5;
  settle(c);
  assert.equal(PolishSecurity.warCardDue(c.Q, 'kpp_join'), true);
  PolishSecurity.warCardChoose(c.Q, 'kpp_join', 'accept');
  fightMonths(c, [0.0, 0.0, 0.0]);
  const W = war(c.S);
  assert.equal(W.outcome, 'win');
  assert.equal(W.continues, 'democracy');
  const p = c.S.cabinet.portfolios;
  assert.ok(['psl_piast', 'psl_wyzwolenie'].indexOf(p.agriculture) >= 0, 'Agriculture: ' + p.agriculture);
  assert.equal(p.economic, 'kpp');
  assert.equal(p.interior, 'pps');
  assert.equal(p.labor, 'pps');
});

test('2.17 (4A) one new czyn in chapter IV after a czyn of chapter III that did not win, once our leaders are free', () => {
  const c = spring({});
  const r = c.S.chapter_three;
  r.revolution = {status: 'ended', t: T(1934, 3), started_at: T(1934, 3), chapter: 3, outcome: 'defeat', closed: true, crushed: true, cards: {}, talks: [],
    history: [], jail: 'crushed', jailed_until: T(1934, 9), jailed_cabinet: 'old', ended_at: T(1934, 3)};
  assert.equal(PolishSecurity.secondCzyn(c.S), false, 'not while our leaders are in prison');
  r.revolution.released_at = T(1934, 9);
  assert.equal(PolishSecurity.secondCzyn(c.S), true);
  assert.equal(offerDue(c), true);
  c.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(c.Q, 'alone');
  assert.equal(r.revolutions_past.length, 1);
  assert.equal(r.revolutions_past[0].chapter, 3);
  assert.equal(war(c.S).n, 2);
  settle(c);
  assert.equal(c.S.politics.due.polish_event_civil_war, 'czyn2:war:1', 'the cards of the second war have their own keys');
  assert.equal(PolishSecurity.civilWarDue(c.Q), true);
  assert.equal(PolishSecurity.warCardDue(c.Q, 'vision'), true);
  // After a win in chapter III, or after a second czyn, no other.
  fightMonths(c, [0.10, 0.10, 0.10]);
  assert.equal(war(c.S).outcome, 'defeat');
  war(c.S).released_at = c.Q.time;
  assert.equal(PolishSecurity.secondCzyn(c.S), false);
  const d = spring({});
  d.S.chapter_three.revolution = Object.assign({}, r.revolutions_past[0], {outcome: 'win', released_at: null});
  assert.equal(PolishSecurity.secondCzyn(d.S), false);
});

test('2.17 the bloc that falls apart after our czyn says that only the parties of the centre leave when the ludowcy fought beside us', () => {
  const c = spring({people: 75});
  c.S.chapter_four.alliance = {kind: 'bloc', t: T(1936, 1), regime: 'camp', people: ['psl_wyzwolenie', 'psl_piast'], centre: ['npr', 'pschd'], ended: null};
  rising(c);
  PolishSecurity.allianceMonth(c.Q, c.Q.time);
  assert.ok(notices(c.S).includes('The Democratic Bloc falls apart: the parties of the centre will not go together with a party that has taken up arms.'));
});
