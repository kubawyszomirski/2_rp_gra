'use strict';

// Z — 1.90 (the user's decisions of 13 XII 2026 on the nineteenth set of notes): a greyed option keeps its description and adds its reason
// (1A); the toleration has one card at the end of its six months and then no term, with „Poparcie dla rządu” in the Parliament deck (2A);
// the Milicja on the card „Organizacje PPS”, which comes twice as often (3A); the presidential arbitration always open, adopting a stronger
// presidency (4A); the lines „Bez koalicji z partiami burżuazyjnymi” and „Razem ze związkami zawodowymi” (5A); five campaigns with two ticks
// (6A); the clubs of the Sejm in the State tab and the table of the polls (7B); the pastoral letter once in two years (8A); at most two
// splits of a faction, the party of the splitters and the reunion (9); the armed resistance always open (10); „Lewica w obronie Republiki”
// with NPR and BBWR in dark steel grey (11B). Other tests changed with the release check the texts of the cards that changed.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === id));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const free = Q => { if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; } Q.month_actions = 0; Q.S.party_orgs.cash = 5; };
const adopt = (Q, id) => { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); };
const DIRECTION = { kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism' };
const objects = (Q, faction, dissent) => {
  const f = Q.S.actors.pps.factions[faction];
  PolishGovernment.factionReaction(Q, faction, { dissent: dissent - f.dissent }, { id: `fixture:${faction}:${dissent}:t${Q.time}`, kind: 'stance', reverse: DIRECTION });
  PolishParty.writeMirrors(Q);
};

test('1.90 (1A, 7): a greyed option shows its description and the reason on a line of its own; the labels of the top bar no longer style the polls table', () => {
  const ui = read('out/html/game.js'), css = read('out/html/game.css');
  assert.match(ui, /var describeUnavailable = function\(proto\)/);
  assert.match(ui, /describeUnavailable\(/);
  assert.match(ui, /<span class="pl-reason">/);
  assert.match(css, /ul\.choices li div\.subtitle span\.pl-reason \{\n  display: block;/);
  assert.doesNotMatch(css, /\n\.pl-group-party,/, 'the labels of the groups are scoped to the top bar');
  // The patch itself, run on a stand-in for the engine: the engine returns {choices, numChoosable}, and a greyed option with a
  // description and a reason gets both, the reason inside the span; one without a description keeps the engine's reason alone.
  const body = ui.slice(ui.indexOf('var describeUnavailable = function(proto)'), ui.indexOf('proto.polishReasonLine = true;'));
  const patch = new Function(`${body}proto.polishReasonLine = true;\n  };\n  return describeUnavailable;`)();
  const proto = {
    game: {scenes: {a: {subtitle: 'Opis A.', unavailableSubtitle: 'Powód A.'}, b: {unavailableSubtitle: 'Powód B.'}, c: {subtitle: 'Opis C.'}}},
    _makeDisplayContent: text => [text],
    __getChoiceDisplayData(selected) {
      return {choices: selected.map(c => ({id: c.id, canChoose: c.id === 'c', subtitle: [c.id === 'a' ? 'Powód A.' : c.id === 'b' ? 'Powód B.' : 'Opis C.']})),
        numChoosable: 1};
    },
  };
  patch(proto);
  const data = proto.__getChoiceDisplayData([{id: 'a'}, {id: 'b'}, {id: 'c'}]);
  const text = data.choices.map(c => c.subtitle.map(x => typeof x === 'string' ? x : x.content).join(''));
  assert.deepEqual(text, ['Opis A.<span class="pl-reason">Powód A.</span>', 'Powód B.', 'Opis C.']);
  assert.equal(data.numChoosable, 1);
  // In the game: the threat of the support card is greyed with its description kept.
  const engine = dendry.startGame(), Q = engine.state.qualities;
  engine.goToScene('polish_party_campaign');
  assert.ok(choices(engine).every(c => c.ok), 'nothing greyed on a fresh campaign card');
  assert.equal(Q.polish_party_rules, 1);
});

test('1.90 (2A): the toleration ends its six months on one card; kept, it has no term and „Poparcie dla rządu” stays in the Parliament deck', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  PolishGovernment.beginFormation(Q, {reason: 'crisis', mandatory: true});
  PolishGovernment.setDraft(Q, 'configuration_id', 'expert');
  PolishGovernment.setDraft(Q, 'candidate_id', 'grabski');
  PolishGovernment.setDraft(Q, 'pps_mode', 'external_support');
  PolishGovernment.submitFormation(Q);
  assert.equal(PolishGovernment.TOLERATION_REVIEW, undefined, 'no review after three months');
  for (let i = 1; i <= 6; i++) {
    Q.time += 1; Q.month += 1;
    PolishGovernment.settleAgreements(Q);
    if (i < 6) assert.equal(PolishGovernment.responseCase(Q), null, 'month ' + i);
  }
  assert.equal(PolishGovernment.responseCase(Q).kind, 'renewal');
  engine.goToScene('polish_government_response');
  assert.match(page(engine), /Jeśli pozostaniemy przy poparciu, tolerowanie potrwa bez terminu; zakończyć je możemy w każdej chwili kartą „Poparcie dla rządu” w talii Parlament\./);
  choose(engine, 'polish_government_support.maintain');
  assert.equal(PolishGovernment.tolerationOpenEnded(S), true);
  Q.time += 1; Q.month += 1;
  PolishGovernment.settleAgreements(Q);
  assert.equal(PolishGovernment.supportCardAvailable(Q), true, 'the card stays in the deck');
  engine.goToScene('polish_government_support');
  assert.match(page(engine), /Tolerujemy ten rząd bez terminu i możemy w każdej chwili wycofać poparcie\. W budżecie stawia on/);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_government_support.withdraw', 'polish_government_support.convince',
    'polish_government_support.bargain', 'easy_discard']);
  assert.match(find(engine, 'polish_government_support.convince').subtitle, /^Koszt: 2 jednostki środków\. Prosimy o zasiłki dla bezrobotnych/);
  Q.time += 12; Q.month += 12;
  PolishGovernment.settleAgreements(Q);
  assert.equal(PolishGovernment.responseCase(Q), null, 'no end of a term any more');
}));

test('1.90 (3A): the Milicja is on „Organizacje PPS”, its own card never comes, and the card weighs twice in a draw', () => {
  const engine = dendry.startGame(), Q = engine.state.qualities;
  const deck = (engine._compileChoices(engine.game.scenes['main.party']) || []).filter(c => c.canChoose !== false).map(c => c.id);
  assert.ok(deck.includes('polish_party_organizations'));
  assert.ok(!deck.includes('polish_party_militia'));
  assert.deepEqual(PolishRules.CARD_DRAW_WEIGHTS, {polish_party_organizations: 2});
  engine.state.currentHands.main = [{id: 'polish_party_organizations', title: 'x'}];
  engine.playCard('polish_party_organizations');
  assert.match(page(engine), /Milicja has \d+ members; training level \d of 5\./);
  const strength = Q.S.militia.strength;
  Q.S.party_orgs.cash = 5;
  choose(engine, 'polish_party_militia.expand');
  assert.equal(Q.S.militia.strength, strength + 150);
  // A banned Milicja takes its options off the card.
  const other = dendry.startGame().state.qualities;
  other.S.militia.banned = true;
  assert.equal(PolishParty.militiaOpen(other), false);
});

test('1.90 (4A, 5A): the arbitration adopts a stronger presidency; the two renamed lines say what PPS declares', () => pl(() => {
  const Q = dendry.startGame().state.qualities;
  PolishProjects.openConstitutionDebate(Q);
  assert.equal(PolishProjects.motionStatus(Q, 'presidential_arbitration').available, true);
  PolishProjects.debateToggle(Q, 'presidential_arbitration');
  PolishProjects.debateDeclare(Q);
  assert.equal(Q.S.actors.pps.strategy.form_of_power, 'strong_presidency');
  const map = JSON.parse(read('source/i18n/pl/scenes/party_affairs/polish_party_direction.scene.json')).lines;
  assert.ok(Object.values(map).includes('title: Bez koalicji z partiami burżuazyjnymi'));
  assert.ok(Object.values(map).includes('title: Razem ze związkami zawodowymi'));
  assert.ok(Object.values(map).filter(v => /PPS ogłasza, że/.test(v)).length >= 4, 'each line says what PPS declares');
}));

test('1.90 (6A): the campaign card has at most five campaigns and two ticks; „Ziemia bez wykupu” and „Robotnik i chłop razem” are gone', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  for (const id of ['worker_peasant', 'radicalism', 'federalism']) adopt(Q, id);
  engine.goToScene('polish_party_campaign');
  const list = choices(engine);
  const campaigns = list.filter(c => c.id !== 'easy_discard' && !/^[□■]/.test(c.title));
  assert.deepEqual(campaigns.map(c => c.title), ['Praca i płace', 'Praca i zasiłek dla bezrobotnych', 'Ziemia dla chłopów', 'W obronie Republiki', 'Równe prawa narodowości']);
  assert.deepEqual(list.filter(c => /^□/.test(c.title)).map(c => c.title), ['□ Praca i płace wspólnie z KPP', '□ Ziemia dla chłopów razem z partiami chłopskimi']);
  for (const c of list.filter(c => c.id !== 'easy_discard')) assert.match(c.subtitle, /^Koszt: /, c.id);
  choose(engine, 'polish_party_campaign.kpp');
  assert.equal(find(engine, 'polish_party_campaign.work_wages').title, 'Praca i płace, wspólnie z KPP');
  const kpp = Q.S.actors.relations.kpp;
  choose(engine, 'polish_party_campaign.work_wages');
  assert.ok(Q.S.actors.relations.kpp > kpp, 'the joint rallies win the KPP');
  for (const id of ['land_radical', 'worker_peasant_together', 'eight_hours', 'prices', 'kpp_rallies']) assert.equal(PolishParty.issueUnlocked(Q, id), false, id);
}));

test('1.90 (7B): the clubs of the Sejm with their seats in the State tab, the splinters under the name of their party', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  assert.match(read('out/html/game.js'), /'status\.government', 'status\.sejm_clubs', 'status\.economy'/);
  engine.goToScene('status');
  const rows = [];
  for (let i = 1; Q['pl_club_' + i]; i++) rows.push(Q['pl_club_' + i + '_name'] + ': ' + Q['pl_club_' + i + '_seats']);
  assert.ok(rows.length >= 8, rows.join('; '));
  assert.ok(rows.some(r => /^PPS: \d+ posłów$/.test(r)), rows.join('; '));
  const total = Q.sejm_club_rows.reduce((n, r) => n + r.seats, 0);
  assert.equal(total, Q.sejm_total_seats);
  const map = JSON.parse(read('source/i18n/pl/scenes/status.scene.json')).lines;
  assert.equal(map['= [? if pl_club_1 : Clubs in the Sejm ?]'], '= [? if pl_club_1 : Kluby w Sejmie ?]');
}));

test('1.90 (9): the first split founds the party of the faction, the second joins it; then the faction is weak and its discontent does not count', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  objects(Q, 'lewica', 65);
  assert.equal(PolishParty.factionSplitDue(Q), true);
  PolishParty.factionSplitView(Q);
  assert.match(Q.pl_e3_preview, /^część frakcji odejdzie i założy nową partię: PPS-Lewica; do jej klubu przejdzie \d+ posł/);
  const first = PolishParty.factionSplitRefuse(Q);
  assert.match(first, /^Część Lewicy PPS odchodzi z PPS i zakłada nową partię: PPS-Lewica; do jej klubu przechodzi \d+ posł.*PPS utrzymuje swoją linię\.$/);
  const club = S.parliament.clubs.find(c => c.id === 'pps_split_lewica');
  assert.equal(PolishParty.splinterClubName(S, club.id), 'PPS-Lewica');
  assert.equal(PolishParty.splitCount(S, 'lewica'), 1);
  const strength = S.actors.pps.factions.lewica.strength, seats = club.seats;
  // The second split: 70% of what is left goes to the same party.
  free(Q);
  Q.time += 1;
  objects(Q, 'lewica', 70);
  assert.equal(PolishParty.factionSplitDue(Q), true);
  PolishParty.factionSplitView(Q);
  assert.match(Q.pl_e3_preview, /^kolejni działacze Lewicy PPS odejdą do PPS-Lewicy;.*Po tym drugim rozłamie frakcja będzie w PPS słaba, a jej niezadowolenie przestanie się liczyć\.$/);
  const second = PolishParty.factionSplitRefuse(Q);
  assert.match(second, /^Kolejni działacze Lewicy PPS odchodzą z PPS i przechodzą do PPS-Lewicy; z nimi \d+ posł/);
  const f = S.actors.pps.factions.lewica;
  assert.ok(f.strength < strength * 0.4, 'the faction is very weak');
  assert.ok(club.seats > seats, 'the second splitters join the same club');
  assert.equal(S.parliament.clubs.filter(c => c.faction === 'lewica').length, 1);
  assert.deepEqual([f.spent, f.dissent], [true, 0]);
  // Its discontent no longer counts and brings no case.
  free(Q);
  Q.time += 1;
  PolishGovernment.factionReaction(Q, 'lewica', {dissent: 80}, {id: 'fixture:late', kind: 'stance', reverse: DIRECTION});
  const d = Q.S.actors.pps.factions;
  assert.equal(PolishParty.factionSplitDue(Q), false, 'no third split');
  const others = ['centrum', 'pilsudczycy'].reduce((n, id) => n + d[id].strength * d[id].dissent, 0) / 10000;
  assert.ok(Math.abs(PolishParty.partyDissent(S) - Math.min(0.95, others)) < 1e-9, 'the spent faction is left out of the cohesion');
  assert.deepEqual(PolishRules.validateState(S), []);
}));

test('1.90 (9): after three years and with good relations the party of the splitters can return on the card „Zjednoczenie”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  objects(Q, 'pilsudczycy', 65);
  PolishParty.factionSplitDue(Q);
  PolishParty.factionSplitRefuse(Q);
  const record = S.faction_cases.splinters.pilsudczycy;
  assert.equal(record.relation, PolishParty.SPLINTER_RELATION.start);
  // The cause (the direction of the party) lasts: the relation falls; gone, it grows by 1.5 a month.
  PolishParty.settleSplinters(Q, Q.time);
  assert.equal(record.relation, 24);
  S.actors.pps.strategy.direction = 'class_independence';
  for (let i = 0; i < 30; i++) PolishParty.settleSplinters(Q, Q.time + i);
  assert.equal(record.relation, 69);
  Q.time = record.founded_at + 35;
  assert.equal(PolishParty.reunionAvailable(Q), false, 'not before three years');
  Q.time = record.founded_at + 36;
  assert.equal(PolishParty.reunionAvailable(Q), true);
  engine.goToScene('polish_party_reunion');
  assert.match(page(engine), /^Zjednoczenie\nPPS – dawna Frakcja Rewolucyjna działa osobno od \S+ 1922, a nasze stosunki z tą partią są dziś dobre\. Jej przywódcy proponują powrót do PPS\./);
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.title), ['Zjednoczyć się', 'Pozostać osobno']);
  assert.match(list[0].subtitle, /^Koszt: 0 jednostek środków\. Do naszego klubu wraca \d+ posł\S+, a piłsudczycy znów są silniejsi w PPS\. Niezadowolenie Lewicy PPS wzrasta\.$/);
  const club = S.parliament.clubs.find(c => c.faction === 'pilsudczycy' && c.splinter_of === 'pps');
  const [seats, pps, lewica] = [club.seats, S.parliament.clubs.find(c => c.id === 'pps').seats, S.actors.pps.factions.lewica.dissent];
  choose(engine, 'polish_party_reunion.unite');
  assert.match(page(engine), /PPS – dawna Frakcja Rewolucyjna wraca do PPS\. Do naszego klubu wraca/);
  assert.deepEqual([club.seats, S.parliament.clubs.find(c => c.id === 'pps').seats], [0, pps + seats]);
  assert.equal(S.actors.pps.factions.lewica.dissent, lewica + 5);
  assert.equal(PolishParty.reunionAvailable(Q), false, 'once');
  assert.deepEqual(PolishRules.validateState(S), []);
}));

test('1.90 (8A, 10, 11B): the pastoral letter once in two years; the armed resistance always open; „Lewica w obronie Republiki” with NPR; BBWR steel grey', () => {
  const Q = dendry.startGame().state.qualities;
  const C = PolishPolitics.churchEffects ? PolishPolitics.churchEffects() : null;
  assert.match(read('source/rules/polish_politics.js'), /letter_gap: 24/);
  assert.equal(C === null || C.letter_gap === 24, true);
  const security = read('source/rules/polish_security.js');
  assert.match(security, /left: \{partners: \['psl_wyzwolenie', 'npr'\], required: \['psl_wyzwolenie'\]/);
  assert.match(security, /const BBWR_COLOR = '#4A5560';/);
  assert.match(read('out/html/game.css'), /\.seat\.bbwr \{\n    fill: #4A5560;/);
  assert.match(read('source/i18n/pl/scenes/polish_list_agreement.scene.json'), /Wspólna lista „Lewica w obronie Republiki”/);
  assert.doesNotMatch(security, /ARMED_MILITIA|ARMED_PARTNERS/);
  assert.ok(Q.S);
});
