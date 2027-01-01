'use strict';

// Z — 2.13 (the user's answers of 27 XII 2026 on the plan of 2.13): the common cards of chapter IV, 1936–1939, under our rule.
// „Pogromy w miasteczkach” under our rule (local authorities or police and army, weaker with a low trust of the police), „Środowiska narodowe
// żądają getta ławkowego” (the rectors or a ban), „Centralny Okręg Przemysłowy” founded by our cabinet (public or with private capital),
// „Wielki strajk chłopski” against our cabinet (relief, police or waiting), the KPP not dissolved while it governs, and „Rząd Obrony
// Narodowej” under our cabinet (all the parties, the parties without the right, or no change).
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
const titles = engine => (engine.getCurrentChoices() || []).map(c => flat(c.title));
const subs = engine => (engine.getCurrentChoices() || []).map(c => flat(c.subtitle));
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
// A cabinet of the right in chapter IV.
function rightAt(lang, y, m) {
  const o = at(lang, y, m), S = o.S;
  Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd', 'psl_piast'], supporter_ids: [], sanacja: false, pps_mode: 'opposition', status: 'active',
    pm: null, pm_name: 'Stanisław Grabski'});
  return o;
}

// A cabinet of PPS with NPR and PSL „Wyzwolenie”; the experts keep Finance, Justice, Military Affairs and Foreign Affairs.
function ours(lang, y, m, partners = ['pps', 'npr', 'psl_wyzwolenie']) {
  const o = at(lang, y, m), S = o.S;
  Object.assign(S.cabinet, {party: 'pps', partner_ids: partners, supporter_ids: [], sanacja: false, pps_mode: 'member', status: 'active', pm: null, pm_name: 'Mieczysław Niedziałkowski'});
  Object.assign(S.cabinet.portfolios, {labor: 'pps', interior: 'pps', economic: 'pps', education: 'pps', agriculture: 'psl_wyzwolenie',
    finance: 'expert', justice: 'expert', reichswehr: 'expert', foreign: 'expert'});
  return o;
}
const noTrace = text => assert.doesNotMatch(text, /\bobóz\b|\bobozu\b|Nie teraz|Przytyk/);
const allCost = engine => assert.ok(subs(engine).every(s => /^Koszt: /.test(s)), subs(engine).join(' | '));

test('2.13 „Pogromy w miasteczkach” under our rule: the local authorities or the police and the army, weaker with a low trust of the police (P1A)', () => {
  {
    const {engine, Q, S} = ours('pl', 1936, 5);
    assert.equal(PolishSecurity.pogroms4Due(Q), false);
    assert.equal(PolishSecurity.pogromsOursDue(Q), true);
    S.security.police.lawful_compliance = 60;
    engine.goToScene('polish_event_c4_pogroms_ours');
    const text = page(engine);
    assert.match(text, /^Pogromy w miasteczkach\nW miasteczkach na prowincji bojówki narodowców napadają na żydowskich mieszkańców i wzywają do bojkotu żydowskich sklepów; są zabici i ranni\. Bund i posłowie żydowscy żądają od rządu ochrony\.\n/);
    assert.deepEqual(titles(engine), ['To sprawa lokalnych władz i sądów', 'Wysyłamy policję i wojsko']);
    allCost(engine);
    assert.match(subs(engine)[1], /^Koszt: 1 jednostka budżetu\. Policja i wojsko strzegą miasteczek i aresztują sprawców\. Jeśli policja ufa rządowi, napaści od razu ustają/);
    noTrace(text + subs(engine).join(' '));
    const bund = S.actors.bund.trust;
    choose(engine, '@send');
    assert.equal(S.actors.bund.trust, Math.min(100, bund + 10));
    assert.match(page(engine), /Policja i wojsko rozpędzają bojówki/);
    assert.equal(PolishSecurity.pogromsOursDue(Q), false, 'once');
  }
  {
    const {engine, Q, S} = ours('en', 1936, 6);
    S.security.police.lawful_compliance = 40;
    const bund = S.actors.bund.trust;
    engine.goToScene('polish_event_c4_pogroms_ours');
    choose(engine, '@send');
    assert.equal(S.actors.bund.trust, Math.min(100, bund + 5), 'P1A: the police drag their feet');
    assert.match(page(engine), /Only the army restores order/);
  }
  {
    const {engine, Q, S} = ours('en', 1936, 6);
    const bund = S.actors.bund.trust;
    engine.goToScene('polish_event_c4_pogroms_ours');
    choose(engine, '@local');
    assert.equal(S.actors.bund.trust, Math.max(0, bund - 5));
  }
  {
    const {Q, S} = rightAt('en', 1936, 6);
    Object.assign(S.cabinet, {pps_mode: 'external_support', supporter_ids: ['pps']});
    assert.equal(PolishSecurity.pogromsOursDue(Q), true, 'P2B: also when PPS backs the cabinet from outside');
  }
});

test('2.13 „Środowiska narodowe żądają getta ławkowego” under our rule: the rectors decide or we ban the benches', () => {
  const {engine, Q, S} = ours('pl', 1937, 10);
  assert.equal(PolishSecurity.benches4Due(Q), false);
  assert.equal(PolishSecurity.benchesOursDue(Q), true);
  engine.goToScene('polish_event_c4_benches_ours');
  const text = page(engine);
  assert.match(text, /^Środowiska narodowe żądają getta ławkowego\nŚrodowiska narodowe na uczelniach żądają osobnych ławek dla studentów Żydów, a ich bojówki biją tych, którzy się temu sprzeciwiają\. Rektorzy zwracają się do rządu o decyzję\.\n/);
  assert.deepEqual(titles(engine), ['Zostawiamy decyzję rektorom', 'Zakazujemy gett ławkowych: uczelnie, na których dochodzi do wystąpień antyżydowskich, zostają zamknięte']);
  allCost(engine);
  noTrace(text + subs(engine).join(' '));
  const bund = S.actors.bund.trust, zln = S.actors.relations.zln;
  choose(engine, '@ban');
  assert.equal(S.actors.bund.trust, Math.min(100, bund + 8));
  assert.equal(S.actors.relations.zln, Math.max(0, zln - 5));
  assert.equal(S.chapter_four.cards.benches.regime, 'pps');
});

test('2.13 „Centralny Okręg Przemysłowy”: our cabinet builds it with public money or with private capital, and its works last', () => {
  {
    const {engine, Q, S} = ours('pl', 1936, 5);
    assert.equal(PolishSecurity.copDue(Q), false, 'not before VI 1936');
    Q.time = T(1936, 6);
    assert.equal(PolishSecurity.copDue(Q), true);
    engine.goToScene('polish_event_c4_cop');
    const text = page(engine);
    assert.match(text, /^Centralny Okręg Przemysłowy\nPowstaje idea założenia okręgu przemysłowego między Wisłą a Sanem, z dala od granic Rzeczypospolitej\./);
    assert.deepEqual(titles(engine), ['Budujemy okręg ze środków publicznych: zakłady należą do państwa',
      'Budujemy okręg z prywatnym kapitałem: państwo stawia drogi i elektrownie, a fabryki budują spółki prywatne z gwarancją zamówień państwa']);
    assert.match(subs(engine)[0], /^Koszt: 3 jednostki budżetu\. /);
    assert.match(subs(engine)[1], /^Koszt: 1 jednostka budżetu\. .*Przemysłowcy są zadowoleni/);
    noTrace(text + subs(engine).join(' '));
    const budget = S.economy.budget;
    choose(engine, '@public');
    assert.equal(S.economy.budget, budget - 3);
    const inputs = {works_units: 0, works_output_pp: 0, orders_output_pp: 0};
    PolishSecurity.oursInputs(S, T(1937, 1), inputs);
    assert.equal(inputs.works_units, 2);
    assert.equal(inputs.orders_output_pp, 0.3);
    S.cabinet.sanacja = true;
    const camp = {works_units: 0, works_output_pp: 0, orders_output_pp: 0};
    PolishSecurity.oursInputs(S, T(1937, 1), camp);
    assert.equal(camp.works_units, 0, 'under the sanacja its own district counts');
    S.cabinet.sanacja = false;
    Object.assign(S.cabinet, {party: 'zln', partner_ids: ['zln', 'pschd'], pps_mode: 'opposition'});
    Q.time = T(1937, 2);
    assert.equal(PolishSecurity.builds4Due(Q, 'right'), false, 'no investments of the right after our district');
  }
  {
    const {engine, Q, S} = ours('en', 1936, 7);
    S.economy.budget = -1;
    engine.goToScene('polish_event_c4_cop');
    assert.equal(PolishSecurity.copStatus(Q, 'public').available, false);
    assert.equal(PolishSecurity.copStatus(Q, 'private').available, true);
    choose(engine, '@private');
    const inputs = {works_units: 0, works_output_pp: 0, orders_output_pp: 0};
    PolishSecurity.oursInputs(S, T(1936, 8), inputs);
    assert.equal(inputs.works_units, 1);
  }
  {
    const {Q, S} = ours('en', 1936, 7);
    Object.assign(S.cabinet, {party: 'psl_wyzwolenie', pps_mode: 'external_support', partner_ids: ['psl_wyzwolenie', 'npr'], supporter_ids: ['pps']});
    assert.equal(PolishSecurity.copDue(Q), false, 'only with PPS in the cabinet');
  }
});

test('2.13 „Wielki strajk chłopski” against our cabinet: not with the ludowcy in it, after the relief of the debts or with very good relations and the worker-peasant alliance', () => {
  {
    const {engine, Q, S} = ours('pl', 1937, 8, ['pps', 'npr']);
    assert.equal(PolishSecurity.peasants4Due(Q), false);
    assert.equal(PolishSecurity.peasantsOursDue(Q), true);
    engine.goToScene('polish_event_c4_peasants_ours');
    const text = page(engine);
    assert.match(text, /^Wielki strajk chłopski\n.*dziesięciodniowy strajk przeciw naszemu rządowi: chłopi nie wożą żywności do miast, żądając oddłużenia wsi i wyższych cen zboża\.\n/);
    assert.deepEqual(titles(engine), ['Przyjmujemy żądania: oddłużamy wieś', 'Wysyłamy policję, żeby rozbiła blokady dróg', 'Czekamy, aż strajk wygaśnie']);
    allCost(engine);
    assert.match(subs(engine)[0], /^Koszt: 2 jednostki budżetu\. Strajk się kończy\./);
    noTrace(text + subs(engine).join(' '));
    choose(engine, '@wait');
    const inputs = {price_shock: 0};
    PolishSecurity.oursInputs(S, T(1937, 9), inputs);
    assert.equal(inputs.price_shock, 0.5);
    const later = {price_shock: 0};
    PolishSecurity.oursInputs(S, T(1937, 11), later);
    assert.equal(later.price_shock, 0, 'three months');
  }
  {
    const {engine, Q, S} = ours('en', 1937, 8, ['pps', 'npr']);
    const budget = S.economy.budget, piast = S.actors.relations.psl_piast;
    engine.goToScene('polish_event_c4_peasants_ours');
    choose(engine, '@relief');
    assert.equal(S.economy.budget, budget - 2);
    assert.equal(S.actors.relations.psl_piast, Math.min(100, piast + 10));
  }
  {
    const {Q, S} = ours('en', 1937, 8);
    assert.equal(PolishSecurity.peasantsOursDue(Q), false, 'C3A: the ludowcy sit in our cabinet');
    PolishSecurity.chapterFourLate(Q, T(1937, 8));
    assert.equal((S.chapter_four.cards || {}).peasants, undefined, 'no sentence of the month page');
  }
  {
    const {Q, S} = ours('en', 1937, 8, ['pps', 'npr']);
    S.chapter_three.plan = {id: 'alliance', t: T(1932, 1), steps: [{n: 1, card: 'land_program', t: T(1932, 3), scale: 1}]};
    assert.equal(PolishSecurity.peasantsOursDue(Q), false, 'C2B: the debts were relieved');
    S.chapter_three.plan = null;
    for (const id of ['psl_piast', 'psl_wyzwolenie']) S.actors.relations[id] = 85;
    assert.equal(PolishSecurity.peasantsOursDue(Q), true, 'very good relations alone are not enough');
    PolishRules.profileState(S).seeds.worker_peasant = 20;
    PolishRules.profileState(S).adopted.push({id: 'worker_peasant', t: Q.time - 12});
    assert.equal(PolishRules.profileActive(S, 'worker_peasant'), true);
    assert.equal(PolishSecurity.peasantsOursDue(Q), false, 'very good relations and the worker-peasant alliance');
  }
});

test('2.13 „KPP rozwiązana”: Moscow does not dissolve the KPP while it sits in the cabinet', () => {
  const {Q, S} = ours('en', 1938, 8, ['pps', 'kpp']);
  assert.equal(PolishSecurity.kpp4Due(Q), false);
  S.cabinet.partner_ids = ['pps', 'npr'];
  assert.equal(PolishSecurity.kpp4Due(Q), true);
});

test('2.13 „Rząd Obrony Narodowej” under our cabinet: all the parties, the parties without the right, or no change (R2A, R3A)', () => {
  {
    const {engine, Q, S} = ours('pl', 1939, 3);
    assert.equal(PolishSecurity.rod4Due(Q), false);
    assert.equal(PolishSecurity.rodOursDue(Q), true);
    // The Stronnictwo Ludowe sits in our cabinet through PSL „Wyzwolenie”, so PSL „Piast” is not in opposition.
    assert.deepEqual(PolishSecurity.rodOpposition(S).slice().sort(), ['bbwr', 'pschd', 'zln']);
    engine.goToScene('polish_event_c4_rod_ours');
    const text = page(engine);
    assert.match(text, /^Rząd Obrony Narodowej\nNiemcy zajęły Czechy i żądają od Polski Gdańska\. W środowiskach inteligenckich i robotniczych rośnie presja na poszerzenie rządu o stronnictwa opozycyjne oraz na amnestię polityczną\.\n/);
    assert.doesNotMatch(text, /żąda rządu/);
    assert.deepEqual(ids(engine), ['@all', '@democrats', '@stay']);
    assert.equal(titles(engine)[0], 'Tworzymy Rząd Obrony Narodowej ze wszystkimi stronnictwami');
    assert.equal(titles(engine)[1], 'Poszerzamy rząd o chadecję, bez endecji i sanacji');
    assert.equal(titles(engine)[2], 'Rząd zostaje, jaki jest');
    allCost(engine);
    assert.match(subs(engine)[0], /Ich ministrowie obejmują resorty, którymi kierowali fachowcy\./);
    noTrace(text + subs(engine).join(' ') + titles(engine).join(' '));
    choose(engine, '@all');
    for (const id of ['zln', 'pschd', 'bbwr']) assert.ok(S.cabinet.partner_ids.includes(id), id);
    assert.equal(S.cabinet.pps_mode, 'member');
    assert.equal(S.cabinet.portfolios.reichswehr, 'expert', 'Military Affairs stay');
    for (const k of ['finance', 'justice', 'foreign']) assert.notEqual(S.cabinet.portfolios[k], 'expert', k);
    for (const k of ['labor', 'interior', 'economic', 'education']) assert.equal(S.cabinet.portfolios[k], 'pps', k);
    assert.match(page(engine), /Powstaje Rząd Obrony Narodowej/);
  }
  {
    const {engine, Q, S} = ours('pl', 1939, 4);
    S.chapter_three.peasants = null;
    const zln = S.actors.relations.zln;
    engine.goToScene('polish_event_c4_rod_ours');
    assert.equal(titles(engine)[1], 'Poszerzamy rząd o chadecję i PSL „Piast”, bez endecji i sanacji', 'two separate PSL clubs');
    choose(engine, '@democrats');
    assert.ok(S.cabinet.partner_ids.includes('pschd') && S.cabinet.partner_ids.includes('psl_piast'));
    assert.ok(!S.cabinet.partner_ids.includes('zln') && !S.cabinet.partner_ids.includes('bbwr'));
    assert.equal(S.actors.relations.zln, Math.max(0, zln - 3));
  }
  {
    const {engine, Q, S} = ours('en', 1939, 3, ['pps', 'npr', 'psl_wyzwolenie', 'pschd']);
    engine.goToScene('polish_event_c4_rod_ours');
    assert.deepEqual(ids(engine), ['@all', '@stay'], 'only the right left in opposition: the two options would be the same');
    choose(engine, '@stay');
    assert.equal(S.cabinet.partner_ids.length, 4);
  }
  {
    const {engine, Q, S} = ours('pl', 1939, 3, ['pps', 'kpp']);
    engine.goToScene('polish_event_c4_rod_ours');
    assert.equal(PolishSecurity.rodOursStatus(Q, 'all').reason, 'Endecja i chadecja nie zasiądą w rządzie z komunistami.');
  }
});

// The bot of 2.12 without its preference for opposition: it forms cabinets and goes through the formation pages.
function play(engine, prefer, until) {
  const Q = engine.state.qualities, S = Q.S, seen = [];
  quietly(() => {
    for (let n = 0; n < 40000; n++) {
      const id = engine.state.sceneId;
      if (until(Q, S, id)) return;
      if (id === 'main') { assert.ok(H.runPath(engine, H.P.work('press')) || H.runPath(engine, H.P.organize()), 'no main action'); continue; }
      seen.push([PolishRules.yearOf(Q.time) + '-' + PolishRules.monthOf(Q.time), id]);
      const options = (engine.getCurrentChoices() || []).map((c, i) => ({i: i, id: local(c.id).slice(1), ok: c.canChoose !== false})).filter(c => c.ok);
      assert.ok(options.length, 'no choice at ' + id);
      const c = id === 'polish_union_agenda.setup' ? options.find(o => o.id === 'launch') :
        ['begin', 'ports_next', 'var_centre_left', 'var_sl_left', 'cand_niedzialkowski', 'submit'].concat(prefer).map(p => options.find(o => o.id === p)).find(Boolean) ||
        options.find(o => !/easy_discard|later|back_|drop_|take_|stay_out|opposition/.test(o.id)) || options[0];
      engine.choose(c.i);
    }
    assert.fail('the game did not reach the point');
  });
  return seen;
}

test('2.13 a whole chapter IV under our cabinet: our cards come in their months and the chapter ends', () => {
  const {engine, Q, S} = opened('pl');
  Object.assign(S.cabinet, {party: 'pps', partner_ids: ['pps', 'npr', 'psl_wyzwolenie'], supporter_ids: [], sanacja: false, pps_mode: 'member', status: 'active', pm: null, pm_name: 'Mieczysław Niedziałkowski'});
  Object.assign(S.cabinet.portfolios, {labor: 'pps', interior: 'pps', economic: 'pps', education: 'pps', agriculture: 'psl_wyzwolenie'});
  // Z — 2.14 (Z2A after the user's answers on its report): the military may strike at a cabinet with PPS ministers in a month of V 1937 – VI 1939;
  // if they do, here the units loyal to the government win.
  S.rng.rolls['army_coup:1:pils:turnout'] = 0.2;
  S.rng.rolls['army_coup:1:legal:turnout'] = 0.9;
  for (let t = T(1935, 6); t <= T(1939, 8); t += 1) S.rng.rolls['national_plot:t' + t] = 0.999; // 2.46: the stronger plotters stay out of this test
  const seen = play(engine, ['send', 'ban', 'public', 'relief', 'all', 'run', 'refuse', 'wide', 'condemn', 'accept', 'ready', 'auto', 'close'],
    (Q, S, id) => S.chapter.status !== 'active');
  const when = scene => (seen.find(s => s[1] === scene) || [null])[0];
  assert.equal(when('polish_event_c4_pogroms_ours'), '1936-5');
  assert.equal(when('polish_event_c4_cop'), '1936-6');
  if (S.chapter_four.army_coup) assert.equal(S.chapter_four.army_coup.outcome, 'government');
  assert.equal(when('polish_event_c4_benches_ours'), '1937-10');
  assert.equal(when('polish_event_c4_rod_ours'), '1939-3');
  for (const scene of ['polish_event_c4_pogroms', 'polish_event_c4_benches', 'polish_event_c4_builds', 'polish_event_c4_investments', 'polish_event_c4_rod'])
    assert.equal(when(scene), null, scene + ' is the card of the others');
  assert.equal(S.chapter.reason, 'end_of_august_1939');
  assert.equal(S.chapter_four.cards.cop.choice, 'public');
  assert.ok(S.economy.unemployment < 20, 'the district takes the unemployed: ' + S.economy.unemployment);
});
