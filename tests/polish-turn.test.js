const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Engine tests of stage 1 (docs/POLISH_IMPLEMENTATION_PLAN.md): the monthly clock, one transaction
// per action, cooldowns as dates, the hand rules, the event queue and recorded randomness
// (technical reference 4.1-4.6). Cards are drawn and played as the page does it: drawCard and
// playCard. Run npm run build first.
const errors = dendry.watchEngineErrors();
beforeEach(() => { errors.length = 0; });
afterEach(() => assert.deepEqual(errors, [], 'no swallowed Dendry errors'));

const CLOSE_OPTIONS = ['easy_discard', 'cancel_advisor_action', 'return'];
const choiceIds = engine => (engine.getCurrentChoices() || []).map(choice => choice.id);
const open = engine => (engine.getCurrentChoices() || []).filter(choice => choice.canChoose !== false);

// Acts on the card until the main hand: takes the least used choosable option that is not a way to
// close the card, so that menus which lead back to themselves are left eventually.
function actUntilMain(engine, maxSteps = 80) {
  const used = new Map();
  let steps = 0;
  for (; steps < maxSteps && engine.state.sceneId !== 'main'; steps++) {
    const options = open(engine);
    const acting = options.filter(choice => !CLOSE_OPTIONS.includes(choice.id));
    const pool = (acting.length ? acting : options).slice().sort((a, b) => (used.get(a.id) || 0) - (used.get(b.id) || 0));
    const pick = pool[0];
    assert.ok(pick, `stuck in ${engine.state.sceneId}`);
    used.set(pick.id, (used.get(pick.id) || 0) + 1);
    dendry.choose(engine, pick.id);
  }
  assert.equal(engine.state.sceneId, 'main', 'back at the main hand');
  return steps;
}

// One ordinary month: play hand cards in ID order, drawing when needed, until one card is acted
// on. A card with no available option is closed for free and the next one is tried.
function spendMonth(engine) {
  const Q = engine.state.qualities;
  const before = Q.time;
  let result = null;
  for (let attempt = 0; attempt < 8 && Q.time === before; attempt++) {
    let hand = engine.state.currentHands.main || [];
    if (hand.length <= attempt % 4) engine.drawCard('main.party');
    hand = (engine.state.currentHands.main || []).slice().sort((a, b) => (a.id < b.id ? -1 : 1))
      .filter(card => card.id !== 'polish_party_advisers'); // it changes the team the tests rely on
    if (!hand.length) { engine.state.currentHands.main = []; engine.drawCard('main.party'); hand = engine.state.currentHands.main.slice(); }
    assert.ok(hand.length, `a card can be played at t=${Q.time}`);
    const card = hand[attempt % hand.length];
    engine.playCard(card.id);
    result = { card: card.id, steps: actUntilMain(engine) };
  }
  // Stage 5: with an empty cash box only paid cards may be in the hand; organisational work in the party
  // agenda is always there and needs no money (technical reference 4.4; card catalogue 5.7).
  if (Q.time === before && Q.S.party_orgs) {
    dendry.playCard(engine, 'polish_party_agenda');
    dendry.choose(engine, 'polish_party_agenda.organize_unions');
    result = { card: 'polish_party_agenda', steps: actUntilMain(engine) };
  }
  assert.equal(Q.time, before + 1, 'exactly one month is settled');
  return result;
}

function legalPartyCardWith(engine, option) {
  const legal = PolishEngineHooks.legalDeckCards(engine, 'main.party');
  const card = legal.find(choice => (engine.game.scenes[choice.id].options || []).some(o => o.id === '@' + option));
  assert.ok(card, `a legal party card offers ${option}`);
  return card;
}

const PolishEngineHooks = require(dendry.HOOKS_FILE);

test('Jedna tura (21.1): a main card through several pages settles exactly one month', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const { steps } = spendMonth(engine);
  assert.ok(steps >= 2, 'the card passed through more than one page');
  assert.deepEqual([Q.time, Q.S.turn.last_settled_time, Q.S.history.months.length], [2, 1, 1]);
  engine.goToScene('post_event');
  assert.deepEqual([Q.time, Q.S.history.months.length], [2, 1], 'visiting post_event again settles nothing');
  dendry.saveAndRestore(engine).goToScene('post_event');
  assert.equal(Q.time, 2);
});

// Z — 1.42 (decisions K1A, K2A of 28 XI 2026): the card that fills three seats by currents replaced the composition card and the actions;
// the name of this test of 21.1 stays, its body checks the new rule.
test('Doradca (21.1; Z — 1.42): the seats picked so far and, after the confirmation, the rest of the card of the Committee survive a save and a load', () => {
  let engine = dendry.startGame();
  const Q = engine.state.qualities;
  Q.time = PolishRules.timeOf(1923, 1); Q.year = 1923; Q.month = 1;
  PolishParty.ckwView(Q, true);
  PolishParty.ckwPick(Q, 'lewica');
  engine = dendry.saveAndRestore(engine);
  let R = engine.state.qualities;
  for (const f of ['centrum', 'centrum']) PolishParty.ckwPick(R, f);
  PolishParty.ckwConfirm(R, false);
  engine = dendry.saveAndRestore(engine);
  R = engine.state.qualities;
  assert.deepEqual(R.S.actors.pps.ckw.seats, ['centrum', 'centrum', 'lewica']);
  assert.equal(PolishRules.cooldownRemaining(R, 'party.ckw'), 12);
  assert.equal(PolishParty.ckwAvailable(R), false);
  R.time += 12;
  assert.equal(PolishParty.ckwAvailable(R), true, 'a year later');
});

test('Ręka (21.1; Z — 0.60): two places for each deck, no third card of a deck, a legal refill and a lasting project agenda', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  for (let i = 0; i < 2; i++) assert.ok(engine.drawCard('main.party').id);
  assert.deepEqual(engine.drawCard('main.party'), { id: null, title: 'no_space_in_hand' }, 'two places for the Party deck');
  assert.deepEqual(engine.drawCard('main.govt'), { id: null, title: 'no_card_in_deck' }, 'the closed Government deck offers no card');
  assert.ok(engine.state.currentHands.main.every(card => card.deck === 'main.party'), 'a drawn card remembers its deck');
  // A card whose conditions stop holding leaves the hand when the hand is shown again. Inherited cards wait
  // on a Q timer; the Polish cards of stage 5 on a dated cooldown in Q.S (4.4).
  const block = (id, on) => {
    const key = id.startsWith('polish_party_') ? 'party.' + id.slice('polish_party_'.length).replace('ussr_position', 'ussr_position') : null;
    if (on) { Q[id + '_timer'] = 5; if (key) Q.S.cooldowns[key] = Q.time + 5; if (id === 'polish_party_militia') Q.S.militia.banned = true; }
    else { delete Q[id + '_timer']; if (key) delete Q.S.cooldowns[key]; if (id === 'polish_party_militia') Q.S.militia.banned = false; }
  };
  let removed = null;
  for (const card of engine.state.currentHands.main.slice()) {
    block(card.id, true);
    engine.goToScene('main');
    if (!engine.state.currentHands.main.some(c => c.id === card.id)) { removed = card.id; break; }
    block(card.id, false);
  }
  assert.ok(removed, 'one card became illegal and left the hand');
  assert.equal(engine.state.currentHands.main.length, 1);
  const refill = engine.drawCard('main.party');
  assert.ok(refill.id && refill.id !== removed, 'a legal card fills the place');
  Q.S.projects.test_project = { id: 'test_project', status: 'implementing' };
  spendMonth(engine);
  assert.deepEqual(PolishRules.agendaItems(Q.S), [{ id: 'test_project', kind: 'project', status: 'implementing' }], 'the project stays on the agenda');
  assert.ok(engine.state.currentHands.main.length <= 6);
});

test('Rzut (21.1): viewing, cancelling, saving and loading give the same recorded roll and no second reward', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  const value = PolishRules.roll(Q.S, 'test:rzut');
  engine.goToScene('library.menu');
  engine.goToScene('main');
  const card = legalPartyCardWith(engine, 'easy_discard');
  engine.state.currentHands.main.push(card);
  engine.playCard(card.id);
  dendry.choose(engine, 'easy_discard');
  actUntilMain(engine);
  const restored = dendry.saveAndRestore(engine);
  assert.equal(PolishRules.roll(restored.state.qualities.S, 'test:rzut'), value);
  assert.equal(Object.keys(restored.state.qualities.S.rng.rolls).filter(id => id === 'test:rzut').length, 1);
  // A draw after loading the save made before it gives the same card, once.
  const saved = dendry.clone(restored.getExportableState());
  const first = restored.drawCard('main.party');
  const again = dendry.restoreState(saved);
  const second = again.drawCard('main.party');
  assert.equal(second.id, first.id);
  assert.equal(again.state.currentHands.main.filter(c => c.id === first.id).length, 1);
});

// Since stage 5 the Party deck holds Polish cards that charge nothing on opening; the inherited Media card
// (off the deck, with its "Back to main") still shows that closing undoes an opening charge.
for (const option of ['easy_discard', 'return']) {
  test(`${option === 'return' ? 'Back to main' : 'Close card'} from the first page of a hand card is free and returns it (4.3)`, () => {
    const engine = dendry.startJanuaryGame();
    const Q = engine.state.qualities;
    const card = option === 'return' ? { id: 'media', title: 'Media' } : legalPartyCardWith(engine, option);
    engine.state.currentHands.main.push(card);
    const before = { timer: Q[card.id + '_timer'], visits: engine.state.visits[card.id] };
    engine.playCard(card.id);
    assert.equal(Q.month_actions, option === 'return' ? 1 : 0, option === 'return' ? 'the inherited card charges when it opens' : 'a Polish card charges nothing when it opens');
    dendry.choose(engine, option);
    actUntilMain(engine);
    assert.deepEqual([Q.time, Q.month_actions], [1, 0], 'no month is used');
    assert.equal(Q[card.id + '_timer'], before.timer);
    assert.equal(engine.state.visits[card.id], before.visits);
    // An off-deck card is not legal, so the hand drops it when it is shown again (4.4).
    assert.deepEqual(engine.state.currentHands.main.map(c => c.id), option === 'return' ? [] : [card.id], 'the card is back in the hand');
  });
}

test('closing any legal party card from its first page restores everything its opening changed (4.3)', () => {
  const probe = dendry.startJanuaryGame();
  const cards = PolishEngineHooks.legalDeckCards(probe, 'main.party')
    .filter(choice => (probe.game.scenes[choice.id].options || []).some(o => ['@easy_discard', '@return'].includes(o.id)));
  let checked = 0;
  for (const card of cards) {
    const engine = dendry.startJanuaryGame();
    const Q = engine.state.qualities;
    const keys = PolishRules.openingKeys(engine.game, card.id);
    const before = Object.fromEntries(keys.map(key => [key, Q[key]]));
    engine.state.currentHands.main.push(card);
    engine.playCard(card.id);
    const close = ['easy_discard', 'return'].find(id => choiceIds(engine).includes(id));
    if (engine.state.sceneId !== card.id || !close) continue; // the card opens on a later page
    checked++;
    dendry.choose(engine, close);
    actUntilMain(engine);
    assert.deepEqual(Object.fromEntries(keys.map(key => [key, Q[key]])), before, `${card.id}: its opening is undone`);
    assert.deepEqual(engine.state.currentHands.main.map(c => c.id), [card.id], `${card.id} is back in the hand`);
    assert.equal(Q.time, 1);
  }
  assert.ok(checked >= 5, `${checked} cards checked`);
});

test('after an option, leaving a card refunds nothing (4.3)', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  const card = legalPartyCardWith(engine, 'easy_discard');
  engine.state.currentHands.main.push(card);
  engine.playCard(card.id);
  const option = open(engine).find(choice => !CLOSE_OPTIONS.includes(choice.id));
  dendry.choose(engine, option.id);
  actUntilMain(engine);
  assert.equal(Q.time, 2, 'the month is used');
  assert.ok(!engine.state.currentHands.main.some(c => c.id === card.id), 'the card is spent');
});


// Z — 0.60 (the user's notes of 7 X 2026): a card is discarded on the card itself, once a month; the timed cards, the cards of
// the party's vision and the cards opened by a special event cannot be discarded. There is no separate discard card.
// Z — 0.79 (decision 1A of 14 X 2026): discarding has no monthly limit, so two cards the party cannot pay for never stop the
// game; a discarded card rests 3 months like a used one.
test('Odrzucanie bez limitu 0.79: discarding on the card itself without a monthly limit; a discarded card rests 3 months (4.4; Z — 0.60)', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  assert.ok(!choiceIds(engine).includes('polish_discard'), 'no separate discard card');
  engine.state.currentHands.main = [
    { id: 'polish_party_media', title: 'Media', deck: 'main.party' },
    { id: 'polish_party_direction', title: 'Direction', deck: 'main.party' },
  ];
  assert.match(PolishRules.discardStatus(Q, engine.state, 'polish_party_direction').reason, /vision cannot be discarded/);
  assert.match(PolishRules.discardStatus(Q, engine.state, 'polish_constitution_project').reason, /special event/);
  // Z — 1.66: no card is timed since B2 became an event again.
  assert.deepEqual(PolishRules.TIMED_CARDS, []);
  const party = PolishEngineHooks.deckView(engine, 'main.party');
  assert.deepEqual([party.available, party.cards.map(c => c.id)], [false, ['polish_party_media', 'polish_party_direction']]);
  assert.match(party.reason, /Both places of this deck are taken/);
  PolishRules.discardCard(Q, engine.state, 'polish_party_media');
  assert.deepEqual(engine.state.currentHands.main.map(c => c.id), ['polish_party_direction']);
  assert.equal(Q.time, 1, 'discarding costs no month');
  assert.equal(PolishRules.cardRest(Q, 'polish_party_media'), 3, 'the discarded card rests');
  assert.ok(!PolishEngineHooks.legalDeckCards(engine, 'main.party').some(c => c.id === 'polish_party_media'), 'and is not drawn');
  engine.state.currentHands.main.push({ id: 'polish_party_militia', title: 'Milicja', deck: 'main.party' });
  assert.equal(PolishRules.discardStatus(Q, engine.state, 'polish_party_militia').available, true, 'a second discard in the same month');
  assert.equal(PolishEngineHooks.deckView(engine, 'main.party').cards.find(c => c.id === 'polish_party_militia').discard.available, true);
  PolishRules.discardCard(Q, engine.state, 'polish_party_militia');
  assert.deepEqual(engine.state.currentHands.main.map(c => c.id), ['polish_party_direction']);
  assert.equal(Q.time, 1);
});

// Z — 0.74 (decisions 1A–3A of 8 X 2026): the cards that must not wait for a lucky draw — the prepared reforms, the answer to
// the cabinet's budget package, the answer to a partner, the filing of a constitutional motion — are urgent cards in the hand
// of their deck; the column of the Central Executive Committee holds only the advisers.
test('Karty pilne 0.74: an urgent card enters the hand of its deck in an extra place, cannot be discarded, stays after Not now and leaves with its condition', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  engine.goToScene('main');
  for (const id of ['polish_budget_package', 'polish_government_response']) assert.ok(!choiceIds(engine).includes(id), `${id} is not pinned`);
  // Both ordinary places of Parliament are taken; the cabinet's package brings the budget card into a third, urgent place.
  engine.state.currentHands.main = [
    { id: 'inter_party_relationships', title: 'Talks', deck: 'main.parliament' },
    { id: 'polish_unemployment_bill', title: 'Bill', deck: 'main.parliament' },
  ];
  PolishProjects.newPackage(Q, { instruments: ['broad'], necessary: false, reason: 'deficit' });
  engine.syncUrgentCards();
  const view = PolishEngineHooks.deckView(engine, 'main.parliament');
  assert.deepEqual(view.cards.map(c => [c.id, c.urgent]), [['inter_party_relationships', false], ['polish_unemployment_bill', false],
    ['polish_budget_package', true]]);
  assert.equal(view.slots, 2, 'two ordinary places; the urgent card has its own');
  assert.equal(view.available, false, 'no draw: the deck is closed in January 1922 and its places are taken');
  assert.equal(view.cards[2].until, Q.S.economy.pending_package.vote_at, 'the badge of its last month');
  assert.match(PolishRules.discardStatus(Q, engine.state, 'polish_budget_package').reason, /urgent card cannot be discarded/);
  assert.equal(PolishRules.ordinaryHandOfDeck(engine.state, engine.game, 'main.parliament').length, 2);
  // "Not now" keeps it in the hand; the answer removes it.
  engine.state.currentHands.main = [];
  engine.goToScene('main');
  assert.deepEqual(dendry.urgentCards(engine), ['polish_budget_package']);
  engine.playCard('polish_budget_package');
  dendry.choose(engine, 'polish_budget_package.later');
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual(dendry.urgentCards(engine), ['polish_budget_package'], 'back in its place after Not now');
  engine.playCard('polish_budget_package');
  dendry.choose(engine, 'polish_budget_package.support');
  dendry.choose(engine, 'root');
  assert.deepEqual(dendry.urgentCards(engine), [], 'answered: the condition has ended');
  assert.equal(Q.time, 1, 'the answer costs no month');
});

// Z — 0.76 (decision 1A of 8 X 2026): a used party card rests before it can be drawn again — 3 months; the cards of the party's
// line together 6 months; the party agenda, the move that is always open, never.
// Z — 1.67 (decision 9A of 5 XII 2026): 4 months instead of 3, and the agenda (Party work) 2 months instead of none.
test('Odstęp kart partii 0.76 (1.67: 4 months, the agenda 2): a used card rests 4 months, the cards of the party line together 6, the agenda 2', () => {
  const engine = dendry.startGame();
  const Q = engine.state.qualities;
  dendry.playCard(engine, 'polish_party_organizations');
  dendry.choose(engine, 'polish_party_organizations.cooperative_workers'); // Z — 1.91 (1C): the press distribution is gone
  assert.equal(Q.month_actions, 1);
  assert.equal(PolishRules.cardRest(Q, 'polish_party_organizations'), 4);
  assert.ok(!PolishEngineHooks.legalDeckCards(engine, 'main.party').some(c => c.id === 'polish_party_organizations'), 'not drawn while it rests');
  const line = dendry.startGame();
  const L = line.state.qualities;
  dendry.playCard(line, 'polish_party_direction');
  const option = (line.getCurrentChoices() || []).find(c => c.id.startsWith('polish_party_direction.') && c.canChoose !== false);
  dendry.choose(line, option.id);
  assert.equal(L.month_actions || 0, 0, 'Z — 1.30: a change of the line costs no month');
  for (const id of PolishRules.VISION_CARDS) assert.equal(PolishRules.cardRest(L, id), 6, `${id} rests with the line`);
  const drawable = PolishEngineHooks.legalDeckCards(line, 'main.party').map(c => c.id);
  assert.deepEqual(drawable.filter(id => PolishRules.VISION_CARDS.includes(id)), [], 'no card of the party line for six months');
  const agenda = dendry.startGame();
  dendry.playCard(agenda, 'polish_party_agenda');
  dendry.choose(agenda, 'polish_party_agenda.organize_unions');
  assert.equal(PolishRules.cardRest(agenda.state.qualities, 'polish_party_agenda'), 2, 'the agenda rests 2 months (1.67)');
  assert.ok(!PolishEngineHooks.legalDeckCards(agenda, 'main.party').some(c => c.id === 'polish_party_agenda'), 'not drawn while it rests');
});

// Bug of 5 X 2026: the discard page and "Not now" of a pinned card went straight to the hand without a new page, so
// their text stayed above the hand. They return through root, like "Return to hand". Z — 0.57: the party agenda is an
// ordinary card, so it is closed with "Return to hand" and goes back to the hand. Z — 0.60: the discard page is gone.
test('"Return to hand" of the party agenda leaves no text above the hand', () => {
  const engine = dendry.startJanuaryGame();
  const text = () => JSON.stringify(engine.ui.paragraphs);
  dendry.playCard(engine, 'polish_party_agenda');
  assert.match(text(), /Party money/);
  dendry.choose(engine, 'easy_discard');
  assert.equal(engine.state.sceneId, 'main');
  assert.doesNotMatch(text(), /Party money/);
  assert.ok(engine.state.currentHands.main.some(card => card.id === 'polish_party_agenda'), 'the card is back in the hand');
  assert.deepEqual([engine.state.qualities.time, engine.state.qualities.month_actions || 0], [1, 0], 'no month and no action are used');
});

test('due events come one at a time from the queue, in a fixed order, and are not repeated (4.5)', () => {
  const engine = dendry.startJanuaryGame();
  const Q = engine.state.qualities;
  // Stage 5: two factions with a concrete demand (decision 3A) open two cases of the one card E3.
  for (const id of ['centrum', 'lewica']) {
    PolishGovernment.factionReaction(Q, id, {dissent: 70 - Q.S.actors.pps.factions[id].dissent}, {id: 'fixture:' + id, kind: 'stance',
      reverse: {kind: 'strategy', field: 'direction', value: 'class_independence', objection: 'parliamentary_socialism'}});
  }
  PolishParty.writeMirrors(Q);
  // Z — 1.30: a card that uses the month (a line card no longer does), so the month is settled and the events come.
  dendry.playCard(engine, 'polish_party_agenda');
  const visited = [];
  for (let steps = 0; steps < 80 && engine.state.sceneId !== 'main'; steps++) {
    const scene = engine.state.sceneId.split('.')[0];
    if (PolishRules.EVENT_DEFINITIONS[scene] && visited[visited.length - 1] !== scene) visited.push(scene);
    assert.notEqual(engine.state.sceneId, 'post_event.events_choice', 'events are never offered as a list');
    const options = open(engine);
    const pick = options.find(choice => !CLOSE_OPTIONS.includes(choice.id)) || options[0];
    dendry.choose(engine, pick.id);
  }
  assert.equal(engine.state.sceneId, 'main');
  assert.equal(visited[0], 'polish_event_faction_split');
  const resolved = Object.keys(Q.S.events.resolved).filter(key => key.startsWith('polish_event_faction_split:'));
  assert.ok(resolved.length >= 1, 'the case is resolved under its own key');
  assert.equal(new Set(resolved).size, resolved.length, 'no case twice');
  assert.ok(Q.S.faction_cases.list.every(c => c.status !== 'open'), 'no case left open: accepting one demand also ends the other');
  assert.equal(Q.S.events.active, null);
  assert.equal(Q.time, 2, 'events cost no month');
  engine.goToScene('post_event');
  assert.equal(engine.state.sceneId, 'main', 'resolved events do not return');
});

test('German events are no longer offered: the list takes only Polish events with a queue category (4.5)', () => {
  const engine = dendry.startGame();
  const scenes = engine.game.scenes;
  assert.deepEqual(scenes['post_event.events_choice'].options.map(o => o.id), ['#pl_event']);
  const tagged = tag => Object.keys(scenes).filter(id => (scenes[id].tags || []).includes(tag)).sort();
  assert.deepEqual(tagged('pl_event'), Object.keys(PolishRules.EVENT_DEFINITIONS).sort());
  assert.ok(tagged('event').length > 60, 'the German events are kept in the files');
  for (const id of tagged('event')) assert.ok(!tagged('pl_event').includes(id), id);
  assert.ok(tagged('event').includes('economic_expansion'));
});

test('walks that play like the page keep every stage 1 rule', () => {
  let months = 0;
  for (const variant of [0, 1, 2]) {
    let engine = dendry.startGame(1922 + variant);
    for (let step = 0; step < 36; step++) {
      const Q = engine.state.qualities;
      assert.equal(engine.state.sceneId, 'main');
      assert.deepEqual(PolishRules.validateState(Q.S), []);
      // Z — 1.63: the game opens in July 1922 (time 7); the months before are not settled.
      assert.equal(Q.S.history.months.length, Q.time - PolishRules.OPENING_TIME, 'one settlement per month');
      assert.ok(engine.state.currentHands.main.length <= 3);
      if (Q.time >= 11) break; // the November election has its own tests
      // Z — 1.42: the Committee has no actions any more; the walk discards or spends its months.
      if (step % 7 === 3 && (engine.state.currentHands.main || []).some(c => PolishRules.discardStatus(Q, engine.state, c.id).available)) {
        // Z — 0.60: a card is discarded on the card itself (the separate discard card is gone).
        const card = engine.state.currentHands.main.find(c => PolishRules.discardStatus(Q, engine.state, c.id).available);
        PolishRules.discardCard(Q, engine.state, card.id);
      } else {
        spendMonth(engine);
      }
      if (step % 4 === 2) engine = dendry.saveAndRestore(engine);
    }
    months += engine.state.qualities.time - 1;
  }
  assert.ok(months >= 20, `${months} months played`);
});
