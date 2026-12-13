'use strict';

// Z — 1.88 (the user's note and decisions 1B and 2A of 13 XII 2026): the arrests after the dissolution come also while PPS sits in the cabinet
// of the camp or backs it from outside; PPS loses nothing, and on the card „Aresztowania” stays silent or protests and leaves the cabinet
// (withdraws its support), after which the camp arrests none of its people. The helpers are those of rules-187.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const { choose } = dendry;
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const T = (y, m) => PolishRules.timeOf(y, m);
const adopt = (Q, ...ids) => { for (const id of ids) { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); } };
const chapterTwo = lang => {
  const snapshot = JSON.parse(read('out/html/chapter2_start.js').replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, ''));
  return dendry.restoreState(snapshot, lang);
};
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
// Chapter II on the path S, as in rules-chapter2s152: the answers are chosen by the ends of their ids.
function pick(engine, prefer) {
  const open = (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id || '', ok: c.canChoose !== false })).filter(c => c.ok);
  const c = prefer.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
  engine.choose(c.i);
  return c.id;
}
function enterS(engine, prefer) {
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) pick(engine, prefer);
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
function playUntil(engine, prefer, until) {
  const Q = engine.state.qualities, H = require('./helpers/strategies');
  quiet(() => {
    for (let steps = 0; steps < 6000 && !until(Q); steps++) {
      if (engine.state.sceneId === 'main') assert.ok(H.runPath(engine, H.P.organize('industry')));
      else pick(engine, prefer);
    }
  });
  assert.ok(until(Q), 'the condition was reached');
}
const OPPOSITION = ['opposition', 'condemn', 'defend', 'refuse', 'against', 'keep_opposition'];
// Chapter II on the path S in opposition, played to August 1930 and then dissolved in September (as in rules-chapter2s153).
function autumn1930(lang) {
  const engine = chapterTwo(lang);
  enterS(engine, OPPOSITION);
  playUntil(engine, OPPOSITION, q => q.time >= T(1930, 8) && engine.state.sceneId === 'main');
  const Q = engine.state.qualities;
  Q.S.cabinet.pps_mode = 'opposition';
  Q.time = T(1930, 9);
  PolishSecurity.dissolveSejm(Q, T(1930, 9));
  return engine;
}


// PPS in the cabinet of the camp (with the labour portfolio) or behind it, in September 1930 after the dissolution.
function cabinet1930(lang, mode) {
  const engine = autumn1930(lang), S = engine.state.qualities.S;
  S.cabinet.pps_mode = mode;
  S.cabinet.partner_ids = mode === 'member' ? ['pps'] : [];
  S.cabinet.supporter_ids = mode === 'external_support' ? ['pps'] : [];
  if (mode === 'member') S.cabinet.portfolios.labor = 'pps';
  Object.assign(S.actors.relations, { pilsudski: 60, psl_wyzwolenie: 50, psl_piast: 50 });
  return engine;
}
const dissent = (S, f) => S.actors.pps.factions[f].dissent;

test('1.88 (1B): the arrests come also against the opposition while PPS sits in the cabinet; PPS loses nothing and meets its own card', () => pl(() => {
  const engine = cabinet1930('pl', 'member'), Q = engine.state.qualities, S = Q.S;
  const before = { cash: S.party_orgs.cash, members: S.party_orgs.apparatus.member_index, militia: S.militia ? S.militia.strength : 0 };
  const arrests = PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.deepEqual([arrests.happened, arrests.pps_mode], [true, 'member']);
  assert.deepEqual([S.party_orgs.cash, S.party_orgs.apparatus.member_index, S.militia ? S.militia.strength : 0], [before.cash, before.members, before.militia]);
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'arrests'), 'still a precedent against democracy');
  assert.equal(PolishSecurity.brestDue(Q), false, 'not the card of a PPS in opposition');
  assert.equal(PolishSecurity.brestCabinetDue(Q), true);
  engine.goToScene('polish_event_brest_cabinet');
  assert.match(page(engine), /W ciągu jednej nocy policja aresztowała (kilku )?przywódców opozycji, wśród nich Wincentego Witosa, i wywiozła ich do twierdzy w Brześciu\. PPS ma ministrów w tym rządzie i musi zdecydować, czy to przemilczeć, czy zaprotestować i odejść z rządu\./);
  const list = choices(engine);
  assert.deepEqual(list.map(c => [c.id.split('.').pop(), c.title]), [['silent', 'Przemilcz aresztowania'], ['protest', 'Zaprotestuj i wyjdź z rządu']]);
  assert.ok(list.every(c => /^Koszt: 0 jednostek środków\./.test(c.subtitle)));
  assert.match(list[0].subtitle, /PPS zachowuje resorty i stosunki z Piłsudskim/);
  // Silence: PPS keeps its place; the Left is indignant; the peasant parties are hurt.
  const f = { lewica: dissent(S, 'lewica'), centrum: dissent(S, 'centrum'), pilsudczycy: dissent(S, 'pilsudczycy') };
  const actions = Q.month_actions;
  choose(engine, 'polish_event_brest_cabinet.silent');
  assert.equal(Q.month_actions, actions, 'an event, not the decision of the month');
  assert.equal(S.cabinet.pps_mode, 'member');
  assert.equal(S.cabinet.portfolios.labor, 'pps');
  assert.deepEqual([S.actors.relations.pilsudski, S.actors.relations.psl_wyzwolenie, S.actors.relations.psl_piast], [60, 45, 45]);
  assert.ok(dissent(S, 'lewica') > f.lewica && dissent(S, 'centrum') > f.centrum && dissent(S, 'pilsudczycy') <= f.pilsudczycy);
  assert.match(page(engine), /PPS milczy o aresztowaniach i zostaje w rządzie\./);
  assert.equal(PolishSecurity.brestCabinetDue(Q), false, 'once');
}));

test('1.88 (1B, 2A): protesting, PPS leaves the cabinet for the opposition, and the camp arrests none of its people', () => pl(() => {
  const engine = cabinet1930('pl', 'member'), Q = engine.state.qualities, S = Q.S;
  PolishSecurity.arrestsRoll(Q, T(1930, 9));
  engine.goToScene('polish_event_brest_cabinet');
  const cash = S.party_orgs.cash;
  choose(engine, 'polish_event_brest_cabinet.protest');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.ok(!Object.values(S.cabinet.portfolios).includes('pps'), 'our ministers leave');
  assert.deepEqual([S.actors.relations.pilsudski, S.actors.relations.psl_wyzwolenie, S.actors.relations.psl_piast], [54, 55, 53]);
  assert.match(page(engine), /PPS protestuje przeciw aresztowaniom, a jej ministrowie odchodzą z rządu; partia przechodzi do opozycji\./);
  // 2A: no second wave against PPS, and no card of the arrests of a PPS in opposition.
  assert.equal(PolishSecurity.arrestsRoll(Q, T(1930, 10)), null);
  assert.equal(PolishSecurity.brestDue(Q), false);
  assert.equal(S.party_orgs.cash, cash);
}));

test('1.88 (1B): a PPS that backs the cabinet from outside may protest and withdraw its support', () => pl(() => {
  const engine = cabinet1930('pl', 'external_support'), Q = engine.state.qualities, S = Q.S;
  PolishSecurity.arrestsRoll(Q, T(1930, 9));
  engine.goToScene('polish_event_brest_cabinet');
  assert.match(page(engine), /PPS popiera ten rząd z zewnątrz i musi zdecydować, czy to przemilczeć, czy zaprotestować i wycofać poparcie\./);
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.title), ['Przemilcz aresztowania', 'Zaprotestuj i wycofaj poparcie']);
  assert.match(list[0].subtitle, /PPS zachowuje swoje miejsce przy rządzie i stosunki z Piłsudskim/);
  choose(engine, 'polish_event_brest_cabinet.protest');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.match(page(engine), /PPS protestuje przeciw aresztowaniom i wycofuje poparcie dla rządu; partia przechodzi do opozycji\./);
}));

test('1.88: a PPS in opposition still meets the card of its own arrests; the arrests come before the list of the election', () => {
  const engine = autumn1930('en'), Q = engine.state.qualities, S = Q.S;
  delete S.chapter_two.centrolew;
  PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.equal(PolishSecurity.brestDue(Q), true);
  assert.equal(PolishSecurity.brestCabinetDue(Q), false);
  // Both events have the category 4, and the queue orders them by id within a category.
  const defs = PolishRules.EVENT_DEFINITIONS;
  assert.equal(defs.polish_event_brest_cabinet.category, defs.polish_list_agreement.category);
  assert.ok('polish_event_brest_cabinet' < 'polish_list_agreement');
});
