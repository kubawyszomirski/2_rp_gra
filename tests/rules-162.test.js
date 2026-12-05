'use strict';

// Z — 1.62 (the user's decisions P1A, P2A and P3A of 5 XII 2026 and the note „usuńmy też wzmiankę o policji z paska górnego”): the card
// „Policja” without the training of the police, whose command and lawfulness had no effect in the game; the cut of the establishment
// without the weaker police, which had no effect either; and no word about the police in the tabs of the top bar or in the status line.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const display = (engine, id) => {
  const scene = engine.game.scenes[id];
  engine._runActions(scene.onArrival);
  return flat(engine._makeDisplayContent(scene.content, true)).replace(/<[^>]*>/g, '');
};
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle)}));
function interior(engine) {
  const Q = engine.state.qualities, cabinet = Q.S.cabinet;
  if (!cabinet.partner_ids.includes('pps')) cabinet.partner_ids.push('pps');
  cabinet.portfolios.interior = 'pps';
  cabinet.opposition_motion_at = 1e6;
  Q.S.economy.budget = 10;
  return Q;
}

test('1.62 (P1A, P2A): karta „Policja” bez szkolenia i bez wartości policji; cięcie etatów bez „słabszej policji”', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = interior(engine);
  engine.goToScene('polish_gov_interior');
  const page = display(engine, 'polish_gov_interior');
  assert.match(page, /Policja państwowa podlega ministrowi spraw wewnętrznych, ale wielu komendantów pamięta jeszcze dawne porządki\. Minister decyduje, kogo policja ściga, a kogo chroni\./);
  assert.doesNotMatch(page, /Policja dziś|posłuszna|praworządn|\d+ na 100/, 'no values of the police on the page');
  const options = choices(engine).filter(c => !/easy_discard|cancel_advisor_action/.test(c.id));
  assert.deepEqual(options.map(c => c.title), ['Ścigaj sprawców przemocy politycznej', 'Chroń wiece i strajki', 'Zmniejsz etaty policji', 'Nic nie robimy']);
  assert.equal(options[2].subtitle, 'Koszt: 0 jednostek budżetu. Budżet od razu zyskuje 1 jednostkę, a przemocy w kraju trochę przybywa (+2).');
  const capacity = Q.S.security.police.capacity;
  const text = PolishProjects.chooseOption(Q, 'internal_security', 'police_cuts').text;
  assert.equal(text, 'Budżet od razu zyskuje 1 jednostkę. Przemocy w kraju trochę przybywa (+2).');
  assert.equal(Q.S.security.police.capacity, capacity);
});

test('1.62: żadna zakładka górnego paska ani linia stanu nie wspomina o policji, także przy poleceniu ochrony wieców', () => {
  for (const lang of ['pl', 'en']) {
    const engine = dendry.startGame(1922, lang);
    const Q = engine.state.qualities;
    const tabs = Object.keys(engine.game.scenes).filter(id => /^status(\.|$)/.test(id));
    assert.ok(tabs.length >= 6, tabs.join(','));
    for (const order of [false, true]) {
      if (order) Q.S.security.protect_until = Q.time + 6;
      for (const id of tabs) assert.doesNotMatch(display(engine, id), /olicj|olice/i, lang + ' ' + id + (order ? ' with the order' : ''));
      assert.doesNotMatch(PolishSecurity.statusLine(Q), /olicj|olice/i);
    }
    for (const key of Object.keys(Q)) assert.doesNotMatch(key, /^pl_(def|gc)_police/, 'no mirror of the police: ' + key);
  }
});
