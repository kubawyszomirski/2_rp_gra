'use strict';

// Z — 2.41, part A (31 XII 2026): the bugs of the rules found by the review of 2.40. The abuses at the elections of chapters III and IV (A1),
// the votes that turn the forecast over (A2), the election that ends the chapter (A3), Piłsudski after his death (A4), the balance of the
// chapters (A5), the road outside the Sejm after a rejected bill (A6), the land for settlers and the purge (A7), the protection against the
// pogroms (A8), the strikes of spring 1936 (A9), the cards of the 1920s in the 1930s (A10), PPS outside the government (A11), the revolution
// that ends our support (A12), the lone zeros (A14), and PPS that backs a cabinet and condemns it (A16, decision D8 A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
const local = id => String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const title = (engine, id) => tidy(flat(option(engine, id).title));
const line = (engine, id) => { const c = option(engine, id); return tidy(flat(c.canChoose === false && c.unavailableSubtitle ? c.unavailableSubtitle : c.subtitle)); };
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => tidy(flat(engine.ui.paragraphs));
const T = (y, m) => PolishRules.timeOf(y, m);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const clone = x => JSON.parse(JSON.stringify(x));
const saved = {};
const start = (file, key) => {
  if (!saved[key]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[key] = box.window[key];
  }
  return saved[key];
};
const wrap = engine => ({engine, Q: engine.state.qualities, S: engine.state.qualities.S});
const opened = (engine, scene) => {
  engine.goToScene(scene);
  choose(engine, 'begin');
  const c = wrap(engine);
  c.S.party_orgs.cash = 6;
  delete c.S.cooldowns.sanacja_stance;
  return c;
};
// June 1935: Piłsudski is dead, the cabinet of Walery Sławek governs, PPS is in opposition.
const june1935 = (lang = 'pl') => opened(dendry.restoreState(start('chapter4_start.js', 'PL_CHAPTER4_START'), lang), 'polish_chapter_four');
// January 1931: Piłsudski lives, the same premier, PPS is in opposition.
const january1931 = (lang = 'pl') => opened(dendry.restoreState(start('chapter3_start.js', 'PL_CHAPTER3_START'), lang), 'polish_chapter_three');
// A new game in July 1922.
const july1922 = (lang = 'pl') => { const c = wrap(dendry.startGame(1922, lang)); c.Q.sejm_first_election_completed = 1; return c; };
// Chapter II on the path of the sanacja, entered by a PPS that backs its cabinet: June 1926, and the same game before the events of 1928 and 1929.
const SUPPORT = ['labour', 'support', 'pilsudski', 'sanacja', 'dissolution', 'tolerate', 'abstain', 'accept', 'agree', 'silent', 'legality', 'trust', 'camp_joint',
  'bbwr_list', 'alone', 'daszynski_c2', 'own', 'committee', 'commission'];
const go = (engine, prefer) => {
  const all = engine.getCurrentChoices() || [], open = all.filter(c => c.canChoose !== false);
  for (const p of prefer) { const c = open.find(x => local(x.id) === p); if (c) { engine.choose(all.indexOf(c)); return; } }
  engine.choose(all.indexOf(open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0]));
};
const backing = {};
function backer(year) {
  if (!backing[1926]) quietly(() => {
    const engine = dendry.restoreState(start('html/chapter2_start.js', 'PL_CHAPTER2_START'), 'pl');
    engine.goToScene('polish_chapter_two');
    for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) go(engine, SUPPORT);
    assert.equal(engine.state.sceneId, 'main');
    backing[1926] = clone(engine.getExportableState());
    const Q = engine.state.qualities;
    const keep = {[T(1928, 7)]: 'lsi', [T(1929, 1)]: 'abuses', [T(1929, 3)]: 'colonels', [T(1929, 9)]: 'sabres'};
    for (let steps = 0; Q.time < T(1929, 10) && steps < 6000; steps++) {
      if (engine.state.sceneId !== 'main') { go(engine, SUPPORT); continue; }
      if (keep[Q.time] && !backing[keep[Q.time]]) backing[keep[Q.time]] = clone(engine.getExportableState());
      if (!(PolishRules.mainActionAvailable(Q) && H.runPath(engine, ['polish_party_sanacja_stance']))) H.runPath(engine, H.P.organize('industry'));
    }
    assert.equal(Q.time, T(1929, 10));
    assert.equal(Q.S.cabinet.pps_mode, 'external_support');
    backing[1929] = clone(engine.getExportableState());
  });
  return backing[year];
}
const modeOf = (S, mode) => Object.assign(S.cabinet, {pps_mode: mode, supporter_ids: mode === 'external_support' ? ['pps'] : []});
// The card of an event at a date, for a PPS that backs the cabinet, sits in it or stands in opposition.
function card(id, state, when, mode, prepare, lang = 'pl') {
  const c = wrap(dendry.restoreState(state, lang));
  c.Q.time = T(when[0], when[1]);
  modeOf(c.S, mode);
  if (prepare) prepare(c.S, c.Q);
  c.engine.goToScene('polish_event_' + id);
  return c;
}

// ---- A1

test('2.41 A1: in chapters III and IV the authorities of the sanacja annul votes: 16 points at most, nothing from a democracy of 65 on', () => {
  const VOTES = {bbwr: 30, pps: 20, zln: 20, psl_wyzwolenie: 10, psl_piast: 10, kpp: 10};
  const abuse = (c, democracy) => { const votes = clone(VOTES); c.S.politics.democracy = democracy; return {points: PolishSecurity.electionAbuse(c.Q, votes), votes}; };
  assert.deepEqual([PolishSecurity.LATE_ABUSE.pivot, PolishSecurity.LATE_ABUSE.span, PolishSecurity.LATE_ABUSE.max], [65, 3.5, 16]);
  for (const make of [january1931, june1935]) {
    const c = make('pl');
    if (c.S.parliament.next_election) c.S.parliament.next_election.law = null;
    assert.equal(abuse(c, 65).points, 0);
    const mild = abuse(c, 51);
    assert.equal(mild.points, 4, '(65 − 51) / 3.5');
    assert.equal(mild.votes.bbwr, 34);
    assert.ok(Math.abs(mild.votes.pps - (20 - 4 * 20 / 70)) < 1e-6, 'from the others in proportion to their votes');
    assert.ok(Math.abs(Object.values(mild.votes).reduce((a, b) => a + b, 0) - 100) < 1e-6);
    assert.equal(abuse(c, 5).points, 16, 'the cap');
    // The cabinet that is not of the sanacja annuls nothing.
    c.S.cabinet.sanacja = false;
    Object.assign(c.S.cabinet, {party: 'pps', pps_mode: 'member', partner_ids: ['pps', 'npr']});
    assert.equal(abuse(c, 5).points, 0);
  }
  // Under the electoral law of the sanacja the seats do not follow the votes.
  const law = june1935('pl');
  law.S.parliament.next_election = Object.assign({}, law.S.parliament.next_election, {law: 'sanacja'});
  assert.equal(abuse(law, 20).points, 0);
});

test('2.41 A1: the page of the result tells the player about the abuses from one point on', () => {
  const c = june1935('pl'), text = (points, party, name) => PolishSecurity.abuseResultText(c.Q, {abuse: {points, party, name}});
  assert.equal(text(11.6, 'bbwr', 'BBWR'), 'Władze unieważniały listy i głosy opozycji, więc BBWR ma w wyniku o około 12 punktów więcej, niż dali mu wyborcy.');
  assert.equal(text(1.2, 'bbwr', 'OZN'), 'Władze unieważniały listy i głosy opozycji, więc OZN ma w wyniku o około 1 punkt więcej, niż dali mu wyborcy.');
  assert.match(text(3, 'zln', null), /więc endecja ma w wyniku o około 3 punkty więcej, niż dali jej wyborcy\.$/);
  assert.equal(text(0.9, 'bbwr', 'BBWR'), '');
  assert.equal(PolishSecurity.abuseResultText(c.Q, {}), '', 'an older record of an election has no abuses');
  // The whole election of a spring under the cabinet of Sławek: the record of the result and the sentence of the page.
  const e = january1931('pl');
  e.S.politics.democracy = 30;
  Object.assign(e.Q, {time: T(1933, 3), year: 1933, month: 3, sejm_election_due: 1});
  e.S.parliament.next_election = Object.assign({}, e.S.parliament.next_election || {}, {validated: true, vote_date: '1933-03-05', time: T(1933, 3), id: 'test1933', law: null});
  e.engine.goToScene('sejm_election');
  choose(e.engine, 'calculate');
  const result = e.Q.sejm_results[e.Q.sejm_results.length - 1];
  assert.deepEqual([result.abuse.points, result.abuse.party, result.abuse.name], [10, 'bbwr', 'BBWR']);
  assert.match(page(e.engine), /Władze unieważniały listy i głosy opozycji, więc BBWR ma w wyniku o około 10 punktów więcej, niż dali mu wyborcy\./);
  assert.deepEqual(PolishRules.validateState(e.S), []);
});

// ---- A2

test('2.41 A2: a vote that turns the forecast over is won by 3–20 votes; the abstaining deputies move first, nobody falls below zero', () => {
  const turned = PolishProjects.turnedVote;
  const chamber = v => v.yes + v.no + v.abstain + v.absent;
  for (const counts of [{yes: 224, no: 0, abstain: 220}, {yes: 230, no: 150, abstain: 64}, {yes: 300, no: 144, abstain: 0}, {yes: 100, no: 244, abstain: 100},
    {yes: 60, no: 384, abstain: 0}, {yes: 0, no: 200, abstain: 244}]) {
    counts.present = counts.yes + counts.no + counts.abstain;
    for (const passes of [true, false]) {
      for (const draw of [0, 0.31, 0.5, 0.77, 0.9999]) {
        const v = turned(counts, passes, draw), win = passes ? v.yes - v.no : v.no - v.yes, why = JSON.stringify([counts, passes, draw, v]);
        assert.ok(v.yes >= 0 && v.no >= 0 && v.abstain >= 0 && v.absent >= 0, why);
        assert.equal(chamber(v), counts.present, 'the sum of the chamber ' + why);
        assert.equal(v.present, v.yes + v.no + v.abstain, why);
        const already = passes ? counts.yes - counts.no : counts.no - counts.yes;
        if (already < 3) assert.ok(win >= 3 && win <= 20, why);
        if (v.absent > 0) assert.equal(v.turned, counts.abstain, 'supporters or opponents stay away only when the abstaining do not suffice ' + why);
      }
    }
  }
  assert.deepEqual(turned({yes: 224, no: 0, abstain: 220, present: 444}, false, 0), {yes: 217, no: 220, abstain: 0, turned: 220, absent: 7, present: 437});
});

// The bill of the labour inspection in the spring of 1923, filed and brought to its vote with a chosen roll.
function bill(roll, id = 'labor_inspection', lang = 'pl') {
  const c = july1922(lang), {Q, S} = c;
  Object.assign(Q, {time: T(1923, 3), year: 1923, month: 3, month_actions: 0});
  S.party_orgs.cash = 6;
  const record = PolishProjects.lawCardRecord(S, id);
  Q.sejm_first_election_completed = 1;
  record.window_from = Q.time; record.window_until = Q.time + 3; // the card of the bill lies in the hand
  quietly(() => PolishProjects.billFile(Q, id, 'file'));
  const pending = PolishProjects.initiativeState(S).pending;
  if (roll !== null) S.rng.rolls['initiative:' + pending.id + ':t' + pending.filed_at + ':full'] = roll;
  Q.time += 1;
  Q.month += 1;
  S.turn.pending = null;
  Q.month_actions = 0;
  return c;
}

test('2.41 A2: the page of the vote names the deputies who were to abstain; a vote that follows the forecast keeps its counts', () => {
  const plain = bill(0.01), forecast = PolishProjects.initiativeCounts(plain.Q, 'labor_inspection', 0, 'pps');
  assert.equal(forecast.passed, true, 'the bill has a majority');
  const kept = PolishProjects.initiativeResolve(plain.Q, 'vote'), ballot = plain.S.ballots[plain.S.ballots.length - 1];
  assert.deepEqual([ballot.yes, ballot.no, ballot.abstain], [forecast.yes, forecast.no, forecast.abstain]);
  assert.doesNotMatch(kept, /mieli się wstrzymać|nie przyszła/);
  const over = bill(0.999), text = PolishProjects.initiativeResolve(over.Q, 'vote'), lost = over.S.ballots[over.S.ballots.length - 1];
  assert.equal(lost.result, 'failed');
  assert.ok(lost.no - lost.yes >= 3 && lost.no - lost.yes <= 20 && lost.yes >= 0, JSON.stringify(lost));
  assert.equal(lost.yes + lost.no + lost.abstain, forecast.present, 'nobody stays away');
  assert.match(text, /Część posłów, którzy mieli się wstrzymać, zagłosowała przeciw\./);
  assert.doesNotMatch(text, /nie przyszła na głosowanie/);
  assert.deepEqual(PolishRules.validateState(over.S), []);
});

// ---- A3

test('2.41 A3: only an election that ends the chapter says so, and PPS „wystawia własną listę”', () => {
  const G = PolishGovernment, c = july1922('pl');
  c.S.parliament.next_election = {id: 'x', time: T(1927, 11), date: '1927-11-06'};
  assert.equal(G.electionEndsChapter(c.Q), true, 'the next election of chapter I');
  c.Q.sejm_first_election_completed = 0;
  assert.equal(G.electionEndsChapter(c.Q), false, 'not the first one');
  const two = wrap(dendry.restoreState(backer(1926), 'pl'));
  assert.ok(two.S.parliament.next_election);
  assert.equal(G.electionEndsChapter(two.Q), false, 'the election at the end of the term in chapter II');
  two.S.chapter_two.dissolution = {dissolved_at: '1930-08-30', vote_date: '1930-11-16'};
  assert.equal(G.electionEndsChapter(two.Q), true, 'the election after the dissolution');
  for (const make of [january1931, june1935]) {
    const late = make('pl'), next = late.S.parliament.next_election;
    assert.ok(next && next.vote_date);
    assert.equal(G.electionEndsChapter(late.Q), false);
    late.Q.time = next.time - 1;
    const reminder = G.electionReminder(late.Q);
    late.engine.goToScene('main');
    if (reminder) assert.doesNotMatch(page(late.engine), /Te wybory (zakończą|kończą)|kończą rozdział/);
    if (/list/.test(reminder)) assert.match(reminder, /PPS wystawia własną listę/);
  }
  const files = ['source/rules/polish_government.js', 'source/i18n/pl/scenes/main.scene.json'];
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'), /PPS startuje z własnej listy/, f);
});

// ---- A4

test('2.41 A4: after the death of Piłsudski no speech of his is scheduled, a waiting one is closed as silence and his criticism does not come', () => {
  const alive = january1931('pl'), dead = june1935('pl');
  assert.deepEqual([PolishGovernment.pilsudskiDead(alive.S), PolishGovernment.pilsudskiDead(dead.S)], [false, true]);
  for (const c of [alive, dead]) { c.S.politics.speeches = []; c.speech = PolishPolitics.sanacjaSpeech(c.Q, 'test241'); }
  assert.ok(alive.speech);
  assert.deepEqual([dead.speech, dead.S.politics.speeches.length], [null, 0]);
  assert.equal(PolishPolitics.criticismDue(alive.Q), true);
  PolishPolitics.afterEvents(alive.Q);
  assert.equal(alive.S.politics.speeches[0].response, null, 'it waits for its answer for three months');
  // He dies while his speech waits for an answer.
  alive.S.actors.pilsudski.died_at = alive.Q.time;
  assert.equal(PolishPolitics.criticismDue(alive.Q), false);
  PolishPolitics.afterEvents(alive.Q);
  assert.equal(alive.S.politics.speeches[0].response, 'silence');
});

test('2.41 A4: a change of the relation with Piłsudski after his death moves the relation with the sanacja', () => {
  const {Q, S} = june1935('pl');
  S.actors.relations.pilsudski = 40;
  S.actors.relations.bbwr = 40;
  PolishGovernment.changeRelation(Q, 'pilsudski', -5, 'test:241');
  assert.deepEqual([S.actors.relations.pilsudski, S.actors.relations.bbwr], [40, 35]);
  const alive = january1931('pl');
  Object.assign(alive.S.actors.relations, {pilsudski: 40, bbwr: 40});
  PolishGovernment.changeRelation(alive.Q, 'pilsudski', -5, 'test:241');
  assert.deepEqual([alive.S.actors.relations.pilsudski, alive.S.actors.relations.bbwr], [35, 40]);
});

test('2.41 A4: the talks with the sanacja: the title in every month of its party, the relation they change, and the full relations', () => {
  for (const [y, m, name] of [[1935, 7, 'BBWR'], [1936, 5, 'sanacji'], [1937, 6, 'OZN']]) {
    const c = june1935('pl'), {Q, S, engine} = c;
    Q.time = T(y, m);
    quietly(() => { if (PolishSecurity.c4CampSettle) PolishSecurity.c4CampSettle(Q, Q.time); });
    S.actors.relations.bbwr = 40;
    S.actors.relations.pilsudski = 30;
    engine.goToScene('inter_party_relationships');
    assert.equal(title(engine, 'camp'), 'Rozmowy z sanacją');
    const text = line(engine, 'camp');
    assert.match(text, /^Koszt: 0 jednostek środków\. Spotykamy się z posłami (BBWR|OZN|sanacji)\. Nasze stosunki z sanacją: \S+( \S+)?; rozmowy je poprawią \(\+4\)\.$/, name);
    assert.doesNotMatch(text + title(engine, 'camp'), /z Sanacja|Piłsudski/);
    choose(engine, 'camp');
    assert.deepEqual([S.actors.relations.bbwr, S.actors.relations.pilsudski], [44, 30]);
  }
  const full = june1935('pl');
  full.S.actors.relations.bbwr = 100;
  full.engine.goToScene('inter_party_relationships');
  assert.equal(option(full.engine, 'camp').canChoose, false);
  assert.equal(line(full.engine, 'camp'), 'Nasze stosunki z sanacją są już tak dobre, jak to możliwe.');
});

test('2.41 A4: no sentence calls the coup „zamach majowy” or dates it for a game in which it came in another month', () => {
  for (const f of ['polish_event_pils_criticism', 'polish_event_sanacja_confidence', 'root']) {
    // Z — 2.48: the button of the year 1926 is in the user's words; a game begun there starts after the coup of May 1926.
    const text = fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes', f + '.scene.json'), 'utf8').replace('Rok 1926 – nazajutrz po zamachu majowym', '');
    assert.doesNotMatch(text, /zamachu? majow|zamachu z maja/, f);
  }
  assert.match(fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes/library.scene.json'), 'utf8'), /W grze obie zmiany konstytucji mogą wyglądać inaczej/);
});

test('2.41 A4: the election of a President after the death of Piłsudski speaks of the sanacja and of the united Stronnictwo Ludowe', () => {
  const c = june1935('pl'), {Q, S, engine} = c;
  const words = () => { PolishSecurity.c3PresidentView(Q); return [Q.pl_c3p_rataj_effect, Q.pl_c3p_camp_effect, Q.pl_c3p_absent_effect].join(' '); };
  const text = words();
  assert.match(text, /stosunki z sanacją się pogarszają/);
  assert.match(text, /Stosunki z sanacją się poprawiają/);
  assert.doesNotMatch(text, /Piłsudskim/);
  assert.match(text, PolishGovernment.slUnited(S) ? /Stosunki ze Stronnictwem Ludowym/ : /Stosunki z (obydwoma PSL|PSL „Piast”)/);
  const alive = january1931('pl');
  PolishSecurity.c3PresidentView(alive.Q);
  assert.match(alive.Q.pl_c3p_rataj_effect, /stosunki z Piłsudskim się pogarszają/);
  assert.ok(engine);
});

// ---- A5

test('2.41 A5: „Republika” in the balance of chapters III and IV follows the regime of the moment', () => {
  const verdict = c => PolishSecurity.lateRepublicVerdict(c.Q);
  const PASSED = {status: 'passed', in_force: T(1935, 4)};
  const camp = june1935('pl');
  camp.S.chapter_three.constitution = clone(PASSED);
  assert.equal(verdict(camp), 'sanacja rządzi na podstawie nowej konstytucji, a Sejm ma coraz mniej do powiedzenia');
  camp.S.chapter_three.constitution = {status: 'failed', in_force: null};
  assert.equal(verdict(camp), 'sanacja rządzi nadal, ale opozycja obroniła konstytucję z 1921 roku');
  const cabinet = (record, change) => {
    const c = june1935('pl');
    Object.assign(c.S.cabinet, {sanacja: false, supporter_ids: [], pps_mode: 'opposition', status: 'active', pm: null, imposed: null}, record);
    if (change) change(c.S);
    return verdict(c);
  };
  assert.equal(cabinet({party: 'zln', partner_ids: ['zln', 'pschd']}), 'prawica rządzi z poparciem Sejmu, a opozycja działa jawnie');
  assert.equal(cabinet({party: 'zln', partner_ids: ['zln', 'pschd']}, S => { S.chapter_four.right_law = {election_id: 'x', choice: 'nothing', won: null}; }),
    'prawica rządzi, a nowa ordynacja wyborcza osłabia opozycję w Sejmie');
  assert.equal(cabinet({party: 'zln', partner_ids: ['zln', 'pschd']}, S => { S.chapter_four.right_law = {election_id: 'x', choice: 'strike', won: true}; }),
    'prawica rządzi z poparciem Sejmu, a opozycja działa jawnie', 'a strike took the law back');
  assert.equal(cabinet({party: 'pps', partner_ids: ['pps', 'npr'], pps_mode: 'member'}), 'na czele rządu stoi PPS, a Sejm zachował kontrolę nad rządem');
  assert.equal(cabinet({party: 'psl_piast', partner_ids: ['psl_piast', 'npr']}), 'rządzi gabinet oparty na większości Sejmu, a Sejm zachował kontrolę nad rządem');
  assert.equal(cabinet({imposed: 'army_coup', sanacja: true, party: null, partner_ids: []}), 'wojskowi obalili rząd w zamachu stanu i rządzą bez kontroli Sejmu');
  const war = june1935('pl');
  war.S.chapter_three.revolution = {status: 'war', started_at: war.Q.time};
  assert.match(verdict(war), /^w kraju trwa wojna domowa/);
});

test('2.41 A5: at the end of August 1939 the balance names the present Marshal, and PPS „popierała rząd z zewnątrz” only in this chapter', () => {
  const c = june1935('pl'), {Q, S, engine} = c;
  S.parliament.speaker = {person_id: 'stanislaw_car', name: 'Stanisław Car', club_id: 'bbwr', since_t: T(1935, 10), acting: false};
  // A cabinet backed from January 1933 to the end: only the months of chapter IV count.
  Object.assign(S.cabinet, {formed_at: T(1933, 1), ended_at: null});
  modeOf(S, 'external_support');
  const from = S.chapter_four.started_at;
  Q.time = T(1939, 9);
  assert.equal(PolishGovernment.powerRecord(Q).support, Q.time - from);
  quietly(() => PolishInstitutions.endChapterIfDue(Q));
  assert.deepEqual([S.chapter.status, S.chapter.reason], ['ended', 'end_of_august_1939']);
  engine.goToScene('polish_chapter_report');
  const text = page(engine);
  assert.match(text, /Marszałek Sejmu: Stanisław Car\./);
  assert.doesNotMatch(text, /ustępującego Sejmu/);
  assert.match(text, /Popieraliśmy rząd z zewnątrz przez \d+ (miesiąc|miesiące|miesięcy)/);
  assert.doesNotMatch(text, /Tolerowanie rządów/i);
});

test('2.41 A5: the balance of chapter I after a victory of Piłsudski names the cabinet and the President that fell', () => {
  const state = (outcome, offer) => ({turning_point: {type: 'coup', outcome, offer: offer || null}, government: {prime_minister: 'Wincenty Witos'}});
  PolishRules.setLanguage('pl');
  const offices = s => PolishSecurity.coupOffices(s);
  assert.deepEqual(offices(state('pils_victory')), {label: 'Rząd obalony w zamachu', text: 'Wincenty Witos. Nowy rząd i nowego prezydenta poznamy na początku następnego rozdziału.', president_left: true});
  assert.deepEqual(offices(state('constitutional_compromise', 'coup.offer.cabinet_change')), {label: 'Rząd, który ustąpił', text: 'Wincenty Witos.', president_left: false});
  assert.deepEqual(offices(state('constitutional_compromise', 'coup.offer.amnesty')), {label: '', text: '', president_left: false}, 'the cabinet stays');
  assert.deepEqual(offices(state('legal_victory')), {label: '', text: '', president_left: false});
  const run = quietly(() => H.runCampaign('N_A', 1922)), saved0 = run.engine.getExportableState();
  assert.equal(run.engine.state.qualities.S.coup.outcome, 'pils_victory');
  const c = wrap(dendry.restoreState(saved0, 'pl'));
  c.engine.goToScene('polish_chapter_report');
  const text = page(c.engine);
  assert.match(text, /Rząd obalony w zamachu: Wincenty Witos\. Nowy rząd i nowego prezydenta poznamy na początku następnego rozdziału\./);
  assert.match(text, /Instytucje\. Prezydent, który ustąpił: Stanisław Wojciechowski\./);
  assert.doesNotMatch(text, /Rząd na koniec rozdziału/);
  // Had PPS sat in that cabinet, its ministers would have lost their posts.
  modeOf(c.S, 'member');
  c.engine.goToScene('polish_chapter_report');
  assert.match(page(c.engine), /Ministrowie PPS stracili stanowiska razem z całym rządem\./);
  assert.doesNotMatch(page(c.engine), /Rozdział kończymy z (ministrami|premierem)/);
});

test('2.41 A5: a Marshal elected President leaves the Marshal’s office after every election, and the page says why the Sejm votes again', () => {
  for (const make of [january1931, june1935]) {
    const c = make('pl'), {Q, S, engine} = c;
    S.parliament.speaker = {person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast', since_t: Q.time - 5, acting: false};
    assert.equal(PolishInstitutions.vacateSpeakerForPresidency(Q, 'ignacy_moscicki', '1933-05-08'), false, 'another winner');
    assert.equal(PolishInstitutions.vacateSpeakerForPresidency(Q, 'maciej_rataj', '1933-05-08'), true);
    assert.equal(S.parliament.speaker, null);
    Object.assign(Q.polish_presidency.current, {holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'elected'});
    assert.equal(PolishInstitutions.speakerDue(Q), true, 'the Sejm elects a new Marshal');
    engine.goToScene('polish_speaker_election');
    assert.match(page(engine), /Marszałek Sejmu Maciej Rataj został prezydentem i opuścił Sejm, więc Sejm wybiera nowego marszałka\./);
    choose(engine, ids(engine).find(id => option(engine, id).canChoose !== false));
    assert.doesNotMatch(page(engine), /Maciej Rataj — \d/, 'the President does not stand for the Marshal');
    assert.ok(S.parliament.speaker, page(engine));
    assert.equal(S.parliament.speaker_left, undefined);
    assert.deepEqual(PolishRules.validateState(S), []);
  }
});

test('2.41 A5: the balance of the coup in the Sejm tells of the workers of Warsaw only when PPS called them out', () => {
  const at = (side, militia) => {
    const c = wrap(dendry.restoreState(backer(1926), 'pl')), {Q, S} = c;
    S.chapter_two.switch = Object.assign({}, S.chapter_two.switch, {via: 'coup', t: Q.time});
    S.coup.attempt = Object.assign({}, S.coup.attempt, {resolution: Object.assign({}, S.coup.attempt.resolution, {stance: side}), organisations: militia ? {militia: {executing: 1}} : {}});
    PolishSecurity.chapterTwoBilansView(Q);
    return Q.pl_c2_b_toll;
  };
  assert.match(at('legal', false), /^Walki ograniczyły się do okolic Sejmu, gdzie obok wiernych rządowi oddziałów stanęli robotnicy Warszawy/);
  assert.match(at('pils', true), /gdzie obok oddziałów Piłsudskiego stanęli robotnicy Warszawy/);
  assert.match(at('neutral', false), /^Zamach w Sejmie obył się bez walk ulicznych/);
  assert.match(at('pils', false), /^Zamach w Sejmie obył się bez walk ulicznych/);
});

// ---- A6

test('2.41 A6: after a rejected bill the road outside the Sejm needs no action of the month and uses none; the money is still paid', () => {
  const c = bill(0.999), {Q, S} = c;
  PolishProjects.initiativeResolve(Q, 'vote');
  Q.month_actions = 1;
  const id = 'labor_inspection', road = ['o0', 'o1', 'o2'].find(k => PolishProjects.billOutsideStatus(Q, id, k, 'after').available);
  assert.ok(road, 'a road is open although the action of the month has been used');
  assert.equal(PolishProjects.billOutsideStatus(Q, id, road, 'card').available, false, 'from the card itself it needs the action');
  const cash = S.party_orgs.cash, count = S.history.actions.length, pending = clone(S.turn.pending || null);
  PolishProjects.billOutside(Q, id, road, 'after');
  assert.ok(S.party_orgs.cash <= cash);
  assert.equal(Q.month_actions, 1);
  assert.deepEqual(clone(S.turn.pending || null), pending, 'no action of the month');
  const action = S.history.actions[S.history.actions.length - 1];
  assert.equal(S.history.actions.length, count + 1);
  assert.deepEqual([action.action_id, action.where, action.cost_t], ['parliament.bill.' + id + '.' + road, 'after', 0]);
  assert.deepEqual(PolishRules.validateState(S), []);
});

// ---- A7

test('2.41 A7: the land for settlers shows the cost it takes and every relation it changes; the purge that restores „Wyzwolenie” is the purge of the ludowcy', () => {
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'source/i18n/pl/scenes/party_affairs/polish_party_unity.scene.json'), 'utf8')).lines;
  const centrum = Object.values(map).filter(v => /działacz\w* Centrum/.test(v)), ludowcy = Object.values(map).filter(v => /przywraca|odbudowuje|odtwarza|odradza/.test(v) && /Wyzwolenie/.test(v));
  assert.ok(centrum.length && centrum.every(v => !/Wyzwolenie/.test(v)), centrum.join(' | '));
  assert.equal(ludowcy.length, 1, 'one sentence of the purge restores the party: ' + ludowcy.join(' | '));
  const dry = fs.readFileSync(path.join(ROOT, 'source/scenes/party_affairs/polish_party_unity.scene.dry'), 'utf8');
  const part = id => dry.slice(dry.indexOf('\n@' + id + '\n')).split(/\n@/)[1];
  assert.doesNotMatch(part('expel_centrum'), /Wyzwolenie/);
  assert.match(part('expel_chlopi'), /restores PSL “Wyzwolenie”/);
  const c = july1922('pl'), {Q, S, engine} = c;
  Q.time = T(1926, 2);
  Object.assign(S.cabinet, {party: 'pps', partner_ids: ['pps', 'psl_wyzwolenie'], supporter_ids: [], pps_mode: 'member', status: 'active', sanacja: false});
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {agriculture: 'pps'});
  engine.goToScene('polish_gov_land');
  const settlers = line(engine, 'settlers');
  assert.match(settlers, /^Koszt: \d+ jednost(ka|ki|ek) budżetu i decyzja miesiąca\. Ziemia trafia najpierw do Polaków\. Stosunki z PSL „Piast” się poprawiają \(\+5\), ale mniejszości mniej ufają PPS \(−6\), a stosunki z klubami ukraińskim i białoruskim \(−10\) i żydowskim \(−5\) się pogarszają\./);
  assert.equal(settlers.match(/^Koszt: [^.]+/)[0], line(engine, 'compensated').match(/^Koszt: [^.]+/)[0], 'as the parcellation with compensation');
  const relations = clone(S.actors.relations);
  choose(engine, 'settlers');
  assert.equal(S.actors.relations.psl_piast - relations.psl_piast, 5);
  assert.deepEqual(['other_minorities_rep', 'jewish_rep'].filter(k => k in relations).map(k => S.actors.relations[k] - relations[k]), [-10, -5]);
});

// ---- A8

const oursAt = (lang, y, m) => {
  const c = june1935(lang), S = c.S;
  c.Q.time = T(y, m);
  Object.assign(S.cabinet, {party: 'pps', partner_ids: ['pps', 'npr', 'psl_wyzwolenie'], supporter_ids: [], sanacja: false, pps_mode: 'member', status: 'active', pm: null,
    pm_name: 'Mieczysław Niedziałkowski'});
  Object.assign(S.cabinet.portfolios, {labor: 'pps', interior: 'pps', economic: 'pps', education: 'pps', agriculture: 'psl_wyzwolenie', finance: 'expert', justice: 'expert',
    reichswehr: 'expert', foreign: 'expert'});
  return c;
};

test('2.41 A8: the protection against the pogroms is paid by the state, also with a deficit and an empty party treasury', () => {
  const c = oursAt('pl', 1936, 5), {S, engine} = c;
  S.party_orgs.cash = 0;
  S.economy.budget = -3;
  engine.goToScene('polish_event_c4_pogroms_ours');
  assert.equal(title(engine, 'send'), 'Wysyłamy policję i wojsko');
  assert.match(line(engine, 'send'), /^Koszt: 1 jednostka budżetu\. /);
  choose(engine, 'send');
  assert.deepEqual([S.party_orgs.cash, S.economy.budget], [0, -4]);
  assert.deepEqual(PolishRules.validateState(S), []);
});

// ---- A9

test('2.41 A9: the strikes of spring 1936 wait while industry strikes, a dispute waits or the action of the month is used, and are dropped after the window', () => {
  const c = june1935('pl'), {Q, S} = c;
  Q.time = T(1936, 3);
  Q.month_actions = 0;
  // No dispute at all; then one of ours, on strike or waiting for an answer.
  const dispute = (branch, status, kind) => {
    S.strikes.records = {};
    for (const b of Object.keys(S.unions)) if (S.unions[b]) S.unions[b].strike = null;
    if (!branch) return;
    S.strikes.records['strike-241'] = {id: 'strike-241', kind, status, branches: [branch], participants: {}, demands: [], started_at: status === 'active' ? Q.time : null, offer: null,
      repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [],
      history: [], outcome: null, ended_at: null};
    S.unions[branch].strike = 'strike-241';
  };
  const due = () => PolishSecurity.strikes4Due(Q), government = () => PolishUnions.springOpen(Q, 'government');
  dispute();
  assert.deepEqual([due(), government()], [true, true]);
  Q.month_actions = 1;
  assert.equal(due(), false, 'the action of the month is used');
  Q.month_actions = 0;
  dispute('industry', 'active', 'own');
  assert.deepEqual([due(), government()], [false, false], 'industry is on strike');
  dispute('rail', 'negotiating', 'harvest');
  assert.deepEqual([due(), government()], [false, false], 'another dispute waits for its answer');
  dispute();
  Q.time = T(1936, 4);
  assert.equal(due(), true, 'it waited inside its window');
  c.engine.goToScene('polish_event_c4_strikes');
  assert.deepEqual((c.engine.getCurrentChoices() || []).filter(x => x.canChoose !== false).map(x => local(x.id)), ['wide', 'small', 'restrain']);
  Q.time = T(1936, 7);
  assert.equal(due(), false, 'dropped at the end of the window');
});

test('2.41 A9: under our own government the strikes wait in the same way', () => {
  const c = oursAt('pl', 1936, 3), {Q, S} = c;
  S.strikes.records = {};
  for (const b of Object.keys(S.unions)) if (S.unions[b]) S.unions[b].strike = null;
  S.strikes.records['strike-241'] = {id: 'strike-241', kind: 'own', status: 'active', branches: ['industry'], participants: {}, demands: [], started_at: Q.time, offer: null, repression: null,
    response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: [], outcome: null, ended_at: null};
  S.unions.industry.strike = 'strike-241';
  PolishSecurity.chapterFourMonth(Q, T(1936, 3));
  assert.ok(!PolishSecurity.c4Card(S, 'strikes'), 'it waits');
  S.strikes.records = {};
  S.unions.industry.strike = null;
  PolishSecurity.chapterFourMonth(Q, T(1936, 4));
  assert.equal(PolishSecurity.c4Card(S, 'strikes').choice, 'government');
});

// ---- A10

test('2.41 A10: the line towards Piłsudski in the army is no card under the sanacja, from chapter III on or after his death', () => {
  const open = c => PolishParty.stanceAvailable(c.Q, 'pils_influence');
  const one = july1922('pl');
  one.Q.time = T(1924, 6);
  assert.equal(open(one), true, 'chapter I after he left the army');
  one.S.actors.pilsudski.died_at = 1;
  assert.equal(open(one), false);
  assert.equal(open(january1931('pl')), false);
  assert.equal(open(june1935('pl')), false);
  assert.equal(open(wrap(dendry.restoreState(backer(1926), 'pl'))), false);
});

const lies = (c, id) => Object.assign(PolishProjects.lawCardRecord(c.S, id), {window_from: c.Q.time, window_until: c.Q.time + 3});
const billCard = (c, id) => { lies(c, id); PolishProjects.billCardView(c.Q, id); return c.Q; };
test('2.41 A10: the bill on the oversight of the army speaks of the Inspector General after a coup of the sanacja, and of the sanacja after the death of Piłsudski', () => {
  const one = july1922('pl');
  one.Q.time = T(1925, 6);
  const early = billCard(one, 'army_oversight').pl_bill_intro;
  assert.doesNotMatch(early, /Generaln\w+ Inspektor\w* Sił Zbrojnych, przewidziany/);
  const three = january1931('pl'), after = billCard(three, 'army_oversight').pl_bill_intro;
  assert.equal(after, 'Od 1926 roku przygotowaniem wojska do wojny kieruje Generalny Inspektor Sił Zbrojnych, przewidziany na wodza naczelnego. Przed Sejmem odpowiada za wojsko tylko minister. Możemy wnieść ustawę, która podporządkuje Generalnego Inspektora ministrowi.');
  const four = june1935('pl');
  four.Q.time = T(1937, 2);
  assert.match(billCard(four, 'army_oversight').pl_bill_intro, /^Od 1936 roku Generalny Inspektor Sił Zbrojnych, przewidziany na wodza naczelnego, wydaje wytyczne ministrowi spraw wojskowych\./);
  const words = Object.keys(four.Q).filter(k => /^pl_bill_/.test(k) && typeof four.Q[k] === 'string').map(k => four.Q[k]).join(' ');
  assert.doesNotMatch(words, /[Ss]tosunki z Piłsudskim/);
  // Every effect of the card after his death moves the relation with the sanacja, and the absent faction does not react.
  four.S.actors.pps.factions.pilsudczycy.spent = true;
  Object.assign(four.S.actors.relations, {pilsudski: 30, bbwr: 50});
  billCard(four, 'army_oversight');
  assert.doesNotMatch(four.Q.pl_bill_skip_line + four.Q.pl_bill_file_line, /piłsudczy/i);
  Object.assign(four.S.cabinet, {sanacja: false, party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'npr'], pps_mode: 'opposition'});
  PolishProjects.billSkip(four.Q, 'army_oversight');
  assert.deepEqual([four.S.actors.relations.pilsudski, four.S.actors.relations.bbwr], [30, 53]);
  // The compromise that quotes the government of 1924 is left to chapters I and II.
  const deals = c => {
    const seats = {pps: 40, psl_wyzwolenie: 180, npr: 140, psl_piast: 30, pschd: 14, zln: 40};
    c.S.parliament.clubs.forEach(k => { k.seats = seats[k.id] || 0; });
    c.Q.month_actions = 0;
    c.S.turn.pending = null;
    lies(c, 'army_oversight');
    PolishProjects.billFile(c.Q, 'army_oversight', 'file');
    Object.assign(c.Q, {time: c.Q.time + 1, month_actions: 0});
    c.S.turn.pending = null;
    return PolishProjects.initiativeVoteView(c.Q).deals.map(d => d.key);
  };
  one.S.politics.cases.military_case = {id: 'military_case', kind: 'military', status: 'open', subject: 'test', opened_at: one.Q.time};
  assert.ok(deals(one).includes('c0'));
  Object.assign(three.S.cabinet, {sanacja: false, party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'npr'], pps_mode: 'opposition'});
  const late = deals(three);
  assert.ok(late.includes('c1') && !late.includes('c0'), 'chapter III: ' + late);
});

test('2.41 A10: from September 1932 the card on abortion quotes the penal code in force, and nobody can defend its draft; our minister keeps the clause for certain', () => {
  const before = january1931('pl'), after = january1931('pl');
  before.Q.time = T(1932, 8);
  after.Q.time = T(1932, 9);
  assert.doesNotMatch(billCard(before, 'abortion').pl_bill_intro, /Kodeks karny z 1932 roku/);
  assert.equal(billCard(after, 'abortion').pl_bill_intro, 'Kodeks karny z 1932 roku pozwala lekarzowi przerwać ciążę tylko wtedy, gdy wymaga tego zdrowie kobiety albo gdy ciąża jest skutkiem przestępstwa. ' +
    'Możemy wnieść ustawę, która znosi karę dla kobiety i lekarza.');
  assert.equal(after.Q.pl_bill_o0_show, 0);
  PolishProjects.lawCardRecord(after.S, 'abortion').history.push({t: T(1931, 3), kind: 'outside', key: 'o0', where: 'card', success: true});
  assert.match(billCard(after, 'abortion').pl_bill_intro, /a także z powodu ciężkiego położenia materialnego kobiety\. W każdym innym wypadku kobiecie i lekarzowi grozi kara\. Możemy wnieść ustawę, która znosi karę dla kobiety i lekarza\.$/);
  // PPS holds the Ministry of Justice before that date.
  const ours = january1931('pl'), {Q, S} = ours;
  Q.time = T(1931, 5);
  Q.month_actions = 0;
  Object.assign(S.cabinet, {party: 'pps', partner_ids: ['pps', 'npr'], supporter_ids: [], sanacja: false, pps_mode: 'member', status: 'active', pm: null, pm_name: 'Mieczysław Niedziałkowski'});
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {justice: 'pps'});
  billCard(ours, 'abortion');
  assert.deepEqual([Q.pl_bill_o0_show, Q.pl_bill_o0_title], [1, 'Nasz minister zostawia przepis w projekcie kodeksu']);
  assert.match(Q.pl_bill_o0_line, /^Koszt: decyzja miesiąca\. /);
  const text = PolishProjects.billOutside(Q, 'abortion', 'o0', 'card');
  assert.match(text, /przepis na pewno zostaje w kodeksie/);
  assert.equal(PolishProjects.lawCardRecord(S, 'abortion').history.slice(-1)[0].success, true);
});

// ---- A11

const follow = (kind, member) => {
  const c = july1922('pl'), {Q, S} = c;
  S.chapter.initiatives = S.chapter.initiatives || {pending: null, records: {}};
  const law = kind === 'cartel' ? 'public_works' : 'unemployment';
  S.chapter.initiatives.records[law] = {level: null, until: null, filings: 0, plus_used: false,
    history: [{t: 10, kind: 'enacted', deal: 'c1', variant: kind === 'cartel' ? 'employment' : 'limited'}]};
  if (kind !== 'cartel') {
    S.projects['test-worker_protection'] = {id: 'test-worker_protection', type: 'worker_protection', status: 'operating', authorized: true, variant: 'limited'};
    S.economy.unemployment = 8;
  }
  if (member) Object.assign(S.cabinet, {pps_mode: 'member', partner_ids: ['pps', 'psl_piast', 'npr'], supporter_ids: []});
  // Z — 2.45: one follow-up a month; the match monopoly of 1925 and the stewards of the union funds do not come before the matter of the test.
  Object.assign(PolishProjects.followState(S), {done: {match_monopoly: 1}, last: {stewards: 40}});
  Q.time = 41;
  PolishProjects.followScan(Q, 41);
  Q.time = 42;
  assert.equal(PolishProjects.followupAvailable(Q, kind), true, kind);
  PolishProjects.followupView(Q, kind);
  return c;
};

test('2.41 A11: on the cards of the benefit fund and of the cartel PPS outside the cabinet demands and supports, and does not pay or govern', () => {
  const inside = follow('fund_crisis', true).Q;
  assert.deepEqual([inside.pl_fu_b_title, inside.pl_fu_c_title], ['Zaostrzamy warunki zasiłku', 'Podnosimy składki']);
  const needed = follow('fund_crisis', false), {Q, S} = needed;
  assert.deepEqual([Q.pl_fu_a_title, Q.pl_fu_b_title, Q.pl_fu_c_title], ['Żądamy, by skarb pokrył deficyt', 'Popieramy zaostrzenie warunków zasiłku', 'Popieramy wyższe składki']);
  // The government needs our votes: it pays; with a majority of its own it refuses.
  const club = {bbwr: 0, pps: 40, psl_piast: 140, pschd: 60, zln: 150, psl_wyzwolenie: 34, npr: 20};
  S.parliament.clubs.forEach(k => { k.seats = club[k.id] || 0; });
  Object.assign(S.cabinet, {party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'], supporter_ids: [], pps_mode: 'opposition', status: 'active'});
  PolishProjects.followupView(Q, 'fund_crisis');
  assert.match(Q.pl_fu_a_line, /^Koszt: 0 jednostek środków\. Rząd ma większość bez nas, więc odmówi i sam obniży zasiłki, ale bezrobotni zobaczą, że stoimy po ich stronie\./);
  const budget = S.economy.budget, text = PolishProjects.followupChoose(Q, 'fund_crisis', 'a');
  assert.match(text, /Rząd odmawia i sam obniża zasiłki, ale bezrobotni widzą, że stoimy po ich stronie\./);
  assert.equal(S.economy.budget, budget, 'nothing from the budget');
  const cartel = follow('cartel', false).Q;
  assert.equal(cartel.pl_fu_a_title, 'Nie sprzeciwiamy się wyższym cenom');
  assert.equal(follow('cartel', true).Q.pl_fu_a_title, 'Płacimy wyższe ceny');
});

// ---- A12

// A strike of ours in December 1933 that may become a revolution, as in rules-208, while PPS backs a weak cabinet of the sanacja.
function readyToRise(mode) {
  const c = january1931('pl'), {Q, S} = c;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(k => { k.seats = SEATS[k.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  Q.time = T(1933, 12);
  modeOf(S, mode);
  S.actors.kpp_channel.contact_open = true;
  S.actors.relations.kpp = 75;
  PolishGovernment.syncRelations(Q);
  S.actors.relations.psl_wyzwolenie = 50;
  PolishGovernment.writeRelationMirrors(Q);
  Object.assign(S.militia, {stage: 2, strength: 600, banned: false});
  S.unions.rail.readiness = 50;
  S.unions.industry.readiness = 30;
  PolishRules.profileState(S).seeds.radicalism = 20;
  PolishRules.profileState(S).adopted.push({id: 'radicalism', t: Q.time - 12});
  S.actors.pps.strategy.ussr_stance = 'none';
  S.strikes.records['strike-241'] = {id: 'strike-241', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.5}, started_at: Q.time, offer: null,
    repression: null, response_phase: 1, response_answered: 0, awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [],
    history: [], outcome: null, ended_at: null};
  S.unions.rail.strike = 'strike-241';
  PolishSecurity.revolutionSettle(Q, Q.time);
  S.turn.pending = null;
  Q.month_actions = 0;
  Q.time += 1;
  return c;
}

test('2.41 A12: a revolution of ours ends our support of the cabinet, and the page of its result says so', () => {
  for (const crush of [0.99, 0.0001]) {
    const c = readyToRise('external_support'), {Q, S} = c;
    assert.equal(PolishSecurity.revolutionOfferDue(Q), true);
    S.rng.rolls['revolution:crush'] = crush;
    PolishSecurity.revolutionChoose(Q, 'alone');
    assert.equal(S.cabinet.pps_mode, 'opposition');
    assert.ok(!(S.cabinet.supporter_ids || []).includes('pps'));
    assert.match(Q.pl_rv_result, /^PPS cofa poparcie dla rządu\. /, 'crush ' + crush);
    const left = S.chapter_two.events.stances.slice(-1)[0];
    assert.deepEqual([left.choice, left.via, left.t], ['opposition', 'revolution', Q.time]);
  }
  const free = readyToRise('opposition');
  PolishSecurity.revolutionOfferDue(free.Q);
  free.S.rng.rolls['revolution:crush'] = 0.99;
  PolishSecurity.revolutionChoose(free.Q, 'alone');
  assert.doesNotMatch(free.Q.pl_rv_result, /cofa poparcie|odchodzą z rządu/);
  const quiet = readyToRise('external_support');
  if (PolishSecurity.revolutionOfferDue(quiet.Q)) PolishSecurity.revolutionChoose(quiet.Q, 'stay');
  assert.equal(quiet.S.cabinet.pps_mode, 'external_support', 'no revolution, no change');
});

// ---- A14

const loneZero = text => assert.doesNotMatch(text, /(^|[\s.:;,])0($|[\s.](?! jednostek))/m, text);
test('2.41 A14: a page whose sentence is not set prints no zero', () => {
  // The criticism of Piłsudski without the warning, the pacification without Ukrainian partners.
  const c = wrap(dendry.restoreState(backer(1929), 'pl'));
  modeOf(c.S, 'opposition');
  c.S.politics.speeches.push({id: 'speech_241', t: c.Q.time, topic: 'sejm', institution: 'sejm', dispute: 1, response: null, resolved: false});
  delete c.Q.pl_crit_warning;
  c.engine.goToScene('polish_event_pils_criticism');
  loneZero(page(c.engine));
  const p = card('pacification', backer(1929), [1930, 10], 'external_support', (S, Q) => { delete Q.pl_c2_pc_partners; });
  loneZero(page(p.engine));
  assert.match(page(p.engine), /PPS może mówić tylko przez swoją prasę i swoich ludzi\.$/m);
  // No insertion of a variable that the rules leave empty stands in these three scenes without its condition.
  for (const [file, name] of [['polish_event_pils_criticism', 'pl_crit_warning'], ['polish_event_pacification', 'pl_c2_pc_partners']]) {
    const dry = fs.readFileSync(path.join(ROOT, 'source/scenes', file + '.scene.dry'), 'utf8');
    const all = dry.split('[+ ' + name + ' +]').length - 1, safe = dry.split('[? if ' + name + ' :').length - 1;
    assert.ok(all > 0 && all === safe, file + ': ' + all + ' / ' + safe);
  }
  const congress = fs.readFileSync(path.join(ROOT, 'source/rules/polish_security.js'), 'utf8');
  assert.match(congress, /pl_c2_cg_social_cost = leaving\.length > 1 \? [^;]+: '\.'\);/);
});

// ---- A16

const OUT = 'PPS wycofuje poparcie dla rządu i przechodzi do opozycji.';
const MILD = 'Nasza wiarygodność spada (−2), bo dalej głosujemy za rządem, który krytykujemy.';
const late = S => { S.chapter_three.opening_seen = 1; };
const EVENTS = {
  sanacja_amendment: [1926, [1926, 7]],
  sanacja_confidence: [1926, [1926, 9]],
  landowners: [1926, [1926, 10]],
  press_decree: [1926, [1926, 11], S => { S.politics.due = S.politics.due || {}; S.politics.due.polish_event_press_decree = 'decree:1'; }],
  hromada: [1926, [1927, 1]],
  lsi_congress: ['lsi', [1928, 8]],
  sanacja_abuses: ['abuses', [1929, 2]],
  colonels: ['colonels', [1929, 4]],
  sejm_sabres: ['sabres', [1929, 10], S => { S.chapter_two.events.no_confidence = [{passed: true}]; }],
  pacification: [1929, [1930, 10]],
  lsi_vienna: [1931, [1931, 7], late],
  summary_courts: [1931, [1931, 9], late],
  constitution: [1931, [1934, 1], late],
  berlin_declaration: [1931, [1934, 2], late],
};
const event = (id, mode, lang) => {
  const [state, when, prepare] = EVENTS[id];
  return card(id, state === 1931 ? start('chapter3_start.js', 'PL_CHAPTER3_START') : backer(state), when, mode, (S, Q) => {
    // The relation and the currents far from their limits, so that each effect counts in full.
    S.actors.relations.pilsudski = 50;
    for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 40, spent: false});
    S.actors.pps.credibility = 50;
    if (prepare) prepare(S, Q);
  }, lang);
};
const measure = (id, choice, mode) => {
  const c = event(id, mode), {S, Q, engine} = c, f = S.actors.pps.factions;
  const before = {r: S.actors.relations.pilsudski, c: S.actors.pps.credibility, p: f.pilsudczycy.dissent, m: f.centrum.dissent, l: f.lewica.dissent};
  choose(engine, choice);
  const now = S.actors.pps.factions, r = x => Math.round(x * 100) / 100;
  return {c, text: page(engine), mode: S.cabinet.pps_mode, pause: S.cooldowns.sanacja_stance === undefined ? null : S.cooldowns.sanacja_stance - Q.time,
    left: (S.chapter_two.events.stances || []).slice(-1)[0] || null,
    effects: [r(S.actors.relations.pilsudski - before.r), r(now.pilsudczycy.dissent - before.p), r(now.centrum.dissent - before.m), r(now.lewica.dissent - before.l),
      r(S.actors.pps.credibility - before.c)]};
};

// [option, title, „via”, [relation, piłsudczycy, Centrum, Lewica, credibility]]
const SHARP = {
  sanacja_amendment: [['reject', 'Głosuj przeciw noweli i wycofaj poparcie', 'amendment', [-6, 8, -2, -3, 0]]],
  sanacja_confidence: [['condemn', 'Potęp obejście wotum nieufności i wycofaj poparcie', 'confidence', [-6, 8, -2, -2, 0]]],
  press_decree: [['counter', 'Wnieś o uchylenie rozporządzenia i wycofaj poparcie', 'press_decree', [-6, 8, -2, -2, 0]]],
  sanacja_abuses: [['tribunal', 'Wnieś o postawienie ministra przed Trybunałem Stanu i wycofaj poparcie', 'abuses', [-6, 8, -2, -3, 0]]],
  sejm_sabres: [['defend', 'Bronimy Sejmu i wycofujemy poparcie', 'sabres', [-6, 8, -1, -3, 2]], ['street', 'Wychodzimy na ulice i wycofujemy poparcie', 'sabres', [-8, 8, 4, -4, 0]]],
  colonels: [['condemn', 'Potęp rządy oficerów i wycofaj poparcie', 'colonels', [-6, 8, -1, -2, 0]]],
  pacification: [['condemn', 'Potępiamy te metody i wycofujemy poparcie', 'pacification', [-6, 8, -1, -2, 1]]],
  constitution: [['walkout', 'Wychodzimy z sali i wycofujemy poparcie', 'constitution', [-6, 8, -1, -2, 0]],
    ['against', 'Zostajemy, głosujemy przeciw i wycofujemy poparcie', 'constitution', [-6, 8, -1, -3, 0]]],
  summary_courts: [['condemn', 'Potępiamy sądy doraźne i wycofujemy poparcie', 'courts', [-6, 8, -1, -3, 0]]],
};
const signed = n => (n < 0 ? '−' : '+') + Math.abs(n);

test('2.41 A16: a sharp condemnation by a PPS that backs the cabinet ends the support, with the stronger of the two effects and never their sum', () => {
  for (const [id, list] of Object.entries(SHARP)) for (const [choice, name, via, effects] of list) {
    const why = id + '.' + choice, view = event(id, 'external_support');
    assert.equal(title(view.engine, choice), name, why);
    const text = line(view.engine, choice);
    assert.match(text, /^Koszt: 0 jednostek środków\. PPS przechodzi do opozycji\. /, why);
    const m = measure(id, choice, 'external_support');
    assert.ok(m.text.includes(OUT), why + ': ' + m.text);
    assert.equal(m.mode, 'opposition', why);
    assert.deepEqual([m.left.choice, m.left.via, m.left.t, m.pause], ['opposition', via, m.c.Q.time, 12], why);
    assert.deepEqual(m.effects, effects, why);
    // The line names each of these numbers.
    for (const n of effects.slice(0, 4)) assert.ok(text.includes('(' + signed(n) + ')'), why + ' ' + signed(n) + ': ' + text);
    assert.equal(PolishSecurity.sanacjaStanceAvailable(m.c.Q), false, why + ': the card of the stance pauses');
    assert.deepEqual(PolishRules.validateState(m.c.S), [], why);
  }
});

test('2.41 A16: a PPS in opposition condemns as before: its own titles, no word about the support and no record of leaving', () => {
  for (const [id, list] of Object.entries(SHARP)) for (const [choice] of list) {
    const view = event(id, 'opposition'), why = id + '.' + choice;
    assert.doesNotMatch(title(view.engine, choice), /poparcie/, why);
    assert.doesNotMatch(line(view.engine, choice), /przechodzi do opozycji|dalej głosujemy/, why);
    const m = measure(id, choice, 'opposition');
    assert.doesNotMatch(m.text, /wycofuje poparcie/, why);
    assert.ok(!m.left || !m.left.via || m.left.t < m.c.Q.time, why); // Z — 2.47: the prepared game itself left the cabinet earlier
  }
  assert.ok(!ids(event('sanacja_amendment', 'opposition').engine).includes('abstain'), 'the abstention is only for a supporter');
});

test('2.41 A16: a mild protest of a supporter keeps the support and costs credibility', () => {
  for (const [id, choice, credibility] of [['landowners', 'condemn', -2], ['lsi_congress', 'dictatorship', -2], ['lsi_vienna', 'dictatorship', -2], ['berlin_declaration', 'criticise', -2]]) {
    const why = id + '.' + choice;
    assert.ok(line(event(id, 'external_support').engine, choice).includes(MILD), why + ': ' + line(event(id, 'external_support').engine, choice));
    assert.ok(!line(event(id, 'opposition').engine, choice).includes('Nasza wiarygodność spada'), why);
    const backs = measure(id, choice, 'external_support'), other = measure(id, choice, 'opposition');
    assert.equal(backs.mode, 'external_support', why);
    assert.equal(backs.effects[4] - other.effects[4], credibility, why);
    assert.deepEqual(backs.effects.slice(0, 4), other.effects.slice(0, 4), why + ': the other effects as before');
  }
  const abstain = event('sanacja_amendment', 'external_support');
  assert.match(page(abstain.engine), /Większość Sejmu jest za, a rząd, który popieramy, liczy na nasze głosy\./);
  assert.equal(line(abstain.engine, 'abstain'), 'Koszt: 0 jednostek środków. Nowela i tak przejdzie. Nasza wiarygodność spada (−2), a niezadowolenie piłsudczyków wzrasta (+2), ale stosunki z Piłsudskim się nie zmieniają.');
  assert.deepEqual(measure('sanacja_amendment', 'abstain', 'external_support').effects, [0, 2, 0, 0, -2]);
  const accept = event('colonels', 'external_support');
  assert.equal(title(accept.engine, 'accept'), 'Nadal popieraj rząd');
  assert.equal(line(accept.engine, 'accept'), 'Koszt: 0 jednostek środków. Niezadowolenie Lewicy PPS wzrasta (+2), a nasza wiarygodność spada (−2).');
  assert.deepEqual(measure('colonels', 'accept', 'external_support').effects, [0, 0, 0, 2, -2]);
});

test('2.41 A16: PPS does not call fascist a cabinet it backs or sits in', () => {
  for (const id of ['lsi_congress', 'lsi_vienna']) {
    for (const [mode, text] of [['external_support', 'PPS nie może nazwać faszyzmem rządu, który sama popiera.'], ['member', 'PPS nie może nazwać faszyzmem rządu, w którym sama zasiada.']]) {
      const c = event(id, mode);
      assert.equal(option(c.engine, 'fascism').canChoose, false, id + ' ' + mode);
      assert.equal(line(c.engine, 'fascism'), text);
    }
    assert.notEqual(option(event(id, 'opposition').engine, 'fascism').canChoose, false, id);
  }
});

test('2.41 A16: the introductions for a supporter', () => {
  assert.match(page(event('sanacja_confidence', 'external_support').engine), /gabinet sanacji, który utrzymuje się w Sejmie także dzięki PPS\./);
  assert.match(page(event('hromada', 'external_support').engine), /a minister spraw wewnętrznych rządu, który popieramy, zapowiada jej rozwiązanie\./);
  assert.doesNotMatch(page(event('hromada', 'opposition').engine), /który popieramy/);
  assert.match(page(event('sanacja_abuses', 'opposition').engine), /Sejm może postawić ministra przed Trybunałem Stanu\./);
  assert.equal(title(event('landowners', 'external_support').engine, 'condemn'), 'Skrytykuj sojusz z ziemiaństwem w „Robotniku”');
  assert.ok(ids(event('constitution', 'external_support').engine).includes('for'), 'a supporter may also vote for the constitution');
  // English says the same.
  const en = event('sanacja_amendment', 'external_support', 'en');
  assert.equal(title(en.engine, 'reject'), 'Vote against the amendment and withdraw our support');
  assert.match(line(en.engine, 'reject'), /^Cost: 0 resources\. PPS goes into opposition\./);
});
