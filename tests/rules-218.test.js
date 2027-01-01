'use strict';

// Z — 2.18 (R1A of the plan of stage 8, moved to stage 9; the user's answers of 28 XII 2026): the right in chapter IV. The card „Zmiany w
// środowisku ND” in the user's words with the single option „Przyjmujemy do wiadomości” (1); a right that governs in an authoritarian way rigs
// an election of the President that its candidate would lose (2A); the card „Sfałszowany wybór prezydenta” with a protest, a general strike or
// nothing (3A); a strike broken up by the police may bring the card of the czyn (4A); Dmowski dies on 2 I 1939, and as President he is
// followed by an election at once (5A).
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
const titles = engine => (engine.getCurrentChoices() || []).map(c => flat(c.title));
const subs = engine => (engine.getCurrentChoices() || []).map(c => flat(c.subtitle));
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
const notices = S => (S.chapter_three.notices || []).map(n => n.text[1]);
// A cabinet of the right in chapter IV at the given month.
function rightAt(lang, y, m) {
  const o = opened(lang), S = o.S;
  o.Q.time = T(y, m);
  S.party_orgs.cash = 6;
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Premier prawicy'});
  S.cabinet_crisis = null;
  PolishGovernment.writeGovernmentMirrors(o.Q);
  return o;
}
const harsh = S => { S.chapter_three.right_precedents = [{id: 'summary_courts', t: T(1932, 1), democracy: -2}]; };
// The seven years of a President of the centre elected in December 1929 end in December 1936.
function termEnds(o) {
  o.Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'stanislaw_wojciechowski', holder_name: 'Stanisław Wojciechowski', status: 'elected', since: '1929-12-01'};
  o.S.parliament.speaker = {person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast', since_t: T(1935, 10), acting: false};
  return o;
}
// The election card: we back the candidate of the centre, with the last vote blank when it comes.
function elect(o) {
  const {engine, Q} = o;
  assert.equal(PolishSecurity.openPresidentDue(Q), true);
  engine.goToScene('polish_event_president_open');
  choose(engine, '@centre');
  if (ids(engine).indexOf('@last_blank') >= 0) choose(engine, '@last_blank');
  return page(engine);
}
// PPS ready for a czyn in chapter IV (strong Milicja and unions, radicalism).
function strong(o) {
  const {Q, S} = o;
  Object.assign(S.militia, {stage: 2, strength: 600, banned: false, trained: null});
  for (const id of ['rail', 'industry']) S.unions[id].reach = 75; // Z — 2.44: the unions of the start of chapter IV are weaker
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 50;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  return o;
}

test('2.18 (1) „Zmiany w środowisku ND”: once in 1937–1938 under the right, the user\'s text, one option, democracy −2 and an authoritarian right', () => {
  const sanacja = opened('en');
  assert.equal(PolishSecurity.ndDue(sanacja.Q), false, 'not under the sanacja');
  assert.equal(PolishSecurity.ndDue(rightAt('en', 1936, 12).Q), false, 'not before 1937');
  assert.equal(PolishSecurity.ndDue(rightAt('en', 1939, 1).Q), false, 'not after 1938');
  const {engine, Q, S} = rightAt('pl', 1937, 2);
  assert.equal(PolishSecurity.ndDue(Q), true);
  assert.equal(PolishSecurity.rightAuthoritarian(S), false);
  engine.goToScene('polish_event_c4_nd');
  assert.equal(page(engine), 'Zmiany w środowisku ND\nFrakcja „starych” ze schorowanym Romanem Dmowskim na czele słabnie, a stery w stronnictwie przejmują bardziej radykalni „młodzi”. Wchodzą oni do rządu i zapowiadają bardziej radykalną politykę polonizacyjną i antykomunistyczną.\n');
  assert.deepEqual(titles(engine), ['Przyjmujemy do wiadomości']);
  assert.deepEqual(subs(engine), ['Koszt: 0 jednostek środków. Demokracja słabnie (−2).']);
  const democracy = S.politics.democracy;
  choose(engine, '@note');
  assert.equal(S.politics.democracy, democracy - 2);
  assert.equal(PolishSecurity.rightAuthoritarian(S), true);
  assert.equal(PolishSecurity.ndDue(Q), false, 'once');
  assert.match(page(engine), /Młodzi przejmują stery w endecji i wchodzą do rządu, który odtąd rządzi twardszą ręką\./);
});

test('2.18 (2A) an authoritarian right rigs an election its candidate would lose; another right does not', () => {
  {
    const o = termEnds(rightAt('pl', 1936, 12));
    harsh(o.S);
    const democracy = o.S.politics.democracy;
    const text = elect(o);
    const f = o.S.chapter_four.fraud;
    assert.ok(f, 'the election is rigged');
    assert.notEqual(f.fair_id, f.right_id);
    assert.equal(o.Q.polish_presidency.current.holder_id, f.right_id);
    assert.equal(o.S.politics.democracy, democracy - 3);
    assert.ok(o.S.chapter_three.right_precedents.some(p => p.id === 'president_fraud'));
    assert.match(text, new RegExp('Policja nie wpuszcza na salę części posłów lewicy i mniejszości, a marszałek Zgromadzenia ogłasza, że prezydentem został ' + f.right_name +
      ', kandydat prawicy\\. W uczciwym głosowaniu wygrałby ' + f.fair_name + '\\. Demokracja słabnie \\(−3\\)\\.'));
  }
  {
    const o = termEnds(rightAt('en', 1936, 12));
    elect(o);
    assert.equal(o.S.chapter_four.fraud, undefined, 'a right that does not govern in an authoritarian way');
    assert.notEqual(o.Q.polish_presidency.current.holder_id, 'adolf_bninski');
  }
});

// The month after a rigged election.
function rigged(lang) {
  const o = termEnds(rightAt(lang, 1936, 12));
  harsh(o.S);
  elect(o);
  o.Q.time += 1;
  o.S.party_orgs.cash = 6;
  return o;
}

test('2.18 (3A) „Sfałszowany wybór prezydenta”: protest, a general strike or nothing, each with its cost', () => {
  const o = rigged('pl'), {engine, Q, S} = o, f = S.chapter_four.fraud;
  assert.equal(PolishSecurity.fraudDue(Q), true);
  engine.goToScene('polish_event_c4_fraud');
  assert.equal(page(engine), 'Sfałszowany wybór prezydenta\nPolicja nie wpuściła na salę Zgromadzenia Narodowego części posłów lewicy i mniejszości, a marszałek ogłosił, że prezydentem został ' +
    f.right_name + ', choć w uczciwym głosowaniu wygrałby ' + f.fair_name + '. Możemy protestować, wezwać do strajku powszechnego albo przyjąć ten wynik.\n');
  assert.deepEqual(titles(engine), ['Protestujemy w Sejmie i w prasie', 'Ogłaszamy strajk powszechny przeciw fałszerstwu', 'Nic nie robimy']);
  assert.ok(subs(engine).every(s => /^Koszt: /.test(s)), subs(engine).join(' | '));
  assert.match(subs(engine)[1], new RegExp('^Koszt: 2 jednostki środków\\. Strajk ma dziś (równe|pewne|małe) szanse\\. Jeśli się utrzyma, Zgromadzenie zagłosuje jeszcze raz bez policji i prezydentem zostanie ' + f.fair_name));
  const credibility = S.actors.pps.credibility, zln = S.actors.relations.zln;
  choose(engine, '@protest');
  assert.equal(S.actors.relations.zln, Math.max(0, zln - 5));
  assert.ok(S.actors.pps.credibility > credibility);
  assert.equal(Q.polish_presidency.current.holder_id, f.right_id);
  assert.equal(PolishSecurity.fraudDue(Q), false, 'once');
  {
    const p = rigged('pl');
    p.S.party_orgs.cash = 1;
    p.engine.goToScene('polish_event_c4_fraud');
    assert.equal(option(p.engine, '@strike').canChoose, false);
    assert.equal(flat(option(p.engine, '@strike').subtitle), 'Wymaga 2 jednostek środków.');
    const dissent = p.S.actors.pps.factions.lewica.dissent;
    choose(p.engine, '@nothing');
    assert.equal(p.S.actors.pps.factions.lewica.dissent, Math.min(100, dissent + 5));
  }
});

test('2.18 (3A) a strike that holds brings the fair winner into the office; the strike breaks the pact with the Lewiatan', () => {
  const {engine, Q, S} = rigged('en'), f = S.chapter_four.fraud;
  const trust = S.unions.industry.trust;
  S.rng.rolls['chapter_four:fraud:strike'] = 0;
  engine.goToScene('polish_event_c4_fraud');
  choose(engine, '@strike');
  assert.equal(Q.polish_presidency.current.holder_id, f.fair_id);
  assert.equal(Q.polish_presidency.current.status, 'incumbent');
  assert.ok(S.unions.industry.trust > trust);
  assert.equal(S.party_orgs.cash, 4);
  assert.match(page(engine), new RegExp('The strike holds\\. The Assembly votes again, this time without the police, and ' + f.fair_name + ' becomes President\\.'));
  assert.equal(PolishSecurity.pactBreach(S, Q.time - 1), 'political_strike');
});

test('2.18 (4A) a strike broken up by the police may bring the card of the czyn in the next month', () => {
  const o = strong(rigged('pl')), {engine, Q, S} = o;
  S.rng.rolls['chapter_four:fraud:strike'] = 0.99;
  engine.goToScene('polish_event_c4_fraud');
  choose(engine, '@strike');
  assert.equal(S.chapter_three.rev_pending.strike_id, 'c4_fraud');
  assert.match(page(engine), /^Sfałszowany wybór prezydenta\nStrajk się załamuje\. Policja aresztuje przywódców strajku/);
  PolishSecurity.revolutionSettle(Q, Q.time);
  S.turn.pending = null;
  Q.time += 1;
  assert.equal(PolishSecurity.revolutionOfferDue(Q), true);
  engine.goToScene('polish_event_revolution');
  assert.match(page(engine), /Policja rozbiła nasz strajk przeciw sfałszowanemu wyborowi prezydenta, a robotnicy są wzburzeni\. Wielu z nich uważa, że sam strajk nie wystarczy i że czas obalić rząd prawicy/);
  // Without a strong Milicja no card.
  const p = rigged('en');
  p.S.rng.rolls['chapter_four:fraud:strike'] = 0.99;
  p.engine.goToScene('polish_event_c4_fraud');
  choose(p.engine, '@strike');
  assert.equal(p.S.chapter_three.rev_pending || null, null);
});

test('2.18 (5A) Dmowski dies on 2 I 1939: as President an election at once with Bniński; under the right otherwise the news', () => {
  {
    const o = rightAt('pl', 1938, 12), {Q, S, engine} = o;
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'roman_dmowski', holder_name: 'Roman Dmowski', status: 'elected', since: '1933-06-01'};
    S.parliament.speaker = {person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast', since_t: T(1935, 10), acting: false};
    S.parliament.clubs.forEach(c => { c.seats = {zln: 200, pps: 60, bbwr: 50, psl_piast: 40, pschd: 30}[c.id] || 6; });
    PolishSecurity.chapterFourMonth(Q, T(1939, 1));
    assert.equal(Q.polish_presidency.current.status, 'acting');
    assert.equal(Q.polish_presidency.current.holder_name, 'Maciej Rataj');
    assert.equal(S.chapter_four.president_vacant, T(1939, 1));
    assert.ok(notices(S).includes('2 stycznia 1939 roku zmarł prezydent Roman Dmowski. Urząd sprawuje marszałek Sejmu Maciej Rataj, a Zgromadzenie Narodowe wybierze nowego prezydenta.'));
    Q.time = T(1939, 1);
    assert.equal(PolishSecurity.openPresidentDue(Q), true, 'the election comes at once');
    engine.goToScene('polish_event_president_open');
    assert.match(page(engine), /Po śmierci prezydenta Romana Dmowskiego urząd sprawuje marszałek Sejmu Maciej Rataj, a Zgromadzenie Narodowe, czyli Sejm i Senat razem, wybiera nowego prezydenta na siedem lat\. Kandydatem prawicy jest Adolf Bniński/);
  }
  {
    const o = rightAt('pl', 1938, 12);
    PolishSecurity.chapterFourMonth(o.Q, T(1939, 1));
    assert.ok(notices(o.S).includes('2 stycznia 1939 roku zmarł Roman Dmowski, jeden z twórców endecji.'));
  }
  {
    const o = opened('pl');
    o.Q.time = T(1938, 12);
    PolishSecurity.chapterFourMonth(o.Q, T(1939, 1));
    assert.ok(!notices(o.S).some(n => /Dmowski/.test(n)), 'not under the sanacja');
  }
});

test('2.19 in chapter IV the option with Mościcki names the sanacja, not the dead Piłsudski, and changes only the relation with the sanacja', () => {
  const o = termEnds(rightAt('pl', 1936, 12)), {engine, Q, S} = o;
  engine.goToScene('polish_event_president_open');
  const camp = engine.getCurrentChoices().find(c => local(c.id) === '@camp');
  assert.ok(camp, 'the sanacja has a tenth of the Assembly');
  assert.equal(flat(camp.title), 'Popieramy Ignacego Mościckiego, kandydata sanacji');
  assert.match(flat(camp.subtitle), /^Koszt: 0 jednostek środków\. Stosunki z sanacją się poprawiają \(\+3\)/);
  assert.doesNotMatch(flat(camp.title) + flat(camp.subtitle), /Piłsudsk/);
  const pils = S.actors.relations.pilsudski, bbwr = S.actors.relations.bbwr;
  choose(engine, '@camp');
  assert.equal(S.actors.relations.pilsudski, pils);
  assert.equal(S.actors.relations.bbwr, Math.min(100, bbwr + 3));
});
