'use strict';

// Z — 2.11 (the user's decisions of 27 XII 2026 on the plan of 2.11): five common cards of chapter IV, 1935–1936, and the electoral laws.
// „Komuniści proponują zjednoczony front” (VIII 1935: a united popular front, a pact of non-aggression or a refusal; while the front lasts the ludowcy refuse a
// joint list and a cabinet with PPS), „Wybory bez prawdziwego wyboru” (the law of the sanacja of 1935: 208 MPs, a boycott or our people where the
// assemblies admit them; the choice holds in 1938), „Rząd zmienia ordynację” (a cabinet of the right with a majority of its own: a boycott,
// a political strike or nothing), „Strajki wiosny 1936” (III 1936: the page of a strike or restraint; Lwów in IV 1936 on the month page and in
// the card of the czyn), „Proces w Moskwie” (VIII 1936) and „Pogrzeb Daszyńskiego” (XI 1936, one choice).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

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
const at = (lang, y, m) => {
  const o = opened(lang);
  o.Q.time = T(y, m);
  o.S.party_orgs.cash = 6;
  return o;
};

// A PPS in opposition: the press and the organising every month; the answers to the cards from `prefer`.
function play(engine, prefer, until) {
  const Q = engine.state.qualities, S = Q.S, seen = [];
  quietly(() => {
    for (let n = 0; n < 20000; n++) {
      const id = engine.state.sceneId;
      if (until(Q, S, id)) return;
      if (id === 'main') { assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'no main action'); continue; }
      seen.push([PolishRules.yearOf(Q.time) + '-' + PolishRules.monthOf(Q.time), id]);
      const options = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: local(c.id).slice(1), ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(options.length, 'no choice at ' + id);
      const c = id === 'polish_union_agenda.setup' ? options.find(o => o.id === 'launch') :
        ['begin', 'opposition', 'own', 'own_c4', 'reject', 'protest'].concat(prefer).map(p => options.find(o => o.id === p)).find(Boolean) ||
        options.find(o => !/easy_discard|later/.test(o.id)) || options[0];
      engine.choose(c.i);
    }
    assert.fail('the game did not reach the point');
  });
  return seen;
}

test('2.11 „Komuniści proponują zjednoczony front”: once in VIII–X 1935 while PPS has no ministers, in the user\'s words', () => {
  const {engine, Q, S} = at('pl', 1935, 7);
  assert.equal(PolishSecurity.front4Due(Q), false, 'not before August 1935');
  Q.time = T(1935, 8);
  assert.equal(PolishSecurity.front4Due(Q), true);
  engine.goToScene('polish_event_c4_front');
  const text = page(engine);
  assert.match(text, /^Komuniści proponują zjednoczony front\n/);
  assert.match(text, /Na kongresie w Moskwie doszło do zmiany linii Międzynarodówki Komunistycznej: komuniści mają teraz szukać porozumienia z socjalistami przeciw faszyzmowi\. KPP proponuje nam wspólny front, a kierownictwo partii musi odpowiedzieć\./);
  assert.deepEqual(ids(engine), ['@front', '@pact', '@refuse']);
  const titles = engine.getCurrentChoices().map(c => flat(c.title));
  assert.deepEqual(titles, ['Zawieramy z komunistami jednolity front ludowy', 'Zawieramy pakt o nieagresji, ale nie wchodzimy w bliższą współpracę', 'Odmawiamy']);
  const subs = engine.getCurrentChoices().map(c => flat(c.subtitle));
  assert.ok(subs.every(s => /^Koszt: /.test(s)), subs.join(' | '));
  assert.match(subs[0], /^Koszt: 1 jednostka środków\. /);
  assert.match(subs[0], /ludowcy nie zawrą z nami wspólnej listy ani rządu/);
  assert.match(subs[1], /łatwiej będzie uzgadniać z komunistami działania w strajkach/);
  assert.doesNotMatch(text + subs.join(' '), /\bobóz\b|\bobozu\b|Nie teraz/);
  S.cabinet.pps_mode = 'member';
  assert.equal(PolishSecurity.front4Due(Q), false, 'F1A: not while PPS sits in the cabinet');
});

test('2.11 the united popular front: the agreement with the KPP at once, and the ludowcy refuse a joint list and a cabinet with PPS (F2A)', () => {
  const {engine, Q, S} = at('en', 1935, 8);
  const kpp = S.actors.relations.kpp, piast = S.actors.relations.psl_piast, cash = S.party_orgs.cash;
  engine.goToScene('polish_event_c4_front');
  choose(engine, '@front');
  assert.equal(S.party_orgs.cash, cash - 1);
  assert.equal(S.actors.relations.kpp, Math.min(100, kpp + 10));
  assert.equal(S.actors.relations.psl_piast, Math.max(0, piast - 10));
  assert.ok(S.actors.communist_cooperation.active_agreement && S.actors.communist_cooperation.active_agreement.front);
  assert.equal(S.actors.kpp_channel.contact_open, true);
  assert.equal(PolishSecurity.frontLasts(S), true);
  assert.equal(PolishSecurity.frontVeto(S, 'psl_piast'), true);
  assert.equal(PolishSecurity.frontVeto(S, 'npr'), false);
  assert.match(page(engine), /PPS and the KPP form a united popular front/);
  const list = PolishGovernment.evaluatePartner(S, 'psl_wyzwolenie', {by: 'pps', kind: 'electoral_list', members: ['pps', 'psl_wyzwolenie'], supporters: [], programme: {land: 1, fiscal: 1},
    portfolios: {}, minority_terms: [], gates: [], lead_party: 'pps'}, 0);
  assert.equal(list.accept, false);
  assert.equal(list.front, true);
  const cabinet = PolishGovernment.evaluateCabinetPartner(S, 'psl_piast', {by: 'pps', members: ['pps', 'psl_piast'], supporters: [], programme: {land: 1, fiscal: 1}, portfolios: {},
    minority_terms: [], minority_concessions: {}, gates: [], lead_party: 'pps', configuration_id: 'centre_left', candidate_id: null});
  assert.equal(cabinet.accept, false);
  assert.equal(cabinet.front, true);
  const without = PolishGovernment.evaluateCabinetPartner(S, 'psl_piast', {by: 'npc', members: ['psl_piast', 'npr'], supporters: [], programme: {land: 1, fiscal: 1}, portfolios: {},
    minority_terms: [], minority_concessions: {}, gates: [], lead_party: 'psl_piast', configuration_id: 'centre_left', candidate_id: null});
  assert.equal(without.front, false, 'a cabinet without PPS is not vetoed');
});

test('2.11 the pact of non-aggression and the refusal change only the relations and the factions', () => {
  for (const [choice, kpp] of [['pact', 5], ['refuse', -5]]) {
    const {engine, Q, S} = at('en', 1935, 9);
    const before = S.actors.relations.kpp, cash = S.party_orgs.cash;
    engine.goToScene('polish_event_c4_front');
    choose(engine, '@' + choice);
    assert.equal(S.party_orgs.cash, cash);
    assert.equal(S.actors.relations.kpp, Math.max(0, Math.min(100, before + kpp)));
    assert.equal(S.actors.communist_cooperation.active_agreement, null);
    assert.equal(PolishSecurity.c4Card(S, 'front').choice, choice);
    assert.equal(PolishSecurity.front4Due(Q), false, 'once');
  }
});

test('2.11 „Proces w Moskwie”: „Bronimy wyroku” only while the front lasts (M1B); the condemnation ends the agreement or the pact at once (M2A)', () => {
  {
    const {engine, Q, S} = at('pl', 1936, 8);
    assert.equal(PolishSecurity.trial4Due(Q), true);
    engine.goToScene('polish_event_c4_trial');
    const text = page(engine);
    assert.match(text, /^Proces w Moskwie\n/);
    assert.match(text, /W Moskwie sąd skazał na śmierć kilkunastu dawnych przywódców bolszewików, którzy pod przymusem przyznali się do spisku przeciw Stalinowi\./);
    assert.deepEqual(ids(engine), ['@condemn', '@aside']);
    assert.deepEqual(engine.getCurrentChoices().map(c => flat(c.title)), ['Potępiamy proces w „Robotniku”', 'To nie nasza sprawa']);
    assert.ok(engine.getCurrentChoices().every(c => /^Koszt: 0/.test(flat(c.subtitle))));
    choose(engine, '@aside');
    assert.equal(PolishSecurity.trial4Due(Q), false);
  }
  {
    const {engine, Q, S} = at('en', 1935, 8);
    engine.goToScene('polish_event_c4_front');
    choose(engine, '@front');
    Q.time = T(1936, 9);
    engine.goToScene('polish_event_c4_trial');
    assert.deepEqual(ids(engine), ['@condemn', '@aside', '@defend']);
    assert.match(flat(engine.getCurrentChoices()[0].subtitle), /The agreement with the KPP ends\./);
    choose(engine, '@condemn');
    assert.equal(S.actors.communist_cooperation.active_agreement, null);
    assert.equal(PolishSecurity.frontLasts(S), false);
    assert.equal(PolishSecurity.frontVeto(S, 'psl_piast'), false);
    assert.match(page(engine), /Our agreement with the KPP is over\./);
  }
  {
    const {engine, Q, S} = at('en', 1935, 8);
    engine.goToScene('polish_event_c4_front');
    choose(engine, '@pact');
    Q.time = T(1936, 8);
    engine.goToScene('polish_event_c4_trial');
    assert.deepEqual(ids(engine), ['@condemn', '@aside']);
    choose(engine, '@condemn');
    assert.equal(PolishSecurity.c4Card(S, 'front').ended, T(1936, 8));
    assert.match(page(engine), /The pact of non-aggression with the KPP is over\./);
  }
});

test('2.11 „Pogrzeb Daszyńskiego”: one choice, „Pokój jego duszy”; as President his death opens the election at once (D1A)', () => {
  {
    const {engine, Q} = at('pl', 1936, 11);
    assert.equal(PolishSecurity.funeral4Due(Q), true);
    engine.goToScene('polish_event_c4_funeral');
    const text = page(engine);
    assert.match(text, /^Pogrzeb Daszyńskiego\n/);
    assert.match(text, /31 października 1936 roku w Bystrej zmarł Ignacy Daszyński, wieloletni przywódca PPS\. Na jego pogrzeb w Krakowie przyjeżdżają tysiące robotników z całego kraju, a w warszawskich zakładach na pięć minut staje praca\./);
    assert.deepEqual(engine.getCurrentChoices().map(c => flat(c.title)), ['Pokój jego duszy']);
    choose(engine, '@peace');
    assert.equal(PolishSecurity.funeral4Due(Q), false);
    assert.equal(PolishSecurity.daszynskiDead(Q.S), true);
  }
  {
    const {engine, Q, S} = at('en', 1936, 11);
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'ignacy_daszynski', holder_name: 'Ignacy Daszyński', status: 'elected', since: '1933-05-01'};
    S.parliament.speaker = {person_id: 'stanislaw_car', name: 'Stanisław Car', club_id: 'bbwr', since_t: T(1935, 10), acting: false};
    engine.goToScene('polish_event_c4_funeral');
    assert.match(page(engine), /the President of the Republic, Ignacy Daszyński, died in Bystra\. The state gives him a funeral in Kraków, thousands of workers walk behind his coffin, and a new President must be elected\./);
    choose(engine, '@peace');
    assert.equal(Q.polish_presidency.current.status, 'acting');
    assert.equal(Q.polish_presidency.current.holder_name, 'Stanisław Car');
    assert.equal(S.chapter_four.president_vacant, T(1936, 11));
    assert.equal(S.chapter_four.president_round, 1);
    assert.equal(PolishSecurity.presidentTermEnd(Q), T(1936, 11));
    assert.equal(PolishSecurity.c3PresidentDue(Q) || PolishSecurity.openPresidentDue(Q), true, 'the election of the President comes at once');
  }
  {
    const {engine, Q, S} = at('pl', 1936, 12);
    S.parliament.speaker = {person_id: 'ignacy_daszynski', name: 'Ignacy Daszyński', club_id: 'pps', since_t: T(1935, 10), acting: false};
    engine.goToScene('polish_event_c4_funeral');
    assert.match(page(engine), /zmarł marszałek Sejmu Ignacy Daszyński, wieloletni przywódca PPS\. .* a Sejm musi wybrać nowego marszałka\./);
    choose(engine, '@peace');
    assert.equal(S.parliament.speaker, null);
    assert.ok(S.parliament.replacements.some(r => r.person_out === 'ignacy_daszynski' && r.reason === 'death'));
  }
});

test('2.11 „Strajki wiosny 1936”: the page of a strike with its goal, or restraint (S1A); while PPS governs the workers strike anyway', () => {
  {
    const {engine, Q, S} = at('pl', 1936, 3);
    assert.equal(PolishSecurity.strikes4Due(Q), true);
    engine.goToScene('polish_event_c4_strikes');
    const text = page(engine);
    assert.match(text, /^Strajki wiosny 1936\n/);
    assert.match(text, /Wiosną 1936 roku w wielu zakładach robotnicy przestają pracować i nie wychodzą z fabryk, żądając podwyżek\. W Krakowie policja strzela do strajkujących i zabija kilka osób\./);
    assert.deepEqual(ids(engine), ['@wide', '@small', '@restrain']);
    assert.ok(engine.getCurrentChoices().every(c => /^Koszt: /.test(flat(c.subtitle))));
    choose(engine, '@wide');
    assert.equal(engine.state.sceneId, 'polish_union_agenda.setup');
    const rec = PolishUnions.records(S).find(r => r.id === S.strikes.setup.record_id);
    assert.deepEqual(rec.branches.slice().sort(), ['industry', 'rail']);
    assert.equal(rec.spring_1936, 'wide');
    assert.equal(PolishSecurity.strikes4Due(Q), false);
  }
  {
    const {engine, Q, S} = at('en', 1936, 4);
    const trust = S.unions.industry.trust;
    engine.goToScene('polish_event_c4_strikes');
    assert.match(flat(engine.getCurrentChoices()[2].subtitle), /the discontent of the industrialists falls \(−3\)\./);
    choose(engine, '@restrain');
    assert.equal(S.unions.industry.trust, Math.max(0, trust - 5));
    assert.match(page(engine), /PPS calls on the workers to end the strikes\./);
  }
  {
    const {Q, S} = at('pl', 1936, 2);
    S.cabinet.pps_mode = 'member';
    assert.equal(PolishSecurity.strikes4Due(Q), false);
    S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {interior: 'pps'});
    PolishSecurity.chapterFourMonth(Q, T(1936, 3));
    assert.equal(PolishSecurity.c4Card(S, 'strikes').choice, 'government');
    const rec = PolishUnions.records(S).find(r => r.spring_1936 === 'government');
    assert.ok(rec && rec.kind === 'wage_case');
    const texts = S.chapter_three.notices.filter(n => n.t === T(1936, 3)).map(n => n.text[1]);
    assert.ok(texts.some(x => /Nasz minister trzyma policję z dala od fabryk, a przemysłowcy żądają od rządu zachowania porządku\./.test(x)), texts.join(' | '));
    PolishSecurity.chapterFourMonth(Q, T(1936, 4));
    assert.equal(S.chapter_four.lwow, undefined, 'no Lwów while our minister holds the police');
  }
});

test('2.11 Lwów in IV 1936: a sentence of the month page, and the card of the czyn begins with it', () => {
  const {Q, S} = at('pl', 1936, 3);
  PolishSecurity.chapterFourMonth(Q, T(1936, 4));
  assert.equal(S.chapter_four.lwow, T(1936, 4));
  const texts = S.chapter_three.notices.filter(n => n.t === T(1936, 4)).map(n => n.text[1]);
  assert.ok(texts.includes('We Lwowie pogrzeb bezrobotnego zabitego przez policję zamienia się w walki uliczne: policja strzela do tłumu, giną ludzie, a na ulice wychodzi wojsko.'));
  assert.equal(PolishSecurity.lwowFresh(S, T(1936, 5)), true);
  assert.equal(PolishSecurity.lwowFresh(S, T(1936, 7)), false);
  Q.time = T(1936, 5);
  S.chapter_three.rev_pending = {from: Q.time, strike_id: 'none', key: 'revolution:none'};
  PolishSecurity.revolutionOfferView(Q);
  assert.match(Q.pl_rv_intro, /^We Lwowie policja strzelała do robotników idących za trumną bezrobotnego\. /);
});

test('2.11 the law of the sanacja (W1A–W4A): a boycott leaves PPS without MPs in a Sejm of 208, and the choice holds in 1938', () => {
  const {engine, Q, S} = opened('pl');
  const seen = play(engine, ['boycott', 'refuse', 'restrain', 'condemn'], (Q, S, id) => Q.sejm_results.some(r => r.ballot_date === '1935-09-08') && id === 'main');
  assert.ok(seen.some(s => s[0] === '1935-7' && s[1] === 'polish_event_c4_law'), 'the card in July 1935');
  const r35 = Q.sejm_results.find(r => r.ballot_date === '1935-09-08');
  assert.equal(r35.total_seats, 208);
  assert.equal(r35.law, 'sanacja');
  assert.equal(r35.party_seats.pps, 0);
  assert.equal(r35.party_seats.bbwr, 177);
  assert.equal(r35.party_seats.minorities_bloc, 25);
  assert.equal(r35.party_seats.other, 6);
  assert.equal(r35.turnout, 0.46);
  assert.ok(seen.some(s => s[1] === 'polish_speaker_election.choice_n4'), 'PPS takes no part in the election of the Marshal');
  assert.ok(!seen.some(s => s[1] === 'polish_list_agreement'), 'no joint lists under the law');
  assert.equal(Q.sejm_total_seats, 208);
  assert.equal(Q.pl_no_mps, 1);
  assert.equal(Q.pl_deck_parliament_why, 'PPS nie ma posłów w Sejmie, więc talia „Parlament” jest zamknięta do następnych wyborów.');
  const later = play(engine, ['boycott_again', 'boycott', 'refuse', 'restrain', 'condemn'], (Q, S, id) => Q.sejm_results.some(r => r.ballot_date === '1938-11-06') && id === 'main');
  const r38 = Q.sejm_results.find(r => r.ballot_date === '1938-11-06');
  assert.equal(r38.total_seats, 208);
  assert.equal(r38.party_seats.pps, 0);
  // Z — 2.12 (W1A, W2A): the election of 1938 has a card of its own, and the turnout of a boycott depends on our unions and our support.
  assert.ok(later.some(s => s[1] === 'polish_event_c4_election38'), 'the card „Wybory 1938”');
  assert.equal(S.chapter_four.law38.choice, 'boycott');
  assert.ok(r38.turnout <= 0.67 && r38.turnout >= 0.58, String(r38.turnout));
  assert.equal(r38.turnout, S.chapter_four.turnout_1938);
  assert.ok(!S.chapter_three.notices.some(n => n.text[1] === 'Tak jak w 1935 roku, PPS wzywa do bojkotu wyborów.'));
});

test('2.11 the law of the sanacja: standing gives PPS 5 MPs and a higher turnout; the page of the result says so', () => {
  const {engine, Q, S} = opened('en');
  let text = '';
  play(engine, ['run', 'refuse', 'restrain', 'condemn'], (Q, S, id) => {
    if (id === 'polish_event_c4_law' && !text) text = page(engine);
    return Q.sejm_results.some(r => r.ballot_date === '1935-09-08') && /sejm_election\.(sanacja|results)/.test(id);
  });
  assert.match(text, /^An Election without a Real Choice\nThe Sejm has passed a new electoral law: 208 MPs, two in each district/);
  assert.match(text, /The ludowcy, the national democrats and the Christian democrats call for a boycott, and the parties of the minorities put up their candidates\./);
  const r = Q.sejm_results.slice(-1)[0];
  assert.equal(r.party_seats.pps, 5);
  assert.equal(r.party_seats.bbwr, 172);
  assert.equal(r.turnout, 0.55);
  assert.equal(Q.pl_law_election, 1);
  assert.match(page(engine), /The new Sejm has been elected under the law of 1935\. The ludowcy, the national democrats and the Christian democrats boycotted the election/);
  assert.doesNotMatch(page(engine), /The most votes went to/);
});

test('2.11 a Sejm of 208 MPs has its quorum in proportion', () => {
  const ok = PolishInstitutions.resolveBallot('ordinary_resolution', {yes: 60, no: 10, present: 80, eligible: 208});
  assert.equal(ok.quorum, 70);
  assert.equal(ok.result, 'passed');
  assert.equal(PolishInstitutions.resolveBallot('ordinary_resolution', {yes: 60, no: 5, present: 65, eligible: 208}).result, 'no_quorum');
  assert.equal(PolishInstitutions.resolveBallot('ordinary_resolution', {yes: 100, no: 10, present: 110, eligible: 444}).result, 'no_quorum');
});

// A cabinet of the right with a majority of its own in chapter IV, an election in June 1937.
function rightFour(lang) {
  const o = at(lang, 1937, 3), S = o.S;
  const SEATS = {bbwr: 60, pps: 70, psl_wyzwolenie: 30, psl_piast: 40, npr: 6, pschd: 40, zln: 170, jewish_rep: 5, other_minorities_rep: 19, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Stanisław Grabski'});
  S.parliament.next_election = {id: 'term_end_1937', kind: 'term_end', vote_date: '1937-06-13', time: T(1937, 6), validated: true, law: null};
  return o;
}

test('2.11 „Rząd zmienia ordynację”: three months before an election under a cabinet of the right with a majority of its own', () => {
  const {engine, Q, S} = rightFour('pl');
  assert.equal(PolishGovernment.majorityWithoutPPS(S), true);
  assert.equal(PolishSecurity.rightLawDue(Q), true);
  assert.equal(PolishSecurity.rightElectionDue(Q), false, 'it replaces „Prawica szykuje wybory”');
  engine.goToScene('polish_event_c4_right_law');
  const text = page(engine);
  assert.match(text, /^Rząd zmienia ordynację\nRząd prawicy przeprowadził przez Sejm własną ordynację: okręgi na wschodzie wykrojono tak, że mniejszości stracą połowę mandatów na rzecz endecji/);
  assert.deepEqual(ids(engine), ['@boycott', '@strike', '@nothing']);
  assert.deepEqual(engine.getCurrentChoices().map(c => flat(c.title)), ['Wzywamy do bojkotu', 'Ogłaszamy strajk polityczny przeciw ordynacji', 'Nic nie robimy']);
  assert.ok(engine.getCurrentChoices().every(c => /^Koszt: /.test(flat(c.subtitle))));
  assert.doesNotMatch(text + engine.getCurrentChoices().map(c => flat(c.subtitle)).join(' '), /komisjach wyborczych zasiądą nasi|wysyłamy ludzi/);
  choose(engine, '@boycott');
  const next = S.parliament.next_election;
  assert.equal(next.law, 'right');
  assert.equal(PolishSecurity.listsClosed(S, next), true);
  assert.equal(PolishGovernment.listWindow(Q).open, false);
  assert.equal(S.chapter_three.right_election.choice, 'right_law_boycott');
  assert.equal(S.chapter_three.right_election.points, 5);
  const votes = {pps: 20, zln: 40, minorities_bloc: 10, bbwr: 30};
  const share = PolishSecurity.rightLawVotes(Q, votes);
  assert.equal(share, 20);
  assert.equal(votes.pps, 0);
  assert.equal(Math.round(votes.zln * 100) / 100, 50);
  const allocation = {party_seats: {zln: 150, minorities_bloc: 30, pps: 0}, lists: [{members: ['zln'], seats: 150}, {members: ['minorities_bloc'], seats: 30}]};
  assert.equal(PolishSecurity.lawAdjust(Q, {first: false}, allocation), 15);
  assert.deepEqual(allocation.party_seats, {zln: 165, minorities_bloc: 15, pps: 0});
  assert.equal(allocation.lists[0].seats, 165);
});

test('2.11 „Rząd zmienia ordynację”: doing nothing costs nothing and keeps our lists; a strike that holds withdraws the law', () => {
  {
    const {engine, Q, S} = rightFour('en');
    const cash = S.party_orgs.cash;
    engine.goToScene('polish_event_c4_right_law');
    assert.match(flat(engine.getCurrentChoices()[2].subtitle), /^Cost: 0 resources\. We stand under the law of the right: we keep our resources for the campaign and our MPs in the Sejm, but the left will lose about 5 points/);
    choose(engine, '@nothing');
    assert.equal(S.party_orgs.cash, cash);
    assert.equal(S.parliament.next_election.law, 'right');
    assert.equal(S.chapter_three.right_election.choice, 'right_law_nothing');
    assert.equal(S.chapter_three.right_election.points, 5);
    assert.equal(PolishSecurity.listsClosed(S, S.parliament.next_election), false);
    assert.match(page(engine), /PPS stands under the law of the right and leaves the commissions to the officials of the cabinet\./);
  }
  {
    const {engine, Q, S} = rightFour('en');
    engine.goToScene('polish_event_c4_right_law');
    choose(engine, '@strike');
    const x = S.chapter_four.right_law;
    assert.equal(typeof x.won, 'boolean');
    assert.equal(S.parliament.next_election.law, x.won ? null : 'right');
    assert.equal(x.points, x.won ? 2 : 5);
    assert.equal(PolishSecurity.pactBreach(S, 0), 'political_strike');
  }
});

test('2.11 the introduction of an election of chapters III and IV no longer reads the text of 1928', () => {
  const {Q, S} = at('pl', 1935, 9);
  S.parliament.next_election = {id: 'dissolution_1935-09-08', kind: 'dissolution', vote_date: '1935-09-08', time: T(1935, 9), validated: true, law: 'sanacja'};
  S.chapter_four.law = {choice: 'boycott', t: T(1935, 7), election_id: 'dissolution_1935-09-08'};
  assert.equal(PolishSecurity.electionIntro(Q), 'Prezydent rozwiązał Sejm, a wybory odbywają się 8 września 1935. Według ordynacji z 1935 roku Sejm liczy 208 posłów, a kandydatów wyznaczają zgromadzenia okręgowe. PPS, ludowcy, endecja i chadecja bojkotują wybory.');
});
