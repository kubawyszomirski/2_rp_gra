'use strict';

// Z — 1.67 (the user's decisions of 5 XII 2026 on the fourth set of screenshots): the plain introduction of the cabinet formation (1A); the
// options of the elections of the Marshal named by the candidate's party (2, 2b A); the last vote of every election of the President (3,
// also checked in polish-presidential-sequence); no second paragraph on the presidency (4); plain texts on the clashes of the Milicja (5)
// and on the services in honour of the assassin (6A, 7, 8); longer rests of the party cards (9A); the free concession, „Idź w zaparte” and
// „Nie reaguj” on the card of unity (10a A, 10d A); and the grudge of a union in a plain sentence (11A, checked in rules-165).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

test('1.67 (1A): wstęp tworzenia rządu po wyborach mówi prostymi zdaniami, kto rządzi do czasu nowego rządu i kogo chce Naczelnik', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  S.negotiation = {context: {reason: 'post_election'}};
  const intro = PolishGovernment.formationIntro(Q);
  assert.equal(intro.why, 'Po wyborach Sejm ma nowy skład, więc potrzebny jest nowy rząd. Dopóki nie powstanie, urzęduje dotychczasowy gabinet Juliana Nowaka.');
  assert.equal(intro.appoints, 'Rząd powołuje Naczelnik Państwa Józef Piłsudski. Jeśli powstanie rząd fachowców, Naczelnik chce, by stanął na jego czele Julian Nowak.');
  assert.equal(intro.plan, 'Najpierw wybieramy rodzaj rządu i rolę PPS, potem premiera, a jeśli wchodzimy do rządu — także nasze ministerstwa. ' +
    // Z — 1.69 (the user's note 6 of 9 XII 2026): the last sentence in the user's words.
    'Na ostatniej stronie zobaczymy, czy nasza oferta zdobyła poparcie innych klubów; jeśli tak, wtedy będzie wiążąca.');
}));

test('1.67 (2, 2b A, 4, 6A–8): tytuły wyborów marszałka, bez drugiego akapitu prezydentury i nowe opisy nabożeństw', () => {
  const read = file => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', file), 'utf8');
  const game = read('out/html/game_pl.json'), en = read('out/game.json');
  for (const text of ['Popieramy kandydata PSL „Wyzwolenie”', 'Popieramy kandydata PSL „Piast”', 'Zgłaszamy własnego kandydata',
    'Koszt: 0 jednostek środków. Kandydatem jest ']) assert.ok(game.includes(text), text);
  assert.ok(!/komisjach sejmowych|regulamin/i.test(game.split('polish_speaker_election')[1] || ''), 'no committees or standing orders on the Marshal card');
  assert.ok(!en.includes('The presidency is governed by the March Constitution'), 'the second paragraph of the presidency is gone (4)');
  // Z — 1.79: with the relations with the Church and the Christian Democrats.
  assert.ok(game.includes('Koszt: pół jednostki środków. Milicja przerywa nabożeństwa ku czci zamachowca, co oburzy Centrum PPS (+8) i katolickich wyborców, a nasze stosunki z Kościołem (−10) i chadecją (−5) się pogorszą.'));
  // Z — 1.70 (decision 8A): the condition is checked by the card (tests/rules-170.test.js).
  assert.ok(game.includes('Koszt: 0 jednostek środków. PPS nie zabiera głosu w sprawie nabożeństw.",{"type":"conditional"'));
  assert.ok(!game.includes('Chadecja może przyłączyć się'), 'no sentence on the Christian Democrats in the subtitle of the condemnation (6A)');
  assert.ok(!game.includes('Jeśli dojdzie do bójki'), 'no sentence on a brawl (7)');
});

test('1.67 (5): odwet Milicji i starcie opisane prostymi zdaniami; zakaz Milicji tylko wtedy, gdy rząd go wydał', () => pl(() => {
  const run = repressive => {
    const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
    Q.time = 12; Q.month = 12;
    S.party_orgs.cash = 5;
    if (repressive) S.cabinet.configuration_id = 'chjeno_piast'; // fixture: the repressive profile of 14.4
    PolishPolitics.securityCrisis(Q, {holder_id: 'gabriel_narutowicz', holder_name: 'Gabriel Narutowicz', date: '1922-12-16', perpetrator: 'Eligiusz Niewiadomski'});
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1922-12-16'};
    S.rng.rolls['b4:security_crisis:gabriel_narutowicz:clash'] = 0; // fixture: the clash takes place
    PolishPolitics.responseChoose(Q, 'retaliation');
    return Q.pl_b4_result;
  };
  const mild = run(false), hard = run(true);
  assert.match(mild, /^Pozwalamy Milicji odpowiedzieć siłą \(0,5 jednostki środków\)\. Centrum PPS potępia to jako awanturnictwo: jego niezadowolenie wzrasta \(\+8\)\. /);
  assert.match(mild, /Milicja starła się z bojówkami prawicy\. Przemoc uliczna rośnie, a prokuratura wszczyna śledztwo przeciw Milicji\./);
  assert.doesNotMatch(mild, /Rząd zakazuje|nie uzgodniła|organizacjom PPS i reakcja władz|traci zaufanie/);
  assert.match(hard, /prokuratura wszczyna śledztwo przeciw Milicji\. Rząd zakazuje działalności Milicji\./);
}));

test('1.67 (9A): karta partii odpoczywa 4 miesiące, „Praca partyjna” 2, karty linii nadal 6', () => {
  assert.equal(PolishRules.PARTY_REST_MONTHS, 4);
  // Z — 1.69 (decision 2A of 9 XII 2026): the contact with the KPP, when refused, comes back in six months.
  // Z — 1.71 (decision 4A of 10 XII 2026): the card „Współpraca z KPP” rests six months as well.
  // Z — 1.89 (decision 4A of 13 XII 2026): both cards of the KPP come back after two years; the talks with the other parties, now in the
  // Parliament deck, keep the four months of the Party deck.
  assert.deepEqual(PolishRules.CARD_REST_MONTHS, {polish_party_agenda: 2, polish_party_kpp_contact: 24, polish_party_kpp_cooperation: 24,
    inter_party_relationships: 4});
  const engine = dendry.startGame(), Q = engine.state.qualities;
  dendry.playCard(engine, 'polish_party_agenda');
  dendry.choose(engine, 'polish_party_agenda.organize_unions');
  assert.equal(PolishRules.cardRest(Q, 'polish_party_agenda'), 2);
});

// Z — 1.74 (decision 2A and the user's notes of 10 XII 2026): „Idź w zaparte” left the card and „Nie reaguj” has its effects; a faction
// without a demand gets „Przekonaj” for 1 resource instead of a concession (tests/rules-174.test.js).
test('1.67 (10a A, 10d A) i 1.74: „Nie reaguj” ze skutkami „Idź w zaparte” (+5, pozostałe −3) bez decyzji miesiąca; bez odraczania', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  const f = S.actors.pps.factions;
  PolishGovernment.factionReaction(Q, 'centrum', {dissent: 50 - f.centrum.dissent}, {id: 'fixture:centrum', kind: 'stance', reverse: null});
  PolishGovernment.factionReaction(Q, 'lewica', {dissent: 20 - f.lewica.dissent}, {id: 'fixture:lewica', kind: 'stance', reverse: null});
  PolishParty.writeMirrors(Q);
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_unity');
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.id), ['polish_party_unity.persuade_centrum', 'polish_party_unity.expel_centrum',
    'polish_party_unity.silent', 'easy_discard'], 'no postponement (1.67), no „Idź w zaparte” and no concession without a demand (1.74)');
  const by = id => list.find(c => c.id === 'polish_party_unity.' + id);
  assert.equal(by('silent').title, 'Nie reaguj');
  assert.equal(by('silent').subtitle, 'Koszt: 0 jednostek środków. Kierownictwo nie reaguje: niezadowolenie frakcji wzrasta (+5), ale pozostałe frakcje stają za kierownictwem i ich niezadowolenie spada (−3).');
  // Do not react: no month's decision, the faction +5, the others −3, no money, the card rests four months.
  const before = [f.centrum.dissent, f.lewica.dissent, f.pilsudczycy.dissent, S.party_orgs.cash];
  dendry.choose(engine, 'polish_party_unity.silent');
  assert.deepEqual([f.centrum.dissent, f.lewica.dissent, f.pilsudczycy.dissent, S.party_orgs.cash], [before[0] + 5, before[1] - 3, Math.max(0, before[2] - 3), before[3]]);
  assert.equal(Q.month_actions || 0, 0, 'the month is still free');
  assert.equal(PolishRules.cardRest(Q, 'polish_party_unity'), 4);
  // Stand firm: the faction +5, the others −3, the month used, no money.
  const R = dendry.startGame().state.qualities, g = R.S.actors.pps.factions;
  PolishGovernment.factionReaction(R, 'lewica', {dissent: 40 - g.lewica.dissent}, {id: 'fixture:lewica', kind: 'stance', reverse: null});
  PolishGovernment.factionReaction(R, 'centrum', {dissent: 20 - g.centrum.dissent}, {id: 'fixture:centrum', kind: 'stance', reverse: null});
  const others = [g.centrum.dissent, g.pilsudczycy.dissent], cash = R.S.party_orgs.cash;
  PolishParty.unityChoose(R, 'firm', 'lewica');
  assert.deepEqual([g.lewica.dissent, g.centrum.dissent, g.pilsudczycy.dissent], [45, others[0] - 3, Math.max(0, others[1] - 3)]);
  assert.deepEqual([R.month_actions, R.S.party_orgs.cash], [1, cash]);
  assert.equal(PolishParty.unityStatus(R, 'postpone', 'lewica').available, false);
}));

test('1.67 (3): ostatnie głosowanie — podgląd zatrzymuje się przy dwóch kandydatach, głos PPS w ostatniej turze i skutki raz na wybory', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S, I = PolishInstitutions;
  const profile = {id: 'test:president', office: 'president', chamber: 'national_assembly', procedure: 'elimination', quorum: 0,
    candidates: [{id: 'a_left', name: 'A Left', party: 'psl_wyzwolenie'}, {id: 'b_right', name: 'B Right', party: 'zln'}, {id: 'c_small', name: 'C Small', party: 'npr'}],
    preferences: {pps: ['c_small', 'a_left'], left: ['a_left'], right: ['b_right'], small: ['c_small']},
    acting_holder: {id: 'nobody', name: 'Nobody'}};
  const voters = {pps: 40, left: 100, right: 120, small: 10};
  const preview = I.lastVotePreview(S, 'test_run', profile, voters);
  assert.deepEqual(preview.finalists.map(c => c.id), ['a_left', 'b_right'], 'the weakest drops out first');
  assert.equal(preview.rounds_before, 1);
  assert.equal(preview.default_pick, 'a_left', 'the old vote of PPS: its next choice among the finalists');
  const run = pick => I.resolveOfficeElection(S, 'test_run', profile, voters, {final_pick: {club: 'pps', pick: pick}});
  assert.equal(run('a_left').winner_id, 'a_left', 'with the votes of PPS the left wins, 140 to 120');
  assert.equal(run('').winner_id, 'b_right', 'with blank ballots of PPS the right wins, 120 to 100');
  assert.equal(run('').final_ballot.abstain, 40 + 10, 'PPS and the small club cast blank ballots');
  const view = pl(() => { PolishRules.setLanguage('pl'); return I.lastVoteView(Q, preview); });
  assert.equal(view.intro, 'Po wcześniejszych turach zostało dwóch kandydatów: A Left, kandydat PSL „Wyzwolenie”, i B Right, kandydat prawicy. ' +
    'W ostatnim głosowaniu PPS decyduje, na kogo głosują jej posłowie i senatorowie.');
  assert.equal(view.a_effect, 'Stosunki z PSL „Wyzwolenie” się poprawiają (+2).');
  assert.equal(view.b_effect, 'Stosunki z endecją się poprawiają (+2), ale Centrum i Lewica PPS są oburzone (+6 każda).');
  const rel = S.actors.relations, f = S.actors.pps.factions;
  const before = [rel.zln, f.centrum.dissent, f.lewica.dissent];
  I.applyLastVote(Q, 'test_run', preview.finalists, 'b_right');
  I.applyLastVote(Q, 'test_run', preview.finalists, 'b_right');
  assert.deepEqual([rel.zln, f.centrum.dissent, f.lewica.dissent], [before[0] + 2, Math.min(99, before[1] + 6), Math.min(99, before[2] + 6)], 'once per election');
  const blank = [rel.psl_wyzwolenie, rel.zln, f.centrum.dissent];
  I.applyLastVote(Q, 'test_blank', preview.finalists, '');
  assert.deepEqual([rel.psl_wyzwolenie, rel.zln, f.centrum.dissent], blank, 'blank ballots change nothing');
});
