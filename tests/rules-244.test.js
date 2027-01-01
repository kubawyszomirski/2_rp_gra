'use strict';
// Release 2.44 (stage 4 of the plan of repairs, approved by the user on 1 I 2027; PL-CARDS-2.44): the yearly income and fixed costs of the party and
// the empty cash box, the campaigns that cost a resource and the option without money, the cooperative and its fall, the money of the state and the
// committee of inquiry, the five levels of TUR, the organising of the unions, the lost strikes and the collective agreement, the yearly
// repressions of the sanacja, the pact of 1 resource.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const option = (engine, key) => choices(engine).find(c => c.id === key || (c.id || '').endsWith('.' + key));
const choose = (engine, key) => engine.choose(choices(engine).findIndex(c => c.id === key || (c.id || '').endsWith('.' + key)));
const page = engine => flat(engine.ui.paragraphs).replace(/\s+/g, ' ').trim();
const pl = fn => { try { return fn(); } finally { PolishRules.setLanguage('en'); } };
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const T = (y, m) => PolishRules.timeOf(y, m);
const free = Q => { if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; } Q.month_actions = 0; };
const clock = (Q, t) => { Q.time = t; Q.year = PolishRules.yearOf(t); Q.month = PolishRules.monthOf(t); Q.S.turn.last_settled_time = t - 1; };
const game = (lang = 'pl') => { const engine = dendry.startGame(1922, lang), Q = engine.state.qualities; return {engine, Q, S: Q.S}; };
// The last month settled before `t`, with the sentences of the party on the month page.
const settle = (Q, t) => { PolishParty.settleParty(Q, t); clock(Q, t + 1); return PolishParty.supportNotices(Q); };
const sanacja = (S, t) => { S.cabinet.sanacja = true; S.cabinet.pps_mode = 'opposition'; S.cabinet.status = 'active'; S.actors.relations.bbwr = 20; };
// PPS has sat for three months in a cabinet of the left.
function member(c) {
  const {Q, S} = c;
  Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: 'psl_wyzwolenie', partner_ids: ['psl_wyzwolenie', 'pps'], formed_at: Q.time - 3});
  return c;
}

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

test('2.44 (kasa): składki, związki, spółdzielnia i posady przynoszą, a „Robotnik”, Milicja i TUR kosztują; co miesiąc dwunasta część', () => pl(() => {
  const {engine, Q, S} = game(), P = PolishParty;
  assert.equal(engine.game.scenes.polish_party_dues, undefined, 'the card of the dues left the game');
  Object.assign(S.party_orgs.apparatus, {member_index: 100});
  for (const u of Object.values(S.unions)) u.reach = 40;
  S.militia.strength = 400;
  S.party_orgs.tur.level = 2;
  assert.deepEqual(P.yearlyIncome(S), {dues: 6.5, unions: 1, cooperative: 0, posts: 0});
  assert.deepEqual(P.yearlyCosts(S), {press: 0.5, militia: 0.4, tur: 0.2});
  S.militia.stage = 2;
  S.party_orgs.press.format = 'popular';
  close(P.yearlyCosts(S).militia, 0.6);
  assert.equal(P.yearlyCosts(S).press, 0, 'the popular paper pays for itself');
  S.party_orgs.cooperatives.founded_at = Q.time;
  S.politics.state_money = {taken: [], posts: true, affair: null, last_t: Q.time};
  assert.deepEqual([P.yearlyIncome(S).cooperative, P.yearlyIncome(S).posts], [0.5, 1]);
  for (const u of Object.values(S.unions)) u.reach = 90;
  assert.equal(P.yearlyIncome(S).unions, 2, 'at most 2 from the unions');
  S.politics.state_money.posts = false;
  S.party_orgs.press.format = 'party_journal';
  // The page of the party work.
  S.party_orgs.cash = 3;
  engine.goToScene('polish_party_agenda');
  assert.match(page(engine), /Partia ma teraz 3 jednostki środków\. W ciągu roku składki, związki i spółdzielnia przynoszą ok\. 9 jednostek środków, a „Robotnik”, Milicja i TUR kosztują ok\. 1,3 jednostki środków\./);
  // Twelve months bring the yearly balance, in whole tenths; the rest waits.
  S.party_orgs.money_rest = 0;
  for (let i = 0; i < 12; i++) P.settleMoney(S, []);
  close(S.party_orgs.cash + S.party_orgs.money_rest, 3 + 9 - 1.3, 1e-3);
  close(S.party_orgs.cash * 10, Math.round(S.party_orgs.cash * 10), 1e-9);
}));

test('2.44 (pusta kasa): „Robotnik” traci czytelników, a z Milicji odchodzą ludzie, do dolnej granicy', () => pl(() => {
  const {Q, S} = game(), P = PolishParty;
  S.party_orgs.cash = 0;
  S.party_orgs.apparatus.member_index = 50;
  S.militia.strength = 250;
  S.party_orgs.press.reach = 30;
  const notes = [];
  P.settleMoney(S, notes);
  assert.deepEqual([S.party_orgs.press.reach, S.militia.strength], [29, 230]);
  assert.equal(P.moneySentence(notes[0]), 'Kasa partii jest pusta, więc „Robotnik” traci czytelników, a z Milicji odchodzą ludzie.');
  S.militia.strength = 200;
  S.party_orgs.press.reach = 15;
  S.party_orgs.cash = 0;
  notes.length = 0;
  P.settleMoney(S, notes);
  assert.deepEqual([S.party_orgs.press.reach, S.militia.strength], [15, 200]);
  assert.equal(P.moneySentence(notes[0]), 'Kasa partii jest pusta, więc „Robotnik” traci czytelników.');
  S.party_orgs.cash = 2;
  notes.length = 0;
  P.settleMoney(S, notes);
  assert.deepEqual(notes, []);
}));

test('2.44 (kampania): każda kosztuje 1 jednostkę, a „Nic nie robimy” zostawia decyzję miesiąca i wraca za dwa miesiące', () => pl(() => {
  const {engine, Q, S} = game();
  S.party_orgs.cash = 1.4;
  engine.state.currentHands['main'] = [{id: 'polish_party_campaign', title: 'Kampania'}];
  engine.playCard('polish_party_campaign');
  const campaigns = choices(engine).filter(c => /\.(work_wages|unemployed|land|republic)$/.test(c.id));
  assert.equal(campaigns.length, 4);
  for (const c of campaigns) assert.match(c.subtitle, /^Koszt: 1 jednostka środków i decyzja miesiąca\. /, c.id);
  assert.deepEqual([option(engine, 'nothing').title, option(engine, 'nothing').subtitle], ['Nic nie robimy', 'Koszt: 0 jednostek środków. Do tej sprawy wrócimy za dwa miesiące.']);
  choose(engine, 'nothing');
  assert.equal(Q.month_actions || 0, 0);
  assert.equal(PolishRules.cardRest(Q, 'polish_party_campaign'), 2);
  PolishParty.issueCampaign(Q, 'work_wages');
  close(S.party_orgs.cash, 0.4);
  free(Q);
  assert.equal(PolishParty.issueCampaignStatus(Q, 'republic').reason, 'Wymaga 1 jednostki środków.');
}));

test('2.44: każda karta trzech talii ma opcję bez pieniędzy', () => {
  // A card of the decks with a price on every option would leave a poor party without a move.
  const dirs = ['source/scenes/party_affairs', 'source/scenes/government_affairs'];
  for (const dir of dirs) {
    for (const file of fs.readdirSync(path.join(ROOT, dir)).filter(f => /^polish_|^inter_party/.test(f))) {
      const text = fs.readFileSync(path.join(ROOT, dir, file), 'utf8');
      if (!/^is-card: true/m.test(text)) continue;
      const subtitles = [...text.matchAll(/^@(\w+)\n(?:[^\n@][^\n]*\n)*?subtitle: ([^\n]*)/gm)].map(m => m[2]);
      if (!subtitles.length || subtitles.some(s => /\[\+/.test(s.slice(0, 12)))) continue; // the line of the rules names the price itself
      assert.ok(subtitles.some(s => /^Cost: (0 resources|0 budget units|the month's decision)/.test(s)), file);
    }
  }
});

test('2.44 (spółdzielnia): 2 jednostki, pół jednostki rocznie, a w ciężkim kryzysie może upaść', () => pl(() => {
  const {Q, S} = game();
  assert.equal(PolishParty.PACKAGES.cooperative_workers.cost, 2);
  S.party_orgs.cash = 5;
  S.party_orgs.cooperatives.founded_at = Q.time;
  const fall = (year, unemployment, roll) => {
    S.party_orgs.cooperatives.founded_at = 1;
    S.economy.unemployment = unemployment;
    const t = T(year, 1) - 1;
    S.rng.rolls['cooperative_fall:t' + t] = roll;
    const notes = [];
    PolishParty.settleOrganisations(Q, t, notes);
    return [PolishParty.cooperativeWorks(S), notes.map(PolishParty.moneySentence)];
  };
  assert.deepEqual(fall(1932, 19, 0), [true, []], 'no fall without a severe crisis');
  assert.deepEqual(fall(1933, 25, 0.2), [true, []]);
  assert.deepEqual(fall(1934, 25, 0.1), [false, ['Spółdzielnia spożywców upadła, bo bezrobotni kupowali na kredyt i nie mieli z czego go spłacić.']]);
}));

test('2.44 (państwowe pieniądze): karta rządu z nami, raz w roku; ogłoszenia, fundusz, posady albo nic', () => pl(() => {
  const c = game(), {engine, Q, S} = c, P = PolishParty;
  assert.equal(P.stateMoneyAvailable(Q), false, 'PPS is not in the cabinet');
  member(c);
  assert.equal(P.stateMoneyAvailable(Q), true);
  S.cabinet.formed_at = Q.time - 1;
  assert.equal(P.stateMoneyAvailable(Q), false, 'not in the first months of the cabinet');
  S.cabinet.formed_at = Q.time - 2;
  S.cabinet.sanacja = true;
  assert.equal(P.stateMoneyAvailable(Q), false, 'not under the sanacja');
  S.cabinet.sanacja = false;
  engine.goToScene('polish_gov_state_money');
  assert.equal(page(engine), 'Państwowe pieniądze Kierujemy ministerstwami, więc mamy w zasięgu ręki państwowe pieniądze i posady. Jeśli po nie sięgniemy, a opozycja się o tym dowie, Sejm powoła komisję śledczą.');
  assert.deepEqual(['notices', 'fund', 'posts', 'nothing'].map(k => [option(engine, k).title, option(engine, k).subtitle]), [
    ['Drukuj ogłoszenia ministerstw tylko w „Robotniku”', 'Koszt: decyzja miesiąca. Ministerstwa płacą za druk urzędowych ogłoszeń, więc partia dostaje 2 jednostki środków. Ryzyko skandalu jest niewielkie.'],
    ['Weź pieniądze z funduszu dyspozycyjnego', 'Koszt: 1 jednostka budżetu i decyzja miesiąca. Z tego funduszu rząd nie musi się szczegółowo rozliczać. Partia dostaje 4 jednostki środków, ale ryzyko skandalu jest duże.'],
    ['Obsadź urzędy ludźmi partii', 'Koszt: decyzja miesiąca. Nasi ludzie dostają posady i oddają partii część pensji, czyli 1 jednostkę środków rocznie, dopóki jesteśmy w rządzie. Prasa zarzuca nam rozdawanie stanowisk, więc nasza wiarygodność spada (−3).'],
    ['Nic nie robimy', 'Koszt: 0 jednostek środków.']]);
  const cash = S.party_orgs.cash, budget = S.economy.budget;
  S.rng.rolls['state_money:t' + Q.time] = 0.32;
  S.rng.rolls['state_money_delay:t' + Q.time] = 0.99;
  choose(engine, 'fund');
  close(S.party_orgs.cash, cash + 4);
  close(S.economy.budget, budget - 1);
  assert.equal(S.politics.state_money.affair.due_at, Q.time + 6, 'two to six months later');
  assert.equal(P.stateMoneyAvailable(Q), false, 'once a year, and not while an affair waits');
  // The second time the risk is higher by a sixth.
  const d = member(game()), t = d.Q.time;
  d.S.politics.state_money = {taken: [{t: t - 12, kind: 'notices', amount: 2, cleared: true}], posts: false, affair: null, last_t: t - 12};
  d.engine.goToScene('polish_gov_state_money');
  assert.match(page(d.engine), /Już raz wzięliśmy państwowe pieniądze, więc teraz łatwiej będzie nas przyłapać\.$/);
  d.S.rng.rolls['state_money:t' + t] = 0.36;
  P.stateMoneyChoose(d.Q, 'notices');
  assert.ok(d.S.politics.state_money.affair, '0.2 + 1/6 = 0.37');
  // The posts end with our place in the cabinet.
  const e = member(game()), credibility = e.S.actors.pps.credibility;
  P.stateMoneyChoose(e.Q, 'posts');
  assert.equal(e.S.actors.pps.credibility, credibility - 3);
  assert.equal(P.yearlyIncome(e.S).posts, 1);
  e.S.cabinet.pps_mode = 'opposition';
  P.settleStateMoney(e.Q, e.Q.time);
  assert.equal(P.yearlyIncome(e.S).posts, 0);
}));

test('2.44 (komisja śledcza): przyznać się i zwrócić, zrzucić winę na ministra albo wszystkiemu zaprzeczyć', () => pl(() => {
  const affair = (cash = 6) => {
    const c = member(game()), t = c.Q.time;
    c.S.politics.state_money = {taken: [{t: t - 3, kind: 'fund', amount: 4, cleared: false}], posts: false, affair: {id: 'state_money:x', due_at: t, answer: null}, last_t: t - 3};
    c.S.party_orgs.cash = cash;
    PolishParty.settleStateMoney(c.Q, t - 1);
    assert.equal(PolishParty.stateAffairDue(c.Q), true);
    assert.equal(PolishRules.nextEvent(c.Q, ['polish_event_state_money']), 'polish_event_state_money');
    c.engine.goToScene('polish_event_state_money');
    c.credibility = c.S.actors.pps.credibility;
    return c;
  };
  const a = affair();
  assert.equal(page(a.engine), 'Komisja śledcza Gazety ujawniły, że państwowe pieniądze trafiały do kasy PPS. Sejm powołał komisję śledczą, która żąda od nas wyjaśnień.');
  assert.deepEqual(choices(a.engine).map(c => [c.title, c.subtitle]), [
    ['Przyznaj się i zwróć pieniądze', 'Koszt: 4 jednostki środków. Nasza wiarygodność spada (−4).'],
    ['Zrzuć winę na ministra', 'Koszt: 0 jednostek środków. Minister podaje się do dymisji, a partia zapewnia, że o niczym nie wiedziała. Nasza wiarygodność spada (−6), a niezadowolenie wszystkich frakcji wzrasta (+3).'],
    ['Wszystkiemu zaprzecz', 'Koszt: 0 jednostek środków. Jeśli komisja nie znajdzie dowodów, sprawa ucichnie. Jeśli je znajdzie, nasza wiarygodność mocno spadnie (−12), a stosunki z partnerami w rządzie się pogorszą (−5).']]);
  choose(a.engine, 'admit');
  assert.deepEqual([a.S.party_orgs.cash, a.S.actors.pps.credibility], [2, a.credibility - 4]);
  assert.equal(PolishParty.stateAffairDue(a.Q), false, 'once');
  assert.ok(a.S.politics.state_money.taken.every(x => x.cleared));
  const poor = affair(3);
  assert.deepEqual([option(poor.engine, 'admit').ok, option(poor.engine, 'admit').subtitle], [false, 'Wymaga 4 jednostek środków.']);
  const before = Object.fromEntries(Object.entries(poor.S.actors.pps.factions).map(([id, f]) => [id, f.dissent]));
  choose(poor.engine, 'blame');
  assert.equal(poor.S.actors.pps.credibility, poor.credibility - 6);
  for (const id of ['lewica', 'centrum', 'pilsudczycy']) close(poor.S.actors.pps.factions[id].dissent, before[id] + 3);
  for (const [roll, lost, relation] of [[0.4, 0, 0], [0.6, 12, 5]]) {
    const d = affair(), friends = d.S.actors.relations.psl_wyzwolenie;
    d.S.rng.rolls['state_money_deny:state_money:x'] = roll;
    choose(d.engine, 'deny');
    close(d.S.actors.pps.credibility, d.credibility - lost);
    close(d.S.actors.relations.psl_wyzwolenie, friends - relation);
  }
}));

test('2.44 (TUR): pięć poziomów, raz w roku, 2, 2, 3, 3 i 4 jednostki; karta ma następny poziom obok kursów', () => pl(() => {
  const {engine, Q, S} = game(), P = PolishParty, tur = S.party_orgs.tur;
  assert.deepEqual(P.TUR_LEVELS.map(x => x.cost), [2, 2, 3, 3, 4]);
  S.party_orgs.cash = 20;
  P.organizationsChoose(Q, ['tur']);
  assert.deepEqual([tur.level, tur.level_at], [1, Q.time]);
  free(Q);
  assert.equal(P.turLevelStatus(Q).reason, 'TUR można rozwijać raz w roku, znów za 12 miesięcy.');
  const titles = [], costs = [];
  for (let level = 2; level <= 5; level++) {
    clock(Q, tur.level_at + 12);
    engine.goToScene('polish_party_tur');
    const next = option(engine, 'next_level');
    titles.push(next.title);
    costs.push(next.subtitle.match(/^Koszt: (\d) /)[1]);
    assert.equal(next.ok, true);
    choose(engine, 'next_level');
    assert.equal(tur.level, level);
    free(Q);
  }
  assert.deepEqual(titles, ['Szkolenia dla działaczy związkowych', 'Organizacja Młodzieży TUR', 'Czytelnie i kursy na wsi', 'Własne wydawnictwo']);
  assert.deepEqual(costs, ['2', '3', '3', '4']);
  close(S.party_orgs.cash, 20 - 14);
  engine.goToScene('polish_party_tur');
  assert.equal(option(engine, 'next_level'), undefined, 'nothing more to build');
}));

test('2.44 (TUR): co dają poziomy — związki, strajki, młodzież, wieś, wydawnictwo', () => {
  const {Q, S} = game('en'), P = PolishParty, tur = S.party_orgs.tur;
  const grow = level => { tur.level = level; S.unions.rail.reach = 20; S.party_orgs.cash = 5; P.organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments'); free(Q); S.cooldowns = {}; return S.unions.rail.reach - 20; };
  close(grow(2), 1.5 * grow(1), 1e-6);
  assert.deepEqual([1, 2].map(l => { tur.level = l; return P.turStrikePressure(S); }), [0, 5]);
  assert.deepEqual([2, 3].map(l => { tur.level = l; return P.communistPull(S); }), [1, 2 / 3]);
  const september = level => { tur.level = level; const m = S.party_orgs.apparatus.member_index, r = S.actors.relations.psl_piast; P.settleOrganisations(Q, T(1925, 9) - 1, []); return [S.party_orgs.apparatus.member_index - m, S.actors.relations.psl_piast - r]; };
  assert.deepEqual(september(2), [0, 0]);
  assert.deepEqual(september(3), [3, 0]);
  assert.deepEqual(september(4), [3, 3]);
  assert.deepEqual([1, 4, 5].map(l => { tur.level = l; return P.turCap(S); }), [55, 55, 75]);
  assert.deepEqual([4, 5].map(l => { tur.level = l; return P.pressHit(S, 10); }), [10, 5]);
  // The campaigns in the villages: a quarter more.
  const village = level => { const c = game('en'); c.S.party_orgs.tur.level = level; const before = c.S.society.cells.filter(x => x.class_id === 'rural').reduce((n, x) => n + x.mass * x.propensity.pps, 0);
    PolishParty.issueCampaign(c.Q, 'land'); return c.S.society.cells.filter(x => x.class_id === 'rural').reduce((n, x) => n + x.mass * x.propensity.pps, 0) - before; };
  const plain = village(3), rich = village(4);
  assert.ok(rich > 1.15 * plain && rich < 1.3 * plain, `${plain} → ${rich}`);
});

test('2.44 (TUR): po ostrych wystąpieniach sanacja zamyka ostatni poziom, nigdy pierwszego; odbudowa za połowę ceny', () => pl(() => {
  const {engine, Q, S} = game(), P = PolishParty, tur = S.party_orgs.tur, t = T(1932, 3);
  clock(Q, t);
  sanacja(S);
  Object.assign(tur, {level: 3, level_at: t - 1});
  const act = at => { S.actors.pps.sharp_acts = []; for (let i = 0; i < 6; i++) S.actors.pps.sharp_acts.push({t: at, points: 2, kind: 'test', id: 'test' + i}); };
  act(t);
  assert.ok(PolishRules.sharpOver(S, t) > 0);
  const closing = (at, roll) => { S.rng.rolls['tur_closing:t' + at] = roll; const notes = []; P.settleOrganisations(Q, at, notes); return notes.filter(n => n.kind === 'tur_closed').map(P.moneySentence); };
  assert.deepEqual(closing(t, 0.5), []);
  act(t + 1);
  assert.deepEqual(closing(t + 1, 0.2), ['Po naszych ostrych wystąpieniach władze zamknęły Organizację Młodzieży TUR. Możemy ją odbudować za połowę ceny.']);
  assert.deepEqual([tur.level, tur.closed], [2, 3]);
  clock(Q, t + 2);
  S.party_orgs.cash = 5;
  engine.goToScene('polish_party_tur');
  assert.match(option(engine, 'next_level').subtitle, /^Koszt: 1,5 jednostki środków i decyzja miesiąca\. /);
  assert.equal(option(engine, 'next_level').ok, true, 'at once, without waiting for the next year');
  choose(engine, 'next_level');
  assert.deepEqual([tur.level, tur.closed, S.party_orgs.cash], [3, null, 3.5]);
  tur.level = 1;
  act(t + 3);
  assert.deepEqual(closing(t + 3, 0), [], 'never the first level');
}));

test('2.44 (TUR): zapis z wydania 2.43 zaczyna od pierwszego poziomu', () => {
  const {engine, Q, S} = game('en');
  S.party_orgs.tur.level = 3;
  delete S.party_orgs.tur.level_at;
  assert.equal(PolishRules.isSaveCompatible(Q), true);
  engine.goToScene('main');
  assert.equal(S.party_orgs.tur.level, 1);
  Object.assign(S.party_orgs.tur, {level: 4, level_at: 12});
  engine.goToScene('main');
  assert.equal(S.party_orgs.tur.level, 4, 'a level of 2.44 stays');
  assert.deepEqual(PolishRules.validateState(S), []);
});

test('2.44 (związki): od zasięgu 50 przybywa o połowę wolniej, a przegrany albo odwołany strajk odbiera zasięg', () => {
  const {Q, S} = game('en'), P = PolishParty;
  const gain = reach => { S.unions.industry.reach = reach; S.party_orgs.cash = 5; P.organizationsChoose(Q, ['union_organize_industry'], 'party.union_investments'); free(Q);
    const waits = Object.keys(S.cooldowns).filter(k => /industry/.test(k)).map(k => S.cooldowns[k] - Q.time); S.cooldowns = {}; return [S.unions.industry.reach - reach, waits[0]]; };
  const [low, wait] = gain(40), [high] = gain(50);
  close(high, low / 2, 1e-6);
  assert.equal(wait, 3, 'the same branch at most once in three months');
  // PPS calls off a strike of the railwaymen.
  const before = S.unions.rail.reach = 50;
  S.unions.industry.reach = 50;
  S.strikes.records.x = {id: 'x', kind: 'own', status: 'active', branches: ['rail'], participants: {rail: 0.2}, started_at: Q.time, offer: null, repression: null, response_phase: 1,
    response_answered: 0, awaiting_rejection: null, parliament_responses: [], steps: null, state_response: null, clashes: [], settlements: [], history: [], rounds: [], demands: [], outcome: null, ended_at: null,
    pps_support: true, last_processed_time: Q.time, case_opened_at: null};
  S.unions.rail.strike = 'x';
  PolishUnions.endMonth(Q, {t: Q.time});
  assert.equal(S.strikes.records.x.outcome, 'exhausted');
  assert.equal(S.unions.rail.reach, before - 4);
  assert.equal(S.unions.industry.reach, 50, 'only the branches of the strike');
});

test('2.44 (umowa zbiorowa): raz w roku, od zasięgu 40, z ceną w każdej branży', () => pl(() => {
  const fresh = () => { const c = game(); for (const u of Object.values(c.S.unions)) Object.assign(u, {reach: 45, trust: 50, agreements: []}); return c; };
  const {engine, Q, S} = fresh(), U = PolishUnions;
  S.unions.industry.reach = 39; S.unions.rail.reach = 39; S.unions.farm_labour.reach = 39;
  assert.equal(U.dealAvailable(Q), false);
  S.unions.industry.reach = 40;
  assert.equal(U.dealAvailable(Q), true);
  engine.goToScene('polish_party_union_agreement');
  assert.equal(page(engine), 'Umowa zbiorowa Umowa zbiorowa ustala płace i warunki pracy dla wszystkich robotników w danej branży. Nasze związki są dość silne, żeby wymusić ją na pracodawcach, ale tylko w jednej branży rocznie.');
  assert.deepEqual(choices(engine).slice(0, 4).map(c => c.title), ['Umowa w przemyśle', 'Umowa na kolei', 'Umowa w majątkach ziemskich', 'Nie żądamy umowy']);
  assert.equal(option(engine, 'industry').subtitle, 'Koszt: decyzja miesiąca. Płace w fabrykach rosną, robotnicy chętniej popierają PPS (+0,6), a związek bardziej nam ufa (+3), ale niezadowolenie przemysłowców wzrasta (+4).');
  assert.deepEqual([option(engine, 'rail').ok, option(engine, 'rail').subtitle], [false, 'Nasz związek w tej branży jest za słaby.']);
  assert.equal(option(engine, 'none').subtitle, 'Koszt: 0 jednostek środków. Niezadowolenie przemysłowców spada (−3), ale robotnicy mniej ufają PPS (−2).');
  const pressure = S.economy.business_pressure, workers = S.society.cells.find(c => c.class_id === 'workers'), share = workers.propensity.pps;
  choose(engine, 'industry');
  close(S.economy.business_pressure, pressure + 4);
  assert.ok(workers.propensity.pps > share);
  assert.equal(S.unions.industry.trust, 53);
  assert.ok(S.unions.industry.agreements.some(a => a.signed_by === 'union_agreement'));
  free(Q);
  assert.equal(U.dealAvailable(Q), false, 'once a year');
  Q.time += 12;
  assert.equal(U.dealAvailable(Q), true);
  // The railways belong to the state: the party of the premier is annoyed, our own premier pays.
  const r = fresh();
  Object.assign(r.S.cabinet, {party: 'psl_piast', sanacja: false, pps_mode: 'opposition'});
  r.engine.goToScene('polish_party_union_agreement');
  assert.match(option(r.engine, 'rail').subtitle, /ale pracodawcą jest państwo, więc stosunki z PSL „Piast” się pogarszają \(−3\)\.$/);
  assert.match(option(r.engine, 'farm_labour').subtitle, /^Koszt: decyzja miesiąca\. Płace robotników rolnych rosną, wieś chętniej popiera PPS \(\+0,6\), a związek bardziej nam ufa \(\+3\), ale ziemianie protestują i prawica się niepokoi \(\+3\)\.$/);
  const friends = r.S.actors.relations.psl_piast;
  choose(r.engine, 'rail');
  close(r.S.actors.relations.psl_piast, friends - 3);
  for (const cabinet of [{party: 'pps', pps_mode: 'member', sanacja: false}, {party: null, sanacja: false, pps_mode: 'opposition'}]) {
    const o = fresh();
    Object.assign(o.S.cabinet, cabinet);
    o.engine.goToScene('polish_party_union_agreement');
    assert.match(option(o.engine, 'rail').subtitle, /^Koszt: 1 jednostka budżetu i decyzja miesiąca\. .*więc zapłaci za to skarb\.$/);
    const budget = o.S.economy.budget;
    choose(o.engine, 'rail');
    close(o.S.economy.budget, budget - 1);
  }
  const n = fresh(), trust = n.S.society.cells.find(c => c.class_id === 'workers').trust_pps;
  PolishUnions.dealChoose(n.Q, 'none');
  close(n.S.society.cells.find(c => c.class_id === 'workers').trust_pps, trust - 2);
  assert.equal(n.Q.month_actions || 0, 0);
  assert.equal(PolishUnions.dealAvailable(n.Q), false);
}));

test('2.44 (represje): co roku w październiku od 1931 r., mocniej po ostrych wystąpieniach, słabiej przy dobrych stosunkach', () => pl(() => {
  const october = (year, change) => {
    const {Q, S} = game(), t = T(year, 10) - 1;
    clock(Q, t);
    sanacja(S);
    Object.assign(S.party_orgs, {cash: 3});
    S.party_orgs.press.reach = 30;
    S.party_orgs.apparatus.member_index = 100;
    if (change) change(S, t);
    const notes = [];
    PolishParty.settleOrganisations(Q, t, notes);
    return {S, text: notes.filter(n => n.kind === 'repression').map(PolishParty.moneySentence)[0], reach: S.party_orgs.press.reach, members: S.party_orgs.apparatus.member_index, cash: S.party_orgs.cash};
  };
  const usual = october(1931);
  assert.equal(usual.text, 'W ostatnim roku cenzura wielokrotnie konfiskowała „Robotnika”, redaktorzy płacili grzywny, a robotnicy związani z PPS tracili pracę. Ubyło nam czytelników (−5) i członków (−4%), a grzywny kosztowały partię pół jednostki środków.');
  assert.deepEqual([usual.reach, usual.members, usual.cash], [25, 96, 2.5]);
  assert.equal(october(1930).text, undefined, 'from 1931');
  assert.equal(october(1932, S => { S.cabinet.pps_mode = 'external_support'; }).text, undefined, 'only in opposition');
  assert.equal(october(1932, S => { S.cabinet.sanacja = false; }).text, undefined, 'only under the sanacja');
  const sharp = october(1932, (S, t) => { S.actors.pps.sharp_acts = [{t: t - 3, points: 2, kind: 'strike', id: 's'}]; });
  assert.match(sharp.text, /^Po naszych ostrych wystąpieniach represje były surowsze niż zwykle\. .*\(−8\) i członków \(−6%\), a grzywny kosztowały partię trzy czwarte jednostki środków\.$/);
  const mild = october(1932, S => { S.actors.relations.bbwr = 55; });
  assert.match(mild.text, /\(−3\) i członków \(−2%\), a grzywny kosztowały partię ćwierć jednostki środków\.$/);
  const house = october(1932, S => { S.party_orgs.tur.level = 5; });
  assert.equal(house.reach, 27, 'half the readers with our own publishing house (−2.5, rounded)');
  const poor = october(1932, S => { S.party_orgs.cash = 0; });
  assert.match(poor.text, /i członków \(−4%\)\.$/, 'no fine from an empty cash box');
}));

test('2.44: pakt z Lewiatanem daje 1 jednostkę na pół roku, a strona miesiąca pokazuje zdania o kasie partii', () => pl(() => {
  const {engine, Q, S} = game();
  S.party_orgs.cash = 0;
  S.party_orgs.press.reach = 30;
  S.party_orgs.apparatus.member_index = 50;
  const text = settle(Q, Q.time);
  assert.match(flat(text), /Kasa partii jest pusta, więc „Robotnik” traci czytelników/);
  assert.match(fs.readFileSync(path.join(ROOT, 'source/rules/polish_security.js'), 'utf8'), /const PACT = Object\.freeze\(\{[^}]*cash: 1, every: 6/);
}));
