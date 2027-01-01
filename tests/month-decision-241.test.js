'use strict';

// Z — 2.41 (D3): an option of a card of the three decks (Partia, Rząd, Parlament) that uses the decision of the month says so in its
// price — „Koszt: decyzja miesiąca.”, „Koszt: 2 jednostki środków i decyzja miesiąca.” — and an option that leaves the month free does
// not. The test opens the cards of the decks in several states of the game, chooses every open option on a copy and compares the words of
// the price with what happened to PolishRules.mainActionAvailable.
const test = require('node:test');
const assert = require('node:assert/strict');
const { mock } = require('node:test');
const dendry = require('./helpers/dendry');
const player = require('./helpers/player');

const DECKS = ['party_affairs', 'govt_affairs', 'parliament_affairs'];
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content !== undefined ? c.content : c.text) : String(c));
const LANGS = { pl: [/^\s*Koszt: /, /decyzja miesiąca/], en: [/^\s*Cost: /, /the month's decision/] };
// The first sentence of the subtitle is the price; „1,5” and „0.5” do not end it.
const price = text => (/^\s*(?:Koszt|Cost): (?:[^.]|\.(?=\d))*\./.exec(text) || [''])[0];

// Every open option of every deck card that can be opened in this state, with the pages of the card in front of it.
function look(base, probe, lang, seen, { paths = 40, depth = 4 } = {}) {
  const R = globalThis.PolishRules, json = JSON.stringify(base), t0 = base.qualities.time;
  const load = text => { probe.state = undefined; probe.setState(JSON.parse(text)); };
  const open = () => probe.getCurrentChoices() || [];
  load(json);
  assert.ok(R.mainActionAvailable(probe.state.qualities), 'the month is free');
  const cards = Object.keys(probe.game.scenes).filter(id => {
    const s = probe.game.scenes[id];
    return s.isCard && /^polish_/.test(id) && (s.tags || []).some(t => DECKS.includes(t)) && (!s.viewIf || probe._runPredicate(s.viewIf, true));
  });
  for (const card of cards) {
    const queue = [[]], pages = new Set();
    for (let n = 0; queue.length && n < paths; n++) {
      const path = queue.shift();
      load(json);
      probe.goToScene(card);
      let ok = true;
      for (const id of path) {
        const i = open().findIndex(c => c.id === id && c.canChoose !== false);
        if (i < 0) { ok = false; break; }
        probe.choose(i);
      }
      if (!ok || probe.state.sceneId.split('.')[0] !== card || !R.mainActionAvailable(probe.state.qualities) || probe.state.qualities.time !== t0) continue;
      const list = open().map(c => ({ id: c.id, ok: c.canChoose !== false, title: flat(c.title), line: flat(c.subtitle) }));
      const key = JSON.stringify([probe.state.sceneId, list]);
      if (pages.has(key)) continue;
      pages.add(key);
      const here = JSON.stringify(probe.getExportableState());
      for (const c of list.filter(x => x.ok)) {
        load(here);
        probe.choose(open().findIndex(x => x.id === c.id));
        const Q = probe.state.qualities, used = !R.mainActionAvailable(Q) || Q.time !== t0;
        const said = LANGS[lang][1].test(price(c.line)), priced = LANGS[lang][0].test(c.line);
        const rec = seen[c.id] = seen[c.id] || { used: 0, free: 0 };
        rec[used ? 'used' : 'free']++;
        if (priced && used !== said) rec.wrong = `${c.id} „${c.title}”: ${used ? 'uses' : 'does not use'} the month, but says: ${c.line.slice(0, 110)}`;
        if (!used && probe.state.sceneId.split('.')[0] === card && path.length < depth) queue.push(path.concat(c.id));
      }
    }
  }
}
// The options whose texts another part of 2.41 rewrites: their price is completed when the two parts are joined, and the list empties then.
const WAITING = [];
const wrong = seen => Object.keys(seen).filter(id => WAITING.indexOf(id) < 0).map(id => seen[id].wrong).filter(Boolean).sort();
const rich = state => {
  const S = state.qualities.S;
  S.party_orgs.cash = 9;
  if (S.economy) S.economy.budget = 20;
  return state;
};

test('the price of an option names the decision of the month in a cabinet of PPS with every ministry', { timeout: 600000 }, () => {
  mock.method(console, 'log', () => {});
  for (const lang of ['pl', 'en']) {
    const engine = dendry.startGame(1922, lang), Q = engine.state.qualities, seen = {};
    Q.sejm_first_election_completed = 1;
    Object.assign(Q, { time: globalThis.PolishRules.timeOf(1926, 2), year: 1926, month: 2, month_actions: 0 });
    const ports = Q.S.cabinet.portfolios || (Q.S.cabinet.portfolios = {});
    for (const id of Object.keys(ports)) ports[id] = typeof ports[id] === 'string' ? 'pps' : Object.assign({}, ports[id], { party: 'pps' });
    Object.assign(Q.S.cabinet, { party: 'pps', partner_ids: ['pps'], supporter_ids: [], pps_mode: 'member', status: 'active', sanacja: false });
    for (const id of Object.keys(Q.S.actors.relations)) Q.S.actors.relations[id] = 60;
    const base = rich(dendry.clone(engine.getExportableState()));
    look(base, dendry.restoreState(base, lang), lang, seen);
    assert.deepEqual(wrong(seen), []);
    const cards = new Set(Object.keys(seen).map(id => id.split('.')[0]));
    assert.ok([...cards].filter(id => /^polish_gov_/.test(id)).length >= 12, 'the ministry cards are open: ' + [...cards].join(' '));
    assert.ok(Object.values(seen).filter(r => r.used).length >= 60, 'many options use the month');
  }
  mock.restoreAll();
});

for (const [profile, every] of [['parliamentary+none', 14], ['settlement+none', 14]]) {
  test(`the price of an option names the decision of the month through the game ${profile}`, { timeout: 600000 }, () => {
    mock.method(console, 'log', () => {});
    const seen = {};
    let probe = null, months = 0, states = 0, busy = false;
    const out = player.runGame(profile, 1, { lang: 'pl', onMonth: engine => {
      if (busy || engine.state.sceneId !== 'main' || !globalThis.PolishRules.mainActionAvailable(engine.state.qualities) || months++ % every) return;
      busy = true;
      const page = globalThis.window, base = rich(dendry.clone(engine.getExportableState()));
      try {
        if (!probe) probe = dendry.restoreState(base, 'pl');
        dendry.installBrowserStubs(probe);
        look(base, probe, 'pl', seen, { paths: 25 });
        states++;
      } finally { globalThis.window = page; busy = false; }
    } });
    mock.restoreAll();
    assert.ok(!out.record.error, out.record.error);
    assert.ok(states >= 8, 'states opened: ' + states);
    assert.deepEqual(wrong(seen), []);
  });
}
