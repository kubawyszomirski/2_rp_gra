// Engine hooks for the Polish chapter (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 1; technical
// reference 4.3, 4.4 and 4.6). Installed once on the Dendry engine prototype: by out/html/game.js
// in the browser and by the test helpers in Node. They change three engine behaviours without
// editing the dependency:
// - drawing a card picks uniformly among the legal cards of the deck sorted by ID, with a recorded
//   roll, so the result does not depend on the order of scenes in out/game.json;
// - checking whether a deck can be drawn from no longer uses up a random number;
// - playing a card from the hand records what the card changes when it opens, so that "Close card"
//   can undo exactly that;
// - Z — 0.60: the hand has two places for each of the three decks, and a closed deck (its choose-if) offers no card;
//   deckView describes a deck and its places for the page (out/html/game.js);
// - in the Polish version, a number inserted into the text gets a decimal comma (Polish version, decision 6A);
// - Z — 0.74: an urgent card goes into the hand of its deck by itself, in an extra place (syncUrgentCards);
// - Z — 2.41 (A15): a save that names a scene the game no longer has loads and goes on (dropUnknownScenes).
(function (root, factory) {
  'use strict';
  const hooks = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = hooks;
  } else {
    root.PolishEngineHooks = hooks;
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // The legal cards of a deck, as the engine defines them: viewable, choosable, a card, and not
  // already in the hand. Sorted by ID.
  function legalDeckCards(engine, deckId) {
    // Z — 0.60: the decks are always shown; a closed deck (its choose-if in main) offers no card.
    const deck = engine.game.scenes[deckId];
    if (deck && deck.chooseIf && !engine._runPredicate(deck.chooseIf, true)) return [];
    const viewable = engine._compileChoices(engine.game.scenes[deckId]) || [];
    const hand = (engine.state.currentHands[engine.state.sceneId] || []).map(card => card.id);
    // Z — 0.76: a used party card rests before it can be drawn again (PolishRules.cardRest).
    const Q = engine.state.qualities;
    const resting = id => !!installedRules && !!installedRules.cardRest && installedRules.cardRest(Q, id) > 0;
    // Z — 2.06 (W1): a blocked card (the civil war) is not drawn.
    const blocked = id => !!installedRules && !!installedRules.cardBlocked && installedRules.cardBlocked(Q, id);
    return viewable
      .filter(choice => choice.canChoose && engine.game.scenes[choice.id] && engine.game.scenes[choice.id].isCard &&
        hand.indexOf(choice.id) < 0 && !resting(choice.id) && !blocked(choice.id))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }

  // Months until the first resting card of a deck could be drawn again (0: none is resting).
  function restingReturn(engine, deckId) {
    const rules = installedRules;
    if (!rules || !rules.cardRest) return 0;
    const Q = engine.state.qualities;
    const hand = (engine.state.currentHands[engine.state.sceneId] || []).map(card => card.id);
    const months = (engine._compileChoices(engine.game.scenes[deckId]) || [])
      .filter(choice => choice.canChoose && engine.game.scenes[choice.id] && engine.game.scenes[choice.id].isCard && hand.indexOf(choice.id) < 0 &&
        !(rules.cardBlocked && rules.cardBlocked(Q, choice.id)))
      .map(choice => rules.cardRest(Q, choice.id)).filter(n => n > 0);
    return months.length ? Math.min(...months) : 0;
  }

  let installedRules = null;

  // Z — 0.74 (decisions 1A–3A of 8 X 2026): every urgent card whose condition holds is in the hand of its deck, marked urgent,
  // in an extra place; one that is no longer urgent leaves it. Called when the month's page opens (main.scene.dry).
  function syncUrgentCards(engine) {
    const rules = installedRules;
    if (!rules || !rules.urgentCardIds) return;
    const Q = engine.state.qualities;
    const hand = engine.state.currentHands.main || (engine.state.currentHands.main = []);
    // Z — 2.06 (W1): a blocked card (the civil war) leaves the hand, and an urgent one does not come into it.
    const blocked = id => !!rules.cardBlocked && rules.cardBlocked(Q, id);
    for (let i = hand.length - 1; i >= 0; i -= 1) if (blocked(hand[i].id)) hand.splice(i, 1);
    for (const cardId of rules.urgentCardIds()) {
      const scene = engine.game.scenes[cardId];
      const active = !!scene && !blocked(cardId) && rules.urgentCardActive(Q, cardId) && (!scene.viewIf || engine._runPredicate(scene.viewIf, true));
      const index = hand.findIndex(card => card.id === cardId);
      if (active) {
        const deck = rules.urgentCardDeck(Q, cardId);
        if (index < 0) hand.push({id: cardId, title: scene.title, deck: deck, urgent: true, image: scene.cardImage || null});
        else if (hand[index].urgent) hand[index].deck = deck;
      } else if (index >= 0 && hand[index].urgent) {
        hand.splice(index, 1);
      }
    }
  }

  // One deck and its places of the hand, for the page (Z — 0.60): whether a card can be drawn and why not, and the cards
  // of this deck in the hand with their deadline and whether they can be discarded.
  function deckView(engine, deckId) {
    const rules = installedRules;
    const Q = engine.state.qualities, scene = engine.game.scenes[deckId] || {};
    // The ordinary cards first, then the urgent ones (Z — 0.74), which take the free places (Z — 0.77).
    const inHand = rules.handOfDeck(engine.state, engine.game, deckId);
    const cards = inHand.filter(card => !card.urgent).concat(inHand.filter(card => card.urgent)).map(card => {
      const until = rules.cardDeadline(Q, card.id);
      // Z — 1.68 (decision 12B): the card of the Milicja is called Akcja Socjalistyczna after the reorganisation.
      // Z — 2.24: the title comes from the card itself, in the language of the game now, not from the moment the card was drawn.
      const own = (engine.game.scenes[card.id] || {}).title, title = typeof own === 'string' ? own : card.title;
      return {id: card.id, title: rules.cardTitle(card.id, rules.militiaWords ? rules.militiaWords(title, Q.S) : title, Q.S), image: card.image || (engine.game.scenes[card.id] || {}).cardImage, until: until,
        urgent: !!card.urgent, discard: rules.discardStatus(Q, engine.state, card.id)};
    });
    const key = deckId.split('.').pop();
    let available = true, reason = '';
    if (scene.chooseIf && !engine._runPredicate(scene.chooseIf, true)) {
      available = false;
      reason = Q['pl_deck_' + key + '_why'] || rules.L('This deck is closed now.', 'Ta talia jest teraz zamknięta.');
    } else if (cards.length >= rules.HAND_PER_DECK) {
      available = false;
      reason = rules.L('Both places of this deck are taken: play or discard a card.', 'Oba miejsca tej talii są zajęte: zagraj albo odrzuć kartę.');
    } else if (!legalDeckCards(engine, deckId).length) {
      available = false;
      // Z — 0.77: when used cards are resting, say when the first of them comes back.
      const back = restingReturn(engine, deckId);
      reason = back ? rules.L('The other cards of this deck are resting after use; the first comes back in ' + back + (back === 1 ? ' month.' : ' months.'),
        'Pozostałe karty tej talii wracają po użyciu; pierwsza wróci za ' + back + (back === 1 ? ' miesiąc.' : back < 5 ? ' miesiące.' : ' miesięcy.')) :
        rules.L('No card of this deck can be drawn now.', 'Teraz nie można dobrać żadnej karty z tej talii.');
    }
    return {id: deckId, title: scene.title || deckId, image: scene.cardImage || null, available: available, reason: reason,
      cards: cards, slots: rules.HAND_PER_DECK};
  }

  // Z — 2.41 (A15): the engine stops on a scene id it does not know, and a save of an older version can name a card or an event that has
  // left the game. Its cards leave the hand and the record of the open card; a save made on such a page (or on a side page opened from
  // one) returns to the month. Returns true when the game must leave the page of the save.
  function dropUnknownScenes(game, state) {
    const unknown = id => typeof id === 'string' && !game.scenes[id];
    for (const deck of Object.keys(state.currentHands || {})) {
      const hand = state.currentHands[deck];
      if (Array.isArray(hand)) state.currentHands[deck] = hand.filter(card => !!card && !unknown(card.id));
    }
    const S = state.qualities && state.qualities.S, turn = S && S.turn;
    if (turn && turn.card_view && unknown(turn.card_view.card_id)) turn.card_view = null;
    const leave = unknown(state.sceneId) || unknown(state.prevSpecialSceneId);
    if (unknown(state.sceneId)) state.sceneId = 'main';
    if (unknown(state.prevSpecialSceneId)) state.prevSpecialSceneId = null;
    for (const field of ['prevSceneId', 'prevTopSceneId', 'jumpSceneId', 'rootSceneId']) if (unknown(state[field])) state[field] = 'root';
    return leave && !state.gameOver;
  }

  function install(proto, rules) {
    if (proto.polishEngineHooks) return false;
    if (!rules) throw new Error('PolishEngineHooks.install needs the rules module');
    installedRules = rules;
    const playCard = proto.playCard;

    proto._drawFromDeck = function (deckId) {
      const legal = legalDeckCards(this, deckId);
      return legal.length ? legal[0] : null;
    };

    proto.drawCard = function (deckId) {
      const sceneId = this.state.sceneId;
      const scene = this.getCurrentScene();
      const hand = this.state.currentHands[sceneId] || (this.state.currentHands[sceneId] = []);
      if (scene.maxCards <= hand.filter(card => !card.urgent).length) return {id: null, title: 'no_space_in_hand'};
      // Z — 0.60: two places for each deck. Z — 0.77 (decision 4A of 8 X 2026): an urgent card takes one of them; it gets an
      // extra place only when it arrives while both are taken (syncUrgentCards), and no card is drawn then.
      if (rules.handOfDeck(this.state, this.game, deckId).length >= rules.HAND_PER_DECK) return {id: null, title: 'no_space_in_hand'};
      const card = rules.pickCard(this.state.qualities, legalDeckCards(this, deckId), deckId);
      if (!card) return {id: null, title: 'no_card_in_deck'};
      card.deck = deckId;
      this.state.lastDrawnCard = card;
      card.image = this.game.scenes[card.id].cardImage;
      hand.push(card);
      this.ui.displayHand(hand, scene.maxCards);
      return card;
    };

    // The engine turns an inserted value into text with toString(). In Polish a number is written with a decimal
    // comma (rules.num); quality displays and other values are evaluated exactly as the engine does. English keeps
    // the engine's own evaluation.
    const evaluateStateDependencies = proto._evaluateStateDependencies;
    proto._evaluateStateDependencies = function (defs) {
      if (rules.getLanguage() !== 'pl') return evaluateStateDependencies.call(this, defs);
      const result = [];
      for (let i = 0; i < defs.length; ++i) {
        const def = defs[i];
        let value;
        if (def.type === 'insert') {
          value = this._runExpression(def.fn);
          if (def.qdisplay) value = this._getQDisplay(value, def.qdisplay);
          else value = typeof value === 'number' ? rules.num(value) : value.toString();
        } else {
          value = this._runPredicate(def.fn);
        }
        if (value.stateDependencies !== undefined) value = this._makeDisplayContent(value, false);
        result.push(value);
      }
      return result;
    };

    proto.playCard = function (cardId) {
      const Q = this.state.qualities;
      if (Q.S) {
        const hand = this.state.currentHands[this.state.sceneId] || [];
        const entry = hand.filter(card => card.id === cardId)[0] || null;
        rules.beginCardView(Q, this.state, cardId, {from_hand: true, hand_entry: entry, keys: rules.openingKeys(this.game, cardId),
          deck: (entry && entry.deck) || rules.deckOfCard(this.game, cardId)});
      }
      return playCard.call(this, cardId);
    };

    const setState = proto.setState;
    proto.setState = function (state) {
      const leave = dropUnknownScenes(this.game, state);
      setState.call(this, state);
      // A save the game refuses (isSaveCompatible) is left to the page, which offers a new game.
      if (leave && this.state === state && rules.isSaveCompatible(state.qualities)) this.goToScene('root');
      return this;
    };

    proto.syncUrgentCards = function () {
      syncUrgentCards(this);
    };

    proto.polishEngineHooks = true;
    return true;
  }

  return Object.freeze({install: install, legalDeckCards: legalDeckCards, deckView: deckView, syncUrgentCards: syncUrgentCards, dropUnknownScenes: dropUnknownScenes});
}));
