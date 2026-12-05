'use strict';

// Z — 1.64 (the user's decisions of 5 XII 2026 on the screenshots of the cards): the card of the defence of the constitution is gone
// (1A); one talk with the clubs of the minorities (2A); no committee of inquiry in chapter I (3B); the farewell to Piłsudski is a
// delegation to Sulejówek for 1 resource (4A); the card of the unrest in the army comes from XI 1925, without the march on Warsaw, with
// the criticism of Piłsudski and without the declaration with the minorities (7a–7d); the demand on the card Unity and Leadership in
// plain words (8A).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle), ok: c.canChoose !== false}));
function free(Q) {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
}
function settle(Q) {
  const t = Q.time;
  free(Q);
  Q.time = t + 1; Q.year = PolishRules.yearOf(Q.time); Q.month = PolishRules.monthOf(Q.time);
  PolishUnions.beginMonth(Q, { t });
  PolishProjects.settleMonth(Q, { t });
  PolishParty.settleMonth(Q, { t });
  PolishUnions.endMonth(Q, { t });
  PolishGovernment.settleAgreements(Q);
  PolishPolitics.settleMonth(Q, { t });
  PolishSecurity.settleMonth(Q, { t });
  return t;
}
function at(Q, year, month) {
  Q.time = PolishRules.timeOf(year, month); Q.year = year; Q.month = month;
  Q.S.turn.last_settled_time = Q.time - 1;
}
function departure(lang = 'en') {
  const engine = dendry.startGame(1922, lang);
  const Q = engine.state.qualities, S = Q.S;
  for (const key of Object.keys(S.scenario.inputs)) S.scenario.inputs[key] = false;
  S.economy.budget = 10;
  S.scenario.inputs.military_case = true;
  at(Q, 1923, 6);
  settle(Q);
  settle(Q);
  assert.equal(PolishPolitics.departureDue(Q), true);
  return engine;
}

test('1.64 (4A): Piłsudski odchodzi — delegacja PPS do Sulejówka za 1 jednostkę środków zamiast ogólnego pożegnania', () => {
  const engine = departure('pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    engine.goToScene('polish_event_pils_departure');
    const options = choices(engine);
    assert.deepEqual(options.map(c => c.title), ['Wyślij delegację PPS do Sulejówka', 'Nie zabieraj głosu']);
    assert.equal(options[0].subtitle, 'Koszt: 1 jednostka środków. Piłsudczycy w PPS są zadowoleni, a Piłsudski staje się nam bliższy, ale Centrum widzi w tym hołd dla przeciwnika Sejmu.');
    const f = S.actors.pps.factions;
    f.pilsudczycy.dissent = 20; f.centrum.dissent = 20;
    S.party_orgs.cash = 2.5;
    const rel = S.actors.relations.pilsudski;
    dendry.choose(engine, 'polish_event_pils_departure.delegation');
    assert.deepEqual([S.party_orgs.cash, S.actors.relations.pilsudski, f.pilsudczycy.dissent, f.centrum.dissent], [1.5, Math.min(100, rel + 5), 15, 23]);
    assert.deepEqual(S.politics.pils_departure, { t: Q.time, choice: 'delegation' });
    assert.match(flat(engine.ui.paragraphs), /Delegacja PPS jedzie do Sulejówka pożegnać Marszałka\./);
  } finally {
    PolishRules.setLanguage('en');
  }
  // Without the money the delegation is greyed with the reason.
  const poor = departure();
  poor.state.qualities.S.party_orgs.cash = 0.5;
  poor.goToScene('polish_event_pils_departure');
  const delegation = choices(poor).find(c => c.id === 'polish_event_pils_departure.delegation');
  assert.equal(delegation.ok, false);
  assert.equal(PolishPolitics.departureStatus(poor.state.qualities, 'delegation').reason, 'Needs 1 resource.');
});

test('1.64 (2A): jedna rozmowa z klubami mniejszości poprawia stosunki z reprezentacją żydowską i z pozostałymi mniejszościami', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  try {
    engine.goToScene('inter_party_relationships');
    const ids = choices(engine).map(c => c.id);
    assert.ok(ids.includes('inter_party_relationships.minorities'));
    assert.ok(!ids.includes('inter_party_relationships.jewish_rep') && !ids.includes('inter_party_relationships.other_minorities_rep'), 'no separate talks');
    const option = choices(engine).find(c => c.id === 'inter_party_relationships.minorities');
    assert.equal(option.title, 'Rozmowy z klubami mniejszości narodowych');
    assert.match(option.subtitle, /^Koszt: 0 jednostek środków\. Nasze stosunki z reprezentacją żydowską: \S+, z pozostałymi mniejszościami: \S+; rozmowy poprawią jedne i drugie\.$/);
    const before = [S.actors.relations.jewish_rep, S.actors.relations.other_minorities_rep];
    PolishGovernment.minorityTalk(Q);
    assert.deepEqual([S.actors.relations.jewish_rep, S.actors.relations.other_minorities_rep], before.map(v => v + (v >= 70 ? 2 : 4)));
    assert.equal(S.cooldowns['outreach.minorities'], Q.time + 3);
    free(Q);
    assert.match(PolishGovernment.minorityTalkStatus(Q).reason, /^Niedawna rozmowa: następna za 3 miesiące\.$/);
  } finally {
    PolishRules.setLanguage('en');
  }
});

test('1.64 (1A, 3B): karta „Obrona konstytucji” nie wchodzi do talii, a komisji śledczej nie ma w rozdziale I', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishParty.defenceAvailable(Q), false);
  engine.goToScene('main');
  assert.ok(!(engine.state.currentHands.main || []).some(card => card.id === 'polish_party_constitution_defence'), 'not in the hand');
  // The committee of inquiry: parliamentarism and opposition are not enough in chapter I.
  PolishRules.profileState(S).seeds.parliamentarism = 20;
  PolishRules.profileState(S).adopted.push({ id: 'parliamentarism', t: Q.time });
  S.cabinet.supporter_ids = ['psl_piast'];
  assert.equal(PolishGovernment.ppsStance(S), 'opposition');
  assert.equal(PolishPolitics.inquiryOpen(Q), false);
  S.chapter.number = 2;
  assert.equal(PolishPolitics.inquiryOpen(Q), true, 'in chapter II as before');
});

test('1.64 (7a–7d): „Niepokój w wojsku” od XI 1925, bez marszu na Warszawę, ze „Skrytykuj Piłsudskiego” i bez oświadczenia z mniejszościami', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, SEC = PolishSecurity;
  try {
    // An army agitated in 1924 brings no card; the card comes in XI 1925 if the army is still agitated.
    at(Q, 1924, 6);
    S.coup.pressure = 45;
    SEC.settleArmyMood(Q, Q.time - 1);
    assert.equal(SEC.armyMoodDue(Q), false);
    at(Q, 1925, 10);
    SEC.settleArmyMood(Q, Q.time - 1);
    assert.equal(SEC.armyMoodDue(Q), false, 'not in X 1925');
    at(Q, 1925, 11);
    SEC.settleArmyMood(Q, Q.time - 1);
    assert.equal(SEC.armyMoodDue(Q), true, 'in XI 1925');
    // With the pair of parliamentarism and multinationality the declaration is still not offered.
    for (const id of ['parliamentarism', 'federalism']) {
      PolishRules.profileState(S).seeds[id] = 20;
      PolishRules.profileState(S).adopted.push({ id, t: Q.time });
    }
    assert.equal(PolishRules.pairActive(S, 'parliamentarism', 'federalism'), true);
    engine.goToScene('polish_event_army_mood');
    const options = choices(engine);
    assert.ok(!options.some(c => c.id === 'polish_event_army_mood.declaration'), 'no declaration with the minorities');
    assert.deepEqual(options.find(c => c.id === 'polish_event_army_mood.call_to_order').title, 'Skrytykuj Piłsudskiego');
    assert.doesNotMatch(flat(engine.ui.paragraphs), /marsz\w* na Warszaw/);
  } finally {
    PolishRules.setLanguage('en');
  }
});
