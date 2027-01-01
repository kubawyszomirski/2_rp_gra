'use strict';

// Z — 2.43 (stage 3 of the plan of repairs, approved by the user on 1 I 2027, PL-CARDS-2.43) „Poparcie, które może spadać”: weaker campaigns that
// always put somebody off, the constant loss of voters, the tiredness with sharp means, the demands of the factions, the change of course towards
// the cabinet and the price of not taking a matter up.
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
const sub = (engine, id) => flat(((engine.getCurrentChoices() || []).find(c => local(c.id) === id) || {}).subtitle);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId);
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const close = (a, b, message, e = 1e-9) => assert.ok(Math.abs(a - b) < e, message + ': ' + a + ' and ' + b);
const saved = {};
function chapter(n, lang = 'pl') {
  const file = 'chapter' + n + '_start.js', box = {window: {}};
  if (!saved[n]) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, n === 2 ? 'out/html' : 'out', file), 'utf8'), box);
    saved[n] = Object.values(box.window)[0];
  }
  const engine = dendry.restoreState(saved[n], lang), Q = engine.state.qualities;
  return {engine, Q, S: Q.S};
}
const game = (lang = 'en') => { const engine = dendry.startGame(1922, lang), Q = engine.state.qualities; return {engine, Q, S: Q.S}; };
const poll = S => 100 * PolishElectorate.votes(S).pps;
const ofClass = (S, id, identity) => S.society.cells.filter(c => c.class_id === id && (!identity || c.identity_id === identity));
const share = (S, filter) => { const list = S.society.cells.filter(filter); return list.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / list.reduce((n, c) => n + c.mass, 0); };
const noTrace = text => assert.doesNotMatch(text, /\bobóz\b|undefined|NaN|\[object|\s\s/, text);
// The constant loss of one month: the cells before and after `settleParty`, without a pending reform or a dispute.
function month(Q) {
  const S = Q.S, before = S.society.cells.map(c => c.propensity.pps);
  S.actors.pps.support = Object.assign({}, PolishProjects.supportState(S), {pending: []});
  PolishParty.settleParty(Q, Q.time);
  return S.society.cells.map((c, i) => ({id: c.class_id, rate: before[i] > 0 ? 100 * (before[i] - c.propensity.pps) / before[i] : 0}));
}
const rate = (rows, id) => { const list = rows.filter(r => r.id === id && r.rate > 0); return list.reduce((n, r) => n + r.rate, 0) / list.length; };

// ---- 1. The campaigns -----------------------------------------------------------------------------------------------------------------------

test('2.43 (1): a campaign wins a quarter less, and nobody above 60% of a group; the second in six months 60%, the third 35%, the fourth 20%, whatever the matter', () => {
  const {Q, S} = game(), cell = JSON.parse(JSON.stringify(ofClass(S, 'workers')[0]));
  cell.campaigns = []; cell.trust_pps = 50;
  cell.propensity.pps = 30;
  close(PolishElectorate.campaignGain(cell, 100, 0, 'issue:land', 5), 3 * 1 * 0.5 * 0.5, 'at 30% half of the gain');
  cell.propensity.pps = 60;
  assert.equal(PolishElectorate.campaignGain(cell, 100, 0, 'issue:land', 5), 0);
  const press = S.party_orgs.press, t = Q.time;
  press.campaigns = [];
  const seen = [0, 1, 2, 3, 4].map(n => { press.campaigns = Array.from({length: n}, (_, i) => ({kind: 'issue', topic: ['land', 'republic'][i % 2], t: t - i})); return PolishParty.campaignTiredness(S, t); });
  assert.deepEqual(seen, [1, 0.6, 0.35, 0.2, 0.2]);
  press.campaigns = [{kind: 'issue', topic: 'land', t: t - 6}];
  assert.equal(PolishParty.campaignTiredness(S, t), 1, 'six months later a full gain again');
});

test('2.43 (1): every matter puts somebody off in full, and the card says who and why', () => {
  const {Q, S} = game('pl');
  PolishParty.campaignView(Q);
  const text = id => PolishParty.issuePreview(Q, id);
  assert.match(text('work_wages'), /zniechęca część drobnomieszczaństwa \(−[\d,]+\) oraz burżuazji i ziemiaństwa \(−[\d,]+\), bo wyższe płace płacą także małe warsztaty\./);
  assert.match(text('unemployed'), /zniechęca część drobnomieszczaństwa \(−[\d,]+\) oraz burżuazji i ziemiaństwa \(−[\d,]+\), które boją się nowych podatków\./);
  assert.match(text('land'), / Prawica się niepokoi \(\+3\)\./);
  assert.match(text('republic'), / Niezadowolenie piłsudczyków wzrasta \(\+2\)\./);
  assert.match(text('equal_rights'), /zniechęca część polskiego drobnomieszczaństwa \(−[\d,]+\) i polskich chłopów \(−[\d,]+\), a prawica się niepokoi \(\+3\)\./);
  ['work_wages', 'unemployed', 'land', 'republic', 'equal_rights'].forEach(id => noTrace(text(id)));
  // The gain of a second campaign is smaller, the loss is the same.
  const gains = s => [...s.matchAll(/\(([+−])([\d,]+)\)/g)].map(m => [m[1], Number(m[2].replace(',', '.'))]);
  const first = gains(text('work_wages'));
  S.party_orgs.press.campaigns.push({kind: 'issue', topic: 'land', t: Q.time - 1});
  const second = gains(text('work_wages'));
  const sum = (list, sign) => list.filter(x => x[0] === sign).reduce((n, x) => n + x[1], 0);
  assert.ok(sum(second, '+') < 0.75 * sum(first, '+'), 'fewer people won');
  assert.equal(sum(second, '−'), sum(first, '−'), 'as many put off');
  PolishParty.campaignView(Q);
  assert.match(Q.pl_campaign_line, / W ostatnim półroczu prowadziliśmy już kampanię, więc następna przekona mniej ludzi\.$/);
});

test('2.43 (1): the matters move the right, the Piłsudczycy, the sanacja and the party of the premier in whose cabinet we sit', () => {
  const {Q, S} = game();
  assert.deepEqual(PolishParty.issueReactions(S, 'land'), {right: 3, pilsudczycy: 0, actor: null, relation: 0, own: false});
  assert.deepEqual(PolishParty.issueReactions(S, 'equal_rights').right, 3);
  const o = chapter(3), rel = o.S.actors.relations, camp = PolishParty.issueReactions(o.S, 'republic');
  assert.deepEqual([camp.pilsudczycy, camp.actor, camp.relation, camp.own], [o.S.actors.pps.factions.pilsudczycy.spent ? 0 : 2, 'bbwr', -2, false]);
  assert.equal(PolishParty.issueReactions(o.S, 'work_wages').actor, null, 'from opposition only the Republic');
  o.S.cabinet.pps_mode = 'member';
  for (const id of ['work_wages', 'unemployed', 'republic']) {
    const r = PolishParty.issueReactions(o.S, id);
    assert.deepEqual([r.actor, r.relation, r.own], ['bbwr', -3, true], id);
    assert.match(PolishParty.issuePreview(o.Q, id), /Kampania uderza w rząd, w którym sami zasiadamy, więc stosunki z (sanacją|BBWR) się pogarszają \(−3\)\./);
  }
  assert.equal(PolishParty.issueReactions(o.S, 'land').actor, null);
  assert.ok(rel.bbwr !== undefined);
  // A premier of PPS strikes at nobody.
  Object.assign(o.S.cabinet, {party: 'pps', sanacja: false});
  assert.equal(PolishParty.issueReactions(o.S, 'work_wages').actor, null);
});

test('2.43 (1): for a year after a constitution adopted against the law the campaign for the Republic is stronger and the card says why', () => {
  const {Q, S} = chapter(3);
  const law = c => { S.chapter_three.constitution = Object.assign({status: 'passed', tries: 1, choice: 'walkout', t: Q.time - 1}, c); return PolishParty.unlawfulConstitution(S, Q.time); };
  assert.deepEqual([law({}), law({choice: 'vote'}), law({t: Q.time - 12}), law({tries: 2, choice: 'vote', second: 'marshal'}), law({status: 'rejected'})], [true, false, false, true, false]);
  law({});
  assert.match(PolishParty.issuePreview(Q, 'republic'), /Teraz wzmacnia ją (.* i )?oburzenie na konstytucję uchwaloną wbrew prawu/);
});

// ---- 2. The constant loss of voters -----------------------------------------------------------------------------------------------------------

test('2.43 (2): every month 0.3% of our voters leave in a democracy, 0.8% under the sanacja, 1.2% from chapter III; the workers more slowly; half as much again after three idle months', () => {
  const quiet = o => { for (const b of ['industry', 'rail', 'farm_labour', 'public_sector']) if (o.S.unions[b]) o.S.unions[b].reach = 0; o.S.party_orgs.tur.level = 0; PolishProjects.supportState(o.S).effort_t = o.Q.time; return o; };
  const P = o => PolishParty.pressureOf(o.S, o.Q.time);
  const dem = quiet(game());
  dem.S.party_orgs.press.campaigns = [];
  assert.deepEqual([P(dem).why, P(dem).rate, P(dem).idle], ['democracy', 0.3, false]);
  const late = quiet(chapter(3));
  assert.deepEqual([P(late).why, P(late).rate], ['sanacja', 1.2]);
  const rows = month(late.Q);
  close(rate(rows, 'rural'), 1.2, 'the peasants', 0.05);
  close(rate(rows, 'workers'), 0.84, 'the workers by 30% less', 0.05);
  // Idle from the third month without a campaign, a law or a won strike.
  late.S.party_orgs.press.campaigns = [];
  PolishProjects.supportState(late.S).effort_t = late.Q.time - 2;
  assert.equal(P(late).idle, false);
  PolishProjects.supportState(late.S).effort_t = late.Q.time - 3;
  assert.equal(P(late).idle, true);
  late.S.party_orgs.press.campaigns = [{kind: 'issue', topic: 'land', t: late.Q.time - 1}];
  assert.equal(P(late).idle, false, 'a campaign is an effort');
  // The same loss in the cabinet of the sanacja and behind it; only the reason differs.
  for (const [mode, why] of [['member', 'member'], ['external_support', 'behind'], ['opposition', 'sanacja']]) {
    late.S.cabinet.pps_mode = mode;
    assert.deepEqual([P(late).why, P(late).rate], [why, 1.2]);
  }
  const early = quiet(chapter(2));
  assert.equal(P(early).rate, early.S.cabinet.sanacja ? 0.8 : P(early).rate);
  // A cabinet of the right that we back or sit in; the same cabinet with PPS in opposition is a democracy.
  Object.assign(dem.S.cabinet, {party: 'zln', partner_ids: ['zln', 'psl_piast'], pps_mode: 'member', sanacja: false, status: 'active'});
  assert.deepEqual([P(dem).why, P(dem).rate], ['member', 0.8]);
  dem.S.cabinet.pps_mode = 'opposition';
  assert.deepEqual([P(dem).why, P(dem).rate], ['democracy', 0.3]);
  dem.S.cabinet.soviet = true;
  assert.equal(P(dem), null, 'no other party in the people’s republic');
});

test('2.43 (2): strong unions and TUR keep up to half of the loss; under the sanacja our voters go to it', () => {
  const o = chapter(3), {Q, S} = o;
  for (const b of Object.keys(S.unions)) if (S.unions[b] && typeof S.unions[b].reach === 'number') S.unions[b].reach = 0;
  S.party_orgs.tur.level = 0;
  assert.equal(PolishParty.pressureOf(S, Q.time).shield, 0);
  S.party_orgs.tur.level = 2;
  close(PolishParty.pressureOf(S, Q.time).shield, 0.1, 'TUR');
  for (const b of Object.keys(S.unions)) if (S.unions[b] && typeof S.unions[b].reach === 'number') S.unions[b].reach = 100;
  S.party_orgs.tur.level = 4;
  close(PolishParty.pressureOf(S, Q.time).shield, 0.5, 'at most half');
  const bbwr = PolishElectorate.votes(S).bbwr, pps = PolishElectorate.votes(S).pps, others = 1 - bbwr - pps;
  S.actors.pps.support = Object.assign({}, PolishProjects.supportState(S), {pending: []});
  month(Q);
  const after = PolishElectorate.votes(S);
  assert.ok(after.pps < pps && after.bbwr > bbwr);
  assert.ok(Math.abs(1 - after.bbwr - after.pps - others) < 0.1 * (pps - after.pps) + 2e-4, 'the other parties stay');
});

test('2.43 (2): the month page gives the reason when it changes and every January', () => {
  const {Q, S} = chapter(3);
  const say = () => PolishParty.supportNotices({S, time: Q.time + 1});
  PolishProjects.supportState(S).pressure = undefined;
  PolishProjects.supportState(S).effort_t = Q.time;
  Q.time = T(1931, 3);
  PolishParty.settleParty(Q, Q.time);
  assert.match(say(), /Sanacja naciska na pracowników państwowych i konfiskuje nasze gazety, więc co miesiąc tracimy część wyborców\./);
  Q.time = T(1931, 4);
  PolishParty.settleParty(Q, Q.time);
  assert.doesNotMatch(say(), /naciska na pracowników/, 'not every month');
  S.cabinet.pps_mode = 'member';
  Q.time = T(1931, 5);
  PolishProjects.supportState(S).effort_t = Q.time;
  PolishParty.settleParty(Q, Q.time);
  assert.match(say(), /Część wyborców odchodzi, bo PPS odpowiada za rząd, na którego czele stoi ktoś inny\./);
  S.cabinet.pps_mode = 'external_support';
  Q.time = T(1931, 12);
  S.party_orgs.press.campaigns = [];
  PolishParty.settleParty(Q, Q.time);
  assert.match(say(), /Część wyborców odchodzi, bo PPS popiera rząd, w którym nie ma naszych ludzi\./);
  assert.match(say(), /Od trzech miesięcy nie prowadzimy kampanii, nie wprowadziliśmy ustawy i nie wygraliśmy strajku, więc tracimy wyborców szybciej\./);
  noTrace(say());
});

// ---- 3. The tiredness with sharp means ----------------------------------------------------------------------------------------------------------

test('2.43 (3): three points of sharp acts within a year cost nothing, five in a great crisis; each further one puts off the intelligentsia, the peasants and the petty bourgeoisie', () => {
  const {Q, S} = game(), t = Q.time;
  S.economy.unemployment = 5;
  PolishRules.sharpAct(Q, 2, 'a'); PolishRules.sharpAct(Q, 1, 'b');
  assert.deepEqual([PolishRules.sharpPoints(S, t), PolishRules.sharpOver(S, t), Q.pl_sharp_1, Q.pl_sharp_2], [3, 0, 1, 1]);
  Q.time = t + 3;
  PolishRules.sharpAct(Q, 2, 'c');
  assert.equal(PolishRules.sharpOver(S, Q.time), 2);
  assert.equal(PolishRules.sharpOver(S, Q.time + 1), 0, 'only in the month of the act');
  S.economy.unemployment = 21;
  assert.equal(PolishRules.sharpOver(S, Q.time), 0, 'the limit of a great crisis is 5');
  S.economy.unemployment = 5;
  assert.equal(PolishRules.sharpPoints(S, t + 12), 2, 'after a year the first two are forgotten');
  const twin = game();
  twin.Q.time = Q.time;
  twin.S.economy.unemployment = 5;
  month(twin.Q); month(Q);
  const lost = id => share(twin.S, c => c.class_id === id) - share(S, c => c.class_id === id);
  for (const id of ['new_middle', 'rural', 'old_middle']) assert.ok(lost(id) > 0.5 && lost(id) <= 0.701, id + ' ' + lost(id));
  close(lost('workers'), 0.2, 'the workers hardly', 0.02);
  PolishRules.setLanguage('pl');
  assert.match(PolishParty.supportNotices({S, time: Q.time + 1}), /Kolejna ostra akcja w ciągu roku zraziła do nas część inteligencji, chłopów i drobnomieszczaństwa\./);
});

test('2.43 (3): the options that are sharp acts warn when they would go beyond the limit, and count when chosen', () => {
  const WARNING = /W ostatnim roku sięgaliśmy już po ostre środki, więc zrazimy część inteligencji, chłopów i drobnomieszczaństwa\./;
  const scenes = {polish_event_brest: 2, polish_event_legal_arrests: 2, polish_event_c4_fraud: 1, polish_event_c4_right_law: 1, polish_event_right_precedent: 1, polish_event_sejm_sabres: 1,
    polish_event_legal_kresy_schools: 1, polish_event_legal_numerus_clausus: 1, polish_event_legal_settlers: 1, polish_event_right_rallies: 1, polish_event_mayday: 1, polish_event_kpp_letter: 1,
    polish_event_centrolew_congress: 1, polish_event_lsi_congress: 1, polish_event_lsi_vienna: 1, polish_event_c4_strikes: 1, polish_event_sanacja_demand: 1,
    'party_affairs/polish_party_form_of_power': 1, 'party_affairs/polish_party_kpp_cooperation': 1};
  for (const [id, n] of Object.entries(scenes)) {
    const text = fs.readFileSync(path.join(ROOT, 'source/scenes', id + '.scene.dry'), 'utf8');
    assert.equal((text.match(/\[\? if pl_sharp_[12] = 1/g) || []).length, n, id);
    const map = fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes', id + '.scene.json'), 'utf8');
    assert.match(map, WARNING, id);
  }
  // May Day with the communists.
  const {engine, Q, S} = chapter(3);
  S.actors.relations.kpp = 50;
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  Object.assign(Q, {time: T(1931, 4), year: 1931, month: 4});
  S.economy.unemployment = 5;
  PolishRules.sharpAct(Q, 2, 'x'); PolishRules.sharpAct(Q, 1, 'y');
  PolishParty.writeMirrors(Q);
  engine.goToScene('polish_event_mayday');
  assert.match(sub(engine, '@joint'), WARNING);
  assert.doesNotMatch(sub(engine, '@own'), WARNING);
  choose(engine, '@joint');
  assert.deepEqual(errors, []);
  assert.equal(PolishRules.sharpPoints(S, Q.time), 4);
  assert.equal(PolishRules.sharpOver(S, Q.time), 1);
});

test('2.43 (3): a strike for the resignation of the cabinet together with the communists is three points, and each box warns of the whole strike', () => {
  const {Q, S} = game('pl');
  S.economy.unemployment = 5;
  assert.equal(PolishRules.sharpWarning(S, Q.time, 3), '');
  PolishRules.sharpAct(Q, 1, 'x');
  assert.equal(PolishRules.sharpWarning(S, Q.time, 2), '');
  assert.match(PolishRules.sharpWarning(S, Q.time, 3), /^ W ostatnim roku sięgaliśmy już po ostre środki/);
});

// ---- 4. The demands of the factions ---------------------------------------------------------------------------------------------------------------

test('2.43 (4): an accepted demand calms the faction to 30 and angers the opposite one (+8); the option says both', () => {
  const {engine, Q, S} = game('pl'), f = S.actors.pps.factions;
  f.lewica.dissent = 10;
  PolishGovernment.factionReaction(Q, 'lewica', {dissent: 65 - f.lewica.dissent}, {id: 'fixture:1', kind: 'stance', reverse: {kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism'}});
  PolishParty.writeMirrors(Q);
  const centre = f.centrum.dissent;
  engine.goToScene('post_event');
  assert.equal(engine.state.sceneId, 'polish_event_faction_split');
  assert.equal(sub(engine, '@accept'), 'Koszt: 0 jednostek środków. Wprowadzamy zmianę od razu i frakcja się uspokaja (−35), ale niezadowolenie Centrum PPS wzrasta (+8).');
  choose(engine, '@accept');
  assert.equal(f.lewica.dissent, 30);
  close(f.centrum.dissent, centre + 8, 'the Centre');
  assert.match(page(engine), /Frakcja się uspokaja \(−35\), ale niezadowolenie Centrum PPS wzrasta \(\+8\)\./);
});

test('2.43 (4): a faction threatens at most twice in a chapter', () => {
  const {Q, S} = game(), f = S.actors.pps.factions;
  const threaten = n => {
    f.lewica.dissent = 10;
    S.actors.pps.strategy.direction = 'parliamentary_socialism';
    PolishGovernment.factionReaction(Q, 'lewica', {dissent: 60}, {id: 'fixture:' + n, kind: 'stance', reverse: {kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism'}});
    PolishParty.writeMirrors(Q);
    const before = S.faction_cases.list.length;
    PolishParty.updateFactionCases(Q, Q.time);
    const made = S.faction_cases.list.length - before;
    for (const c of S.faction_cases.list) if (c.status === 'open') c.status = 'accepted';
    S.faction_cases.due_case_id = null;
    Q.time += 1;
    return made;
  };
  assert.deepEqual([threaten(1), threaten(2), threaten(3)], [1, 1, 0]);
  S.faction_cases.list.forEach(c => { c.chapter = 0; });
  assert.equal(threaten(4), 1, 'a new chapter counts from the start');
});

// ---- 5. The change of course ------------------------------------------------------------------------------------------------------------------------

test('2.43 (5): the second change of our stance within two years costs 3 points of credibility, each further one 6; the card says so', () => {
  const {Q, S} = chapter(3), G = PolishGovernment, cred = () => S.actors.pps.credibility;
  S.actors.pps.course = [];
  S.actors.pps.credibility = 50;
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.equal(G.courseLine(Q, 'external_support'), '', 'the first change is free');
  PolishSecurity.setPpsMode(Q, 'external_support', {course: 'stance'});
  assert.equal(cred(), 50);
  Q.time += 1;
  assert.equal(G.courseLine(Q, 'external_support'), '', 'no change, no cost');
  assert.equal(G.courseLine(Q, 'opposition'), 'To kolejna zmiana stanowiska w ciągu dwóch lat, więc nasza wiarygodność spada (−3).');
  PolishSecurity.sanacjaStanceView(Q);
  assert.match(Q.pl_c2_s_opposition_effects, /To kolejna zmiana stanowiska w ciągu dwóch lat, więc nasza wiarygodność spada \(−3\)\.$/);
  assert.doesNotMatch(Q.pl_c2_s_support_effects, /kolejna zmiana/);
  PolishSecurity.setPpsMode(Q, 'opposition', {course: 'stance'});
  assert.equal(cred(), 47);
  Q.time += 1;
  assert.match(G.courseLine(Q, 'external_support'), /\(−6\)/);
  PolishSecurity.setPpsMode(Q, 'external_support', {course: 'stance'});
  assert.equal(cred(), 41);
  // A protest on another card counts but costs nothing; a dismissal does not even count.
  Q.time += 1;
  const n = S.actors.pps.course.length;
  PolishSecurity.setPpsMode(Q, 'opposition', {course: 'none'});
  assert.deepEqual([cred(), S.actors.pps.course.length], [41, n]);
  PolishSecurity.setPpsMode(Q, 'external_support', {course: 'none'});
  PolishSecurity.setPpsMode(Q, 'opposition');
  assert.deepEqual([cred(), S.actors.pps.course.length], [41, n + 1]);
  Q.time += 24;
  assert.equal(G.courseLine(Q, 'external_support'), '', 'forgotten after two years');
});

// ---- 6. Not taking a matter up ----------------------------------------------------------------------------------------------------------------------

test('2.43 (6): each of the twelve bills says and takes the price of not taking the matter up', () => {
  const LOSS = {unemployment: ['bezrobotni mniej ufają', 'unemployed'], labor_inspection: ['robotnicy mniej ufają', 'workers'], progressive_tax: ['robotnicy mniej ufają', 'workers'],
    public_works: ['bezrobotni mniej ufają', 'unemployed'], workers_housing: ['robotnicy mniej ufają', 'workers'], tenants: ['robotnicy mniej ufają', 'workers'], old_age: ['robotnicy mniej ufają', 'workers'],
    secular_school: ['inteligencja mniej ufa', 'new_middle'], autonomy: ['wyborcy innych mniejszości mniej ufają', 'other_minorities'], land_reform: ['chłopi mniej ufają', 'rural'], abortion: ['inteligencja mniej ufa', 'new_middle']};
  const {Q} = game('pl');
  for (const [id, [words]] of Object.entries(LOSS)) {
    PolishProjects.billCardView(Q, id);
    assert.match(Q.pl_bill_skip_line, new RegExp('^Koszt: 0 jednostek środków\\. .*, (ale|a) ' + words + ' PPS \\(−2\\)\\. W tym rozdziale do sprawy już nie wrócimy\\.$'), id);
    noTrace(Q.pl_bill_skip_line);
  }
  PolishProjects.billCardView(Q, 'army_oversight');
  assert.match(Q.pl_bill_skip_line, /, ale nasza wiarygodność spada \(−2\)\. W tym/);
  PolishProjects.billCardView(Q, 'autonomy');
  assert.match(Q.pl_bill_skip_line, /, ale stosunki z posłami innych mniejszości \(−3\) się pogarszają, a wyborcy innych mniejszości mniej ufają PPS \(−2\)\./);
});
