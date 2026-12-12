'use strict';

// Z — 1.84 (the user's decisions 1A and 2A of 12 XII 2026): on the card „Linia wobec Kościoła” the truce changes no relation (the Left of
// PPS +4, breaking it −10), and the new line „Wiara i sprawiedliwość społeczna idą razem” seeks the support of the Church and softens some of
// our demands: the Church +15, the Christian Democrats +8, the Left of PPS +10, the peasants +2, the intelligentsia −2; it silences the
// pulpit and the pastoral letters as the truce does, and breaking it costs the Church −20.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));

// A game in January 1923 after the first election, PPS in opposition.
function january1923(lang) {
  const engine = dendry.startGame(1922, lang);
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1923, 1); Q.year = 1923; Q.month = 1;
  Q.S.turn.pending = null; Q.month_actions = 0;
  return { engine, Q, S: Q.S };
}
const lew = S => S.actors.pps.factions.lewica.dissent;
const trust = (S, cls) => { const cells = S.society.cells.filter(c => c.class_id === cls); return cells.reduce((n, c) => n + c.trust_pps, 0) / cells.length; };
const catholic = c => c.identity_id === 'polish' && (c.class_id === 'rural' || c.class_id === 'old_middle');
const ppsAmong = (S, filter) => {
  const cells = S.society.cells.filter(filter), mass = cells.reduce((n, c) => n + c.mass, 0);
  return cells.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / mass;
};

test('1.84: the card offers „Wiara i sprawiedliwość społeczna idą razem” first, saying that we seek the support of the Church and soften some demands', () => {
  try {
    const { engine } = january1923('pl');
    engine.goToScene('polish_party_church_line');
    const choices = (engine.getCurrentChoices() || []).map(c => ({ title: flat(c.title), subtitle: flat(c.subtitle) }));
    assert.equal(choices[0].title, 'Wiara i sprawiedliwość społeczna idą razem');
    const sub = choices[0].subtitle;
    assert.match(sub, /^Koszt: 0 jednostek środków\. PPS zabiega o poparcie Kościoła: głosi, że wiara i sprawiedliwość społeczna idą razem, i dlatego łagodzi niektóre swoje postulaty/);
    assert.match(sub, /Stosunki z Kościołem \(\+15\) i chadecją \(\+8\) się poprawiają, a sprzeciw Lewicy PPS rośnie \(\+10\)\. Chłopi bardziej nam ufają \(\+2\), a inteligencja mniej \(−2\)\./);
    assert.match(sub, /Dopóki trwa porozumienie, ambona nie wzywa przed wyborami, by nie głosować na PPS, a biskupi nie wydają przeciw nam listów pasterskich; zerwie je projekt świeckiej szkoły/);
    assert.match(sub, /a wtedy stosunki z Kościołem się pogorszą \(−20\)\.$/);
  } finally { PolishRules.setLanguage('en'); }
});

test('1.84: the line of faith — the Church +15, the Christian Democrats +8, the Left +10, the peasants trust us more and the intelligentsia less; no pulpit and no letter', () => {
  try {
    const { Q, S } = january1923('pl');
    const pschd = S.actors.relations.pschd, left = lew(S), rural = trust(S, 'rural'), intel = trust(S, 'new_middle'), workers = trust(S, 'workers');
    const text = PolishPolitics.churchLineChoose(Q, 'faith');
    assert.match(text, /^PPS zabiega o poparcie Kościoła: głosi, że wiara i sprawiedliwość społeczna idą razem, i łagodzi niektóre swoje postulaty\. Stosunki z Kościołem \(\+15\) i chadecją \(\+8\) się poprawiają, a Lewica PPS protestuje \(\+10\)\./);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, lew(S)], [45, pschd + 8, left + 10]);
    assert.ok(trust(S, 'rural') > rural, 'the peasants trust us more');
    assert.ok(trust(S, 'new_middle') < intel, 'the intelligentsia trusts us less');
    assert.equal(trust(S, 'workers'), workers, 'workers unchanged');
    assert.deepEqual([Q.month_actions, Q.pl_church_truce, S.actors.church_line.choice], [1, 2, 'faith']);
    assert.equal(PolishGovernment.churchTruce(S), true);
    assert.equal(PolishGovernment.churchFaith(S), true);
    assert.equal(PolishPolitics.churchLineAvailable(Q), false, 'once');
    assert.match(PolishPolitics.churchEffectLine(Q), /^Zabiegamy o poparcie Kościoła: przed wyborami ambona nie wzywa/);
    // Even at 15 the pulpit is quiet before an election and no letter comes.
    const t = Q.time;
    S.actors.relations.church = 15;
    S.parliament.next_election = Object.assign({}, S.parliament.next_election || {}, { time: t + 2 });
    const before = ppsAmong(S, catholic);
    PolishPolitics.settleChurch(Q, t);
    assert.equal(ppsAmong(S, catholic) - before, 0, 'no pulpit');
    Q.time = t + 1;
    assert.equal(PolishPolitics.letterAvailable(Q), false, 'no pastoral letter');
  } finally { PolishRules.setLanguage('en'); }
});

test('1.84: breaking the agreement costs the Church −20, and the cards warn of it', () => {
  try {
    const { engine, Q, S } = january1923('pl');
    PolishPolitics.churchLineChoose(Q, 'faith');
    Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1;
    S.party_orgs.cash = 6;
    // The ministry cards: the second conditional sentence, shown while pl_church_truce is 2.
    const warnings = id => (engine.game.scenes[id].subtitle.content || []).filter(c => c && c.type === 'conditional' && /Kościołem/.test(flat(c.content))).map(c => [c.predicate, flat(c.content)]);
    for (const id of ['polish_gov_family.civil_marriage', 'polish_gov_family.women_rights', 'polish_gov_education.secular']) {
      const texts = warnings(id).map(w => w[1]);
      assert.ok(texts.indexOf('Zerwie to nasz rozejm z Kościołem: stosunki z Kościołem (−10) i chadecją (−5) pogorszą się jeszcze bardziej. ') >= 0, id);
      assert.ok(texts.indexOf('Zerwie to nasze porozumienie z Kościołem: stosunki z Kościołem (−20) i chadecją (−10) pogorszą się jeszcze bardziej. ') >= 0, id);
    }
    // The card of the secular school.
    PolishProjects.lawCardRecord(S, 'secular_school').window_from = Q.time;
    PolishProjects.lawCardRecord(S, 'secular_school').window_until = Q.time + 3;
    PolishProjects.billCardView(Q, 'secular_school');
    assert.match(Q.pl_bill_file_line, /Zerwie to nasze porozumienie z Kościołem: stosunki z Kościołem \(−20\) i chadecją \(−10\) się pogarszają\./);
    const church = S.actors.relations.church;
    const text = PolishProjects.billFile(Q, 'secular_school', 'file');
    assert.match(text, /Zrywamy tym porozumienie z Kościołem: stosunki z Kościołem \(−20\) i chadecją \(−10\) się pogarszają\.$/);
    assert.equal(S.actors.relations.church, church - 6 - 20, 'the filing (−6) and the broken agreement (−20)');
    assert.deepEqual([Q.pl_church_truce, PolishGovernment.churchTruce(S), PolishGovernment.truceWarning(S)], [0, false, '']);
    Q.time += 1;
    assert.match(PolishPolitics.churchNotices(Q), /^Nasze porozumienie z Kościołem jest zerwane: ambona i biskupi mogą znów wystąpić przeciw PPS\./);
  } finally { PolishRules.setLanguage('en'); }
});

test('1.84: the truce in English says that the relations do not change', () => {
  const { Q, S } = january1923('en');
  PolishPolitics.churchLineView(Q);
  assert.match(Q.pl_cl_truce_line, /The relations with the Church and the Christian Democrats do not change, but the dissent of the Left of PPS rises \(\+4\)\./);
  assert.match(Q.pl_cl_faith_line, /^Cost: 0 resources\. PPS seeks the support of the Church/);
  PolishPolitics.churchLineChoose(Q, 'truce');
  assert.deepEqual([S.actors.relations.church, Q.pl_church_truce, PolishGovernment.churchFaith(S)], [30, 1, false]);
  assert.match(PolishGovernment.truceWarning(S), /^ It breaks our truce with the Church: relations with the Church \(−10\)/);
});
