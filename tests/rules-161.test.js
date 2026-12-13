'use strict';

// Z — 1.61 (the user's notes and decisions of 5 XII 2026): the card „Jedność i kierownictwo” only for a discontented faction, the Party tab
// without the goals, the government, the party line and the biographies of the Committee, the relation with Piłsudski among the relations,
// the state of the country under longer names with the threat of a right-wing revolt, the police panel removed, the card „Praca partyjna”
// with four kinds of work, the cooperation with the communists on the card „Rozmowy z innymi partiami”, and the new card „List otwarty KPP”
// in April 1923 and April 1926.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const dendry = require('./helpers/dendry');

const T = (y, m) => PolishRules.timeOf(y, m);
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const display = (engine, id) => {
  const scene = engine.game.scenes[id];
  engine._runActions(scene.onArrival);
  return flat(engine._makeDisplayContent(scene.content, true)).replace(/<[^>]*>/g, '');
};
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const subtitle = (engine, id) => flat((engine.getCurrentChoices() || []).find(c => c.id === id).subtitle);
const at = (Q, y, m) => { Q.time = T(y, m); Q.year = y; Q.month = m; };

// Z — 1.75 (decision 3A of 10 XII 2026, „raz na rozdział wystarczy”): only the letter of April 1923 comes.
test('1.61 i 1.75: „List otwarty KPP” przychodzi raz, w kwietniu 1923 rozdziału I; trzy odpowiedzi działają przez istniejące mechanizmy', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishParty.kppLetterDue(Q), false, 'not in January 1922');
  at(Q, 1923, 3);
  assert.equal(PolishParty.kppLetterDue(Q), false, 'not in March 1923');
  at(Q, 1923, 4);
  assert.equal(PolishParty.kppLetterDue(Q), true);
  assert.equal(PolishRules.nextEvent(Q, ['polish_event_kpp_letter']), 'polish_event_kpp_letter', 'the event has its place in the queue');
  engine.goToScene('polish_event_kpp_letter');
  assert.equal(Q.pl_kl_intro, 'Komitet Centralny partii komunistycznej wysłał do Centralnego Komitetu Wykonawczego PPS list otwarty z propozycją wspólnych obchodów 1 Maja. List jest otwarty, więc odpowiedź PPS będzie publiczna.');
  assert.deepEqual(ids(engine), ['polish_event_kpp_letter.joint', 'polish_event_kpp_letter.own_terms', 'polish_event_kpp_letter.refuse']);
  for (const id of ids(engine)) assert.match(subtitle(engine, id), /^Koszt: 0 jednostek środków\. /, id);
  for (const id of ids(engine)) assert.doesNotMatch(subtitle(engine, id), /\d+\)|\(\+|\(−/, 'no numbers on the card');
  const kpp = S.actors.relations.kpp, f = S.actors.pps.factions, lewica = f.lewica.dissent, centrum = f.centrum.dissent;
  const right = PolishPolitics.rightLevel ? S.politics.right ? S.politics.right.mobilisation : 0 : 0;
  const acceptance = Object.values(S.actors.communist_cooperation.pps_internal_acceptance);
  dendry.choose(engine, 'polish_event_kpp_letter.joint');
  assert.equal(S.actors.relations.kpp, kpp + 6);
  assert.ok(f.lewica.dissent < lewica && f.centrum.dissent > centrum, 'the Left pleased, the Centre displeased');
  assert.deepEqual(Object.values(S.actors.communist_cooperation.pps_internal_acceptance), acceptance.map(v => v + 5));
  assert.ok(S.politics.right.mobilisation > right, 'the right is stirred');
  assert.match(Q.pl_kl_result, /^PPS przyjmuje propozycję komunistów i robotnicy obu partii występują razem\./);
  assert.equal(PolishParty.kppLetterDue(Q), false, 'once for the letter of 1923');
  at(Q, 1924, 4);
  assert.equal(PolishParty.kppLetterDue(Q), false, 'not in April 1924');
  // Z — 1.75: no second letter in April 1926.
  at(Q, 1926, 4);
  assert.equal(PolishParty.kppLetterDue(Q), false, 'not in April 1926 (1.75)');
  assert.deepEqual(Object.keys(S.actors.communist_cooperation.letters), ['letter_1923']);
  // The refusal, in another game: the KPP −3, the Centre pleased.
  const other = dendry.startGame(1922, 'pl'), R = other.state.qualities, T = R.S;
  at(R, 1923, 4);
  assert.equal(PolishParty.kppLetterDue(R), true);
  T.actors.pps.factions.centrum.dissent = 20;
  other.goToScene('polish_event_kpp_letter');
  const kpp2 = T.actors.relations.kpp, centrum2 = T.actors.pps.factions.centrum.dissent;
  dendry.choose(other, 'polish_event_kpp_letter.refuse');
  assert.equal(T.actors.relations.kpp, kpp2 - 3);
  assert.ok(T.actors.pps.factions.centrum.dissent < centrum2, 'the Centre is pleased');
  assert.equal(PolishParty.kppLetterDue(R), false);
});

test('1.61: list KPP nie przychodzi w rozdziale II; wspólna akcja przy głównym przeciwniku-komunistach gniewa Centrum bardziej', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  at(Q, 1926, 4);
  S.chapter.number = 2;
  assert.equal(PolishParty.kppLetterDue(Q), false, 'chapter II has the card May Day');
  S.chapter.number = 1;
  const run = opponent => {
    const e = dendry.startGame(1922, 'pl'), q = e.state.qualities;
    at(q, 1923, 4);
    q.S.actors.pps.strategy.main_opponent = opponent;
    const before = q.S.actors.pps.factions.centrum.dissent;
    PolishParty.kppLetterChoose(q, 'joint');
    return { delta: q.S.actors.pps.factions.centrum.dissent - before, text: q.pl_kl_result };
  };
  const plainLine = run('national_right'), contrary = run('communists');
  assert.equal(contrary.delta - plainLine.delta, 3);
  assert.match(contrary.text, /Centrum tym bardziej, że komuniści są głównym przeciwnikiem naszej linii/);
  assert.doesNotMatch(plainLine.text, /tym bardziej/);
  // The bots answer as PPS did in 1923.
  assert.deepEqual(require('./helpers/strategies').STRATEGIES.N_A.events.polish_event_kpp_letter, ['refuse']);
});

test('1.61 (11A): „Praca partyjna” ma cztery opcje; „Współpraca z komunistami” jest na karcie „Rozmowy z innymi partiami”, w miejsce rozmów z KPP', () => {
  const engine = dendry.startGame(1922, 'pl');
  engine.goToScene('polish_party_agenda');
  assert.deepEqual(ids(engine).filter(id => id !== 'easy_discard'), ['polish_party_agenda.organize_unions', 'polish_party_agenda.organize_rural',
    'polish_party_agenda.organize_minorities', 'polish_party_agenda.organize_councils']);
  assert.equal(flat((engine.getCurrentChoices() || [])[0].title), 'Praca w fabrykach i związkach');
  engine.goToScene('inter_party_relationships');
  assert.ok(ids(engine).includes('inter_party_relationships.kpp_work'));
  assert.ok(!ids(engine).includes('inter_party_relationships.kpp'), 'no talks with the KPP');
  assert.match(subtitle(engine, 'inter_party_relationships.kpp_work'), /^Koszt: 0 jednostek środków\. Stosunki z KPP się poprawiają, a partia oswaja się ze współpracą z komunistami/);
  // Z — 1.65 (decision 7b): the contact with the KPP is a card of its own.
  engine.goToScene('polish_party_kpp_contact');
  assert.match(subtitle(engine, 'polish_party_kpp_contact.open'), /Komuniści będą mogli w pełni współpracować przy naszych strajkach/);
  assert.equal(PolishParty.AGENDA_KINDS.includes('rallies'), false);
});

test('1.61 (2A): karta „Jedność i kierownictwo” tylko przy niezadowolonej frakcji, bez linii wobec komunistów, dwa zdania na górze po polsku', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  PolishGovernment.kppContact(Q);
  assert.equal(PolishParty.unityAvailable(Q), false, 'the open channel to the KPP is not enough');
  S.actors.pps.factions.lewica.dissent = 50;
  PolishParty.writeMirrors(Q);
  assert.equal(PolishParty.unityAvailable(Q), true);
  engine.goToScene('polish_party_unity');
  assert.match(Q.pl_unity_intro, /^W Lewicy PPS panuje wyraźne niezadowolenie/);
  assert.equal((Q.pl_unity_intro.match(/\. /g) || []).length + 1, 2, 'two sentences for one faction');
  assert.doesNotMatch(Q.pl_unity_intro, /Spokojne|KPP|\d/);
  assert.ok(!ids(engine).some(id => /kpp/.test(id)));
});

test('1.61 (3C, 4A, 5–8, 10A): Przegląd bez Piłsudskiego, nowe nazwy stanu kraju z groźbą buntu prawicy; zakładka Partia bez celów, rządu i linii; rząd na zakładce Państwo; bez policji', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  const overview = display(engine, 'status.overview');
  assert.doesNotMatch(overview, /Piłsudski: /, 'no line of Piłsudski on the Overview');
  for (const label of ['Poparcie dla demokracji:', 'Publiczne niezadowolenie:', 'Przemoc uliczna:', 'Nastroje w wojsku: spokojne', 'Groźba buntu prawicy: niska']) {
    assert.ok(overview.includes(label), label);
  }
  assert.doesNotMatch(overview, /\nDemokracja:|\nNiezadowolenie:|\nPrzemoc:|\nWojsko:|\nPrawica:/);
  const party = display(engine, 'status');
  assert.doesNotMatch(party, /Cele rozdziału|Głowa państwa|Premier:|Kierunek:|Linia partii|W listopadzie 1918/);
  assert.match(party, /Stosunki z partiami[\s\S]*Józef Piłsudski: ciepłe[\s\S]*Frakcje w PPS/);
  assert.match(party, /Ignacy Daszyński — Centrum PPS/);
  const government = display(engine, 'status.government');
  assert.match(government, /^\s*Rząd ?\n/);
  assert.match(government, /Głowa państwa: Józef Piłsudski — Naczelnik Państwa/);
  assert.match(government, /Premier: Julian Nowak/, 'Z — 1.63: the game opens with the cabinet of Nowak');
  assert.doesNotMatch(display(engine, 'status.paramilitaries'), /Policja/);
  assert.match(display(engine, 'status.politics'), /Poparcie dla demokracji: /);
  // The page of the top bar puts the government on the State tab after the indicators.
  const page = fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'game.js'), 'utf8');
  // Z — 1.90 (7B): the clubs of the Sejm follow the government.
  assert.match(page, /state: \[\{id: 'status\.politics', blocks: 1\}, 'status\.government', 'status\.sejm_clubs', 'status\.economy', 'status\.paramilitaries'\]/);
  // The army word that agrees with „Nastroje w wojsku”, and the words of the threat of a right-wing revolt.
  Q.S.coup.pressure = 60;
  assert.equal(PolishSecurity.armyMoodWord(Q.S), 'buntownicze');
  Q.S.politics.right.mobilisation = 30;
  assert.equal(PolishPolitics.rightWord(Q.S), 'rosnąca');
  Q.S.politics.right.mobilisation = 60;
  assert.equal(PolishPolitics.rightWord(Q.S), 'wysoka');
});
