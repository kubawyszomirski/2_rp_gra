'use strict';
// Release 2.47 (approved by the user on 1 I 2027, variant A of all eight decisions; PL-CARDS-2.47): ten corrections of the rules and eight decisions — the pact
// with the Lewiatan, the price of the wider benefits, the lines „Polonizacja” and „Silniejsza prezydentura”, the vote on a committee of inquiry, our ministers in
// the cabinet of the sanacja, the talks of our cabinet paid from the budget of the state, and the card of the stance once a year.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const page = c => tidy(c.engine.ui.paragraphs.map(p => flat(p) + ' ').join(''));
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const list = c => c.engine.getCurrentChoices() || [];
const options = c => list(c).map(x => local(x.id));
const find = (c, id) => list(c).find(x => local(x.id) === id);
const sub = (c, id) => { const x = find(c, id); return tidy(flat(x.canChoose === false && x.unavailableSubtitle ? x.unavailableSubtitle : x.subtitle)); };
const title = (c, id) => tidy(flat(find(c, id).title));
const show = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c; };
const choose = (c, id) => {
  const index = list(c).findIndex(x => local(x.id) === id && x.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + c.engine.state.sceneId + ': ' + options(c).join(', '));
  c.engine.choose(index);
  return c;
};
const round = x => Math.round(x * 100) / 100;
const FILES = {2: 'html/chapter2_start.js', 3: 'chapter3_start.js', 4: 'chapter4_start.js'};
const starts = {};
function load(n) {
  if (!starts[n]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', FILES[n]), 'utf8'), box);
    starts[n] = box.window['PL_CHAPTER' + n + '_START'];
  }
  return starts[n];
}
const at = (n, y, m, lang = 'pl') => (n === 2 ? second(y, m, lang) : prepared(dendry.restoreState(load(n), lang), y, m));
function prepared(engine, y, m) {
  const Q = engine.state.qualities, S = Q.S, t = T(y, m);
  for (const key of ['chapter_two', 'chapter_three', 'chapter_four']) if (S[key]) S[key].opening_seen = S[key].opening_seen || t;
  Object.assign(Q, {time: t, year: y, month: m, month_actions: 0});
  S.turn.pending = null;
  S.turn.last_settled_time = t - 1;
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 40, spent: false});
  S.actors.relations.pilsudski = 50;
  S.actors.pps.credibility = 50;
  return {engine, Q, S};
}
const begin = (lang = 'pl') => {
  const engine = dendry.startGame(1922, lang), Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  for (const f of Object.values(Q.S.actors.pps.factions)) f.dissent = 30;
  return {engine, Q, S: Q.S};
};
// Chapter II on the path of the sanacja, entered and played to the month before a card, by a PPS that backs its cabinet.
const SUPPORT = ['support', 'pilsudski', 'sanacja', 'dissolution', 'tolerate', 'abstain', 'agree', 'silent', 'legality', 'trust', 'camp_joint', 'bbwr_list', 'alone',
  'daszynski_c2', 'own', 'committee', 'commission', 'accept', 'compromise'];
const entered = {};
function second(y, m, lang = 'pl') {
  const key = m === 4 && y === 1929 ? 'colonels' : 'start';
  if (!entered[key]) {
    const engine = dendry.restoreState(load(2), 'pl'), log = console.log;
    console.log = () => {};
    try {
      engine.goToScene('polish_chapter_two');
      for (let n = 0; n < 4000; n++) {
        const Q = engine.state.qualities, all = engine.getCurrentChoices() || [], open = all.filter(x => x.canChoose !== false);
        if (engine.state.sceneId === 'main') {
          if (key === 'start' || Q.time >= T(1929, 3)) break;
          H.runPath(engine, H.P.organize('industry'));
          continue;
        }
        const pick = SUPPORT.map(p => open.find(x => local(x.id) === p)).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0];
        engine.choose(all.indexOf(pick));
      }
    } finally { console.log = log; }
    assert.equal(engine.state.sceneId, 'main');
    entered[key] = JSON.parse(JSON.stringify(engine.getExportableState()));
  }
  return prepared(dendry.restoreState(entered[key], lang), y, m);
}
const mode = (S, value) => Object.assign(S.cabinet, {pps_mode: value, partner_ids: (S.cabinet.partner_ids || []).filter(x => x !== 'pps').concat(value === 'member' ? ['pps'] : []),
  supporter_ids: value === 'external_support' ? ['pps'] : []});
const levels = S => ({pils: S.actors.relations.pilsudski, credibility: S.actors.pps.credibility,
  ...Object.fromEntries(['pilsudczycy', 'centrum', 'lewica'].map(f => [f, S.actors.pps.factions[f].dissent]))});
const moved = (S, before) => { const now = levels(S); return Object.fromEntries(Object.keys(before).map(k => [k, round(now[k] - before[k])])); };

// ---- 1. The financial crisis

test('2.47 (1): the financial crisis changes the relation with those who govern: Piłsudski, the party of the premier, or nobody', () => {
  const crisis = prepare => {
    const c = at(3, 1931, 7);
    delete c.S.chapter_three.finance;
    mode(c.S, 'external_support');
    c.S.actors.relations.psl_piast = 50;
    prepare(c.S);
    PolishSecurity.financeView(c.Q);
    return c;
  };
  const sanacja = crisis(() => {});
  assert.match(sanacja.Q.pl_c3f_back_rescue_effects, /tosunki z Piłsudskim/);
  const piast = crisis(S => Object.assign(S.cabinet, {sanacja: false, party: 'psl_piast', pm: 'witos'}));
  assert.match(piast.Q.pl_c3f_back_rescue_effects, /tosunki z PSL „Piast”/);
  assert.doesNotMatch(piast.Q.pl_c3f_back_rescue_effects, /Piłsudski|piłsudczyk/);
  const before = Object.assign({}, piast.S.actors.relations), pils = piast.S.actors.pps.factions.pilsudczycy.dissent;
  PolishSecurity.financeChoose(piast.Q, 'vote_against');
  assert.ok(piast.S.actors.relations.psl_piast < before.psl_piast, 'the party of the premier');
  assert.equal(piast.S.actors.relations.pilsudski, before.pilsudski);
  assert.equal(piast.S.actors.pps.factions.pilsudczycy.dissent, pils);
  const expert = crisis(S => Object.assign(S.cabinet, {sanacja: false, party: null, pm: 'skrzynski'}));
  assert.doesNotMatch(expert.Q.pl_c3f_back_rescue_effects, /tosunki z/);
});

// ---- 2. The Polish school

test('2.47 (2): the Polish school for the minorities is no reform: no credibility and no votes of the minorities', () => {
  const gains = variant => {
    const c = begin(), {Q, S} = c;
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: 'psl_wyzwolenie', partner_ids: ['pps', 'psl_wyzwolenie', 'npr'], supporter_ids: []});
    S.cabinet.portfolios.education = 'pps';
    S.economy.budget = 10;
    S.actors.pps.credibility = 50;
    PolishProjects.chooseOption(Q, 'minority_school_rights', variant);
    assert.equal(Object.values(S.projects).find(p => p.type === 'minority_schools').variant, variant);
    return {credibility: S.actors.pps.credibility - 50, given: ((S.actors.pps.support || {}).given || {}).minority_schools || 0};
  };
  const own = gains('own_language'), polish = gains('polish_dominance');
  assert.ok(own.credibility > 0 && own.given > 0, JSON.stringify(own));
  assert.deepEqual(polish, {credibility: 0, given: 0});
});

// ---- 3. The Marshal under a cabinet of the endecja

test('2.47 (3): under a cabinet of the endecja its own candidate for the Marshal stands, and the centre backs Rataj alone', () => {
  const view = party => {
    const c = at(2, 1928, 3);
    Object.assign(c.S.cabinet, {status: 'active', sanacja: false, party});
    PolishInstitutions.speakerVacancyView(c.Q);
    return c;
  };
  const right = view('zln'), other = view('psl_piast');
  assert.equal(right.Q.pl_speaker_backers, 'popiera centrum');
  assert.match(right.Q.pl_speaker_endecja, /^Endecja kieruje rządem i wystawia własnego kandydata, na którego głosuje też chadecja\.$/);
  assert.deepEqual([other.Q.pl_speaker_backers, other.Q.pl_speaker_endecja], ['popierają centrum i prawica', '']);
  const profile = PolishInstitutions.officeProfile('speaker', 'daszynski', {chapter_two: true, endecja: true, path: 'L'});
  assert.ok(profile.candidates.some(x => x.id === 'zln_candidate'));
  assert.deepEqual([profile.preferences.zln[0], profile.preferences.pschd[0]], ['zln_candidate', 'zln_candidate']);
  assert.deepEqual(PolishInstitutions.officeProfileProblems(profile), []);
});

// ---- 4. Armed resistance

test('2.47 (4): under another cabinet than the sanacja an army that does not obey the government helps the armed resistance', () => {
  const chance = (p, legal, pils) => {
    const c = at(2, 1930, 9);
    c.S.chapter_two.path = p;
    for (const f of c.S.security.forces) Object.assign(f, {loyalty_legal: legal, loyalty_pils: pils});
    assert.equal(PolishSecurity.legalRule(c.Q), p === 'L');
    return PolishSecurity.armedChance(c.Q);
  };
  assert.ok(chance('L', 0.3, 0.7) > chance('L', 0.7, 0.3), 'the path L: the army does not obey the government');
  assert.ok(chance('S', 0.3, 0.7) < chance('S', 0.7, 0.3), 'the sanacja: the army does not obey Piłsudski');
});

// ---- 5–9. Warnings and prices

test('2.47 (5, 9): the amnesty warns of the credibility, and the offer for a cabinet names its cost', () => {
  const pl = JSON.parse(fs.readFileSync(path.join(dendry.ROOT, 'source/i18n/pl/scenes/polish_event_legal_amnesty.scene.json'), 'utf8')).lines;
  assert.ok(Object.values(pl).filter(x => /wiarygodność[^.]*\(−2\)/.test(x)).length >= 2);
  const scene = fs.readFileSync(path.join(dendry.ROOT, 'source/scenes/polish_cabinet_formation.scene.dry'), 'utf8');
  assert.match(scene, /@submit\n[^@]*pl_form_cost_line/);
});

test('2.47 (6): the matter of the termination of pregnancy says what the bill does', () => {
  const source = fs.readFileSync(path.join(dendry.ROOT, 'source/rules/polish_projects.js'), 'utf8');
  assert.equal(source.split('Możemy wnieść ustawę, która znosi karę dla kobiety i lekarza.').length - 1, 2);
  assert.doesNotMatch(source, /Możemy zażądać, by wolno było to zrobić także z powodu ciężkiego położenia/);
});

test('2.47 (7, 8): no commissioners in the sickness funds while Labour is ours, and no ministry of labour offered by a cabinet with the endecja', () => {
  const P = PolishProjects, c = begin(), {Q, S} = c;
  const record = (id, history) => {
    S.chapter.initiatives = S.chapter.initiatives || {pending: null, records: {}};
    S.chapter.initiatives.records[id] = {level: null, until: null, filings: 0, plus_used: false, history};
  };
  const scan = t => { Q.time = t; P.followScan(Q, t); Q.time = t + 1; };
  record('labor_inspection', [{t: 22, kind: 'outside', key: 'o0'}]);
  S.cabinet.partner_ids = (S.cabinet.partner_ids || []).filter(x => x !== 'zln').concat('zln');
  scan(30);
  assert.equal(P.followupAvailable(Q, 'factory_disaster'), false);
  assert.match(PolishParty.supportNotices(Q), /ale rząd niczego nie zmienia, więc robotnicy mniej ufają PPS \(−2\)\./);

  const funds = labor => {
    const d = begin();
    d.S.chapter.initiatives = {pending: null, records: {old_age: {level: null, until: null, filings: 0, plus_used: false, history: [{t: 10, kind: 'outside', key: 'o1'}]}}};
    d.S.chapter.number = 2;
    d.S.chapter_two = {started_at: 50};
    d.S.cabinet.sanacja = true;
    d.S.cabinet.portfolios.labor = labor;
    for (const t of [60, 61]) { d.Q.time = t; P.followScan(d.Q, t); d.Q.time = t + 1; }
    return P.followupAvailable(d.Q, 'sickness_funds');
  };
  assert.deepEqual([funds('pps'), funds('expert')], [false, true]);
});

// ---- Decision 1

test('2.47 (D1): only the expropriation without compensation breaks the pact with the Lewiatan', () => {
  const c = at(3, 1932, 1), {Q, S} = c;
  for (const policy of S.economy.policies) delete policy.pps;
  PolishRules.profileState(S).adopted.push({id: 'reformism', t: Q.time - 12});
  S.economy.business_state = 'quiet';
  S.actors.pps.strategy.main_opponent = 'nationalist_right';
  mode(S, 'opposition');
  const due = bill => {
    S.parliament.laws.push(Object.assign({id: 'law-247', kind: 'initiative', sponsor: 'pps', submitted_t: Q.time - 30}, bill));
    const value = PolishSecurity.pactDue(Q);
    S.parliament.laws.pop();
    return value;
  };
  assert.equal(PolishSecurity.pactDue(Q), true);
  assert.equal(due({initiative: {id: 'land_reform', raise: true}, variant: 'compensated'}), true, 'the sharper law still pays compensation');
  assert.equal(due({initiative: {id: 'land_reform'}, variant: 'expropriation'}), false);
});

// ---- Decision 2

test('2.47 (D2): wider benefits cost the same and work the same on the card of Labour and in the answer to the credit crisis', () => {
  const labour = () => {
    const c = begin(), {Q, S} = c;
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: 'psl_wyzwolenie', partner_ids: ['pps', 'psl_wyzwolenie', 'npr'], supporter_ids: []});
    for (const key of Object.keys(S.cabinet.portfolios)) S.cabinet.portfolios[key] = key === 'labor' ? 'pps' : 'expert';
    S.economy.budget = 20;
    PolishProjects.chooseOption(Q, 'social_welfare', 'expand');
    Q.month_actions = 0; S.turn.pending = null;
    Q.time = T(1925, 7);
    c.benefit = Object.values(S.projects).find(p => p.type === 'worker_protection');
    c.benefit.status = 'operating';
    return c;
  };
  const wider = act => {
    const c = labour(), before = c.S.economy.budget;
    act(c);
    return {cost: round(before - c.S.economy.budget), scope: c.benefit.scope, price: c.benefit.price_B, given: Object.keys(c.S.actors.pps.support.given).filter(k => /scope/.test(k))};
  };
  const card = wider(c => PolishProjects.chooseOption(c.Q, 'social_welfare', 'expand'));
  const event = wider(c => PolishProjects.eventChoose(c.Q, 'credit', 'protection'));
  assert.ok(card.cost > 0);
  assert.deepEqual(event, card);
  const poor = labour();
  poor.S.economy.budget = -3;
  assert.equal(PolishProjects.eventStatus(poor.Q, 'credit', 'protection').available, false, 'no money, no wider benefits');
});

// ---- Decisions 3 and 4

test('2.47 (D3, D4): the lines „Polonizacja” and „Silniejsza prezydentura” change relations and anger the Left of PPS', () => {
  const c = begin(), {Q, S} = c, R = S.actors.relations;
  Object.assign(R, {other_minorities_rep: 50, zln: 20, pilsudski: 50});
  const slavs = PolishParty.stanceChangeNote(Q, 'slavic_autonomy', 'polonisation');
  assert.match(slavs, /\(−8\)/);
  assert.match(slavs, /tosunki z endecją się poprawiają \(\+3\)/);
  assert.match(slavs, /Lewicy PPS[^.]*\(\+3\)|Lewica PPS[^.]*\(\+3\)/);
  const power = PolishParty.stanceChangeNote(Q, 'form_of_power', 'strong_presidency');
  assert.match(power, /tosunki z Piłsudskim się poprawiają \(\+4\)/);
  const before = Object.assign({}, R), left = S.actors.pps.factions.lewica.dissent;
  PolishParty.adoptLine(Q, 'form_of_power', 'strong_presidency');
  assert.equal(R.pilsudski - before.pilsudski, 4);
  assert.equal(S.actors.pps.factions.lewica.dissent - left, 3);
});

// ---- Decision 5

test('2.47 (D5): the Sejm votes on the committee of inquiry; with a majority of the cabinet the motion falls and only the relations worsen', () => {
  const ask = strong => {
    const c = begin(), {Q, S} = c;
    PolishRules.profileState(S).seeds.parliamentarism = 20;
    PolishRules.profileState(S).adopted.push({id: 'parliamentarism', t: Q.time});
    S.chapter.number = 2;
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'opposition', party: 'psl_piast', partner_ids: ['psl_piast', 'zln'], supporter_ids: []});
    S.actors.relations.psl_piast = 50;
    if (strong) S.cabinet.supporter_ids = S.parliament.clubs.map(x => x.id).filter(id => ['pps', 'psl_piast', 'zln'].indexOf(id) < 0);
    else S.parliament.clubs.find(x => x.id === 'pps').seats = 400;
    assert.equal(PolishGovernment.majorityWithoutPPS(S), strong);
    PolishPolitics.inquiryView(Q);
    assert.match(Q.pl_inq_line, /Jeśli Sejm (ją powoła|powoła komisję)/);
    assert.doesNotMatch(Q.pl_inq_line, /upad/, 'the result only after the choice');
    const before = {piast: S.actors.relations.psl_piast, log: S.politics.institutional_log.length};
    const text = PolishPolitics.inquiryChoose(Q);
    return {text, passed: S.politics.inquiries.at(-1).passed, piast: S.actors.relations.psl_piast - before.piast, log: S.politics.institutional_log.length - before.log};
  };
  const lost = ask(true), won = ask(false);
  assert.match(lost.text, /^Rząd ma większość w Sejmie i wniosek o komisję śledczą upada\./);
  assert.deepEqual([lost.passed, lost.log], [false, 0]);
  assert.ok(lost.piast < 0);
  assert.equal(won.passed, true);
  assert.match(won.text, /^Sejm powołuje komisję śledczą/);
  assert.ok(won.log > 0);
});

// ---- Decision 6

const CARDS = [
  ['polish_event_sanacja_amendment', 'reject', [1926, 7], 'Głosuj przeciw noweli i wyjdź z rządu', {pils: -6, credibility: 0, pilsudczycy: 8, centrum: -2, lewica: -3}],
  ['polish_event_sanacja_confidence', 'condemn', [1926, 9], 'Potęp obejście wotum nieufności i wyjdź z rządu', {pils: -6, credibility: 0, pilsudczycy: 8, centrum: -2, lewica: -2}],
  ['polish_event_press_decree', 'counter', [1926, 11], 'Wnieś o uchylenie rozporządzenia i wyjdź z rządu', {pils: -6, credibility: 0, pilsudczycy: 8, centrum: -2, lewica: -2}],
  ['polish_event_colonels', 'condemn', [1929, 4], 'Potęp rządy oficerów i wyjdź z rządu', {pils: -6, credibility: 0, pilsudczycy: 8, centrum: -1, lewica: -2}],
];
function sanacja(scene, when, value, lang) {
  const c = at(2, when[0], when[1], lang);
  mode(c.S, value);
  if (scene === 'polish_event_press_decree') { c.S.politics.due = c.S.politics.due || {}; c.S.politics.due[scene] = 'decree:1'; }
  return show(c, scene);
}

test('2.47 (D6): a sharp condemnation by a PPS with ministers in the cabinet of the sanacja takes them out of it', () => {
  for (const [scene, id, when, name, effects] of CARDS) {
    const c = sanacja(scene, when, 'member');
    assert.ok(find(c, id), scene + ': ' + options(c).join(', '));
    assert.equal(title(c, id), name);
    const text = sub(c, id);
    assert.match(text, /^Koszt: 0 jednostek środków\. Nasi ministrowie wychodzą z rządu, a PPS przechodzi do opozycji\. /, scene);
    for (const n of Object.values(effects).filter(Boolean)) assert.ok(text.includes('(' + (n < 0 ? '−' : '+') + Math.abs(n) + ')'), scene + ' ' + n + ': ' + text);
    assert.doesNotMatch(page(c), /który popieramy|dzięki PPS|PPS w opozycji/);
    const before = levels(c.S);
    choose(c, id);
    assert.match(page(c), /Nasi ministrowie wychodzą z rządu, a PPS przechodzi do opozycji\./);
    assert.equal(c.S.cabinet.pps_mode, 'opposition', scene);
    assert.ok((c.S.cabinet.partner_ids || []).indexOf('pps') < 0, scene);
    assert.deepEqual(moved(c.S, before), effects, scene);
    assert.deepEqual(PolishRules.validateState(c.S), [], scene);
  }
});

test('2.47 (D6): on „Piłsudski u ziemian” the criticism stays and costs credibility; the abstention on the amendment too', () => {
  const c = sanacja('polish_event_landowners', [1926, 10], 'member');
  assert.equal(title(c, 'condemn'), 'Skrytykuj sojusz z ziemiaństwem w „Robotniku”');
  assert.match(sub(c, 'condemn'), /Nasza wiarygodność spada \(−2\), bo dalej zasiadamy w rządzie, który krytykujemy\./);
  const before = levels(c.S);
  choose(c, 'condemn');
  assert.equal(moved(c.S, before).credibility, -2);
  assert.equal(c.S.cabinet.pps_mode, 'member');
  assert.match(page(c), /ale nasi ministrowie zostają w rządzie\./);

  const a = sanacja('polish_event_sanacja_amendment', [1926, 7], 'member');
  assert.match(page(a), /a rząd, w którym zasiadamy, liczy na nasze głosy\./);
  const start = levels(a.S);
  choose(a, 'abstain');
  assert.match(page(a), /PPS wstrzymuje się od głosu, a jej ministrowie zostają w rządzie\./);
  assert.deepEqual([moved(a.S, start).credibility, a.S.cabinet.pps_mode], [-2, 'member']);
});

// ---- Decision 7

test('2.47 (D7): the talks of our own cabinet are paid from the budget of the state, not by the party', () => {
  const card = () => {
    const c = begin(), {Q, S} = c;
    Q.time = T(1925, 6); Q.month_actions = 0; S.negotiation = null;
    Object.assign(S.cabinet, {status: 'active', pps_mode: 'member', party: 'pps', pm: 'daszynski', sanacja: false, partner_ids: ['pps', 'psl_wyzwolenie', 'npr'], supporter_ids: []});
    S.party_orgs.cash = 0;
    S.economy.budget = 6;
    delete S.foreign;
    PolishForeign.state(S, T(1925, 6) - 1);
    return c;
  };
  const c = show(card(), 'polish_gov_foreign');
  for (const id of ['prague', 'moscow', 'trade']) assert.match(sub(c, id), /^(Koszt: 1 jednostka budżetu i decyzja miesiąca\.|[^K])/, id + ': ' + sub(c, id));
  assert.match(sub(c, 'trade'), /^Koszt: 1 jednostka budżetu i decyzja miesiąca\./);
  const budget = c.S.economy.budget;
  choose(c, 'trade');
  assert.deepEqual([round(budget - c.S.economy.budget), c.S.party_orgs.cash], [1, 0]);
  assert.equal(c.S.economy.pool_log.at(-1).pl, 'Rozmowy o traktacie handlowym');
  const poor = card();
  poor.S.economy.budget = -40;
  poor.S.party_orgs.cash = 9;
  assert.equal(PolishForeign.optionStatus(poor.Q, 'trade').available, false, 'the cash of the party does not help');
});

// ---- Decision 8

test('2.47 (D8): the card of the stance towards the sanacja comes back once a year', () => {
  const c = at(2, 1927, 3);
  mode(c.S, 'opposition');
  delete c.S.cooldowns.sanacja_stance;
  assert.equal(PolishSecurity.sanacjaStanceAvailable(c.Q), true);
  PolishSecurity.sanacjaStanceView(c.Q);
  const open = ['opposition', 'criticism', 'support', 'dissent', 'join'].find(x => { const s = PolishSecurity.sanacjaStanceStatus(c.Q, x); return s && s.available; });
  PolishSecurity.sanacjaStanceChoose(c.Q, open);
  const t = c.Q.time, free = n => { c.Q.time = t + n; c.Q.month_actions = 0; if (c.S.turn) c.S.turn.pending = null; return PolishSecurity.sanacjaStanceAvailable(c.Q); };
  assert.deepEqual([free(6), free(11), free(12)], [false, false, true]);
});
