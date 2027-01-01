'use strict';

// Z — 1.83 (the user's decisions of 12 XII 2026): the talks with the bishops left the card „Rozmowy z innymi partiami” (1B); the price of
// good relations with the Church stays as it is (2A); a compromise chosen in the debate on our bill passes with a chance of at most 80% (3B);
// and the card „Linia wobec Kościoła” in the deck „Sprawy partii”, once in chapter I from January 1923: a truce with the Church that
// silences the pulpit and the pastoral letters until PPS breaks it, the secular state on our banners, or the present line.
// Z — 1.84 (decisions 1A and 2A): the truce changes no relation (the Left +4) and breaking it costs −10; the card has the line „Wiara i
// sprawiedliwość społeczna idą razem” first (tests/rules-184.test.js).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const open = (Q, id) => { const r = PolishProjects.lawCardRecord(Q.S, id); r.window_from = Q.time; r.window_until = Q.time + 3; };
const history = (Q, id) => PolishProjects.lawCardRecord(Q.S, id).history.map(h => h.kind + (h.key ? ':' + h.key : ''));

// The cabinet of Witos in November 1925, PPS in opposition: the benefit for the unemployed has no majority, a compromise with Piast has one.
function witos(lang) {
  const engine = dendry.startGame(1922, lang);
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1925, 11); Q.year = 1925; Q.month = 11;
  Object.assign(Q.S.cabinet, { pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'],
    supporter_ids: [], pps_mode: 'opposition', status: 'active', sanacja: false });
  Q.S.party_orgs.cash = 6;
  Q.S.economy.unemployment = 9;
  open(Q, 'unemployment');
  PolishProjects.billFile(Q, 'unemployment', 'file');
  nextMonth(Q);
  return { engine, Q };
}
const rollKey = (Q, deal) => 'initiative:unemployment:t' + PolishProjects.initiativeState(Q.S).pending.filed_at + ':' + deal;

test('1.83 (1B): the card „Rozmowy z innymi partiami” has no talks with the bishops', () => {
  try {
    const engine = dendry.startGame(1922, 'pl');
    engine.goToScene('inter_party_relationships');
    const titles = (engine.getCurrentChoices() || []).map(c => flat(c.title));
    assert.ok(titles.length > 3, titles.join(' | '));
    assert.equal(titles.some(t => /biskup/i.test(t)), false, titles.join(' | '));
    assert.equal(engine.game.scenes['inter_party_relationships.church'], undefined);
  } finally { PolishRules.setLanguage('en'); }
});

test('1.83 (3B): a compromise of the debate is at most 80% sure, and a roll above 80% sinks it', () => {
  // The card says the compromise would probably pass, no longer that it would almost surely pass.
  try {
    const { Q } = witos('pl');
    const view = PolishProjects.initiativeVoteView(Q);
    assert.deepEqual([view.majority, view.deals.map(d => d.key)], [false, ['c0', 'c1']]);
    const c0 = view.deals.find(d => d.key === 'c0');
    assert.match(c0.line, /Gdyby Sejm głosował dziś, ustawa raczej by przeszła\./, c0.line);
    assert.doesNotMatch(c0.line, /niemal na pewno/);
    // The forecast itself is above 80%: Piast votes for the compromise.
    assert.equal(PolishProjects.initiativeCounts(Q, 'unemployment', 1, 'pps', 'c0').club_votes.psl_piast.vote, 'yes');
  } finally { PolishRules.setLanguage('en'); }
  // A roll of 0.85 sinks the compromise.
  let { Q } = witos('en');
  Q.S.rng.rolls[rollKey(Q, 'c0')] = 0.85;
  PolishProjects.initiativeResolve(Q, 'c0');
  assert.deepEqual(history(Q, 'unemployment').slice(0, 3), ['filed', 'compromise:c0', 'rejected']);
  assert.equal(PolishProjects.initiativeState(Q.S).after.passed, false, 'the page „Poza Sejmem” follows the lost vote');
  // A roll of 0.75 carries it.
  ({ Q } = witos('en'));
  Q.S.rng.rolls[rollKey(Q, 'c0')] = 0.75;
  PolishProjects.initiativeResolve(Q, 'c0');
  assert.deepEqual(history(Q, 'unemployment').slice(0, 3), ['filed', 'compromise:c0', 'enacted']);
});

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
const catholic = c => c.identity_id === 'polish' && (c.class_id === 'rural' || c.class_id === 'old_middle');
const ppsAmong = (S, filter) => {
  const cells = S.society.cells.filter(filter), mass = cells.reduce((n, c) => n + c.mass, 0);
  return cells.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / mass;
};

test('1.83: the card „Linia wobec Kościoła” lies once in chapter I from January 1923, with four options (1.84) and the usual „Odłóż na rękę”', () => {
  try {
    const { engine, Q, S } = january1923('pl');
    assert.equal(PolishPolitics.churchLineAvailable(Q), true);
    Q.time = PolishRules.timeOf(1922, 12);
    assert.equal(PolishPolitics.churchLineAvailable(Q), false, 'not in 1922');
    Q.time = PolishRules.timeOf(1923, 1);
    engine.goToScene('polish_party_church_line');
    const choices = (engine.getCurrentChoices() || []).map(c => ({ title: flat(c.title), subtitle: flat(c.subtitle) }));
    // Z — 1.89 (decisions 14A and 15 of 13 XII 2026): no „Nie zmieniamy linii”; the secular state is the present line; each option is one
    // or two sentences, and what breaks the truce is said on the result page.
    assert.deepEqual(choices.map(c => c.title), ['Wiara i sprawiedliwość społeczna idą razem', 'Walczymy z klerykalizmem, nie z religią', 'Państwo świeckie na naszych sztandarach', 'Odłóż na rękę']);
    choices.shift();
    for (const c of choices.slice(0, 2)) assert.match(c.subtitle, /^Koszt: (decyzja miesiąca|0 jednostek środków)\. /, c.title);
    // Z — 1.84 (decision 1A): the truce changes no relation.
    assert.equal(choices[0].subtitle, 'Koszt: decyzja miesiąca. PPS ogłasza, że walczy z klerykalizmem, nie z wiarą, i odkłada rozdział Kościoła od państwa i świecką ' +
      'szkołę: stosunki z Kościołem się nie zmieniają, a niezadowolenie Lewicy PPS wzrasta (+4). Dopóki nie poprzemy świeckiej ustawy, ' +
      'księża nie wzywają z ambon do głosowania przeciw nam.');
    assert.equal(choices[1].subtitle, 'Koszt: 0 jednostek środków. <strong>To nasza obecna linia:</strong> rozdział Kościoła od państwa i świecka szkoła zostają naszymi ' +
      'hasłami. To nie zajmuje decyzji miesiąca i niczego nie zmienia, a do tej sprawy już nie wrócimy.');
    assert.equal(S.actors.church_line, undefined);
  } finally { PolishRules.setLanguage('en'); }
});

test('1.83: the truce — no relation changes and the Left of PPS +4 (1.84), the month’s decision; no pulpit and no pastoral letter while it lasts', () => {
  try {
    const { Q, S } = january1923('pl');
    const pschd = S.actors.relations.pschd, left = lew(S);
    const text = PolishPolitics.churchLineChoose(Q, 'truce');
    assert.match(text, /^PPS ogłasza, że religia jest sprawą sumienia każdego człowieka/);
    assert.match(text, /Stosunki z Kościołem i chadecją się nie zmieniają, a niezadowolenie Lewicy PPS wzrasta \(\+4\)\./);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, lew(S)], [30, pschd, left + 4]);
    assert.equal(Q.month_actions, 1, 'the decision of the month');
    assert.equal(Q.pl_church_truce, 1);
    assert.equal(PolishPolitics.churchLineAvailable(Q), false, 'once');
    assert.match(PolishPolitics.churchEffectLine(Q), /^Mamy rozejm z Kościołem: przed wyborami księża nie wzywają z ambon/);
    // Even at 15 the pulpit is quiet before an election and no letter comes.
    const t = Q.time;
    S.actors.relations.church = 15;
    S.parliament.next_election = Object.assign({}, S.parliament.next_election || {}, { time: t + 2 });
    const before = ppsAmong(S, catholic);
    PolishPolitics.settleChurch(Q, t);
    assert.equal(ppsAmong(S, catholic) - before, 0, 'no pulpit');
    Q.time = t + 1;
    assert.equal(PolishPolitics.letterAvailable(Q), false, 'no pastoral letter');
    assert.equal(PolishPolitics.churchNotices(Q), '');
  } finally { PolishRules.setLanguage('en'); }
});

test('1.83: the truce breaks when PPS files the bill of the secular school, and the cards warn before', () => {
  try {
    const { Q, S } = january1923('pl');
    PolishPolitics.churchLineChoose(Q, 'truce');
    Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1;
    S.party_orgs.cash = 6;
    // The warnings: the card of the matter, its campaign, the debate on the constitution and the ministry cards.
    open(Q, 'secular_school');
    PolishProjects.billCardView(Q, 'secular_school');
    assert.match(Q.pl_bill_file_line, /Zerwie to nasz rozejm z Kościołem: stosunki z Kościołem \(−10\) i chadecją \(−5\) się pogarszają\./);
    assert.match(Q.pl_bill_o1_line, /Zerwie to nasz rozejm z Kościołem/);
    assert.doesNotMatch(Q.pl_bill_o0_line, /rozejm/, 'our own secular schools do not break it');
    PolishProjects.billCardView(Q, 'unemployment');
    assert.doesNotMatch(Q.pl_bill_file_line || '', /rozejm/);
    // Filing breaks it.
    const church = S.actors.relations.church;
    const text = PolishProjects.billFile(Q, 'secular_school', 'file');
    assert.match(text, /Zrywamy tym rozejm z Kościołem: stosunki z Kościołem \(−10\) i chadecją \(−5\) się pogarszają\.$/);
    assert.equal(S.actors.relations.church, church - 6 - 10, 'the filing (−6) and the broken truce (−10)');
    assert.deepEqual([S.actors.church_line.broken_at, S.actors.church_line.broken_by], [Q.time, 'bill:secular_school']);
    assert.equal(PolishGovernment.churchTruce(S), false);
    assert.equal(Q.pl_church_truce, 0);
    Q.time += 1;
    assert.match(PolishPolitics.churchNotices(Q), /^Nasz rozejm z Kościołem jest zerwany/);
    // Once broken, nothing more breaks.
    assert.equal(PolishGovernment.breakChurchTruce(Q, 'again'), '');
  } finally { PolishRules.setLanguage('en'); }
});

test('1.83: the secular options of the ministry cards warn of the truce while it lasts', () => {
  try {
    const { engine, Q, S } = january1923('pl');
    // The warning is a conditional part of the subtitle, shown while pl_church_truce is 1 (Z — 1.84: −10 and −5).
    const warning = id => (engine.game.scenes[id].subtitle.content || []).filter(c => c && c.type === 'conditional' && /rozejm/.test(flat(c.content))).map(c => flat(c.content));
    assert.deepEqual(warning('polish_gov_family.civil_marriage'), ['Zerwie to nasz rozejm z Kościołem: stosunki z Kościołem (−10) i chadecją (−5) pogorszą się jeszcze bardziej. ']);
    for (const id of ['polish_gov_family.women_rights', 'polish_gov_education.secular']) assert.equal(warning(id).length, 1, id);
    PolishPolitics.churchLineChoose(Q, 'truce');
    assert.equal(Q.pl_church_truce, 1);
    PolishGovernment.breakChurchTruce(Q, 'civil_marriage:test');
    assert.deepEqual([Q.pl_church_truce, S.actors.church_line.broken_by], [0, 'civil_marriage:test']);
  } finally { PolishRules.setLanguage('en'); }
});

// Z — 1.89 (decision 14A of 13 XII 2026): the secular banner is the present line — confirming it changes nothing, uses no decision and
// closes the card; the option „Nie zmieniamy linii” is gone.
test('1.83: the secular banner and keeping the line', () => {
  let { Q, S } = january1923('en');
  const pschd = S.actors.relations.pschd, left = lew(S), workers = S.society.cells.filter(c => c.class_id === 'workers')[0].trust_pps;
  PolishPolitics.churchLineChoose(Q, 'secular');
  assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, lew(S), Q.month_actions || 0, S.actors.church_line.choice], [30, pschd, left, 0, 'secular']);
  assert.equal(S.society.cells.filter(c => c.class_id === 'workers')[0].trust_pps, workers, 'nothing changes');
  assert.equal(PolishGovernment.churchTruce(S), false);
  assert.equal(PolishGovernment.truceWarning(S), '');
  assert.equal(PolishPolitics.churchLineAvailable(Q), false, 'the card does not come back');
  assert.equal(PolishPolitics.churchLineStatus(Q, 'keep').available, false, 'no option „keep”');
  // A month already used: the truce and the agreement wait, the present line does not.
  ({ Q, S } = january1923('en'));
  Q.month_actions = 1;
  assert.deepEqual(['faith', 'truce', 'secular'].map(o => PolishPolitics.churchLineStatus(Q, o).available), [false, false, true]);
});
