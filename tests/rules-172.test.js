'use strict';

// Z — 1.72 (the user's decision of 10 XII 2026): the issue campaign „W obronie Republiki” counts as a campaign in defence of democracy
// for the broken word of the Left (publicPromise), and the note on the cards names the campaign we held.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim()}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

function assassination() {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.time = 12; Q.month = 12;
  S.party_orgs.cash = 5;
  PolishPolitics.securityCrisis(Q, {holder_id: 'gabriel_narutowicz', holder_name: 'Gabriel Narutowicz', date: '1922-12-16', perpetrator: 'Eligiusz Niewiadomski'});
  Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1922-12-16'};
  S.rng.rolls['b4:security_crisis:gabriel_narutowicz:clash'] = 0.999; // fixture: no clash
  return engine;
}
const restraint = engine => choices(engine).find(c => c.id === 'polish_event_assassination_response.restraint').subtitle;

test('1.72: kampania „W obronie Republiki” liczy się jak kampania w obronie demokracji, a notatka ją nazywa', () => pl(() => {
  const engine = assassination(), Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishPolitics.publicPromise(S, Q.time), false);
  S.party_orgs.press.campaigns = (S.party_orgs.press.campaigns || []).concat([{t: Q.time - 4, kind: 'issue', topic: 'issue:republic', audience: 'bundle'}]);
  assert.equal(PolishPolitics.publicPromise(S, Q.time), true);
  engine.goToScene('polish_event_assassination_response');
  assert.equal(restraint(engine), 'Koszt: 0 jednostek środków. Zabieramy głos w Zgromadzeniu Narodowym, ale nie wzywamy ludzi na ulice; czekamy na wybór nowego prezydenta. ' +
    'Niedawno prowadziliśmy kampanię „W obronie Republiki”, więc Lewica PPS uznaje naszą powściągliwość za złamane słowo: jej niezadowolenie ' +
    'wzrasta (+3).');
  const before = S.actors.pps.factions.lewica.dissent;
  PolishPolitics.responseChoose(Q, 'restraint');
  assert.match(Q.pl_b4_result, /Lewica partii liczyła na wielką manifestację, więc jej niezadowolenie wzrasta \(\+3\)\.$/);
  assert.ok(S.actors.pps.factions.lewica.dissent > before, 'the Left minds after the campaign „W obronie Republiki”');
}));

test('1.72: notatka nazywa ostatnią kampanię; inne kampanie tematyczne i kampanie starsze niż rok się nie liczą', () => pl(() => {
  const Q = assassination().state.qualities, S = Q.S;
  S.party_orgs.press.campaigns = [{t: Q.time - 2, kind: 'issue', topic: 'issue:prices', audience: 'bundle'}];
  assert.equal(PolishPolitics.publicPromise(S, Q.time), false, 'a campaign against high prices is no promise');
  S.party_orgs.press.campaigns.push({t: Q.time - 12, kind: 'issue', topic: 'issue:republic', audience: 'bundle'});
  assert.equal(PolishPolitics.publicPromise(S, Q.time), false, 'older than a year');
  S.party_orgs.press.campaigns.push({t: Q.time - 6, kind: 'issue', topic: 'issue:republic', audience: 'bundle'}, {t: Q.time - 2, kind: 'press', topic: 'democracy', audience: 'reached'});
  PolishPolitics.responseView(Q);
  assert.match(Q.pl_b4_restraint_note, /prowadziliśmy kampanię w obronie demokracji,/, 'the latest campaign is named');
}));

test('1.72: prawdziwa kampania „W obronie Republiki” z karty kampanii zapisuje temat, który się liczy', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  S.party_orgs.cash = 5;
  if (!PolishParty.issueCampaignStatus(Q, 'republic').available) S.actors.pps.strategy.direction = 'democratic_movement';
  assert.equal(PolishParty.issueCampaignStatus(Q, 'republic').available, true, PolishParty.issueCampaignStatus(Q, 'republic').reason);
  PolishParty.issueCampaign(Q, 'republic');
  assert.equal(S.party_orgs.press.campaigns.at(-1).topic, 'issue:republic');
  assert.equal(PolishPolitics.publicPromise(S, Q.time), true);
}));
