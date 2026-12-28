'use strict';

// Z — 2.10 (stage 7 of chapters III–IV, the user's decisions 1A–7A of 27 XII 2026): the skeleton of chapter IV, June 1935 – August 1939.
// The balance of chapter III leads into chapter IV; May 1935 passes without a decision and the opening page comes in June 1935. Piłsudski is
// dead: agreements with him expire and the piłsudczycy in PPS lose half of their strength to the Centre. The party of the sanacja is called
// „Sanacja” from XI 1935 and OZN from II 1937 while it governs, ZNR in opposition; the President appoints Kościałkowski (X 1935) and
// Składkowski (V 1936). Under the constitution of 1935 the Sejm is elected on 8 IX 1935 and 6 XI 1938. The recovery continues, with the
// investments of the sanacja from VII 1936. The chapter ends after August 1939 with its balance and the epilogue (since 2.23).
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
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const T = (y, m) => PolishRules.timeOf(y, m);
const saved = {};
const load = (file, name) => {
  if (!saved[file]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[file] = box.window[name];
  }
  return saved[file];
};
const june1935 = (lang = 'en') => dendry.restoreState(load('chapter4_start.js', 'PL_CHAPTER4_START'), lang);
const opened = (lang = 'en') => {
  const engine = june1935(lang), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  return {engine, Q, S: Q.S};
};

// The answers of a PPS in opposition: the press and the organising every month, the own way on the cards.
// Z — 2.11: PPS stands under the law of the sanacja (so it keeps its MPs) and restrains the strikes of the spring of 1936.
const PREFER = ['begin', 'opposition', 'own', 'own_c4', 'reject', 'protest', 'refuse', 'condemn', 'run', 'restrain'];
function play(engine, until) {
  const Q = engine.state.qualities, S = Q.S, seen = [];
  quietly(() => {
    for (let n = 0; n < 20000; n++) {
      const id = engine.state.sceneId;
      if (until(Q, S, id)) return;
      if (id === 'main') { assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'no main action'); continue; }
      seen.push([PolishRules.yearOf(Q.time) + '-' + PolishRules.monthOf(Q.time), id]);
      const options = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: local(c.id).slice(1), ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(options.length, 'no choice at ' + id);
      const c = PREFER.map(p => options.find(o => o.id === p)).find(Boolean) || options.find(o => !/easy_discard|later/.test(o.id)) || options[0];
      engine.choose(c.i);
    }
    assert.fail('the chapter did not end');
  });
  return seen;
}

test('2.10: chapter III leads into chapter IV; May 1935 passes and the opening page of June 1935 says who governs', () => {
  const engine = june1935(), Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishRules.chapterNumber(S), 4);
  assert.equal(S.chapter.status, 'active');
  assert.equal(S.chapter_three_closed.number, 3);
  assert.equal(S.chapter_three_closed.reason, 'pilsudski_death');
  assert.equal(S.chapter_four.entered_at, T(1935, 5));
  assert.equal(S.actors.pilsudski.died_at, T(1935, 5));
  assert.equal(Q.time, T(1935, 6));
  assert.equal(PolishSecurity.lateChapter(S), true);
  assert.equal(PolishSecurity.lateOpen(S), false, 'the cards of chapter III wait for the opening page');
  engine.goToScene('polish_chapter_four');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.opening');
  const text = page(engine);
  assert.match(text, /June 1935/);
  assert.match(text, /After the death of Piłsudski the struggle begins over who will lead Poland/);
  assert.match(text, /The fourth chapter lasts until August 1939/);
  assert.match(text, /Walery Sławek/);
  assert.match(text, /Edward Rydz-Śmigły/);
  assert.equal(S.chapter_four.regime, 'camp');
  choose(engine, '@begin');
  assert.equal(engine.state.sceneId, 'main');
  assert.ok(S.chapter_four.opening_seen);
  assert.equal(PolishSecurity.lateOpen(S), true);
});

test('2.10: the Polish opening page', () => {
  const engine = june1935('pl');
  engine.goToScene('polish_chapter_four');
  const text = page(engine);
  assert.match(text, /Czerwiec 1935/);
  assert.match(text, /Po śmierci Piłsudskiego zaczyna się walka o to, kto pokieruje Polską\./);
  assert.match(text, /Czwarty rozdział trwa do sierpnia 1939 roku\./);
  assert.doesNotMatch(text, /\bobóz\b|\bobozu\b/);
  PolishRules.setLanguage('en');
});

test('2.10: the piłsudczycy stay in PPS but lose half of their strength and of their seats to the Centre', () => {
  const engine = june1935(), Q = engine.state.qualities, S = Q.S, f = S.actors.pps.factions;
  // In the scripted game the faction is exhausted by its two splits, so nothing moves.
  assert.equal(f.pilsudczycy.spent, true);
  assert.equal(PolishParty.weakenPilsudczycy(Q), null);
  f.pilsudczycy.spent = false;
  f.pilsudczycy.strength = 20; f.centrum.strength = 50; f.lewica.strength = 20; f.zwiazkowcy.strength = 10;
  const club = S.parliament.clubs.find(c => c.id === 'pps');
  club.faction_seats = Object.assign({}, club.faction_seats, {pilsudczycy: 9, centrum: 20});
  const out = PolishParty.weakenPilsudczycy(Q);
  assert.deepEqual(out, {strength: 10, seats: 4});
  assert.equal(Math.round(f.pilsudczycy.strength), 10);
  assert.equal(Math.round(f.centrum.strength), 60);
  assert.equal(club.faction_seats.pilsudczycy, 5);
  assert.equal(club.faction_seats.centrum, 24);
  assert.ok(S.history.reasons.some(r => r.kind === 'pilsudczycy_after_death'));
});

test('2.10: an agreement with Piłsudski himself expires at his death; a cabinet of Piłsudski outside the sanacja falls', () => {
  const engine = june1935(), Q = engine.state.qualities, S = Q.S;
  S.agreements.pils_test = {id: 'pils_test', status: 'active', variant: 'toleration', history: []};
  S.actors.pilsudski.agreement_id = 'pils_test';
  const out = PolishSecurity.pilsudskiDies(Q);
  assert.equal(out.agreement, 'toleration');
  assert.equal(S.agreements.pils_test.status, 'expired');
  assert.equal(S.agreements.pils_test.history[0].kind, 'pilsudski_death');
  assert.equal(out.cabinet, null, 'the cabinet of the sanacja goes on');
});

test('2.10: the party of the sanacja is „Sanacja” from XI 1935 and OZN from II 1937 while it governs, ZNR in opposition', () => {
  const {Q, S} = opened();
  assert.equal(Q.party_names.bbwr, 'BBWR');
  PolishSecurity.campNameMonth(Q, T(1935, 10));
  assert.equal(Q.party_names.bbwr, 'BBWR');
  PolishSecurity.campNameMonth(Q, T(1935, 11));
  assert.equal(Q.party_names.bbwr, 'Sanacja');
  assert.equal(Q.pl_sanacja_desc, 1);
  // Z — 2.14: the card „Obóz Zjednoczenia Narodowego” gives the name in II–IV 1937; the notice of the month only when the card could not come.
  PolishSecurity.campNameMonth(Q, T(1937, 2));
  assert.equal(Q.party_names.bbwr, 'Sanacja');
  PolishSecurity.campNameMonth(Q, T(1937, 5));
  assert.equal(Q.party_names.bbwr, 'OZN');
  assert.equal(Q.pl_ozn_desc, 1);
  assert.equal(S.chapter_two.camp_name, 'ozn');
  // In opposition the party of the sanacja is ZNR, as in chapter II.
  const engine2 = june1935(), Q2 = engine2.state.qualities;
  Q2.S.cabinet.sanacja = false;
  PolishSecurity.campNameMonth(Q2, T(1935, 7));
  assert.equal(Q2.party_names.bbwr, 'ZNR');
  assert.match(Q2.S.chapter_four.camp_renamed.text[0], /Union for the Repair of the Republic \(ZNR\)/, 'told on the opening page');
});

test('2.10: under the constitution of 1935 the Sejm is elected on 8 IX 1935 and 6 XI 1938; without it the term of five years counts', () => {
  const {Q, S} = opened();
  assert.equal(S.chapter_three.constitution.status, 'passed');
  assert.equal(PolishSecurity.c4Elections(Q, T(1935, 6)), null, 'the order of the President comes in July 1935');
  assert.equal(PolishSecurity.c4Elections(Q, T(1935, 7)), 'y1935');
  assert.equal(S.parliament.next_election.vote_date, '1935-09-08');
  assert.equal(PolishSecurity.c4Elections(Q, T(1935, 8)), null, 'once');
  // Without the new constitution nothing changes.
  const engine2 = june1935(), Q2 = engine2.state.qualities;
  const before = Q2.S.parliament.next_election.vote_date;
  Q2.S.chapter_three.constitution.status = 'rejected';
  Q2.S.chapter_three.constitution.in_force = null;
  assert.equal(PolishSecurity.c4Elections(Q2, T(1935, 7)), null);
  assert.equal(Q2.S.parliament.next_election.vote_date, before);
});

test('2.10: the investments of the sanacja come with the recovery: orders from VII 1936, the Central Industrial District from II 1937', () => {
  const {S} = opened();
  const shock = S.economy.shocks.find(s => s.id === 'chapter_four:growth_1936_39');
  assert.ok(shock);
  assert.equal(shock.starts_at, T(1936, 6));
  assert.equal(S.economy.shocks.find(s => s.id === 'chapter_three:revival_1934_35').ends_at, T(1936, 6));
});

test('2.10: the whole chapter under the sanacja: premiers, names, elections, the Marshal, May Day, unemployment, the end after August 1939', () => {
  const engine = june1935(), Q = engine.state.qualities, S = Q.S;
  const premiers = {}, names = {}, unemployment = {};
  const seen = play(engine, (Q, S, id) => {
    const key = PolishRules.yearOf(Q.time) + '-' + PolishRules.monthOf(Q.time);
    if (S.cabinet) premiers[key] = S.cabinet.pm_name;
    names[key] = Q.party_names.bbwr;
    unemployment[key] = S.economy.unemployment;
    return S.chapter.status === 'ended' && /polish_chapter_report/.test(id);
  });
  assert.equal(premiers['1935-9'], 'Walery Sławek');
  assert.equal(premiers['1935-11'], 'Marian Zyndram-Kościałkowski');
  assert.equal(premiers['1936-6'], 'Felicjan Sławoj Składkowski');
  assert.equal(names['1935-10'], 'BBWR');
  assert.equal(names['1936-1'], 'Sanacja');
  assert.equal(names['1937-3'], 'OZN');
  const ballots = Q.sejm_results.map(r => r.ballot_date);
  assert.ok(ballots.includes('1935-09-08') && ballots.includes('1938-11-06'), ballots.join(', '));
  assert.ok(seen.some(s => s[0] === '1935-9' && s[1] === 'polish_speaker_election.choice_c4'), 'the Marshal of 1935');
  assert.deepEqual(seen.filter(s => s[1] === 'polish_event_mayday').map(s => s[0]), ['1936-4', '1937-4', '1938-4', '1939-4']);
  assert.ok(unemployment['1935-7'] > 22, 'about a quarter out of work in 1935');
  assert.ok(unemployment['1939-7'] > 12 && unemployment['1939-7'] < 17, 'about 15% in 1939: ' + unemployment['1939-7']);
  assert.equal(Q.time, T(1939, 9));
  assert.equal(S.chapter.number, 4);
  assert.equal(S.chapter.reason, 'end_of_august_1939');
  assert.equal(engine.state.sceneId.split('.')[0], 'polish_chapter_report');
  assert.equal(Q.pl_report_heading, 'The end of the fourth chapter');
  assert.match(page(engine), /Turning point\. August 1939 is over\. The fourth chapter ends here\./);
  assert.match(page(engine), /This report describes the state of the country and the party at the end of the fourth chapter\./);
  assert.ok(ids(engine).includes('@epilog') && !ids(engine).includes('@chapter4'));
  choose(engine, '@epilog');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.epilog');
  // Z — 2.23: the epilogue of September 1939 under the cabinet of the sanacja, then the page of the end.
  assert.match(page(engine), /On 1 September 1939 at dawn German troops cross the borders of Poland/);
  assert.match(page(engine), /The cabinet of the sanacja leaves the capital in the first week of the war/);
  assert.match(page(engine), /workers of PPS form volunteer battalions\. The capital defends itself\./);
  assert.doesNotMatch(page(engine), /\d+%|\(\+|\(−/, 'no numbers in the epilogue');
  choose(engine, '@end');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.end');
  assert.deepEqual(ids(engine), ['@polish_chapter_report', '@achievements', '@new_game']);
  assert.ok(Q.S.achievements.earned.september !== undefined, 'To September');
  assert.equal(Q.S.achievements.earned.premier_september, undefined);
});

test('2.10: the Marshal of the Sejm in chapter IV — the candidate of the sanacja or the candidate of PPS, in Polish', () => {
  assert.equal(PolishInstitutions.speakerCampName({S: {chapter: {number: 4}}, time: T(1935, 9)}, false), 'Stanisław Car');
  assert.equal(PolishInstitutions.speakerCampName({S: {chapter: {number: 4}}, time: T(1938, 11)}, false), 'Wacław Makowski');
  PolishRules.setLanguage('pl');
  assert.equal(PolishInstitutions.speakerCampName({S: {chapter: {number: 4}}, time: T(1935, 9)}, true), 'Stanisława Cara');
  assert.equal(PolishInstitutions.speakerCampName({S: {chapter: {number: 3}}, time: T(1930, 12)}, true), 'Kazimierza Świtalskiego');
  PolishRules.setLanguage('en');
  const engine = june1935('pl'), Q = engine.state.qualities;
  engine.goToScene('polish_chapter_four');
  choose(engine, '@begin');
  play(engine, (Q, S, id) => id === 'polish_speaker_election.choice_c4');
  assert.match(page(engine), /Sanacja wysuwa Stanisława Cara|BBWR wysuwa Stanisława Cara/);
  assert.match(page(engine), /PPS może wysunąć własnego kandydata/);
  choose(engine, '@own_c4');
  const run = Q.S.parliament.speaker_elections.slice(-1)[0];
  assert.equal(run.instance, 'speaker_chapter_four');
  assert.deepEqual(run.candidates.map(c => c.id).sort(), ['pps_candidate', 'stanislaw_car']);
  PolishRules.setLanguage('en');
});

test('2.10: the President is elected again in chapter IV, also when one was elected in chapter III', () => {
  const {Q, S} = opened();
  // Mościcki was re-elected in 1933 for seven years: no election in chapter IV under the sanacja.
  assert.equal(PolishSecurity.openPresidentDue(Q), false);
  // Another government and a term that ends in June 1936: the election of chapter III does not block it.
  S.chapter_three.president_last = {t: T(1933, 5)};
  S.cabinet.sanacja = false;
  Q.polish_presidency.current.since = '1929-06';
  Q.time = T(1936, 6);
  assert.equal(PolishSecurity.openPresidentDue(Q), true);
  S.chapter_four.president_last = {t: Q.time};
  assert.equal(PolishSecurity.openPresidentDue(Q), false, 'once in chapter IV');
});

// Z — 2.20: a win no longer ends chapter III, so this page is left only for a game saved after such an end before 2.20.
test('2.10 (2.20): after a chapter III ended by a victorious revolution in a save from before 2.20 the chapter IV page closes the game', () => {
  const engine = june1935(), Q = engine.state.qualities, S = Q.S;
  S.chapter = S.chapter_three_closed;
  S.chapter.reason = 'revolution';
  delete S.chapter_four;
  engine.goToScene('polish_chapter_four');
  assert.equal(engine.state.sceneId, 'polish_chapter_four.soviet');
  assert.match(page(engine), /The revolution has won, and the story of this game ends here\./);
  assert.deepEqual(ids(engine), ['@polish_chapter_report', '@achievements', '@new_game']);
});
