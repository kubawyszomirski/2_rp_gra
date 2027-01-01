'use strict';

// Z — 1.99 (stage 3 of chapter III, the rule of the camp; the user's decisions of 18 XII 2026): the prime ministers of the camp as in history
// (2A) and the name day of the Marshal in two versions, by our relations with the camp.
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
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => c.id === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => c.id === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
// The opening page, then month by month with press work until the condition holds.
function playUntil(engine, done) {
  const Q = engine.state.qualities;
  quietly(() => {
    engine.goToScene('polish_chapter_three');
    for (let n = 0; n < 5000 && !(engine.state.sceneId === 'main' && done(Q)); n++) {
      if (engine.state.sceneId === 'main') {
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'an action in ' + H.ym(Q.time));
        continue;
      }
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(open.length, 'a choice at ' + engine.state.sceneId);
      const c = ['begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn'].map(p => open.find(o => o.id && o.id.endsWith('.' + p))).find(Boolean) ||
        open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  assert.equal(engine.state.sceneId, 'main');
}
// A cabinet of PPS and PSL Wyzwolenie in a test Sejm, with the Treasury, Industry and Trade, Labour and Agriculture for PPS.
function ourCabinet(engine) {
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  Q.psl_wyzwolenie_relation = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_minority', mode: 'member'});
  });
  for (const k of ['finance', 'economic', 'labor', 'agriculture']) S.cabinet.portfolios[k] = 'pps';
  assert.deepEqual(S.cabinet.partner_ids, ['pps', 'psl_wyzwolenie']);
  S.chapter_three.opening_seen = Q.time;
  return Q;
}
const inputs = () => ({works_units: 0, works_output_pp: 0, credit_support: 0, orders_output_pp: 0, land_units: 0, agrarian_delta: 0});


test('1.99: the prime ministers of the camp change as in history, each with one sentence of the month page', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  assert.ok(S.cabinet.sanacja, 'the camp governs at the start');
  assert.equal(S.cabinet.pm, 'slawek');
  assert.equal(S.cabinet.pm_name, 'Walery Sławek');
  playUntil(engine, q => q.time >= T(1935, 4));
  const changes = S.history.reasons.filter(r => r.kind === 'camp_premier' && r.t >= T(1931, 1)).map(r => [H.ym(r.t), r.pm]);
  assert.deepEqual(changes, [['1931-05', 'prystor'], ['1933-05', 'jedrzejewicz'], ['1934-05', 'kozlowski'], ['1935-03', 'slawek']]);
  const notes = S.chapter_three.notices.filter(n => /urząd premiera/.test(n.text[1])).map(n => [H.ym(n.t), n.text[1]]);
  assert.equal(notes.length, 4);
  assert.deepEqual(notes[0], ['1931-05', 'Piłsudski powierza urząd premiera Aleksandrowi Prystorowi. Rząd sanacji prowadzi tę samą politykę.']);
  assert.equal(S.cabinet.pm_name, 'Walery Sławek');
});

test('1.99: the name day of the Marshal: a bouquet or nothing in opposition, a delegation or none with good relations', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1932, 4));
  const record = S.chapter_three.nameday;
  assert.ok(record, 'the name day came');
  assert.equal(H.ym(record.t), '1932-03');
  assert.equal(record.choice, 'bouquet', 'PPS in opposition with cool relations is offered the bouquet first');
  assert.equal(PolishSecurity.namedayDue(Q), false, 'once');
  // The other version: good relations with the camp.
  const fresh = january1931('en'), F = fresh.state.qualities;
  playUntil(fresh, q => q.time >= T(1932, 2));
  F.S.actors.relations.pilsudski = 70;
  F.time = T(1932, 3);
  delete F.S.chapter_three.nameday;
  assert.equal(PolishSecurity.namedayDue(F), true);
  PolishSecurity.namedayView(F);
  assert.equal(F.pl_c3n_good, 1);
  assert.match(F.pl_c3n_intro, /a delegation of the party/);
  assert.equal(PolishSecurity.namedayStatus(F, 'bouquet').available, false);
  const before = F.S.actors.relations.pilsudski;
  PolishSecurity.namedayChoose(F, 'delegation');
  assert.equal(F.S.actors.relations.pilsudski, before + 5);
  assert.match(F.pl_c3n_result, /A delegation of PPS/);
});

test('1.99: the Polish texts of the name day', () => {
  const engine = january1931('pl'), Q = engine.state.qualities;
  playUntil(engine, q => q.time >= T(1932, 2));
  Q.time = T(1932, 3);
  PolishSecurity.namedayView(Q);
  assert.match(Q.pl_c3n_intro, /^19 marca sanacja obchodzi imieniny Marszałka jak święto państwowe/);
  assert.match(Q.pl_c3n_intro, /może posłać Marszałkowi kwiaty\.$/);
});

// Plays to the month of an event and stops on its page.
function playToEvent(engine, sceneId, until) {
  const Q = engine.state.qualities;
  quietly(() => {
    engine.goToScene('polish_chapter_three');
    for (let n = 0; n < 5000 && engine.state.sceneId !== sceneId && Q.time < until; n++) {
      if (engine.state.sceneId === 'main') {
        assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'an action in ' + H.ym(Q.time));
        continue;
      }
      const open = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: c.id, ok: c.canChoose !== false})).filter(c => c.ok);
      const c = ['begin', 'opposition', 'own', 'reject', 'protest', 'refuse', 'condemn'].map(p => open.find(o => o.id && o.id.endsWith('.' + p))).find(Boolean) ||
        open.find(o => !/easy_discard|later/.test(o.id || '')) || open[0];
      engine.choose(c.i);
    }
  });
  assert.equal(engine.state.sceneId, sceneId, sceneId + ' came before ' + H.ym(until));
}

test('1.99: the summary courts of IX 1931 in opposition: three answers, a precedent and no speech after it', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_summary_courts', T(1931, 12));
  assert.equal(H.ym(Q.time), '1931-09');
  assert.match(page(engine), /29 sierpnia 1931 roku ukraińscy nacjonaliści zastrzelili Tadeusza Hołówkę/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['condemn', 'talks', 'silent']);
  const democracy = S.politics.democracy, speeches = S.politics.speeches.length, minorities = S.actors.relations.other_minorities_rep;
  choose(engine, 'polish_event_summary_courts.talks');
  assert.match(page(engine), /PPS żąda zamiast sądów doraźnych rozmów z partiami ukraińskimi/);
  assert.equal(S.chapter_three.courts.choice, 'talks');
  assert.equal(S.politics.democracy, democracy - 2);
  assert.equal(S.politics.speeches.length, speeches, 'no speech of Piłsudski after it');
  assert.ok(S.actors.relations.other_minorities_rep > minorities);
  assert.ok(S.chapter_two.precedents.some(p => p.id === 'summary_courts'));
  assert.equal(PolishSecurity.courtsDue(Q), false, 'once');
});

test('1.99: the summary courts with PPS in the cabinet of the camp: agree or protest and leave', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1931, 8));
  S.cabinet.pps_mode = 'member';
  Q.time = T(1931, 9);
  assert.equal(PolishSecurity.courtsDue(Q), true);
  PolishSecurity.courtsView(Q);
  assert.equal(Q.pl_c3c_member, 1);
  assert.match(Q.pl_c3c_intro, /Our ministers must agree or leave the cabinet\.$/);
  assert.equal(PolishSecurity.courtsStatus(Q, 'condemn').available, false);
  assert.equal(PolishSecurity.courtsStatus(Q, 'agree').available, true);
  PolishSecurity.courtsChoose(Q, 'leave');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.match(Q.pl_c3c_result, /its ministers leave the cabinet/);
});

test('1.99: the ban of the Camp of Great Poland in III 1933 and the camp without a verdict in VI 1934', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_owp_ban', T(1933, 6));
  assert.equal(H.ym(Q.time), '1933-03');
  assert.match(page(engine), /około stu dwudziestu tysięcy członków/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['support', 'equal', 'condemn']);
  choose(engine, 'polish_event_owp_ban.equal');
  assert.match(page(engine), /żeby następnym razem zakaz nie objął lewicy/);
  assert.equal(S.chapter_three.owp.choice, 'equal');
  // The camp in Bereza Kartuska: PPS in opposition reads one page; the pacification of 1930 came in chapter II.
  assert.ok(S.chapter_two.events.pacification);
  playToEvent(engine, 'polish_event_bereza', T(1934, 9));
  assert.equal(H.ym(Q.time), '1934-06');
  assert.match(page(engine), /pierwszy taki obóz powstaje w Berezie Kartuskiej/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['read']);
  const democracy = S.politics.democracy;
  choose(engine, 'polish_event_bereza.read');
  assert.equal(S.politics.democracy, democracy - 3);
  assert.match(page(engine), /Obóz w Berezie Kartuskiej zostaje/);
});

test('1.99: no camp without a verdict when the pacification never came', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1934, 5));
  delete S.chapter_two.events.pacification;
  Q.time = T(1934, 6);
  assert.equal(PolishSecurity.berezaDue(Q), false);
});

test('1.99: the insurance in one office in III 1933 and the verdict of the Brest trial in X 1933', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_insurance', T(1933, 6));
  assert.equal(H.ym(Q.time), '1933-03');
  assert.match(page(engine), /zasiłek chorobowy spadnie z 60 do 50 procent zarobku/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['good', 'too_little', 'against']);
  const trust = Object.keys(S.unions).map(id => S.unions[id].trust);
  choose(engine, 'polish_event_insurance.too_little');
  assert.deepEqual(Object.keys(S.unions).map(id => S.unions[id].trust), trust.map(v => Math.min(100, v + 2)));
  assert.match(page(engine), /emerytury należą się także robotnikom rolnym/);
  // The arrests of 1930 hit PPS in opposition and the strike did not free the prisoners.
  assert.equal(S.chapter_two.events.arrests.pps_mode, 'opposition');
  assert.ok(!S.chapter_two.events.arrests.freed);
  playToEvent(engine, 'polish_event_brest_trial', T(1934, 1));
  assert.equal(H.ym(Q.time), '1933-10');
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['prison', 'emigration']);
  choose(engine, 'polish_event_brest_trial.prison');
  assert.match(page(engine), /przez rok partia działa bez nich/);
  const r = S.party_orgs.press.restrictions.find(x => /^brest_prison/.test(x.id));
  assert.equal(r.reach_penalty, 5);
  assert.equal(r.expires_at, T(1933, 10) + 12);
});

test('1.99: no Brest trial after freed prisoners, an amnesty or with PPS in the cabinet', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1933, 9));
  Q.time = T(1933, 10);
  delete S.chapter_three.brest_trial;
  assert.equal(PolishSecurity.brestTrialDue(Q), true);
  S.chapter_two.events.arrests.freed = T(1930, 10);
  assert.equal(PolishSecurity.brestTrialDue(Q), false);
  delete S.chapter_two.events.arrests.freed;
  S.chapter_three.amnesty = {t: T(1932, 1)};
  assert.equal(PolishSecurity.brestTrialDue(Q), false);
  delete S.chapter_three.amnesty;
  S.cabinet.pps_mode = 'member';
  assert.equal(PolishSecurity.brestTrialDue(Q), false);
});

test('1.99: the election of the President in V 1933 under a strong camp: Mościcki wins, whoever PPS backs', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_president_1933', T(1933, 8));
  assert.equal(H.ym(Q.time), '1933-05');
  assert.match(page(engine), /^.*Prezydent Ignacy Mościcki kończy siedmioletnią kadencję/m);
  assert.match(page(engine), /Sanacja ponownie zgłasza Ignacego Mościckiego i ma w Zgromadzeniu większość, więc go wybierze\./);
  assert.match(page(engine), /Kandydatem PPS byłby [A-ZŻ]/);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['ours', 'rataj', 'camp', 'absent']);
  choose(engine, 'polish_event_president_1933.rataj');
  assert.equal(S.chapter_three.president.winner, 'ignacy_moscicki');
  assert.match(page(engine), /Ignacy Mościcki zostaje ponownie wybrany prezydentem\. Głosowanie: Ignacy Mościcki — 327 głosów; Maciej Rataj — 82 głosy\./);
  assert.equal(Q.polish_presidency.current.since, '1933-05-01');
  assert.equal(PolishSecurity.c3PresidentDue(Q), false, 'once');
});

test('1.99: the election of the President under a weak camp: the clubs decide, and the joint candidate can win', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1933, 4));
  // A weak camp: BBWR loses 60 deputies to the national democrats and 10 senators.
  const club = id => S.parliament.clubs.find(c => c.id === id);
  club('bbwr').seats -= 60; club('zln').seats += 60;
  S.senate.club_seats.bbwr -= 10; S.senate.club_seats.zln += 10;
  Q.time = T(1933, 5);
  assert.equal(PolishSecurity.c3PresidentDue(Q), true);
  PolishSecurity.c3PresidentView(Q);
  assert.match(Q.pl_c3p_intro, /but has no majority of the Assembly, so the votes of the other clubs decide\./);
  PolishSecurity.c3PresidentChoose(Q, 'rataj');
  assert.equal(S.chapter_three.president.winner, 'maciej_rataj');
  assert.equal(Q.polish_presidency.current.holder_name, 'Maciej Rataj');
  assert.match(Q.pl_c3p_result, /^Maciej Rataj is elected President\. The vote: Maciej Rataj — \d+ votes; Ignacy Mościcki — \d+ votes\. For the first time since 1926/);
});

test('1.99: our candidate comes from the strongest faction and strengthens it; no part in the vote leaves Mościcki alone', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1933, 4));
  Q.time = T(1933, 5);
  const f = S.actors.pps.factions;
  f.lewica.strength = 60; f.centrum.strength = 20; f.pilsudczycy.strength = 10;
  if (f.zwiazkowcy) f.zwiazkowcy.strength = 10;
  PolishSecurity.c3PresidentView(Q);
  assert.equal(Q.pl_c3p_ours, 'Put forward Norbert Barlicki');
  assert.match(Q.pl_c3p_ours_effect, /^The Left of PPS grow stronger \(\+5\)/);
  const before = f.lewica.dissent;
  const fresh = JSON.parse(JSON.stringify(S)), presidency = JSON.parse(JSON.stringify(Q.polish_presidency));
  PolishSecurity.c3PresidentChoose(Q, 'ours');
  assert.ok(f.lewica.dissent < before || f.lewica.dissent === 0);
  assert.equal(S.chapter_three.president.faction, 'lewica');
  // The Left draws the communists and the minorities: 31 of PPS, 5 of the KPP and 46 of the minorities.
  assert.match(Q.pl_c3p_result, /Ignacy Mościcki — 327 votes; Norbert Barlicki — 69 votes\./);
  // No part in the vote: Mościcki is the only candidate.
  Q.S = fresh;
  Q.polish_presidency = presidency;
  PolishSecurity.c3PresidentChoose(Q, 'absent');
  assert.equal(Q.pl_c3p_result, 'Ignacy Mościcki is elected President again. The vote: Ignacy Mościcki — 327 votes. PPS does not take part in the vote.');
});

test('1.99: the new constitution of I 1934: leaving the hall lets the strong camp pass it, in force from IV 1935', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_constitution', T(1934, 4));
  assert.equal(H.ym(Q.time), '1934-01');
  assert.match(page(engine), /upadnie, jeśli przeciw zagłosuje co najmniej 126 posłów\./);
  assert.match(page(engine), /Jeśli zostaniemy na sali, /);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['walkout', 'against']);
  choose(engine, 'polish_event_constitution.walkout');
  assert.match(page(engine), /Sanacja sama od razu przyjmuje swoją konstytucję\. Wejdzie w życie w kwietniu 1935 roku\./);
  const c = S.chapter_three.constitution;
  assert.equal(c.status, 'passed');
  assert.equal(c.in_force, T(1935, 4));
  assert.ok(S.chapter_three.notices.some(n => n.t === T(1935, 4) && /Wchodzi w życie nowa konstytucja/.test(n.text[1])));
  assert.equal(PolishSecurity.constitutionDue(Q), false);
  Q.time = T(1935, 3);
  assert.equal(PolishSecurity.constitutionDue(Q), false, 'no second try after it passed');
});

test('1.99: staying with the clubs close to us can stop the constitution; then the vote comes back in III 1935, and the 1921 one may stay', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1933, 12));
  Q.time = T(1934, 1);
  delete S.chapter_three.constitution;
  for (const id of ['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'jewish_rep', 'other_minorities_rep']) S.actors.relations[id] = 60;
  S.actors.relations.zln = 10; S.actors.relations.kpp = 10;
  const t = PolishSecurity.constitutionTally(S, 'against');
  assert.equal(t.no, 23 + 33 + 15 + 8 + 14 + 7 + 26);
  assert.equal(t.passes, false);
  PolishSecurity.constitutionView(Q);
  // Z — 2.09: the peasant parties united into the Stronnictwo Ludowe in III 1931, so it is named once.
  assert.match(Q.pl_c3k_intro, /If we stay in the hall, the People’s Party, the NPR, the Christian democrats, the Jewish deputies and the deputies of the other minorities will stay with us: 126 votes against\./);
  PolishSecurity.constitutionChoose(Q, 'against');
  assert.equal(S.chapter_three.constitution.status, 'rejected');
  assert.match(Q.pl_c3k_result, /^The constitution falls: 251 for and 126 against\. The camp announces that it will bring the constitution again\.$/);
  assert.equal(PolishSecurity.constitutionDue(Q), false);
  // Z — 2.42: the second try is a page without a choice of how to vote (rules-242.test.js); the card itself does not come back.
  Q.time = T(1935, 3);
  assert.equal(PolishSecurity.constitutionDue(Q), false);
  assert.equal(PolishSecurity.constitutionSecondDue(Q), true, 'the second try');
  S.parliament.clubs.find(c => c.id === 'bbwr').seats -= 60;
  S.parliament.speaker = {person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast'};
  PolishSecurity.constitutionSecondView(Q);
  assert.match(Q.pl_c3w2_intro, /The Constitution of 1921 stays in force\.$/);
  PolishSecurity.constitutionSecondChoose(Q);
  assert.equal(S.chapter_three.constitution.kept_1921, true);
  assert.equal(PolishSecurity.constitutionSecondDue(Q), false);
});

test('1.99: a weak camp without half of the Sejm cannot pass the constitution when the opposition leaves the hall', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1933, 12));
  Q.time = T(1934, 1);
  delete S.chapter_three.constitution;
  const club = id => S.parliament.clubs.find(c => c.id === id);
  club('bbwr').seats -= 60; club('zln').seats += 60;
  PolishSecurity.constitutionView(Q);
  assert.match(Q.pl_c3k_intro, /The camp has fewer, so if the opposition leaves the hall the vote will be void\./);
  PolishSecurity.constitutionChoose(Q, 'walkout');
  assert.equal(S.chapter_three.constitution.status, 'rejected');
  assert.match(Q.pl_c3k_result, /Fewer than half of the deputies stay, so the vote is void and the constitution falls\./);
});

test('1.99: the card „Warunki poparcia”: a weak camp that needs us gives public works and an amnesty, each once', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1932, 1));
  assert.equal(PolishSecurity.termsAvailable(Q), false, 'not under a strong camp in opposition');
  // A weak camp: BBWR loses 60 deputies to the national democrats; PPS backs it from outside, and the cabinet rests on BBWR and PPS.
  const club = id => S.parliament.clubs.find(c => c.id === id);
  club('bbwr').seats -= 60; club('zln').seats += 60;
  S.cabinet.pps_mode = 'external_support';
  S.cabinet.partner_ids = ['bbwr']; S.cabinet.supporter_ids = ['pps'];
  assert.equal(PolishGovernment.majorityWithoutPPS(S), false);
  assert.equal(PolishSecurity.termsAvailable(Q), true);
  assert.equal(PolishSecurity.termsStatus(Q, 'amnesty').available, true, 'the prisoners of 1930 are still in prison');
  PolishSecurity.termsChoose(Q, 'works');
  assert.equal(Q.pl_c3w_result, 'Sanacja ustępuje: przez dwa lata państwo zatrudnia bezrobotnych przy robotach publicznych.');
  assert.equal(PolishSecurity.termsStatus(Q, 'works').available, false);
  assert.equal(PolishSecurity.termsStatus(Q, 'works').reason, 'Sanacja już się na to zgodziła.');
  const psl = S.actors.relations.psl_piast;
  PolishSecurity.termsChoose(Q, 'amnesty');
  assert.match(Q.pl_c3w_result, /amnestia uwalnia więźniów z 1930 roku\. Sprawa brzeska zostaje zamknięta przed ostatecznym wyrokiem\.$/);
  assert.equal(S.actors.relations.psl_piast, psl + 4);
  assert.equal(PolishSecurity.termsAvailable(Q), false, 'both demands made');
  Q.time = T(1933, 10);
  assert.equal(PolishSecurity.brestTrialDue(Q), false, 'no verdict after the amnesty');
});

test('1.99: the public works won for our support lower unemployment for two years', () => {
  const at = (works) => {
    const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
    playUntil(engine, q => q.time >= T(1932, 1));
    if (works) S.chapter_three.terms = {works: {t: T(1932, 1), from: T(1932, 2), until: T(1932, 2) + 24}};
    playUntil(engine, q => q.time >= T(1933, 1));
    return S.economy.unemployment;
  };
  const without = at(false), withWorks = at(true);
  assert.ok(withWorks < without - 0.5, 'unemployment ' + withWorks.toFixed(1) + ' against ' + without.toFixed(1));
});

test('1.99: the financial crisis in VII 1931 for PPS in opposition: the user\'s words, at most twice', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playToEvent(engine, 'polish_event_finance_crisis', T(1931, 10));
  assert.equal(H.ym(Q.time), '1931-07');
  assert.match(page(engine), /^.*Po krachu banków w Austrii i w Niemczech/m);
  assert.match(page(engine), /PPS jest w opozycji, więc może tylko zabrać głos i wezwać związki\./);
  assert.deepEqual(ids(engine).map(id => id.split('.').pop()), ['people', 'protest', 'nothing']);
  assert.equal(flat(choice(engine, 'polish_event_finance_crisis.people').title), 'Ratować ludzi, nie przedsiębiorstwa');
  choose(engine, 'polish_event_finance_crisis.people');
  assert.match(page(engine), /PPS żąda, żeby pieniądze szły do bezrobotnych i zwolnionych/);
  assert.equal(S.chapter_three.finance.length, 1);
  // Not again within a year, and later only when the output falls and the budget is below zero.
  assert.equal(PolishSecurity.financeDue(Q), false);
  Q.time = T(1932, 8);
  S.economy.last_growth = 1;
  assert.equal(PolishSecurity.financeDue(Q), false, 'the output grows');
  S.economy.last_growth = -1;
  assert.equal(PolishSecurity.financeDue(Q), true, 'without our ministers the falling output is enough');
  S.cabinet.pps_mode = 'member'; S.economy.budget = 2;
  assert.equal(PolishSecurity.financeDue(Q), false, 'with our ministers the budget must be below zero');
  S.economy.budget = -1;
  assert.equal(PolishSecurity.financeDue(Q), true);
  S.cabinet.pps_mode = 'opposition';
  S.chapter_three.finance.push({t: Q.time, choice: 'nothing', orders: 0, from: Q.time + 1, until: Q.time + 1});
  Q.time = T(1934, 8);
  assert.equal(PolishSecurity.financeDue(Q), false, 'at most twice');
});

test('1.99: the financial crisis with PPS in the cabinet and behind it', () => {
  const engine = january1931('en'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1931, 6));
  Q.time = T(1931, 7);
  delete S.chapter_three.finance;
  S.cabinet.pps_mode = 'member';
  PolishSecurity.financeView(Q);
  assert.equal(Q.pl_c3f_mode, 'member');
  assert.equal(PolishSecurity.financeStatus(Q, 'people').available, false);
  const budget = S.economy.budget;
  PolishSecurity.financeChoose(Q, 'takeover');
  assert.equal(S.economy.budget, budget - 3);
  assert.deepEqual(S.chapter_three.finance[0], {t: T(1931, 7), choice: 'takeover', orders: 0.3, from: T(1931, 8), until: T(1932, 8)});
  // Behind a cabinet that has a majority without us, a vote against does not stop the rescue.
  delete S.chapter_three.finance;
  S.cabinet.pps_mode = 'external_support';
  assert.equal(PolishGovernment.majorityWithoutPPS(S), true);
  PolishSecurity.financeView(Q);
  assert.match(Q.pl_c3f_intro, /and it has a majority without us as well\.$/);
  PolishSecurity.financeChoose(Q, 'vote_against');
  assert.equal(S.chapter_three.finance[0].orders, 0.2);
  assert.equal(Q.pl_c3f_result, 'PPS votes against, but the cabinet passes the rescue and the cuts without us.');
});

test('1.99: the reform of the schools is an option of „Polityka oświatowa” only while PPS holds Education in chapter III', () => {
  const engine = january1931('pl'), Q = engine.state.qualities, S = Q.S;
  playUntil(engine, q => q.time >= T(1932, 2));
  assert.equal(PolishSecurity.schoolReformShown(Q), false, 'PPS has no ministers');
  // PPS in the cabinet of the camp with Education.
  S.cabinet.pps_mode = 'member';
  S.cabinet.partner_ids = S.cabinet.partner_ids.concat(['pps']);
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios || {}, {education: 'pps'});
  assert.equal(PolishSecurity.schoolReformShown(Q), true);
  PolishSecurity.schoolReformView(Q);
  assert.match(Q.pl_c3r_line, /^Koszt: 2 jednostki budżetu i decyzja miesiąca\. Sanacja reformuje szkoły, a nasz minister pilnuje/);
  const budget = S.economy.budget, rel = S.actors.relations.pilsudski;
  PolishSecurity.schoolReformChoose(Q);
  assert.equal(S.economy.budget, budget - 2);
  assert.equal(S.actors.relations.pilsudski, rel + 2);
  assert.equal(PolishSecurity.schoolReformShown(Q), false, 'once');
});
