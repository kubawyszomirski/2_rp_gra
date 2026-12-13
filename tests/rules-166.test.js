'use strict';

// Z — 1.66 (the user's decisions of 5 XII 2026 on the third set of screenshots): the opening page says who governs, that PPS is in
// opposition and what the March Constitution gives the Sejm (1A); the criticism of parliament by Piłsudski is an event on the screen with
// „Nie reaguj” (2); the plain introduction of the talks (3); the top of the card of the unions (4A) and the user's own sentences on the
// branches, with the reach (5); the economic programme left the game with its effects (6A). The texts of the opening page are also checked
// in i18n, the branches in polish-party, the retirement of the programme in polish-party and rules-strategy.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

test('1.66 (1A): strona otwarcia mówi, kto rządzi, że PPS jest w opozycji i co daje Sejmowi konstytucja marcowa', () => pl(() => {
  const engine = dendry.createEngine(1922, 'pl');
  choose(engine, 'root.start');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Jest połowa 1922 roku\. Premierem jest bezpartyjny krakowski konserwatysta Julian Nowak, na czele rządu fachowców; jego gabinet to kompromis Naczelnika Państwa Józefa Piłsudskiego z Sejmem\./);
  // Z — 1.89 (the user's note of 13 XII 2026): only „PPS jest w opozycji.”, and the constitution „obowiązuje” since 1921.
  assert.match(text, /PPS jest w opozycji\.\n/);
  assert.match(text, /Od 1921 roku obowiązuje w Polsce konstytucja marcowa, która daje dużą władzę Sejmowi: to on uchwala ustawy i może odwołać rząd\. W pełni zacznie działać po wyborach do Sejmu 5 listopada 1922 roku\. Nowy parlament wybierze wtedy prezydenta, który zastąpi Naczelnika Państwa\./);
  assert.doesNotMatch(text, /Senat|Korfant|Ceny rosną/);
}));

function choose(engine, id) {
  dendry.choose(engine, id);
}

// Z — 1.69 (decision 4A of 9 XII 2026): the event comes in September 1922, not in the opening month.
test('1.66 (2), 1.69 (4A): „Piłsudski krytykuje parlament” pojawia się na ekranie w IX 1922, a „Nie reaguj” nie zużywa decyzji miesiąca', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl', { event: 'keep' });
  const Q = engine.state.qualities, S = Q.S;
  assert.equal(engine.state.sceneId, 'main', 'no event in the opening month');
  dendry.toSeptemberSpeech(engine);
  assert.equal(Q.month, 9, 'the event comes in September 1922');
  const opening = Q.time;
  const list = choices(engine);
  // Z — 1.86 (decision 2A): „Nie reaguj” and the reform are one option.
  assert.deepEqual(list.map(c => c.id.split('.').pop()), ['support', 'defend', 'reform']);
  const silent = list.at(-1);
  assert.equal(silent.title, 'Nie wchodź w spór: parlament trzeba usprawnić');
  assert.equal(silent.subtitle, 'Koszt: 0 jednostek środków. PPS ani nie spiera się z Piłsudskim, ani go nie popiera; Centrum trochę się uspokaja, a nasze stosunki z Piłsudskim się nie zmieniają.');
  assert.ok(list.every(c => /^Koszt: /.test(c.subtitle)), 'a Koszt line on every option');
  assert.ok(list.every(c => !/relacja/.test(c.subtitle)), 'stosunki, not relacja');
  assert.ok(!list.some(c => c.id === 'easy_discard'), 'an event is answered, not returned to the hand');
  const relation = S.actors.relations.pilsudski;
  choose(engine, 'polish_event_pils_criticism.reform');
  assert.match(flat(engine.ui.paragraphs), /PPS nie wchodzi w spór i mówi tylko, że parlament trzeba usprawnić\./);
  choose(engine, 'root');
  assert.deepEqual([Q.time, Q.month_actions || 0, S.actors.relations.pilsudski], [opening, 0, relation], 'no month and no change of the relation');
  const speech = S.politics.speeches.find(s => s.response);
  assert.equal(speech.response, 'reform');
  assert.equal(PolishPolitics.criticismEventDue(Q), false, 'once per speech');
  assert.deepEqual(PolishRules.TIMED_CARDS || [], [], 'no timed card is left');
  const hands = Object.values(engine.state.currentHands || {}).flat().map(c => c.id);
  assert.ok(!hands.includes('polish_event_pils_criticism'), 'not a card in the hand');
}));

test('1.66 (2): odpowiedź na wystąpienie także nie zużywa decyzji miesiąca, a stosunki z Piłsudskim się zmieniają', () => {
  const engine = dendry.toSeptemberSpeech(dendry.startGame(1922, 'en', { event: 'keep' }));
  const Q = engine.state.qualities, S = Q.S;
  const relation = S.actors.relations.pilsudski;
  choose(engine, 'polish_event_pils_criticism.defend');
  choose(engine, 'root');
  assert.equal(Q.month_actions || 0, 0);
  assert.ok(S.actors.relations.pilsudski < relation, 'defending the Sejm cools the relation with Piłsudski');
  assert.ok(S.history.actions.some(a => a.action_id === 'event.pils_criticism.defend' && a.cost_t === 0));
});

test('1.66 (3): wstęp karty „Rozmowy z innymi partiami” bez powtórzeń', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  engine.goToScene('inter_party_relationships');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Dzięki dobrym stosunkom partnerzy chętniej przyjmują nasze oferty, co pomaga zawrzeć wspólną listę wyborczą i zbudować rząd\. Każda rozmowa poprawia stosunki z partią albo grupą partii, a z tymi samymi rozmówcami spotykamy się znów po trzech miesiącach\./);
  assert.equal((text.match(/chętniej przyjmują/g) || []).length, 1);
}));

test('1.66 (4A, 5): karta związków mówi, po co są silne związki, a branże mają zdania gracza i zasięg', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  engine.goToScene('polish_party_union_investments');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Silne związki zawodowe pomagają zdobywać poparcie robotników i dają więcej pieniędzy z każdej zbiórki partii\. Wybierz jedną branżę do zorganizowania; karta wróci za dwa miesiące\./);
  const line = id => choices(engine).find(c => c.id === 'polish_party_union_investments.' + id).subtitle;
  assert.match(line('union_organize_industry'), /Rozwija poparcie miejskiego proletariatu oraz poprawia organizację strajków\./);
  assert.match(line('union_organize_rail'), /Zwiększa naszą kontrolę infrastruktury strategicznej w państwie, przydatną, jeśli chcemy poddać rząd naciskowi lub w sytuacji realnego konfliktu domowego\./);
  assert.match(line('union_organize_farm_labour'), /Daje nam więcej głosów na wsi; silne związki rolnicze pozwalają na kontrolę oraz zwoływanie strajków chłopskich\./);
  for (const id of ['union_organize_industry', 'union_organize_rail', 'union_organize_farm_labour']) {
    assert.match(line(id), /^Koszt: /, id + ': the Koszt line');
    assert.match(line(id), /Obecna siła organizacji: /, id + ': the strength of the organisation (1.69, 5A)');
  }
}));

test('1.66 (6A): bez programu gospodarczego — karta nie wchodzi do talii, a agenda nie pokazuje priorytetów', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  Q.S.actors.pps.strategy.economic_priorities = ['public_works', 'agrarian_labour'];
  delete Q.S.cooldowns['party.economic_program'];
  assert.equal(PolishParty.programmeAvailable(Q), false);
  const deck = (engine._compileChoices(engine.game.scenes['main.party']) || []).filter(c => c.canChoose !== false).map(c => c.id);
  assert.ok(!deck.includes('polish_party_economic_program'));
  engine.goToScene('polish_party_agenda');
  assert.doesNotMatch(flat(engine.ui.paragraphs), /[Pp]riorytet|[Pp]rogram gospodarczy/);
  assert.equal(PolishProjects.programmeReaction(Q, ['project:public_works'], 'p1', {kind: 'project', type: 'public_works', variant: 'employment'}, Q.time, false).length, 0);
}));

test('1.66 (decyzja o Nowaku): pasek i zakładka Państwo nazywają Nowaka „bezpartyjny konserwatysta”, innych premierów bez partii „bezpartyjny”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  assert.match(PolishGovernment.governmentDisplay(Q).prime_minister, /^Julian Nowak \(bezpartyjny konserwatysta\) — /);
  Object.assign(Q.S.cabinet, {pm: 'grabski', pm_name: 'Władysław Grabski'});
  assert.match(PolishGovernment.governmentDisplay(Q).prime_minister, /^Władysław Grabski \(bezpartyjny\) — /);
  PolishRules.setLanguage('en');
  Object.assign(Q.S.cabinet, {pm: 'nowak', pm_name: 'Julian Nowak'});
  assert.match(PolishGovernment.governmentDisplay(Q).prime_minister, /^Julian Nowak \(non-party conservative\) — /);
}));
